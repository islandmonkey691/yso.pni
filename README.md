# Yap Student Organization (YSO)

Public website for the Yap Student Organization.

## Pages
- `index.html` — Home
- `about.html` — About YSO
- `leadership.html` — Leadership
- `programs.html` — Programs
- `events.html` — Events and activities
- `updates.html` — News and updates
- `join.html` — Join YSO
- `contact.html` — Contact
- `faq.html` — Frequently asked questions
- `admin/index.html` — Private website management dashboard

## Deployment
This is a static HTML/CSS/JavaScript site. Cloudflare Pages is connected to this repository's `main` branch and publishes the repository root. No build command is required.

The YSO administrator area uses Supabase Auth and the `yso` schema. Keep administrator access restricted to approved accounts. Never commit service-role keys or other private credentials.

## Design
The public pages and admin workspace use a YSO identity with the COM-FSM Student Life management system's blue-and-white visual language, responsive navigation, and accessible layouts.


Cloudflare Pages production publishing is enabled for commits to `main`; preview deployments remain disabled.
