import dotenv from "dotenv";

dotenv.config();

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;

const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Fail fast when Supabase is unreachable: without a timeout each query
// hangs ~7s+ before "fetch failed", and endpoints issuing several
// sequential queries (e.g. /api/dashboard/stats) stack that into
// 20-30s responses. 6s is well above a healthy PostgREST round-trip.
const SUPABASE_FETCH_TIMEOUT_MS = 6000;

const fetchWithTimeout = (url, options = {}) => {
  const timeoutSignal =
    typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function"
      ? AbortSignal.timeout(SUPABASE_FETCH_TIMEOUT_MS)
      : undefined;
  const signal =
    options.signal && timeoutSignal && typeof AbortSignal.any === "function"
      ? AbortSignal.any([options.signal, timeoutSignal])
      : options.signal || timeoutSignal;
  return fetch(url, { ...options, signal });
};

export const supabase = createClient(supabaseUrl, supabaseKey, {
  global: { fetch: fetchWithTimeout },
});
