import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { verifyAuth } from "@/middleware/auth";

const SHOPIFY_STORE_DOMAIN = process.env.SHOPIFY_STORE_DOMAIN!;
const SHOPIFY_ADMIN_TOKEN = process.env.SHOPIFY_ADMIN_TOKEN!;

export async function POST(req: Request) {
  const user = await verifyAuth(req, "can_post_products");
  if (user instanceof NextResponse) return user;

  try {
    const { name, price, image_url } = await req.json();

    if (!name || !price) {
      return NextResponse.json(
        { error: "Nom et prix requis" },
        { status: 400 }
      );
    }

    // 🔹 Création du produit sur Shopify
    const shopifyRes = await fetch(
      `https://${SHOPIFY_STORE_DOMAIN}/admin/api/2024-10/products.json`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Shopify-Access-Token": SHOPIFY_ADMIN_TOKEN,
        },
        body: JSON.stringify({
          product: {
            title: name,
            variants: [{ price }],
            ...(user.roles.is_premium && image_url
              ? { images: [{ src: image_url }] }
              : {}),
          },
        }),
      }
    );

    const shopifyData = await shopifyRes.json();

    if (!shopifyRes.ok) {
      return NextResponse.json(
        { error: "Erreur Shopify", details: shopifyData },
        { status: 500 }
      );
    }

    const shopifyId = shopifyData.product.id;

    // 🔹 Enregistrement dans Supabase
    const { data, error } = await supabase
      .from("products")
      .insert({
        created_by: user.id,
        name,
        price,
        sales_count: 0,
        shopify_id: shopifyId.toString(),
        image_url: user.roles.is_premium && image_url ? image_url : null,
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({
      message: "Produit créé avec succès",
      product: data,
    });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  const user = await verifyAuth(req);
  if (user instanceof NextResponse) return user;

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("created_by", user.id)
    .order("sales_count", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
