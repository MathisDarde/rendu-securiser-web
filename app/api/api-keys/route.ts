import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { verifyAuth } from "@/middleware/auth";
import { generateApiKey } from "@/lib/generateAPIKey";

export async function POST(req: Request) {
  const user = await verifyAuth(req); // JWT obligatoire
  if (user instanceof NextResponse) return user;

  const { name } = await req.json();
  if (!name) {
    return NextResponse.json({ error: "Nom de clé requis" }, { status: 400 });
  }

  const apiKey = generateApiKey();

  const { error } = await supabase.from("api_keys").insert({
    user_id: user.id,
    name,
    key: apiKey,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    message: "Clé API créée avec succès",
    api_key: apiKey, // affichée une seule fois
  });
}

export async function GET(req: Request) {
  const user = await verifyAuth(req);
  if (user instanceof NextResponse) return user;

  const { data, error } = await supabase
    .from("api_keys")
    .select("id, name, created_at")
    .eq("user_id", user.id);

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json(data);
}
