import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import bcrypt from "bcrypt";

interface RegisterBody {
  name: string;
  email: string;
  password: string;
}

export async function POST(req: Request) {
  try {
    const body: RegisterBody = await req.json();
    const { name, email, password } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Tous les champs sont obligatoires" },
        { status: 400 }
      );
    }

    const { data: existingUser } = await supabase
      .from("users")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (existingUser) {
      return NextResponse.json(
        { error: "Cet email est déjà utilisé" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Rôle par défaut
    const { data: role } = await supabase
      .from("roles")
      .select("id")
      .eq("name", "USER")
      .single();

    const { error: insertError } = await supabase.from("users").insert({
      name,
      email,
      password: hashedPassword,
      role_id: role?.id,
    });

    if (insertError) throw insertError;

    return NextResponse.json({ message: "Utilisateur enregistré avec succès" });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 500 }
    );
  }
}
