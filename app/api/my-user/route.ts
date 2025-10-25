import { verifyAuth } from "@/middleware/auth";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const user = await verifyAuth(req, "can_get_my_user");
  if (user instanceof NextResponse) return user;

  return NextResponse.json({ user });
}
