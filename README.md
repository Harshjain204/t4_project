# NQ Trader Website

A website for a Nasdaq-100 futures prop firm trader. It has:

- **Payout certificates gallery**: filter by firm, lightbox, "Verify ↗" links
- **Auto stats dashboard**: total paid, payout count, largest and average payout, cumulative curve, breakdown by firm
- **Free education**: YouTube embeds plus directly uploaded clips, filterable by category
- **Socials hub**: only the platforms he fills in are shown
- **1-on-1 mentorship applications**: saved to the database and managed in the admin
- **Two switchable themes**: ▮ Terminal (neon) and ◆ Luxury (black and gold). The visitor's choice is remembered.
- **NY session clock**: live RTH and CME Globex open/closed status, plus a countdown to the opening bell
- **Admin dashboard** at `/admin` for adding and editing everything without touching code

Stack: Next.js 14 · TypeScript · Tailwind · Supabase (database, login, file storage) · Vercel.
All of these are free-tier friendly.

---

## 1. Run locally (demo mode)

```bash
npm install
npm run dev
```

Open http://localhost:3000. With no Supabase keys, the site runs in **demo mode** with placeholder data.

## 2. Set up Supabase (about 10 minutes)

1. Create a free project at https://supabase.com.
2. **SQL Editor → New query**: paste all of `supabase/schema.sql` and click **Run**.
   This creates the tables, the security rules (RLS) and a public `media` storage bucket.
3. **Authentication → Providers → Email**: turn **off** "Allow new users to sign up".
   Only you should be able to log in.
4. **Authentication → Users → Add user**: create the trader's login (email and a strong password, with "Auto confirm" on).
5. Back in the **SQL Editor**, make that user an admin:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'TRADER_EMAIL_HERE';
   ```
6. **Project Settings → API**: copy the Project URL and the `anon` public key into `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   ```
   The anon key is safe to expose, because the database security rules decide what it can do.
   **Never** put the `service_role` key in this project.

## 3. Deploy to Vercel

1. Push this folder to a GitHub repo.
2. In Vercel, choose **New Project**, import the repo, and add the two environment variables above.
3. Deploy. Add a custom domain under **Settings → Domains**.

## 4. Day-to-day use (for the trader)

Go to **yoursite.com/admin** and sign in.

| Tab | What it does |
|---|---|
| Mentorship Requests | New applications. Set the status (new, contacted, accepted, declined), keep private notes, click the email address to reply. |
| Payouts | Add firm, amount, date, account size, certificate screenshot and an optional verification link. The stats update automatically. |
| Videos | Paste a YouTube link (recommended), or upload a short clip (50MB max on the Supabase free tier). |
| Profile & Socials | Name, tagline, bio, funded account count, and social links. Leave a field empty to hide it. |

Changes appear on the public site within about 30 seconds.

## Notes and limits

- **Video uploads**: the Supabase free tier gives 1GB of storage and 5GB of bandwidth per month. Long videos belong on YouTube, and the uploader is for short clips.
- **Mentorship notifications**: requests are only stored in the dashboard, with no email alert. Supabase Database Webhooks or a Telegram bot could be added later.
- **Spam**: the form has a honeypot field, server-side validation, database length limits and a basic rate limit. If spam becomes a problem, add Cloudflare Turnstile.
- **Win rate and trade log**: these aren't included, because the stats are calculated from payouts only. A trade log table could be added later if wanted.
- The candlestick art in the hero is **decorative**, not market data.
- Keep the risk disclosure in the footer. Showing payouts and selling mentorship is marketing, and the disclaimer is standard practice. It is not legal advice, so have it reviewed if needed.
