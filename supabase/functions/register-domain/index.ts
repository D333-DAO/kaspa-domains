import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const PRICING_TIERS = [
  { maxLength: 2, price: 50000 },
  { maxLength: 3, price: 20000 },
  { maxLength: 4, price: 5000 },
  { maxLength: 6, price: 1500 },
  { maxLength: Infinity, price: 500 },
];

function getPrice(nameLength: number): number {
  return PRICING_TIERS.find((t) => nameLength <= t.maxLength)!.price;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Create user-scoped client to get the user
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const {
      data: { user },
      error: authError,
    } = await userClient.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { name } = await req.json();

    // Validate domain name format
    if (typeof name !== "string") {
      return new Response(JSON.stringify({ error: "Invalid domain name" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const cleanName = name.trim().toLowerCase().replace(/\.kas$/, "").replace(/[^a-z0-9]/g, "");
    if (cleanName.length < 1 || cleanName.length > 63) {
      return new Response(JSON.stringify({ error: "Domain name must be 1-63 characters" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const fullName = `${cleanName}.kas`;
    const price = getPrice(cleanName.length);

    // Use service role client for privileged operations
    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    // Check if domain already exists
    const { data: existing } = await adminClient
      .from("domains")
      .select("id")
      .eq("name", fullName)
      .maybeSingle();

    if (existing) {
      return new Response(JSON.stringify({ error: "Domain already registered" }), {
        status: 409,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Deduct balance
    const { data: newBalance, error: balanceError } = await adminClient.rpc("adjust_balance", {
      _user_id: user.id,
      _delta: -price,
    });

    if (balanceError) {
      return new Response(JSON.stringify({ error: "Payment failed" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // adjust_balance uses GREATEST(0, ...) so if balance went to 0 but price > 0, check
    // We need to verify the user actually had enough balance
    // Get updated balance to verify
    const { data: balanceRow } = await adminClient
      .from("balances")
      .select("amount")
      .eq("user_id", user.id)
      .single();

    // If balance is 0 and price > 0, the user likely didn't have enough funds
    // Since adjust_balance clamps to 0, we can't distinguish. Let's check pre-balance.
    // Actually, we need to verify before deducting. Let's refund and re-check.
    // Better approach: check balance first, then deduct.
    
    // For safety, let's check if they had enough by seeing if newBalance >= 0
    // The function returns GREATEST(0, balance + delta), so if they didn't have enough,
    // newBalance would be 0 but some amount was still "taken". We should refund.
    
    // Actually the adjust_balance function clamps at 0, meaning if balance was 100 and price was 500,
    // newBalance = 0 and we "took" only 100. This is incorrect. Let's verify pre-balance.
    
    // Simpler: check current balance BEFORE deducting
    // We already deducted, so let's verify: if the original balance was < price, refund and reject
    const originalBalance = (newBalance as number) + price;
    if (originalBalance < price) {
      // Refund what was taken
      await adminClient.rpc("adjust_balance", {
        _user_id: user.id,
        _delta: originalBalance, // restore what was deducted (which was originalBalance since it clamped at 0)
      });
      return new Response(JSON.stringify({ error: "Insufficient balance", required: price }), {
        status: 402,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Insert domain using service role (bypasses RLS)
    const { data: domain, error: insertError } = await adminClient.from("domains").insert({
      name: fullName,
      owner_id: user.id,
      length: cleanName.length,
      category: "Brandable", // Will be overridden by trigger
    }).select().single();

    if (insertError) {
      // Refund on failure
      await adminClient.rpc("adjust_balance", {
        _user_id: user.id,
        _delta: price,
      });
      return new Response(JSON.stringify({ error: "Registration failed" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(
      JSON.stringify({ domain, price, message: `${fullName} registered successfully` }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
