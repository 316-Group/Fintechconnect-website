import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { hashSessionToken } from "@/lib/auth";

/** Ends the current session: removes it from the database and clears the cookie. */
export async function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.set("auth_token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  try {
    const token = (await cookies()).get("auth_token")?.value;
    if (token) {
      await db.session.deleteMany({ where: { tokenHash: hashSessionToken(token) } });
    }
  } catch (error) {
    // The cookie is cleared either way; a session row left behind still expires on its own.
    console.error("Logout error:", error);
  }

  return response;
}
