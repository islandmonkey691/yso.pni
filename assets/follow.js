import { createClient } from "https://esm.sh/@supabase/supabase-js@2.120.0";

const yso = createClient(
  "https://jreplsddaliwvrebkdwc.supabase.co",
  "sb_publishable_XzWuGkbwUjkILad3B2kaGg_bs6_4yYB",
  { db: { schema: "yso" } }
);

// Keep the signup with the Events page's existing Follow YSO button,
// rather than adding a second Follow Us control to the site footer.
const host = document.querySelector(".join-card");
const trigger = host?.querySelector('a[href="#follow-yso"]');
if (!host || !trigger) {
  // No footer signup is injected on other pages.
} else {
  const styles = document.createElement("style");
  styles.textContent = `
    #follow-yso{display:none;margin-top:16px;padding:14px;background:#f2f8fd;border:1px solid #d8eaf7;border-radius:12px}
    #follow-yso.is-open{display:block}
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

  const panel = document.createElement("div");
  panel.id = "follow-yso";
  panel.setAttribute("aria-label", "YSO email signup");
  panel.innerHTML = `
    <form id="ysoFollowForm">
      <label class="follow-honey" aria-hidden="true">Leave this field empty<input name="website" tabindex="-1" autocomplete="off"></label>
      <label for="ysoFollowEmail"><strong>Get YSO updates by email</strong></label>
      <input id="ysoFollowEmail" type="email" name="email" autocomplete="email" placeholder="Enter your email address" required maxlength="254">
      <label class="follow-consent"><input type="checkbox" name="consent" required> I agree to receive YSO email updates.</label>
      <button class="follow-submit" type="submit">Submit</button>
    </form>
    <p class="follow-status" id="ysoFollowStatus" role="status" aria-live="polite"></p>
  `;
  host.append(panel);

  trigger.addEventListener("click", (event) => {
    event.preventDefault();
    const open = !panel.classList.contains("is-open");
    panel.classList.toggle("is-open", open);
    trigger.setAttribute("aria-expanded", String(open));
    if (open) {
      panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
      panel.querySelector('input[type="email"]')?.focus({ preventScroll: true });
    }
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
