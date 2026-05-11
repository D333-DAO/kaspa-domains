import "https://deno.land/std@0.224.0/dotenv/load.ts";
import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";

const SUPABASE_URL = Deno.env.get("VITE_SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("VITE_SUPABASE_PUBLISHABLE_KEY")!;
const FN_URL = `${SUPABASE_URL}/functions/v1/kns-proxy`;

async function callProxy(body: unknown) {
  const res = await fetch(FN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  return { status: res.status, json };
}

Deno.test("primary-name for unknown owner returns 200 with null data (upstream 404 normalized)", async () => {
  // Random UUID-like string guaranteed not to have a primary KNS name.
  const { status, json } = await callProxy({
    action: "primary-name",
    params: { ownerAddress: "a0000000-0000-0000-0000-0000000deadbe" },
  });

  assertEquals(status, 200, `expected 200, got ${status}: ${JSON.stringify(json)}`);
  assertEquals(json?.success, false);
  assertEquals(json?.data, null);
});

Deno.test("domain-owner for nonexistent domain returns 200 (upstream 404 normalized)", async () => {
  const { status, json } = await callProxy({
    action: "domain-owner",
    params: { domain: "this-domain-definitely-does-not-exist-zzz999.kas" },
  });

  assertEquals(status, 200, `expected 200, got ${status}: ${JSON.stringify(json)}`);
});

Deno.test("unknown action still returns 400", async () => {
  const { status } = await callProxy({ action: "bogus-action", params: {} });
  assertEquals(status, 400);
});
