DROP POLICY IF EXISTS public_status_only ON public.order_progress;
CREATE POLICY staff_order_progress ON public.order_progress FOR SELECT TO authenticated USING (public.is_staff());
REVOKE SELECT ON public.order_progress FROM anon;
DROP POLICY IF EXISTS menu_photo_read ON storage.objects;