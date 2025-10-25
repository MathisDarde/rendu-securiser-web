import { verifyToken } from "./jwt";
import { supabase } from "./supabase";

export async function authorize(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader) return null;

  const token = authHeader.split(" ")[1];
  if (!token) return null;

  const decoded = verifyToken(token);
  if (!decoded || typeof decoded !== "object") return null;

  const { data: user } = await supabase
    .from("users")
    .select("*")
    .eq("id", decoded.id)
    .maybeSingle();

  if (!user) return null;

  if (user.password !== decoded.password_version) {
    return null;
  }

  return user;
}
