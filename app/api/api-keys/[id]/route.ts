import { NextResponse } from "next/server";
import { verifyAuth } from "@/middleware/auth";
import { supabase } from "@/lib/supabase";

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await verifyAuth(req);
  if (user instanceof NextResponse) return user;

  const { id } = await context.params; // ✅ on attend la Promise ici

  const { error } = await supabase
    .from("api_keys")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ message: "Clé supprimée avec succès" });
}
