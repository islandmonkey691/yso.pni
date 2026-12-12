import { createClient } from "https://esm.sh/@supabase/supabase-js@2.120.0";

const yso = createClient(
  "https://jreplsddaliwvrebkdwc.supabase.co",
  "sb_publishable_XzWuGkbwUjkILad3B2kaGg_bs6_4yYB",
  { db: { schema: "yso" } }
);

const styles = document.createElement("style");
styles.textContent = `
.yso-follow{background:linear-gradient(125deg,#082d49,#126da7 68%,#238b86);color:#fff;padding:30px 22px;margin:28px auto;border-radius:20px;width:min(1160px,92%);box-shadow:0 14px 36px #082d4920}
.yso-follow-inner{max-width:780px;margin:auto;text-align:center}
.yso-follow h2{color:#fff;margin:0 0 8px;font-size:clamp(1.5rem,4vw,2.2rem)}
.yso-follow p{color:#e7f3ff;margin:0 auto 18px;line-height:1.55}
.yso-follow form{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.yso-follow input[type=email]{flex:1 1 250px;min-width:0;max-width:420px;min-height:48px;border:1px solid #ffffff80;border-radius:999px;padding:12px 17px;font:inherit;color:#183b56;background:#fff}
.yso-follow button{min-height:48px;border:0;border-radius:999px;padding:12px 22px;background:#e7c879;color:#082d49;font:inherit;font-weight:850;cursor:pointer}
.yso-follow button:disabled{opacity:.65;cursor:wait}
.yso-follow .follow-consent{display:flex;justify-content:center;align-items:center;gap:8px;width:100%;font-size:.82rem;color:#e7f3ff}
.yso-follow .follow-consent input{width:16px;height:16px}
.yso-follow .follow-status{min-height:1.5em;margin:12px 0 0;font-size:.9rem}
.yso-follow .follow-honey{position:absolute;left:-10000px;width:1px;height:1px;overflow:hidden}
@media(max-width:560px){.yso-follow{padding:25px 17px;margin:20px auto}.yso-follow form{flex-direction:column}.yso-follow input[type=email],.yso-follow button{width:100%;max-width:none}}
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

const followSlot = document.getElementById("follow-yso-slot");
const footer = document.querySelector("footer");
const homeContent = document.querySelector(".hero .content");
if (followSlot) followSlot.append(section);
else if (footer) footer.before(section);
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
