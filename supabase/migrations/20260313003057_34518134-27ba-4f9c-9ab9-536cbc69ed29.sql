
REVOKE EXECUTE ON FUNCTION public.adjust_balance(uuid, numeric) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.adjust_balance(uuid, numeric) FROM anon;
REVOKE EXECUTE ON FUNCTION public.adjust_balance(uuid, numeric) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.adjust_balance(uuid, numeric) TO service_role;
