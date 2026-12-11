// netlify/functions/add-dispensaries.js (ESM)
import { verifySession } from "../lib/auth.js";
import { createClient } from "@supabase/supabase-js";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export async function handler(event) {
  // Preflight
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers: corsHeaders, body: "OK" };
  }

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: corsHeaders,
      body: JSON.stringify({ error: "Method not allowed" }),
    };
  }

  let session;
  try { session = verifySession(event); } catch {
    return { statusCode: 401, body: JSON.stringify({ error: "Unauthorized" }) };
  }
  const admins = (process.env.ADMIN_CLERK_USER_IDS || '').split(',').map(id => id.trim()).filter(Boolean);
  if (!admins.includes(session.sub)) return { statusCode: 403, body: JSON.stringify({ error: "Forbidden" }) };
  try {
    const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
    if (!event.body) {
      return {
        statusCode: 400,
        headers: corsHeaders,
        body: JSON.stringify({ error: "Missing request body" }),
      };
    }

    const payload = JSON.parse(event.body);
    if (!Array.isArray(payload)) {
      return {
        statusCode: 400,
        headers: corsHeaders,
        body: JSON.stringify({ error: "Body must be a JSON array" }),
      };
    }

    // If you want "insert or update", switch to .upsert(payload, { onConflict: "id" })
    const { data, error } = await supabase.from("Dispensaries").insert(payload);

    if (error) {
      console.error("Supabase error:", error);
      return {
        statusCode: 500,
        headers: corsHeaders,
        body: JSON.stringify({ error: "Unable to save dispensaries" }),
      };
    }

    return {
      statusCode: 200,
      headers: { ...corsHeaders, "content-type": "application/json" },
      body: JSON.stringify({ success: true, inserted: data?.length ?? 0 }),
    };
  } catch (err) {
    console.error("Function error:", err);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: "Invalid JSON or internal error" }),
    };
  }
}
