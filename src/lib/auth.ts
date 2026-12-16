import { promises as fs } from "fs";
import path from "path";
import { cookies } from "next/headers";
import { v4 as uuidv4 } from "uuid";

const DATA_DIR = path.join(process.cwd(), "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const SESSION_COOKIE = "nm_session";

interface User { id: string; email: string; name: string; passwordHash: string; createdAt: string; }
interface Session { userId: string; email: string; name: string; }

async function readUsers(): Promise<User[]> {
  try { return JSON.parse(await fs.readFile(USERS_FILE, "utf-8")); } catch { return []; }
}
async function writeUsers(users: User[]) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
}
function simpleHash(pw: string) { return Buffer.from(pw).toString("base64"); }

export async function signUp(email: string, password: string, name: string) {
  const users = await readUsers();
  if (users.find((u) => u.email === email)) return { error: "Email already registered" };
  const user: User = { id: uuidv4(), email, name, passwordHash: simpleHash(password), createdAt: new Date().toISOString() };
  users.push(user);
  await writeUsers(users);
  return { user: { userId: user.id, email: user.email, name: user.name } };
}

export async function signIn(email: string, password: string) {
  const users = await readUsers();
  const user = users.find((u) => u.email === email);
  if (!user || user.passwordHash !== simpleHash(password)) return { error: "Invalid email or password" };
  return { user: { userId: user.id, email: user.email, name: user.name } };
}

export async function setSession(session: Session) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, JSON.stringify(session), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 60 * 60 * 24 * 7, path: "/",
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
  try { return JSON.parse(raw) as Session; } catch { return null; }
}
