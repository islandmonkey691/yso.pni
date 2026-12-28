import { createClient } from "https://esm.sh/@supabase/supabase-js@2.120.0";

const STORAGE_KEY = "yso_reaction_visitor_v1";
function makeUuid() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === "x" ? r : (r & 3 | 8)).toString(16);
  });
}
function getVisitorId() {
  try {
    let id = localStorage.getItem(STORAGE_KEY);
    if (!id) {
      id = makeUuid();
      localStorage.setItem(STORAGE_KEY, id);
    }
    return id;
  } catch {
    return makeUuid();
  }
}

const visitorId = getVisitorId();
const db = createClient(
  "https://jreplsddaliwvrebkdwc.supabase.co",
  "sb_publishable_XzWuGkbwUjkILad3B2kaGg_bs6_4yYB",
  {
    db: { schema: "yso" },
    global: { headers: { "x-yso-visitor-id": visitorId } }
  }
);

const style = document.createElement("style");
style.textContent = `
.yso-reaction{display:flex;align-items:center;gap:8px;margin-top:13px}
.yso-reaction button{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:36px;padding:7px 13px;border:1px solid #cbddea;border-radius:999px;background:#f4f9fd;color:#244a65;font:700 .86rem/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;cursor:pointer;transition:background .16s,border-color .16s,transform .16s}
.yso-reaction button:hover{background:#e7f3ff;border-color:#8fb9d4;transform:translateY(-1px)}
.yso-reaction button.is-reacted{background:#e4f2fb;border-color:#126da7;color:#082d49}
.yso-reaction button:disabled{opacity:.6;cursor:wait;transform:none}
.yso-reaction .yso-reaction-count{font-variant-numeric:tabular-nums;min-width:1ch}
.yso-post-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:13px}
.yso-post-actions .yso-reaction{margin-top:0}
.yso-share{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:36px;padding:7px 13px;border:1px solid #cbddea;border-radius:999px;background:#fff;color:#244a65;font:700 .86rem/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;cursor:pointer;transition:background .16s,border-color .16s,transform .16s}
.yso-share:hover{background:#e7f3ff;border-color:#8fb9d4;transform:translateY(-1px)}
.yso-share:focus-visible{outline:3px solid #75c8f4;outline-offset:2px}
`;

document.head.append(style);

const pendingLoads = new Map();
const pendingUpdates = new Map();

function updateEverywhere(targetKey, count, reacted) {
  document.querySelectorAll("[data-yso-reaction-key]").forEach(control => {
    if (control.dataset.ysoReactionKey !== targetKey) return;
    const button = control.querySelector("button");
    const countNode = control.querySelector(".yso-reaction-count");
    if (!button || !countNode) return;
    countNode.textContent = String(count);
    button.disabled = false;
    button.classList.toggle("is-reacted", reacted);
    button.setAttribute("aria-pressed", String(reacted));
    button.setAttribute("aria-label", reacted
      ? `You liked this item. ${count} likes.`
      : `Like this item. ${count} likes.`);
  });
}

async function loadState(targetKey) {
  if (pendingLoads.has(targetKey)) return pendingLoads.get(targetKey);
  const request = db.from("reactions")
    .select("visitor_id")
    .eq("target_key", targetKey)
    .then(({ data, error }) => {
      if (error) throw error;
      const rows = data || [];
      const state = {
        count: rows.length,
        reacted: rows.some(row => row.visitor_id === visitorId)
      };
      updateEverywhere(targetKey, state.count, state.reacted);
      return state;
    })
    .catch(error => {
      console.error("YSO reaction load:", error);
      document.querySelectorAll("[data-yso-reaction-key]").forEach(control => {
        if (control.dataset.ysoReactionKey === targetKey) {
          const button = control.querySelector("button");
          if (button) { button.disabled = false; button.title = "Reactions are temporarily unavailable."; }
        }
      });
      return { count: 0, reacted: false };
    })
    .finally(() => pendingLoads.delete(targetKey));
  pendingLoads.set(targetKey, request);
  return request;
}

export function photoReactionKey(imageUrl) {
  try {
    const url = new URL(imageUrl, location.href);
    url.search = "";
    url.hash = "";
    return "photo:" + url.origin + url.pathname;
  } catch {
    return "photo:" + String(imageUrl || "").split(/[?#]/)[0];
  }
}

export function createReactionControl(targetKey) {
  const control = document.createElement("div");
  control.className = "yso-reaction";
  control.dataset.ysoReactionKey = targetKey;

  const button = document.createElement("button");
  button.type = "button";
  button.disabled = true;
  button.setAttribute("aria-pressed", "false");
  button.setAttribute("aria-label", "Loading reactions");
  const icon = document.createElement("span");
  icon.textContent = "👍";
  icon.setAttribute("aria-hidden", "true");
  const label = document.createElement("span");
  label.textContent = "Like";
  const count = document.createElement("span");
  count.className = "yso-reaction-count";
  count.textContent = "…";
  button.append(icon, label, count);
  button.addEventListener("click", async event => {
    event.preventDefault();
    event.stopPropagation();
    if (button.disabled) return;
    button.disabled = true;
    try {
      const state = await loadState(targetKey);
      if (state.reacted) {
        const { error } = await db.from("reactions")
          .delete()
          .eq("target_key", targetKey)
          .eq("visitor_id", visitorId);
        if (error) throw error;
      } else {
        const { error } = await db.from("reactions")
          .insert({ target_key: targetKey, visitor_id: visitorId });
        if (error && error.code !== "23505") throw error;
      }
      const { data, error } = await db.from("reactions")
        .select("visitor_id")
        .eq("target_key", targetKey);
      if (error) throw error;
      const rows = data || [];
      const reacted = rows.some(row => row.visitor_id === visitorId);
      updateEverywhere(targetKey, rows.length, reacted);
      try {
        localStorage.setItem("yso_reaction_sync", JSON.stringify({ targetKey, at: Date.now() }));
      } catch {}
    } catch (error) {
      console.error("YSO reaction update:", error);
      button.disabled = false;
      button.title = "Your reaction could not be saved. Please try again.";
    }
  });
  control.append(button);
  loadState(targetKey);
  return control;
}

function getCanonicalPostShareUrl(value) {
  const parsed = new URL(value, location.href);
  if (/^\\/share\\/[0-9a-f-]{36}$/i.test(parsed.pathname)) return parsed.href;
  const id = parsed.searchParams.get("id") ||
    (parsed.hash.startsWith("#post=") ? decodeURIComponent(parsed.hash.slice(6)) : "");
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    return new URL("/share/" + encodeURIComponent(id), location.origin).href;
  }
  return parsed.href;
}

export function createShareControl({ title = "Yap Student Organization", url = location.href, imageUrl = "" } = {}) {
  const control = document.createElement("div");
  control.className = "yso-post-actions";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "yso-share";
  button.innerHTML = '<span aria-hidden="true">↗</span><span>Share</span>';
  button.setAttribute("aria-label", "Share " + title);
  button.addEventListener("click", async event => {
    event.preventDefault();
    event.stopPropagation();
    const shareUrl = getCanonicalPostShareUrl(url);
    try {
      if (navigator.share) {
        let payload = { url: shareUrl };
        if (imageUrl && navigator.canShare && navigator.canShare({ files: [new File([""], "photo.jpg", { type: "image/jpeg" })] })) {
          try {
            const response = await fetch(imageUrl, { mode: "cors" });
            if (response.ok) {
              const blob = await response.blob();
              const extension = (blob.type.split("/")[1] || "jpg").replace("jpeg", "jpg");
              const photo = new File([blob], "yso-photo." + extension, { type: blob.type || "image/jpeg" });
              if (navigator.canShare({ files: [photo] })) payload = { url: shareUrl, files: [photo] };
            }
          } catch (imageError) {
            console.warn("YSO share photo unavailable; sharing the page link:", imageError);
          }
        }
        await navigator.share(payload);
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        button.querySelector("span:last-child").textContent = "Link copied!";
        window.setTimeout(() => { button.querySelector("span:last-child").textContent = "Share"; }, 2200);
      } else {
        window.prompt("Copy this link to share:", shareUrl);
      }
    } catch (error) {
      if (error?.name !== "AbortError") {
        console.error("YSO share:", error);
        try { window.prompt("Copy this link to share:", shareUrl); } catch {}
      }
    }
  });
  control.append(button);
  return control;
}
window.addEventListener("storage", event => {
  if (event.key !== "yso_reaction_sync" || !event.newValue) return;
  try {
    const update = JSON.parse(event.newValue);
    if (update.targetKey) loadState(update.targetKey);
  } catch {}
});
