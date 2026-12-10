-- Loads his real payout certificates into the database (run once, after schema.sql).
-- The images are served by the site itself from /public/certificates.
insert into public.payouts (firm, amount, payout_date, account_size, image_url, note, lifetime) values
  ('My Funded Futures', 26586.90, '2026-12-10', 'All accounts', '/certificates/mff-lifetime-2026-12-10.webp', 'Lifetime payout certificate: all payouts across his My Funded Futures simulated accounts, Feb 11 – Dec 10, 2026.', true),
  ('Lucid Trading',      2948.00, '2026-10-28', 'Funded',      '/certificates/lucid-2026-10-28.webp', null, false),
  ('Lucid Trading',      1891.00, '2026-07-13', 'Funded',      '/certificates/lucid-2026-07-13.webp', null, false),
  ('My Funded Futures',  2127.50, '2026-04-03', 'Rapid 25K',   '/certificates/mff-rapid25k-2026-04-03-c8wa.webp', 'Certificate # C8wa', false),
  ('My Funded Futures',   969.00, '2026-04-02', 'Rapid 25K',   '/certificates/mff-rapid25k-2026-04-02-c8cx.webp', 'Certificate # C8CX', false),
  ('My Funded Futures',  1967.68, '2026-02-11', 'Flex 50K',    '/certificates/mff-flex50k-2026-02-11-chvi.webp', 'Certificate # Chvi', false),
  ('My Funded Futures',  3000.00, '2025-12-23', '50K',         '/certificates/mff-2025-12-23-ckxi.webp', 'Certificate # CKXI', false),
  ('My Funded Futures',  3000.00, '2025-12-23', '50K',         '/certificates/mff-2025-12-23-ckyf.webp', 'Certificate # CKYF', false),
  ('My Funded Futures',  3000.00, '2025-12-23', '50K',         '/certificates/mff-2025-12-23-ckxv.webp', 'Certificate # CKXV', false),
  ('My Funded Futures',  3000.00, '2025-12-23', '50K',         '/certificates/mff-2025-12-23-ckw4.webp', 'Certificate # CKW4', false),
  ('My Funded Futures',  3000.00, '2025-12-23', '50K',         '/certificates/mff-2025-12-23-ckyl.webp', 'Certificate # CKYL', false),
  ('MyFundedStudio',      718.00, null,         'Studio 5K',   '/certificates/mff-studio-003.webp', 'Studio #003: paid in 8 trades, 38.6 min from purchase to payout request.', false),
  ('MyFundedStudio',      545.20, null,         'Studio 10K',  '/certificates/mff-studio-001.webp', 'Studio #001: paid in 9 trades, 3.4 hrs from purchase to payout request.', false);
