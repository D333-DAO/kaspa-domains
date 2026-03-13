
-- 1. Enforce name format: lowercase alphanumeric + .kas suffix
ALTER TABLE public.domains
  ADD CONSTRAINT domain_name_format
  CHECK (name ~ '^[a-z0-9]+\.kas$');

-- 2. Server-side trigger to compute length and category, ignoring client values
CREATE OR REPLACE FUNCTION public.compute_domain_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
DECLARE
  base_name TEXT;
BEGIN
  base_name := replace(NEW.name, '.kas', '');
  NEW.length := char_length(base_name);
  
  -- Compute category server-side
  IF base_name ~ '^\d+$' THEN
    NEW.category := 'Numbers';
  ELSIF char_length(base_name) <= 3 THEN
    NEW.category := 'Short';
  ELSIF char_length(base_name) <= 4 THEN
    NEW.category := 'Brandable';
  ELSE
    NEW.category := 'Dictionary';
  END IF;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_domain_fields
  BEFORE INSERT OR UPDATE ON public.domains
  FOR EACH ROW EXECUTE FUNCTION public.compute_domain_fields();
