CREATE OR REPLACE FUNCTION public.adjust_balance(_user_id uuid, _delta numeric)
 RETURNS numeric
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $$
DECLARE
  new_amount numeric;
BEGIN
  -- For negative deltas (deductions), atomically check and update
  IF _delta < 0 THEN
    UPDATE public.balances
    SET amount = amount + _delta, updated_at = now()
    WHERE user_id = _user_id AND amount + _delta >= 0
    RETURNING amount INTO new_amount;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'insufficient_funds';
    END IF;

    RETURN new_amount;
  END IF;

  -- For positive deltas (deposits), upsert as before
  INSERT INTO public.balances (user_id, amount)
  VALUES (_user_id, GREATEST(0, _delta))
  ON CONFLICT (user_id)
  DO UPDATE SET amount = balances.amount + _delta, updated_at = now()
  RETURNING amount INTO new_amount;

  RETURN new_amount;
END;
$$;