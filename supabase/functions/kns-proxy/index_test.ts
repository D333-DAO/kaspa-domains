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
 * Asserts the response body conforms to the unified envelope used by kns-proxy:
 *   { success: boolean, data: unknown | null, message: string }
 * Error responses additionally include `error: string`.
 */
function assertEnvelopeSchema(json: any, opts: { expectError?: boolean } = {}) {
  assert("success" in json, `missing 'success' key: ${JSON.stringify(json)}`);
  assert("data" in json, `missing 'data' key: ${JSON.stringify(json)}`);
  assert("message" in json, `missing 'message' key: ${JSON.stringify(json)}`);

  assertEquals(typeof json.success, "boolean", "'success' must be boolean");
  assertEquals(typeof json.message, "string", "'message' must be string");
  assert(json.data === null || typeof json.data === "object", "'data' must be null or object");
  assert(json.message.length > 0, "'message' must be non-empty");

  if (opts.expectError) {
    assertEquals(json.success, false, "'success' must be false for errors");
    assertEquals(json.data, null, "'data' must be null for errors");
    assert("error" in json, `missing 'error' key on error envelope: ${JSON.stringify(json)}`);
    assertEquals(typeof json.error, "string", "'error' must be string");
    assert(json.error.length > 0, "'error' must be non-empty");
  }
}

Deno.test("primary-name for unknown owner returns 200 with normalized 404 envelope", async () => {
  const { status, json } = await callProxy({
    action: "primary-name",
    params: { ownerAddress: "a0000000-0000-0000-0000-0000000deadbe" },
  });

  assertEquals(status, 200, `expected 200, got ${status}: ${JSON.stringify(json)}`);
  assertEnvelopeSchema(json);
  assertEquals(json.success, false);
  assertEquals(json.data, null);
});

Deno.test("domain-owner for nonexistent domain returns 200 with normalized 404 envelope", async () => {
  const { status, json } = await callProxy({
    action: "domain-owner",
    params: { domain: "this-domain-definitely-does-not-exist-zzz999.kas" },
  });

  assertEquals(status, 200, `expected 200, got ${status}: ${JSON.stringify(json)}`);
  assertEnvelopeSchema(json);
  assertEquals(json.success, false);
  assertEquals(json.data, null);
});

Deno.test("missing action field returns 400 with error envelope", async () => {
  const { status, json } = await callProxy({ params: {} });
  assertEquals(status, 400, `expected 400, got ${status}: ${JSON.stringify(json)}`);
  assertEnvelopeSchema(json, { expectError: true });
});

Deno.test("unknown action returns 400 with error envelope", async () => {
  const { status, json } = await callProxy({ action: "bogus-action", params: {} });
  assertEquals(status, 400);
  assertEnvelopeSchema(json, { expectError: true });
});

Deno.test("invalid (non-JSON) request body returns 400 with error envelope", async () => {
  const res = await fetch(FN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
    body: "not-json{",
  });
  const json = await res.json();
  assertEquals(res.status, 400, `expected 400, got ${res.status}: ${JSON.stringify(json)}`);
  assertEnvelopeSchema(json, { expectError: true });
});
