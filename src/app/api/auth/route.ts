import { NextRequest, NextResponse } from "next/server";
import { signIn, signUp, setSession, clearSession, getSession, getAuthConfigurationError } from "@/lib/auth";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
  }

  if (!isRecord(body)) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  try {
    const { action, email, password, name } = body;
    if (action === "signout") { await clearSession(); return NextResponse.json({ ok: true }); }
    if (action === "signup") {
      if (typeof email !== "string" || typeof password !== "string" || typeof name !== "string") {
        return NextResponse.json({ error: "Name, email, and password are required" }, { status: 400 });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || email.length > 254) {
        return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
      }
      if (name.trim().length === 0 || name.trim().length > 100) {
        return NextResponse.json({ error: "Name must be between 1 and 100 characters" }, { status: 400 });
      }
      if (password.length < 8 || password.length > 128) {
        return NextResponse.json({ error: "Password must be between 8 and 128 characters" }, { status: 400 });
      }
      const configurationError = getAuthConfigurationError();
      if (configurationError) return NextResponse.json({ error: configurationError }, { status: 503 });
      const result = await signUp(email, password, name);
      if ("error" in result) return NextResponse.json({ error: result.error }, { status: 409 });
      await setSession(result.user);
      return NextResponse.json({ user: result.user });
    }
    if (action === "signin") {
      if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
        return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
      }
      if (email.length > 254 || password.length > 128) {
        return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
      }
      const configurationError = getAuthConfigurationError();
      if (configurationError) return NextResponse.json({ error: configurationError }, { status: 503 });
      const result = await signIn(email, password);
      if ("error" in result) return NextResponse.json({ error: result.error }, { status: 401 });
      await setSession(result.user);
      return NextResponse.json({ user: result.user });
    }
    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ user: null }, { status: 401 });
  return NextResponse.json({ user: session });
}
