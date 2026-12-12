import { createClient } from "https://esm.sh/@supabase/supabase-js@2.120.0";

const yso = createClient(
  "https://jreplsddaliwvrebkdwc.supabase.co",
  "sb_publishable_XzWuGkbwUjkILad3B2kaGg_bs6_4yYB",
  { db: { schema: "yso" } }
);

const styles = document.createElement("style");
styles.textContent = `
footer .foot{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:24px}
.yso-follow{position:relative;background:transparent;color:#fff;padding:0;margin:0;width:auto;max-width:100%;justify-self:center}
.yso-follow-inner{max-width:320px;margin:auto;text-align:center}
.yso-follow h2{color:#fff;margin:0 0 5px;font-size:1rem;line-height:1.25}
.yso-follow p{color:#c8dce8;margin:0 auto 8px;font-size:.76rem;line-height:1.4}
.yso-follow .follow-toggle{min-height:38px;border:0;border-radius:999px;padding:8px 18px;background:#e7c879;color:#082d49;font:inherit;font-size:.84rem;font-weight:850;cursor:pointer;white-space:nowrap}
.yso-follow .follow-panel{display:none;margin-top:10px;width:min(300px,82vw);padding:12px;background:#123d59;border:1px solid #ffffff35;border-radius:12px;text-align:left;box-shadow:0 10px 24px #0003}
.yso-follow .follow-panel.is-open{display:block}
.yso-follow form{display:grid;gap:8px}
.yso-follow input[type=email]{width:100%;min-width:0;min-height:38px;border:1px solid #ffffff65;border-radius:7px;padding:8px 10px;font:inherit;font-size:.84rem;color:#183b56;background:#fff}
.yso-follow .follow-submit{min-height:36px;border:0;border-radius:7px;padding:7px 13px;background:#e7c879;color:#082d49;font:inherit;font-size:.82rem;font-weight:850;cursor:pointer}
.yso-follow button:disabled{opacity:.65;cursor:wait}
.yso-follow .follow-consent{display:flex;justify-content:flex-start;align-items:center;gap:6px;width:100%;font-size:.7rem;color:#e0edf5;line-height:1.35}
.yso-follow .follow-consent input{width:13px;height:13px;margin:0;flex:0 0 auto}
.yso-follow .follow-status{min-height:1.2em;margin:7px 0 0;font-size:.72rem;color:#d9ffe9}
.yso-follow .follow-honey{position:absolute;left:-10000px;width:1px;height:1px;overflow:hidden}
@media(max-width:760px){footer .foot{display:flex;flex-direction:column;align-items:center;gap:18px}.yso-follow{order:2}.yso-follow .follow-panel{margin-left:auto;margin-right:auto}}
`;
document.head.append(styles);

const section = document.createElement("section");
section.className = "yso-follow";
section.id = "follow-yso";
section.setAttribute("aria-labelledby", "follow-yso-title");
section.innerHTML = `
  <div class="yso-follow-inner">
    <h2 id="follow-yso-title">Stay connected with YSO</h2>
    <p>Get announcements and community updates by email.</p>
    <button class="follow-toggle" id="ysoFollowToggle" type="button" aria-expanded="false" aria-controls="ysoFollowPanel">Follow Us</button>
    <div class="follow-panel" id="ysoFollowPanel">
      <form id="ysoFollowForm">
        <label class="follow-honey" aria-hidden="true">Leave this field empty<input name="website" tabindex="-1" autocomplete="off"></label>
        <input type="email" name="email" autocomplete="email" placeholder="Enter your email address" aria-label="Email address" required maxlength="254">
        <label class="follow-consent"><input type="checkbox" name="consent" required> I agree to receive YSO email updates.</label>
        <button class="follow-submit" type="submit">Submit</button>
      </form>
      <p class="follow-status" id="ysoFollowStatus" role="status" aria-live="polite"></p>
    </div>
  </div>`;

const footer = document.querySelector("footer");
const footerContent = footer?.querySelector(".foot");
const homeContent = document.querySelector(".hero .content");
if (footerContent) {
  const footerChildren = [...footerContent.children];
  footerContent.insertBefore(section, footerChildren[1] || null);
} else if (footer) footer.append(section);
else if (homeContent) homeContent.append(section);
else document.body.append(section);

const toggle = document.getElementById("ysoFollowToggle");
const panel = document.getElementById("ysoFollowPanel");
toggle?.addEventListener("click", () => {
  const open = !panel.classList.contains("is-open");
  panel.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.textContent = open ? "Close" : "Follow Us";
  if (open) panel.querySelector('input[type="email"]')?.focus();
});

const form = document.getElementById("ysoFollowForm");
form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const status = document.getElementById("ysoFollowStatus");
  const button = form.querySelector("button[type=submit]");
  const email = String(new FormData(form).get("email") || "").trim().toLowerCase();
  if (new FormData(form).get("website")) return;
  if (!form.reportValidity()) return;
  button.disabled = true;
  button.textContent = "Submitting…";
  status.textContent = "";
  try {
    const { error } = await yso.from("followers").insert({ email });
    if (error?.code === "23505") {
      status.textContent = "This email is already following YSO. Thank you for your support!";
      status.style.color = "#ffe7a6";
    } else if (error) throw error;
    else {
      form.reset();
      const { data: welcome, error: welcomeError } = await yso.functions.invoke("yso-welcome-email", { body: { email } });
      if (welcomeError || !welcome?.success) {
        console.warn("YSO welcome email was not confirmed:", welcomeError || welcome);
        status.textContent = "Thank you for following YSO! Your subscription is saved. Your welcome email may take a little longer.";
        status.style.color = "#ffe7a6";
      } else {
        status.textContent = "Thank you for following YSO! Your welcome email is on its way.";
        status.style.color = "#d9ffe9";
      }
    }
  } catch (error) {
    console.error("YSO follow signup:", error);
    status.textContent = "We couldn't complete your signup right now. Please try again later.";
    status.style.color = "#ffe0e0";
  } finally {
    button.disabled = false;
    button.textContent = "Submit";
  }
});
