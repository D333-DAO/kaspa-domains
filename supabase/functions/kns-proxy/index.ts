const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const KNS_BASE = "https://api.knsdomains.org/mainnet/api/v1";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, params } = await req.json();

    let url: string;
    let method = "GET";
    let body: string | undefined;

    switch (action) {
      case "check-domain": {
        // POST /api/v1/domains/check
        url = `${KNS_BASE}/domains/check`;
        method = "POST";
        body = JSON.stringify({
          domainNames: params.domainNames,
          ...(params.address ? { address: params.address } : {}),
        });
        break;
      }
      case "domain-owner": {
        // GET /api/v1/{domain}/owner
        const encoded = encodeURIComponent(params.domain);
        url = `${KNS_BASE}/${encoded}/owner`;
        break;
      }
      case "assets": {
        // GET /api/v1/assets?owner={address}
        url = `${KNS_BASE}/assets?owner=${encodeURIComponent(params.owner)}`;
        break;
      }
      case "asset-detail": {
        // GET /api/v1/asset/{assetId}/detail
        url = `${KNS_BASE}/asset/${encodeURIComponent(params.assetId)}/detail`;
        break;
      }
      case "primary-name": {
        // GET /api/v1/primary-name/{owner_address}
        url = `${KNS_BASE}/primary-name/${encodeURIComponent(params.ownerAddress)}`;
        break;
      }
      case "profile": {
        // GET /api/v1/domain/{assetId}/profile
        url = `${KNS_BASE}/domain/${encodeURIComponent(params.assetId)}/profile`;
        break;
      }
      default:
        return new Response(JSON.stringify({ error: "Unknown action" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }

    const fetchOptions: RequestInit = {
      method,
      headers: { "Content-Type": "application/json" },
    };
    if (body) fetchOptions.body = body;

    const response = await fetch(url, fetchOptions);
    const text = await response.text();
    
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      console.error("KNS API returned non-JSON:", text.slice(0, 200));
      return new Response(JSON.stringify({ error: "KNS API returned invalid response" }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Normalize upstream 404s ("not found") into a successful 200 with null data
    // so client code (e.g. primary-name lookups) doesn't throw on missing records.
    const status = response.status === 404 ? 200 : response.status;

    return new Response(JSON.stringify(data), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("KNS proxy error:", err);
    return new Response(JSON.stringify({ error: "KNS API request failed" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
