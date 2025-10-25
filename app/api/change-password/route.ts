import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { supabase } from "@/lib/supabase";
import { verifyAuth } from "@/middleware/auth";

export async function POST(req: Request) {
  const user = await verifyAuth(req);
  if (user instanceof NextResponse) return user;

  try {
    const { new_password } = await req.json();

    if (!new_password || new_password.length < 6) {
      return NextResponse.json(
        { error: "Le nouveau mot de passe doit faire au moins 6 caractères" },
        { status: 400 }
      );
    }

    // Hash du nouveau mot de passe
    const hashedPassword = await bcrypt.hash(new_password, 10);

    // Mise à jour du mot de passe dans Supabase
    const { error } = await supabase
      .from("users")
      .update({ password: hashedPassword })
      .eq("id", user.id);

    if (error) {
      return NextResponse.json(
        { error: "Erreur lors de la mise à jour du mot de passe" },
        { status: 500 }
      );
    }

    // Supprime le token actuel (ici, on peut stocker un champ "current_token" ou blacklist)
    // Exemple simple : si tu stockes tokens JWT en base, on les supprime :
    await supabase
      .from("user_tokens")
      .delete()
      .eq("user_id", user.id)
      .eq("token", req.headers.get("authorization")?.split(" ")[1] || "");

    return NextResponse.json({
      message: "Mot de passe changé. Veuillez vous reconnecter.",
    });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 500 }
    );
  }
}
