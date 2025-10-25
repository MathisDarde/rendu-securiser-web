import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { verifyAuth } from "@/middleware/auth";

export async function GET(req: Request) {
  const user = await verifyAuth(req, "can_get_users");
  if (user instanceof NextResponse) return user;

  const { data: users } = await supabase
    .from("users")
    .select("id, name, email, role_id");

  return NextResponse.json(users);
}
