import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { supabase } from "@/lib/supabase";

const JWT_SECRET = process.env.JWT_SECRET!;

interface Role {
  can_post_login: boolean;
  can_get_my_user: boolean;
  can_get_users: boolean;
  can_post_products: boolean;
  is_premium: boolean;
}

export async function verifyAuth(
  req: Request,
  requiredPermission?: keyof Role
) {
  const authHeader = req.headers.get("authorization");
  const apiKeyHeader = req.headers.get("x-api-key");
  let user: any = null;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    try {
      const decoded: any = jwt.verify(token, JWT_SECRET);

      const { data, error } = await supabase
        .from("users")
        .select("*, roles(*)")
        .eq("id", decoded.userId)
        .single();

      if (error || !data)
        return NextResponse.json(
          { error: "Utilisateur non trouvé" },
          { status: 401 }
        );

      user = data;
    } catch {
      return NextResponse.json(
        { error: "Token invalide ou expiré" },
        { status: 401 }
      );
    }
  } else if (apiKeyHeader) {
    const { data: apiKey, error } = await supabase
      .from("api_keys")
      .select("*, users(*, roles(*))")
      .eq("key", apiKeyHeader)
      .single();

    if (error || !apiKey)
      return NextResponse.json({ error: "Clé API invalide" }, { status: 401 });

    user = apiKey.users;
  } else {
    return NextResponse.json(
      { error: "Aucun moyen d'authentification fourni" },
      { status: 401 }
    );
  }

  if (requiredPermission && !user.roles[requiredPermission])
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });

  return user;
}
