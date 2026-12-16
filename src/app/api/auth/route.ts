import { NextRequest, NextResponse } from "next/server";
import { signIn, signUp, setSession, clearSession, getSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, email, password, name } = body;
    if (action === "signout") { await clearSession(); return NextResponse.json({ ok: true }); }
    if (action === "signup") {
      if (!email || !password || !name) return NextResponse.json({ error: "Missing fields" }, { status: 400 });
      const result = await signUp(email, password, name);
      if ("error" in result) return NextResponse.json({ error: result.error }, { status: 400 });
      await setSession(result.user);
      return NextResponse.json({ user: result.user });
    }
    if (action === "signin") {
      if (!email || !password) return NextResponse.json({ error: "Missing fields" }, { status: 400 });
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
