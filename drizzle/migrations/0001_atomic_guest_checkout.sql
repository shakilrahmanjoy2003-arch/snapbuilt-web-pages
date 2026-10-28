CREATE FUNCTION public.create_pizza_order(request_id uuid, token_hash text, order_details jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ DECLARE saved public.pizza_orders; received timestamptz := now(); BEGIN
SELECT * INTO saved FROM public.pizza_orders WHERE id = request_id;
IF FOUND THEN
IF saved.receipt_token_hash <> token_hash THEN RAISE EXCEPTION 'Invalid request'; END IF;
RETURN jsonb_build_object('id',saved.id,'orderNumber',saved.order_number,'date',saved.created_at,'status','Order Received');
END IF;
INSERT INTO public.pizza_orders(id,receipt_token_hash,order_number,details) VALUES(request_id,token_hash,'PD-'||upper(substr(replace(request_id::text,'-',''),1,12)),order_details) RETURNING * INTO saved;
INSERT INTO public.order_progress(id,order_type,status,history,estimated_at) VALUES(saved.id,order_details->>'orderType','Order Received',jsonb_build_array(jsonb_build_object('status','Order Received','time',received)),received + CASE WHEN order_details->>'orderType' = 'Delivery' THEN interval '45 minutes' ELSE interval '25 minutes' END);
RETURN jsonb_build_object('id',saved.id,'orderNumber',saved.order_number,'date',saved.created_at,'status','Order Received');
END $$;
REVOKE ALL ON FUNCTION public.create_pizza_order(uuid,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.create_pizza_order(uuid,text,jsonb) TO service_role;