# Niceplace

Build and publish pages on your Niceplace site from your AI assistant: your own HTML, CSS and JavaScript, with your real courses, offers and communities; manage your products, prices, coupons and sales paid in installments; build and run your courses, from your videos to the exams and the Guide; and build automations that run on your sales, sign-ups and courses, with your approval for what reaches your students or your buyers' money.

In Claude, add it from the plugin directory. In Claude Code you can also install it with:

```
/plugin install niceplace --marketplace niceplace-app/niceplace-plugins
```

Install it, connect your Niceplace account once (you sign in and allow access to your sites), and ask your assistant for a page. It reads your site's guide and data, uploads the page as a draft, shows you desktop and phone screenshots and a preview link you can open on your phone, and publishes when you say so. Pages run your own code; Niceplace keeps your students' sessions out of its reach. If you manage several Niceplace sites, the same connection works on all of them.

It also prepares your products, prices and coupons, and can put them on sale when you ask; every change is recorded in your admin and summed up for you by email. It shows your sales paid in installments, and every change to them (recording a payment, charging, rescheduling or canceling installments) waits for your approval in your admin. It never changes your payment methods or refunds a buyer on its own: a refund step in an automation needs your explicit confirmation. It builds automations as drafts, tests them without moving money and turns them on only when you ask; one that moves money always waits for your approval. In your admin, under «Conexiones con IA», you see what each app did and can ask that nothing goes live without your approval.

## What it runs and sends

- **Niceplace's MCP server** (https://mcp.niceplace.app/mcp): every action goes through it with the access you granted when you connected. It receives the pages, files, products, coupons, courses and automations your assistant creates, and answers with your site's pages, courses, offers, communities, products, coupons, sales paid in installments and automations.
- **Local preview** (`skills/build-site/scripts/np-dev.mjs`, only when your assistant can run code on your computer): a small Node.js server with no dependencies that shows the site folder you are editing at http://localhost:2323. It only answers your own computer, and it reads your site's public data (courses, offers, the page script) from your Niceplace site address, without cookies or credentials. It uploads nothing: your assistant sends the changes through the MCP server when you say so.
- Nothing else: no analytics, no other services.

How it works: https://niceplace.app/en/docs/ai-connections. Privacy: https://niceplace.app/en/legal/privacy. Terms: https://niceplace.app/en/legal/terms. Support: info@niceplace.app.
