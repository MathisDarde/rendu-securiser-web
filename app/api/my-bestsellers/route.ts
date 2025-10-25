import { NextResponse } from "next/server";
import { verifyAuth } from "@/middleware/auth";
import { supabase } from "@/lib/supabase";

export async function GET(req: Request) {
  const user = await verifyAuth(req);
  if (user instanceof NextResponse) return user;

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("created_by", user.id)
    .order("sales_count", { ascending: false });

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json(data);
}
