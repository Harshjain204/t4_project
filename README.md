# T4 Mindset Website

A website for a Nasdaq-100 futures prop firm trader. It has:

- **Brand hero**: the T4 Mindset banner with flickering lightning, and a headline total (e.g. "$100K+") he sets in the admin
- **Payout ticker**: a scrolling strip of his most recent payouts
- **Payout certificates**: a moving row of certificates (pauses on hover), a lightbox with ← → browsing, "Verify ↗" links, and a "Total paid out" figure calculated from his entries
- **Trade ideas**: NQ setups with entry, stop and target, a drawn position chart (or his own screenshot), and Win / Loss / Breakeven results in points and R. Shown on the homepage and at `/trade-ideas`
- **Free education**: YouTube embeds plus directly uploaded clips, filterable by category
- **Socials hub**: only the platforms he fills in are shown
- **1-on-1 mentorship applications**: saved to the database and managed in the admin
- **Admin dashboard** at `/admin` for adding and editing everything without touching code

Design: electric blue on black from the brand art, chrome lettering, JetBrains Mono for headings and numbers, Inter for body text.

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
6. *(Optional)* Run `supabase/seed-payouts.sql` the same way to load his 13 payout certificates that ship with the site.
7. **Project Settings → API**: copy the Project URL and the `anon` public key into `.env.local`:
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
| Payouts | Add firm, amount, date, account size, certificate screenshot and an optional verification link. "Total paid out" updates automatically. |
| Trade Ideas | Post a setup (direction, entry, stop, target, optional chart screenshot and notes). Change the result to Win, Loss or Breakeven from the list once it plays out. Leave the exit price empty if it hit the target or stop exactly. |
| Videos | Paste a YouTube link (recommended), or upload a short clip (50MB max on the Supabase free tier). |
| Profile & Socials | Name, headline total, tagline, bio and social links. Leave a social field empty to hide it. |

Changes appear on the public site within about 30 seconds.

## Notes and limits

- **Video uploads**: the Supabase free tier gives 1GB of storage and 5GB of bandwidth per month. Long videos belong on YouTube, and the uploader is for short clips.
- **Mentorship notifications**: requests are only stored in the dashboard, with no email alert. Supabase Database Webhooks or a Telegram bot could be added later.
- **Spam**: the form has a honeypot field, server-side validation, database length limits and a basic rate limit. If spam becomes a problem, add Cloudflare Turnstile.
- **Two different totals**: the big headline at the top (e.g. "$100K+") is typed in by hand, so it can include payouts he hasn't logged. "Total paid out" in the payouts section is calculated from the payouts he has entered.
- **Where Trade Ideas appear** is set in `src/lib/config.ts`: `"section"` (homepage, latest 6), `"page"` (only `/trade-ideas`) or `"both"` (latest 3 on the homepage plus a link to the page).
- The percentages and "SELL" in the banner image are part of the artwork, not market data.
- Keep the risk disclosure in the footer. Showing payouts and selling mentorship is marketing, and the disclaimer is standard practice. It is not legal advice, so have it reviewed if needed.
