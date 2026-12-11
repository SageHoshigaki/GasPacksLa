import { createClient } from "@supabase/supabase-js";
import { verifySession } from "../lib/auth.js";

export const handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: JSON.stringify({ message: "Method not allowed" }),
    };
  }

  let session;
  try { session = verifySession(event); } catch {
    return { statusCode: 401, body: JSON.stringify({ error: "Unauthorized" }) };
  }
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return { statusCode: 503, body: JSON.stringify({ error: "Identity service is unavailable" }) };
  }
  try {
    const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
    const userId = session.sub;
    const {
      dobYear,
      dobMonth,
      dobDay,
      streetNumber,
      streetName,
      city,
      state,
      zip,
      ssn,
      phone,
    } = JSON.parse(event.body);

    const data = {
      user_id: userId,
      dob: `${dobYear}-${dobMonth}-${dobDay}`,
      address: `${streetNumber} ${streetName}, ${city}, ${state} ${zip}`,
      ssn,
      phone,
    };

    const insert = await supabase.from("user_identity_data").insert([data]);
    if (insert.error) throw insert.error;

    return {
      statusCode: 200,
      body: JSON.stringify({ message: "Data saved successfully" }),
    };
  } catch {
    console.error("Identity save failed");
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Unable to save identity" }),
    };
  }
};
