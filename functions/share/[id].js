// Share-page presentation: show the post photos before the announcement text.
const SUPABASE_URL = "https://jreplsddaliwvrebkdwc.supabase.co";
const SUPABASE_KEY = "sb_publishable_XzWuGkbwUjkILad3B2kaGg_bs6_4yYB";

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function jsonHeaders(schema = "yso") {
  return {
    apikey: SUPABASE_KEY,
    "Accept-Profile": schema,
    "Content-Profile": schema,
    Accept: "application/json"
  };
}

async function getRows(table, query) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, {
    headers: jsonHeaders(),
    cf: { cacheTtl: 120, cacheEverything: true }
  });
  if (!response.ok) throw new Error(`Unable to load shared post (${response.status})`);
  return response.json();
}

export async function onRequest({ params, request }) {
  const id = String(params.id || "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    return new Response("Post not found", { status: 404 });
  }

  try {
    const [contentRows, galleryRows] = await Promise.all([
      getRows("content", new URLSearchParams({
        select: "id,content_type,title,summary,body,image_url,published_at,event_start,location,slug",
        id: `eq.${id}`,
        status: "eq.published",
        limit: "1"
      })),
      getRows("gallery", new URLSearchParams({
        select: "image_url,caption,alt_text,media_type,sort_order,created_at",
        post_id: `eq.${id}`,
        is_published: "eq.true",
        order: "sort_order.asc,created_at.asc"
      }))
    ]);

    const post = contentRows[0] || null;
    const photos = (galleryRows || []).filter(item => item.image_url);
    if (!post && !photos.length) return new Response("Post not found", { status: 404 });

    const title = post?.title || photos[0]?.caption || "YSO community post";
    const description = post?.summary || post?.body || photos[0]?.alt_text ||
      "A moment from the Yap Student Organization at the College of Micronesia–FSM.";
    const image = photos.find(item => item.media_type !== "video")?.image_url || post?.image_url || photos[0]?.image_url || "";
    const canonical = new URL(`/share/${id}`, request.url).href;
    const media = [...photos];
    if (post?.image_url && !media.some(item => item.image_url === post.image_url)) {
      media.unshift({ image_url: post.image_url, caption: title, alt_text: title, media_type: "image" });
    }
    const galleryHtml = media.map((item, index) => {
      const src = escapeHtml(item.image_url);
      const alt = escapeHtml(item.alt_text || item.caption || title);
      return item.media_type === "video"
        ? `<video controls playsinline preload="metadata" src="${src}" aria-label="${alt}"></video>`
        : `<img src="${src}" alt="${alt}" loading="${index > 1 ? "lazy" : "eager"}">`;
    }).join("");
    const dateValue = post?.published_at || post?.event_start || photos[0]?.created_at;
    const date = dateValue ? new Date(dateValue).toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }) : "";
    const meta = [date, post?.location].filter(Boolean).map(escapeHtml).join(" · ");
    const body = post?.body ? `<p class="body">${escapeHtml(post.body).replace(/\n/g, "<br>")}</p>` : "";
    const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#082d49">
<title>${escapeHtml(title)} | Yap Student Organization</title>
<meta name="description" content="${escapeHtml(description.slice(0, 300))}">
<link rel="canonical" href="${escapeHtml(canonical)}">
<meta property="og:type" content="article"><meta property="og:site_name" content="Yap Student Organization">
<meta property="og:url" content="${escapeHtml(canonical)}">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description.slice(0, 300))}">
${image ? `<meta property="og:image" content="${escapeHtml(image)}"><meta property="og:image:secure_url" content="${escapeHtml(image)}"><meta property="og:image:alt" content="${escapeHtml(title)}">` : ""}
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(title)}">
<meta name="twitter:description" content="${escapeHtml(description.slice(0, 300))}">
${image ? `<meta name="twitter:image" content="${escapeHtml(image)}">` : ""}
<style>
:root{color-scheme:light;--navy:#082d49;--ocean:#126da7;--sand:#e7c879;--ink:#183b56;--muted:#637f94;--paper:#f2f8fd;--line:#d8eaf7}
*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.7 system-ui,-apple-system,"Segoe UI",sans-serif}
header{background:var(--navy);color:#fff;padding:18px max(4%,calc((100% - 900px)/2));font-weight:850;letter-spacing:.05em}
main{width:min(900px,92%);margin:34px auto 64px}.back{display:inline-block;color:var(--ocean);font-weight:800;text-decoration:none;margin-bottom:18px}
article{background:#fff;border:1px solid var(--line);border-radius:18px;padding:clamp(20px,5vw,42px);box-shadow:0 16px 40px #082d4912}
.kicker{color:var(--ocean);font-size:.78rem;font-weight:850;letter-spacing:.13em;text-transform:uppercase}
h1{color:var(--navy);font-size:clamp(2rem,5vw,3.2rem);line-height:1.12;margin:10px 0}
.meta{color:var(--muted);font-size:.9rem;margin-bottom:20px}.summary{font-size:1.1rem;font-weight:650;color:#426178}
.photos{display:grid;gap:12px;margin:20px 0}.photos img,.photos video{display:block;width:100%;max-height:620px;object-fit:contain;border-radius:12px;background:#071f2b}
.body{white-space:pre-wrap;overflow-wrap:anywhere}.share{display:inline-flex;margin:16px 0;padding:10px 16px;border-radius:999px;background:var(--sand);color:var(--navy);font-weight:800;text-decoration:none}
footer{text-align:center;color:var(--muted);font-size:.85rem;padding:22px}
</style></head><body>
<header>YAP STUDENT ORGANIZATION · COLLEGE OF MICRONESIA–FSM</header>
<main><a class="back" href="/discover.html">← Back to YSO</a><article>
<div class="kicker">YSO Community Post</div><h1>${escapeHtml(title)}</h1>
${meta ? `<div class="meta">${meta}</div>` : ""}
${galleryHtml ? `<div class="photos">${galleryHtml}</div>` : ""}
${post?.summary ? `<p class="summary">${escapeHtml(post.summary)}</p>` : ""}
${body}
<a class="share" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(canonical)}" target="_blank" rel="noopener">Share this post</a>
</article></main><footer>Lead today. Shape tomorrow. · YSO</footer>
</body></html>`;
    return new Response(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=120, s-maxage=600",
        "X-Content-Type-Options": "nosniff"
      }
    });
  } catch (error) {
    return new Response("This YSO post is temporarily unavailable.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
    });
  }
}
