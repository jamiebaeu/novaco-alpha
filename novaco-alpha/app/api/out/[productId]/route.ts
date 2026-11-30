import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ productId: string }> }
) {
  const { productId } = await params;

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // 1. Fetch the affiliate item
  const { data: item, error } = await supabase
    .from("affiliate_links")
    .select("id, affiliate_url, clicks")
    .eq("id", productId)
    .single();

  if (error || !item?.affiliate_url) {
    return new NextResponse("This affiliate link could not be found or is unavailable. Please check the link in the creator’s Novaco library.", { status: 404 });
  }

  // Normalize destinations, including domains entered without a protocol.
  let destination: URL;
  try {
    const rawUrl = item.affiliate_url.trim();
    destination = new URL(/^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`);
    if (!["http:", "https:"].includes(destination.protocol)) throw new Error("Unsupported URL protocol");
  } catch {
    return new NextResponse("Invalid affiliate destination URL.", { status: 400 });
  }

  // 2. Increment the click counter
  await supabase
    .from("affiliate_links")
    .update({ clicks: (item.clicks ?? 0) + 1 })
    .eq("id", item.id);

  // 3. Forward customer to the actual affiliate URL
  return NextResponse.redirect(destination, { status: 302 });
}
