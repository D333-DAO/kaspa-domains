
-- 1. Create balances table
CREATE TABLE public.balances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  amount numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Enable RLS
ALTER TABLE public.balances ENABLE ROW LEVEL SECURITY;

-- 3. Users can only read their own balance
CREATE POLICY "Users can read own balance"
  ON public.balances FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- No INSERT/UPDATE/DELETE policies for users — only server-side functions can modify

-- 4. Security definer function to adjust balance (server-side only)
CREATE OR REPLACE FUNCTION public.adjust_balance(_user_id uuid, _delta numeric)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_amount numeric;
BEGIN
  INSERT INTO public.balances (user_id, amount)
  VALUES (_user_id, GREATEST(0, _delta))
  ON CONFLICT (user_id)
  DO UPDATE SET amount = GREATEST(0, balances.amount + _delta), updated_at = now()
  RETURNING amount INTO new_amount;
  RETURN new_amount;
END;
$$;

-- 5. Migrate existing balance data
INSERT INTO public.balances (user_id, amount)
SELECT user_id, COALESCE(balance, 0) FROM public.profiles
ON CONFLICT (user_id) DO NOTHING;

-- 6. Drop balance column from profiles
ALTER TABLE public.profiles DROP COLUMN balance;

-- 7. Add updated_at trigger for balances
CREATE TRIGGER update_balances_updated_at
  BEFORE UPDATE ON public.balances
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
