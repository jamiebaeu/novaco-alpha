import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "../../../../lib/supabase/server";

export async function GET(request: Request, { params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  const supabase = await createSupabaseServerClient();

  const { data: product } = await supabase
    .from("products")
    .select("id, affiliate_url, creator_id, status")
    .eq("id", productId)
    .eq("status", "published")
    .maybeSingle();

  if (!product?.affiliate_url) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Record the outbound click before redirecting. The database policy limits
  // anonymous inserts to this event table; no affiliate destination is accepted
  // from the browser, preventing an open-redirect parameter.
  await supabase.from("product_clicks").insert({
    product_id: product.id,
    creator_id: product.creator_id,
    referrer: request.headers.get("referer"),
    user_agent: request.headers.get("user-agent"),
  });

  return NextResponse.redirect(product.affiliate_url, 302);
}
