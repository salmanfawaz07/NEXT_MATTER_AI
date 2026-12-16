import { promises as fs } from "fs";
import path from "path";
import { cookies } from "next/headers";
import { createHmac, randomBytes, scrypt, timingSafeEqual } from "crypto";
import { createClient } from "@supabase/supabase-js";
import { v4 as uuidv4 } from "uuid";

const DATA_DIR = path.join(process.cwd(), "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const SESSION_COOKIE = "nm_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;
const SESSION_SECRET =
  process.env.SESSION_SECRET ??
  (process.env.NODE_ENV === "production"
    ? undefined
    : "nextmatter-local-development-session-secret");

interface User {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: string;
}

interface Session {
  userId: string;
  email: string;
  name: string;
}

interface StoredSession extends Session {
  expiresAt: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isUser(value: unknown): value is User {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.email === "string" &&
    typeof value.name === "string" &&
    typeof value.passwordHash === "string" &&
    typeof value.createdAt === "string"
  );
}

function isMissingFileError(error: unknown): error is NodeJS.ErrnoException {
  return (
    error instanceof Error &&
    "code" in error &&
    typeof error.code === "string" &&
    error.code === "ENOENT"
  );
}

function getSessionSecret(): string {
  if (!SESSION_SECRET || SESSION_SECRET.length < 32) {
    throw new Error("Set SESSION_SECRET to at least 32 characters in production.");
  }
  return SESSION_SECRET;
}

export function getAuthConfigurationError(): string | null {
  if (process.env.NODE_ENV !== "production") return null;

  const missing = [
    !SESSION_SECRET || SESSION_SECRET.length < 32 ? "SESSION_SECRET (at least 32 characters)" : null,
    !process.env.SUPABASE_URL ? "SUPABASE_URL" : null,
    !process.env.SUPABASE_SERVICE_ROLE_KEY ? "SUPABASE_SERVICE_ROLE_KEY" : null,
  ].filter((value): value is string => value !== null);

  return missing.length
    ? `Authentication is unavailable. Configure ${missing.join(", ")} in the deployment environment.`
    : null;
}

function getAuthDatabase() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl && !serviceRoleKey && process.env.NODE_ENV !== "production") return null;
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to use persistent authentication.");
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

function userFromDatabase(value: unknown): User {
  if (
    !isRecord(value) ||
    typeof value.user_id !== "string" ||
    typeof value.email !== "string" ||
    typeof value.name !== "string" ||
    typeof value.password_hash !== "string" ||
    typeof value.created_at !== "string"
  ) {
    throw new Error("Stored user data has an invalid format.");
  }
  return {
    id: value.user_id,
    email: value.email,
    name: value.name,
    passwordHash: value.password_hash,
    createdAt: value.created_at,
  };
}

async function readUsers(): Promise<User[]> {
  let contents: string;
  try {
    contents = await fs.readFile(USERS_FILE, "utf-8");
  } catch (error) {
    if (isMissingFileError(error)) return [];
    throw error;
  }

  const parsed: unknown = JSON.parse(contents);
  if (!Array.isArray(parsed) || !parsed.every(isUser)) {
    throw new Error("User data file has an invalid format.");
  }
  return parsed;
}

async function writeUsers(users: User[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const temporaryFile = `${USERS_FILE}.${uuidv4()}.tmp`;
  try {
    await fs.writeFile(temporaryFile, JSON.stringify(users, null, 2), {
      encoding: "utf-8",
      flag: "wx",
    });
    await fs.rename(temporaryFile, USERS_FILE);
  } finally {
    await fs.rm(temporaryFile, { force: true });
  }
}

function derivePassword(password: string, salt: Buffer, keyLength: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keyLength, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await derivePassword(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

async function verifyPassword(
  password: string,
  storedHash: string
): Promise<{ valid: boolean; upgradedHash?: string }> {
  const match = /^scrypt\$([a-f0-9]{32})\$([a-f0-9]{128})$/i.exec(storedHash);
  if (match) {
    const salt = Buffer.from(match[1], "hex");
    const expectedHash = Buffer.from(match[2], "hex");
    const actualHash = await derivePassword(password, salt, expectedHash.length);
    return { valid: timingSafeEqual(actualHash, expectedHash) };
  }

  if (storedHash.includes("$")) return { valid: false };
  const legacyHash = Buffer.from(password, "utf-8").toString("base64");
  const actual = Buffer.from(legacyHash, "utf-8");
  const expected = Buffer.from(storedHash, "utf-8");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return { valid: false };
  }
  return { valid: true, upgradedHash: await hashPassword(password) };
}

export async function signUp(email: string, password: string, name: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedName = name.trim();
  const database = getAuthDatabase();

  if (database) {
    const { data: existingUser, error: lookupError } = await database
      .from("nextmatter_users")
      .select("user_id")
      .eq("email", normalizedEmail)
      .maybeSingle();
    if (lookupError) throw lookupError;
    if (existingUser) return { error: "Email already registered" };

    const user: User = {
      id: uuidv4(),
      email: normalizedEmail,
      name: normalizedName,
      passwordHash: await hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    const { error } = await database.from("nextmatter_users").insert({
      user_id: user.id,
      email: user.email,
      name: user.name,
      password_hash: user.passwordHash,
      created_at: user.createdAt,
    });
    if (error?.code === "23505") return { error: "Email already registered" };
    if (error) throw error;
    return { user: { userId: user.id, email: user.email, name: user.name } };
  }

  const users = await readUsers();
  if (users.some((user) => user.email.toLowerCase() === normalizedEmail)) {
    return { error: "Email already registered" };
  }

  const user: User = {
    id: uuidv4(),
    email: normalizedEmail,
    name: normalizedName,
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  await writeUsers(users);
  return { user: { userId: user.id, email: user.email, name: user.name } };
}

export async function signIn(email: string, password: string) {
  const database = getAuthDatabase();
  let user: User | undefined;

  if (database) {
    const { data, error } = await database
      .from("nextmatter_users")
      .select("user_id, email, name, password_hash, created_at")
      .eq("email", email.trim().toLowerCase())
      .maybeSingle();
    if (error) throw error;
    if (data) user = userFromDatabase(data);
  } else {
    const users = await readUsers();
    user = users.find((candidate) => candidate.email.toLowerCase() === email.trim().toLowerCase());
  }

  if (!user) return { error: "Invalid email or password" };

  const verification = await verifyPassword(password, user.passwordHash);
  if (!verification.valid) return { error: "Invalid email or password" };

  if (verification.upgradedHash) {
    user.passwordHash = verification.upgradedHash;
    if (database) {
      const { error } = await database
        .from("nextmatter_users")
        .update({ password_hash: verification.upgradedHash })
        .eq("user_id", user.id);
      if (error) throw error;
    } else {
      const users = await readUsers();
      const storedUser = users.find((candidate) => candidate.id === user?.id);
      if (storedUser) {
        storedUser.passwordHash = verification.upgradedHash;
        await writeUsers(users);
      }
    }
  }

  return { user: { userId: user.id, email: user.email, name: user.name } };
}

function signSession(payload: string): string {
  return createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
}

export async function setSession(session: Session) {
  const cookieStore = await cookies();
  const payload = Buffer.from(
    JSON.stringify({
      ...session,
      expiresAt: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
    } satisfies StoredSession)
  ).toString("base64url");

  cookieStore.set(SESSION_COOKIE, `${payload}.${signSession(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE,
    path: "/",
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<Session | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;
  if (!raw) return null;

  const separator = raw.lastIndexOf(".");
  if (separator <= 0) return null;

  const payload = raw.slice(0, separator);
  const providedSignature = Buffer.from(raw.slice(separator + 1), "base64url");
  const expectedSignature = Buffer.from(signSession(payload), "base64url");
  if (
    providedSignature.length !== expectedSignature.length ||
    !timingSafeEqual(providedSignature, expectedSignature)
  ) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8"));
    if (
      !isRecord(parsed) ||
      typeof parsed.userId !== "string" ||
      typeof parsed.email !== "string" ||
      typeof parsed.name !== "string" ||
      typeof parsed.expiresAt !== "number" ||
      parsed.expiresAt <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return { userId: parsed.userId, email: parsed.email, name: parsed.name };
  } catch {
    return null;
  }
}
