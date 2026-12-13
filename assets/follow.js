import { createClient } from "https://esm.sh/@supabase/supabase-js@2.120.0";

const yso = createClient(
  "https://jreplsddaliwvrebkdwc.supabase.co",
  "sb_publishable_XzWuGkbwUjkILad3B2kaGg_bs6_4yYB",
  { db: { schema: "yso" } }
);

// Keep the Events page footer compact: show one small button and reveal
// the email signup form only when a visitor asks to open it.
const host = document.querySelector(".join-card");
if (host) {
  host.innerHTML = `
    <button id="followYsoToggle" type="button" aria-expanded="false" aria-controls="follow-yso">
      Get YSO updates
    </button>
    <div id="follow-yso" aria-label="YSO email signup" hidden>
      <form id="ysoFollowForm">
        <label class="follow-honey" aria-hidden="true">Leave this field empty<input name="website" tabindex="-1" autocomplete="off"></label>
        <label for="ysoFollowEmail"><strong>Get YSO updates by email</strong></label>
        <input id="ysoFollowEmail" type="email" name="email" autocomplete="email" placeholder="Enter your email address" required maxlength="254">
        <label class="follow-consent"><input type="checkbox" name="consent" required> I agree to receive YSO email updates.</label>
        <button class="follow-submit" type="submit">Submit</button>
      </form>
      <p class="follow-status" id="ysoFollowStatus" role="status" aria-live="polite"></p>
    </div>
  `;

  const styles = document.createElement("style");
  styles.textContent = `
    #followYsoToggle{display:inline-flex;align-items:center;justify-content:center;min-height:36px;padding:7px 14px;border:1px solid #d8eaf7;border-radius:999px;background:#e7c879;color:#082d49;font:inherit;font-size:.84rem;font-weight:800;cursor:pointer}
    #followYsoToggle:hover{filter:brightness(1.04);transform:translateY(-1px)}
    #follow-yso{margin-top:14px;padding:14px;background:#f2f8fd;border:1px solid #d8eaf7;border-radius:12px}
    #follow-yso[hidden]{display:none}
    #follow-yso form{display:grid;gap:9px;max-width:420px}
    #follow-yso input[type=email]{width:100%;min-height:42px;border:1px solid #b9d1df;border-radius:8px;padding:9px 11px;font:inherit;font-size:16px;background:#fff;color:#183b56}
    #follow-yso .follow-consent{display:flex;align-items:center;gap:8px;font-size:.82rem;color:#36566b}
    #follow-yso .follow-consent input{width:16px;height:16px;margin:0}
    #follow-yso .follow-submit{min-height:40px;width:max-content;border:0;border-radius:999px;padding:8px 18px;background:#082d49;color:#fff;font:inherit;font-weight:800;cursor:pointer}
    #follow-yso button:disabled{opacity:.65;cursor:wait}
    #follow-yso .follow-status{min-height:1.3em;margin:4px 0 0;font-size:.84rem;color:#183b56}
    #follow-yso .follow-honey{position:absolute;left:-10000px;width:1px;height:1px;overflow:hidden}
  `;
  document.head.append(styles);

  const toggle = host.querySelector("#followYsoToggle");
  const panel = host.querySelector("#follow-yso");
  toggle.addEventListener("click", () => {
    const opening = panel.hidden;
    panel.hidden = !opening;
    toggle.setAttribute("aria-expanded", String(opening));
    toggle.textContent = opening ? "Close signup" : "Get YSO updates";
    if (opening) panel.querySelector("#ysoFollowEmail").focus();
  });

  const form = panel.querySelector("#ysoFollowForm");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const status = panel.querySelector("#ysoFollowStatus");
    const button = form.querySelector("button[type=submit]");
    const values = new FormData(form);
    const email = String(values.get("email") || "").trim().toLowerCase();
    if (values.get("website")) return;
    if (!form.reportValidity()) return;
    button.disabled = true;
    button.textContent = "Submitting…";
    status.textContent = "";
    try {
      const { error } = await yso.from("followers").insert({ email });
      if (error?.code === "23505") {
        status.textContent = "This email is already following YSO. Thank you for your support!";
      } else if (error) throw error;
      else {
        form.reset();
        const { data: welcome, error: welcomeError } = await yso.functions.invoke("yso-welcome-email", { body: { email } });
        if (welcomeError || !welcome?.success) {
          console.warn("YSO welcome email was not confirmed:", welcomeError || welcome);
          status.textContent = "Thank you for following YSO! Your subscription is saved. Your welcome email may take a little longer.";
        } else {
          status.textContent = "Thank you for following YSO! Your welcome email is on its way.";
        }
      }
    } catch (error) {
      console.error("YSO follow signup:", error);
      status.textContent = "We couldn't complete your signup right now. Please try again later.";
    } finally {
      button.disabled = false;
      button.textContent = "Submit";
    }
  });
}
