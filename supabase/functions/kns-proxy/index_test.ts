import "https://deno.land/std@0.224.0/dotenv/load.ts";
import { assert, assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";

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

/**
 * Asserts the response body conforms to the normalized envelope:
 *   { success: boolean, data: unknown | null, message: string }
 * Returned by kns-proxy for any upstream 404 ("not found") result.
 */
function assertNormalized404Schema(json: any) {
  // Required keys present
  assert("success" in json, `missing 'success' key: ${JSON.stringify(json)}`);
  assert("data" in json, `missing 'data' key: ${JSON.stringify(json)}`);
  assert("message" in json, `missing 'message' key: ${JSON.stringify(json)}`);

  // Types
  assertEquals(typeof json.success, "boolean", "'success' must be boolean");
  assertEquals(typeof json.message, "string", "'message' must be string");
  assert(json.data === null || typeof json.data === "object", "'data' must be null or object");

  // Semantics for a normalized 404
  assertEquals(json.success, false, "'success' must be false for not-found");
  assertEquals(json.data, null, "'data' must be null for not-found");
  assert(json.message.length > 0, "'message' must be non-empty");
}

Deno.test("primary-name for unknown owner returns 200 with normalized 404 envelope", async () => {
  const { status, json } = await callProxy({
    action: "primary-name",
    params: { ownerAddress: "a0000000-0000-0000-0000-0000000deadbe" },
  });

  assertEquals(status, 200, `expected 200, got ${status}: ${JSON.stringify(json)}`);
  assertNormalized404Schema(json);
});

Deno.test("domain-owner for nonexistent domain returns 200 with normalized 404 envelope", async () => {
  const { status, json } = await callProxy({
    action: "domain-owner",
    params: { domain: "this-domain-definitely-does-not-exist-zzz999.kas" },
  });

  assertEquals(status, 200, `expected 200, got ${status}: ${JSON.stringify(json)}`);
  assertNormalized404Schema(json);
});

Deno.test("unknown action still returns 400", async () => {
  const { status } = await callProxy({ action: "bogus-action", params: {} });
  assertEquals(status, 400);
});
