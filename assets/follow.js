import { createClient } from "https://esm.sh/@supabase/supabase-js@2.120.0";

const yso = createClient(
  "https://jreplsddaliwvrebkdwc.supabase.co",
  "sb_publishable_XzWuGkbwUjkILad3B2kaGg_bs6_4yYB",
  { db: { schema: "yso" } }
);

const styles = document.createElement("style");
styles.textContent = `
/* Compact Follow YSO signup centered inside the footer */
footer .foot{display:grid;grid-template-columns:1fr minmax(280px,1.15fr) 1fr;align-items:center;gap:24px}
.yso-follow{background:transparent;color:#fff;padding:0;margin:0;width:100%;max-width:440px;justify-self:center;box-shadow:none;border:0;border-radius:0}
.yso-follow-inner{max-width:440px;margin:auto;text-align:center}
.yso-follow h2{color:#fff;margin:0 0 4px;font-size:1.08rem;line-height:1.25}
.yso-follow p{color:#c8dce8;margin:0 auto 9px;font-size:.78rem;line-height:1.4}
.yso-follow form{display:flex;gap:6px;justify-content:center;align-items:center;flex-wrap:wrap}
.yso-follow input[type=email]{flex:1 1 150px;min-width:0;max-width:250px;min-height:36px;border:1px solid #ffffff65;border-radius:7px;padding:7px 10px;font:inherit;font-size:.82rem;color:#183b56;background:#fff}
.yso-follow button{min-height:36px;border:0;border-radius:7px;padding:7px 13px;background:#e7c879;color:#082d49;font:inherit;font-size:.82rem;font-weight:850;cursor:pointer}
.yso-follow button:disabled{opacity:.65;cursor:wait}
.yso-follow .follow-consent{display:flex;justify-content:center;align-items:center;gap:5px;width:100%;font-size:.7rem;color:#c8dce8}
.yso-follow .follow-consent input{width:13px;height:13px;margin:0}
.yso-follow .follow-status{min-height:1.2em;margin:5px 0 0;font-size:.72rem}
.yso-follow .follow-honey{position:absolute;left:-10000px;width:1px;height:1px;overflow:hidden}
@media(max-width:760px){footer .foot{display:flex;flex-direction:column;align-items:stretch;gap:18px}.yso-follow{order:2;max-width:100%}.yso-follow form{max-width:440px;margin:auto}}
@media(max-width:420px){.yso-follow form{flex-direction:column;align-items:stretch}.yso-follow input[type=email],.yso-follow button{width:100%;max-width:none}}
`;
document.head.append(styles);

const section = document.createElement("section");
section.className = "yso-follow";
section.id = "follow-yso";
section.setAttribute("aria-labelledby", "follow-yso-title");
section.innerHTML = `
  <div class="yso-follow-inner">
    <h2 id="follow-yso-title">Stay connected. Follow YSO.</h2>
    <p>Get YSO announcements, upcoming activities, and community updates delivered to your email.</p>
    <form id="ysoFollowForm">
      <label class="follow-honey" aria-hidden="true">Leave this field empty<input name="website" tabindex="-1" autocomplete="off"></label>
      <input type="email" name="email" autocomplete="email" placeholder="Enter your email address" aria-label="Email address" required maxlength="254">
      <label class="follow-consent"><input type="checkbox" name="consent" required> I agree to receive YSO email updates.</label>
      <button type="submit">Follow YSO</button>
    </form>
    <p class="follow-status" id="ysoFollowStatus" role="status" aria-live="polite"></p>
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
      status.textContent = "Thank you for following YSO! Your email has been added.";
      status.style.color = "#d9ffe9";
      form.reset();
    }
  } catch (error) {
    console.error("YSO follow signup:", error);
    status.textContent = "We couldn't complete your signup right now. Please try again later.";
    status.style.color = "#ffe0e0";
  } finally {
    button.disabled = false;
    button.textContent = "Follow YSO";
  }
});
