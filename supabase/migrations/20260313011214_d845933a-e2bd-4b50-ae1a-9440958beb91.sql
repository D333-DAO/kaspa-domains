
CREATE OR REPLACE FUNCTION public.guard_offer_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.amount     <> OLD.amount     THEN RAISE EXCEPTION 'amount is immutable'; END IF;
  IF NEW.offerer_id <> OLD.offerer_id THEN RAISE EXCEPTION 'offerer_id is immutable'; END IF;
  IF NEW.domain_id  <> OLD.domain_id  THEN RAISE EXCEPTION 'domain_id is immutable'; END IF;
  IF NEW.listing_id <> OLD.listing_id THEN RAISE EXCEPTION 'listing_id is immutable'; END IF;
  IF NEW.currency   <> OLD.currency   THEN RAISE EXCEPTION 'currency is immutable'; END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER enforce_offer_immutability
  BEFORE UPDATE ON public.offers
  FOR EACH ROW EXECUTE FUNCTION public.guard_offer_update();
