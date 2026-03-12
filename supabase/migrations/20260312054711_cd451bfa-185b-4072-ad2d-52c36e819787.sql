
DO $$
DECLARE
  mock_owners uuid[] := ARRAY[
    'a0000000-0000-0000-0000-000000000001'::uuid,
    'a0000000-0000-0000-0000-000000000002'::uuid,
    'a0000000-0000-0000-0000-000000000003'::uuid,
    'a0000000-0000-0000-0000-000000000004'::uuid,
    'a0000000-0000-0000-0000-000000000005'::uuid,
    'a0000000-0000-0000-0000-000000000006'::uuid,
    'a0000000-0000-0000-0000-000000000007'::uuid,
    'a0000000-0000-0000-0000-000000000008'::uuid
  ];
  d record;
BEGIN
  INSERT INTO public.domains (name, owner_id, category, length, registered_at) VALUES
    ('protocol.kas', mock_owners[1], 'Premium', 8, '2025-11-15'),
    ('defi.kas', mock_owners[2], 'Premium', 4, '2025-10-01'),
    ('wallet.kas', mock_owners[3], 'Dictionary', 6, '2025-12-01'),
    ('pay.kas', mock_owners[4], 'Short', 3, '2025-09-01'),
    ('nft.kas', mock_owners[5], 'Crypto', 3, '2025-08-01'),
    ('moon.kas', mock_owners[6], 'Brandable', 4, '2025-11-01'),
    ('1000.kas', mock_owners[7], 'Numbers', 4, '2025-10-15'),
    ('exchange.kas', mock_owners[8], 'Dictionary', 8, '2025-09-15'),
    ('dao.kas', mock_owners[1], 'Crypto', 3, '2025-07-01'),
    ('kaspa.kas', mock_owners[2], 'Premium', 5, '2025-06-01'),
    ('speed.kas', mock_owners[3], 'Brandable', 5, '2025-11-20'),
    ('42.kas', mock_owners[4], 'Numbers', 2, '2025-08-15'),
    ('block.kas', mock_owners[5], 'Dictionary', 5, '2025-10-20'),
    ('hash.kas', mock_owners[6], 'Crypto', 4, '2025-09-20'),
    ('node.kas', mock_owners[7], 'Crypto', 4, '2025-11-10'),
    ('trade.kas', mock_owners[8], 'Dictionary', 5, '2025-08-20'),
    ('7.kas', mock_owners[1], 'Numbers', 1, '2025-06-15'),
    ('mint.kas', mock_owners[2], 'Crypto', 4, '2025-10-25'),
    ('alpha.kas', mock_owners[3], 'Brandable', 5, '2025-11-25'),
    ('stake.kas', mock_owners[4], 'Crypto', 5, '2025-09-10'),
    ('vault.kas', mock_owners[5], 'Dictionary', 5, '2025-10-01'),
    ('zen.kas', mock_owners[6], 'Short', 3, '2025-07-15'),
    ('pixel.kas', mock_owners[7], 'Brandable', 5, '2025-11-30'),
    ('gas.kas', mock_owners[8], 'Short', 3, '2025-07-20'),
    ('chain.kas', mock_owners[1], 'Crypto', 5, '2025-09-25'),
    ('echo.kas', mock_owners[2], 'Brandable', 4, '2025-11-15'),
    ('999.kas', mock_owners[3], 'Numbers', 3, '2025-10-10'),
    ('core.kas', mock_owners[4], 'Dictionary', 4, '2025-08-25'),
    ('flux.kas', mock_owners[5], 'Brandable', 4, '2025-11-05'),
    ('bit.kas', mock_owners[6], 'Short', 3, '2025-07-10'),
    ('swap.kas', mock_owners[7], 'Crypto', 4, '2025-10-05'),
    ('nova.kas', mock_owners[8], 'Brandable', 4, '2025-11-28'),
    ('data.kas', mock_owners[1], 'Dictionary', 4, '2025-09-05'),
    ('88.kas', mock_owners[2], 'Numbers', 2, '2025-06-20'),
    ('send.kas', mock_owners[3], 'Dictionary', 4, '2025-10-30'),
    ('ape.kas', mock_owners[4], 'Short', 3, '2025-08-10'),
    ('link.kas', mock_owners[5], 'Dictionary', 4, '2025-10-15'),
    ('pulse.kas', mock_owners[6], 'Brandable', 5, '2025-11-22'),
    ('pool.kas', mock_owners[7], 'Crypto', 4, '2025-09-15'),
    ('fire.kas', mock_owners[8], 'Brandable', 4, '2025-11-18');

  FOR d IN SELECT id, name, owner_id FROM public.domains LOOP
    INSERT INTO public.listings (domain_id, seller_id, price, is_auction, highest_bid, bids_count, views, featured, listed_at, active)
    VALUES (
      d.id, d.owner_id,
      CASE d.name
        WHEN 'protocol.kas' THEN 15000 WHEN 'defi.kas' THEN 25000 WHEN 'wallet.kas' THEN 18500
        WHEN 'pay.kas' THEN 32000 WHEN 'nft.kas' THEN 28000 WHEN 'moon.kas' THEN 8500
        WHEN '1000.kas' THEN 5150 WHEN 'exchange.kas' THEN 12000 WHEN 'dao.kas' THEN 20000
        WHEN 'kaspa.kas' THEN 100000 WHEN 'speed.kas' THEN 9800 WHEN '42.kas' THEN 45000
        WHEN 'block.kas' THEN 14200 WHEN 'hash.kas' THEN 11000 WHEN 'node.kas' THEN 16500
        WHEN 'trade.kas' THEN 19000 WHEN '7.kas' THEN 85000 WHEN 'mint.kas' THEN 13500
        WHEN 'alpha.kas' THEN 7200 WHEN 'stake.kas' THEN 21000 WHEN 'vault.kas' THEN 17000
        WHEN 'zen.kas' THEN 24000 WHEN 'pixel.kas' THEN 6800 WHEN 'gas.kas' THEN 29000
        WHEN 'chain.kas' THEN 15500 WHEN 'echo.kas' THEN 8900 WHEN '999.kas' THEN 12500
        WHEN 'core.kas' THEN 22000 WHEN 'flux.kas' THEN 10200 WHEN 'bit.kas' THEN 35000
        WHEN 'swap.kas' THEN 16000 WHEN 'nova.kas' THEN 7600 WHEN 'data.kas' THEN 20000
        WHEN '88.kas' THEN 55000 WHEN 'send.kas' THEN 14800 WHEN 'ape.kas' THEN 18000
        WHEN 'link.kas' THEN 13000 WHEN 'pulse.kas' THEN 9200 WHEN 'pool.kas' THEN 17500
        WHEN 'fire.kas' THEN 11500 ELSE 5000
      END,
      d.name IN ('defi.kas','nft.kas','dao.kas','42.kas','node.kas','7.kas','stake.kas','gas.kas','bit.kas','88.kas','pool.kas'),
      CASE d.name
        WHEN 'defi.kas' THEN 22000 WHEN 'nft.kas' THEN 26500 WHEN 'dao.kas' THEN 19000
        WHEN '42.kas' THEN 43000 WHEN 'node.kas' THEN 15800 WHEN '7.kas' THEN 82000
        WHEN 'stake.kas' THEN 20500 WHEN 'gas.kas' THEN 27500 WHEN 'bit.kas' THEN 33500
        WHEN '88.kas' THEN 53000 WHEN 'pool.kas' THEN 16800 ELSE NULL
      END,
      CASE d.name
        WHEN 'defi.kas' THEN 7 WHEN 'nft.kas' THEN 12 WHEN 'dao.kas' THEN 5
        WHEN '42.kas' THEN 9 WHEN 'node.kas' THEN 4 WHEN '7.kas' THEN 15
        WHEN 'stake.kas' THEN 6 WHEN 'gas.kas' THEN 8 WHEN 'bit.kas' THEN 11
        WHEN '88.kas' THEN 14 WHEN 'pool.kas' THEN 3 ELSE 0
      END,
      CASE d.name
        WHEN 'protocol.kas' THEN 1243 WHEN 'defi.kas' THEN 3891 WHEN 'wallet.kas' THEN 2104
        WHEN 'pay.kas' THEN 5672 WHEN 'nft.kas' THEN 4210 WHEN 'moon.kas' THEN 987
        WHEN '1000.kas' THEN 432 WHEN 'exchange.kas' THEN 1567 WHEN 'dao.kas' THEN 2890
        WHEN 'kaspa.kas' THEN 12450 WHEN 'speed.kas' THEN 876 WHEN '42.kas' THEN 6780
        WHEN 'block.kas' THEN 1890 WHEN 'hash.kas' THEN 2340 WHEN 'node.kas' THEN 1760
        WHEN 'trade.kas' THEN 3120 WHEN '7.kas' THEN 9450 WHEN 'mint.kas' THEN 1430
        WHEN 'alpha.kas' THEN 654 WHEN 'stake.kas' THEN 2780 WHEN 'vault.kas' THEN 1980
        WHEN 'zen.kas' THEN 3540 WHEN 'pixel.kas' THEN 320 WHEN 'gas.kas' THEN 4120
        WHEN 'chain.kas' THEN 1650 WHEN 'echo.kas' THEN 890 WHEN '999.kas' THEN 1120
        WHEN 'core.kas' THEN 2650 WHEN 'flux.kas' THEN 890 WHEN 'bit.kas' THEN 5890
        WHEN 'swap.kas' THEN 1540 WHEN 'nova.kas' THEN 510 WHEN 'data.kas' THEN 2430
        WHEN '88.kas' THEN 7890 WHEN 'send.kas' THEN 1350 WHEN 'ape.kas' THEN 2100
        WHEN 'link.kas' THEN 1100 WHEN 'pulse.kas' THEN 670 WHEN 'pool.kas' THEN 1920
        WHEN 'fire.kas' THEN 840 ELSE 0
      END,
      d.name IN ('protocol.kas','defi.kas','wallet.kas','dao.kas','kaspa.kas','7.kas','bit.kas'),
      CASE d.name
        WHEN 'protocol.kas' THEN '2026-03-01' WHEN 'defi.kas' THEN '2026-02-20' WHEN 'wallet.kas' THEN '2026-03-05'
        WHEN 'pay.kas' THEN '2026-01-15' WHEN 'nft.kas' THEN '2026-02-28' WHEN 'moon.kas' THEN '2026-03-08'
        WHEN '1000.kas' THEN '2026-03-10' WHEN 'exchange.kas' THEN '2026-03-02' WHEN 'dao.kas' THEN '2026-02-15'
        WHEN 'kaspa.kas' THEN '2026-01-01' WHEN 'speed.kas' THEN '2026-03-07' WHEN '42.kas' THEN '2026-02-10'
        WHEN 'block.kas' THEN '2026-03-06' WHEN 'hash.kas' THEN '2026-02-25' WHEN 'node.kas' THEN '2026-03-03'
        WHEN 'trade.kas' THEN '2026-02-18' WHEN '7.kas' THEN '2026-01-20' WHEN 'mint.kas' THEN '2026-03-04'
        WHEN 'alpha.kas' THEN '2026-03-09' WHEN 'stake.kas' THEN '2026-02-22' WHEN 'vault.kas' THEN '2026-03-01'
        WHEN 'zen.kas' THEN '2026-02-14' WHEN 'pixel.kas' THEN '2026-03-11' WHEN 'gas.kas' THEN '2026-02-08'
        WHEN 'chain.kas' THEN '2026-03-02' WHEN 'echo.kas' THEN '2026-03-07' WHEN '999.kas' THEN '2026-03-05'
        WHEN 'core.kas' THEN '2026-02-12' WHEN 'flux.kas' THEN '2026-03-08' WHEN 'bit.kas' THEN '2026-01-28'
        WHEN 'swap.kas' THEN '2026-03-03' WHEN 'nova.kas' THEN '2026-03-10' WHEN 'data.kas' THEN '2026-02-19'
        WHEN '88.kas' THEN '2026-01-10' WHEN 'send.kas' THEN '2026-03-04' WHEN 'ape.kas' THEN '2026-02-26'
        WHEN 'link.kas' THEN '2026-03-06' WHEN 'pulse.kas' THEN '2026-03-09' WHEN 'pool.kas' THEN '2026-02-28'
        WHEN 'fire.kas' THEN '2026-03-07' ELSE now()
      END,
      true
    );
  END LOOP;
END $$;
