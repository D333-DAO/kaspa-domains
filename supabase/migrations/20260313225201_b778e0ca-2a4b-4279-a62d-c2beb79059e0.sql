-- Attach the guard_offer_update trigger that enforces immutability
-- The function already exists but was never attached
CREATE TRIGGER guard_offer_update_trigger
  BEFORE UPDATE ON public.offers
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_offer_update();

-- Also attach the guard_listing_update trigger
CREATE TRIGGER guard_listing_update_trigger
  BEFORE UPDATE ON public.listings
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_listing_update();

-- Attach updated_at triggers
CREATE TRIGGER set_updated_at_profiles
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER set_updated_at_offers
  BEFORE UPDATE ON public.offers
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER set_updated_at_listings
  BEFORE UPDATE ON public.listings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER set_updated_at_balances
  BEFORE UPDATE ON public.balances
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Attach compute_domain_fields trigger
CREATE TRIGGER compute_domain_fields_trigger
  BEFORE INSERT OR UPDATE ON public.domains
  FOR EACH ROW
  EXECUTE FUNCTION public.compute_domain_fields();