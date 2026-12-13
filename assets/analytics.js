import { createClient } from "https://esm.sh/@supabase/supabase-js@2.120.0";

const SUPABASE_URL = "https://jreplsddaliwvrebkdwc.supabase.co";
const SUPABASE_KEY = "sb_publishable_XzWuGkbwUjkILad3B2kaGg_bs6_4yYB";
const VISITOR_KEY = "yso_reaction_visitor_v1";

function makeUuid() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === "x" ? r : (r & 3 | 8)).toString(16);
  });
}
function visitorId() {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = makeUuid();
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return makeUuid();
  }
}

const id = visitorId();
const client = createClient(SUPABASE_URL, SUPABASE_KEY, {
  db: { schema: "yso" },
  global: { headers: { "x-yso-visitor-id": id } }
});

// Record one page view per page load. No IP address, name, email, or device fingerprint is collected.
try {
  await client.from("page_views").insert({
    visitor_id: id,
    page_path: location.pathname || "/"
  });
} catch (error) {
  console.debug("YSO page-view analytics unavailable:", error);
}
