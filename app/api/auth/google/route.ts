import { NextResponse } from "next/server";

export async function GET() {
  const id = process.env.GOOGLE_CLIENT_ID;
  const redirect = process.env.GOOGLE_REDIRECT_URI || "http://localhost:3000/api/auth/callback";
  if (!id) return NextResponse.json({ error: "Google sign-in is not configured. Use email and password." }, { status: 400 });
  const params = new URLSearchParams({
    client_id: id,
    redirect_uri: redirect,
    response_type: "code",
    scope: "openid email profile",
    access_type: "online",
    prompt: "select_account",
  });
  return NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
}
