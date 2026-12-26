
import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({
    logged_out: true,
  });

  response.cookies.set({
    name: "labcontrol_access_token",
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    expires: new Date(0),
  });

  return response;
}

