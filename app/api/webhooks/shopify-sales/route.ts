import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import crypto from "crypto";

const SHOPIFY_SECRET = process.env.SHOPIFY_WEBHOOK_SECRET!;

export async function POST(req: Request) {
  const body = await req.text(); // on lit le raw body
  const hmac = req.headers.get("x-shopify-hmac-sha256")!;

  // Vérification HMAC
  const hash = crypto
    .createHmac("sha256", SHOPIFY_SECRET)
    .update(body, "utf8")
    .digest("base64");

  if (hash !== hmac) {
    return NextResponse.json({ error: "Signature invalide" }, { status: 403 });
  }

  const payload = JSON.parse(body);

  for (const item of payload.line_items) {
    const { data: product, error: selectError } = await supabase
      .from("products")
      .select("sales_count")
      .eq("shopify_id", item.product_id)
      .single();

    if (selectError || !product) {
      console.error(selectError);
      continue;
    }

    const { error: updateError } = await supabase
      .from("products")
      .update({ sales_count: product.sales_count + item.quantity })
      .eq("shopify_id", item.product_id);

    if (updateError) console.error(updateError);
  }

  return NextResponse.json({ message: "Webhook traité" });
}
