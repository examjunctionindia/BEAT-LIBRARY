create or replace function public.register_student_admission_full(
 p_full_name text,p_mobile_number text,p_auth_user_id uuid,p_auth_login_email text,
 p_plan_id uuid default null,p_start_date date default current_date,p_seat_id uuid default null,
 p_shift_id uuid default null,p_payment_amount numeric default 0,p_payment_method text default null
)
returns table(student_uuid uuid,student_id text,membership_uuid uuid,seat_assignment_uuid uuid,payment_uuid uuid)
language plpgsql security definer set search_path=public,pg_temp
as $$
declare v_id uuid;v_student_id text;v_mobile text;v_plan_name text;v_months integer;v_fee numeric(12,2);v_membership_id uuid;v_assignment_id uuid;v_payment_id uuid;v_expiry date;v_amount numeric(12,2);
begin
 v_mobile:=regexp_replace(coalesce(p_mobile_number,''),'[^0-9]','','g');
 if length(v_mobile)=12 and left(v_mobile,2)='91' then v_mobile:=right(v_mobile,10);end if;
 if v_mobile !~ '^[6-9][0-9]{9}$' then raise exception 'INVALID_MOBILE';end if;
 if length(trim(coalesce(p_full_name,'')))<2 or length(trim(p_full_name))>120 then raise exception 'INVALID_NAME';end if;
 if p_auth_user_id is null or p_auth_login_email is null then raise exception 'INVALID_AUTH_LINK';end if;
 if (p_seat_id is null) <> (p_shift_id is null) then raise exception 'SEAT_AND_SHIFT_REQUIRED_TOGETHER';end if;
 v_amount:=coalesce(p_payment_amount,0);
 if v_amount<0 then raise exception 'INVALID_PAYMENT_AMOUNT';end if;
 if v_amount>0 and (p_plan_id is null or p_payment_method is null or p_payment_method not in ('cash','upi','bank_transfer','other')) then raise exception 'PAYMENT_REQUIRES_PLAN_AND_METHOD';end if;
 perform pg_advisory_xact_lock(hashtextextended(v_mobile,0));
 if exists(select 1 from public.students where case when length(regexp_replace(coalesce(mobile_number,''),'[^0-9]','','g'))=12 and left(regexp_replace(coalesce(mobile_number,''),'[^0-9]','','g'),2)='91' then right(regexp_replace(coalesce(mobile_number,''),'[^0-9]','','g'),10) else regexp_replace(coalesce(mobile_number,''),'[^0-9]','','g') end=v_mobile) then raise exception 'MOBILE_ALREADY_REGISTERED';end if;
 if exists(select 1 from public.students where auth_user_id=p_auth_user_id or auth_login_email=p_auth_login_email) then raise exception 'AUTH_IDENTITY_ALREADY_LINKED';end if;
 if p_plan_id is not null then
  select name,duration_months,fee into v_plan_name,v_months,v_fee from public.membership_plans where id=p_plan_id and is_active=true;
  if not found then raise exception 'PLAN_NOT_FOUND';end if;
  v_expiry:=(coalesce(p_start_date,current_date)+make_interval(months=>v_months))::date-1;
 end if;
 if p_seat_id is not null then
  if not exists(select 1 from public.library_seats where id=p_seat_id and is_active=true) then raise exception 'SEAT_NOT_AVAILABLE';end if;
  if not exists(select 1 from public.library_shifts where id=p_shift_id and is_active=true) then raise exception 'SHIFT_NOT_AVAILABLE';end if;
  if exists(select 1 from public.seat_assignments where seat_id=p_seat_id and shift_id=p_shift_id and status='active') then raise exception 'SEAT_ALREADY_ASSIGNED';end if;
 end if;
 insert into public.students(full_name,mobile_number,auth_user_id,auth_login_email,account_status,shared_mobile_exception)
 values(trim(p_full_name),'+91'||v_mobile,p_auth_user_id,p_auth_login_email,'active',false)
 returning id,public.students.student_id into v_id,v_student_id;
 if p_plan_id is not null then
  insert into public.memberships(student_id,plan_id,plan_name,duration_months,start_date,expiry_date,fee_amount,status)
  values(v_id,p_plan_id,v_plan_name,v_months,coalesce(p_start_date,current_date),v_expiry,v_fee,'active') returning id into v_membership_id;
 end if;
 if p_seat_id is not null then
  insert into public.seat_assignments(student_id,seat_id,shift_id,start_date,status)
  values(v_id,p_seat_id,p_shift_id,coalesce(p_start_date,current_date),'active') returning id into v_assignment_id;
 end if;
 if v_amount>0 then
  insert into public.payments(receipt_number,student_id,amount,payment_method,payment_status,paid_at,recorded_by)
  values('SP-'||to_char(now(),'YYYYMMDD')||'-'||upper(substr(gen_random_uuid()::text,1,8)),v_id,v_amount,p_payment_method,
  case when v_amount<v_fee then 'partial' when v_amount>v_fee then 'advance' else 'paid' end,now(),p_auth_user_id) returning id into v_payment_id;
  insert into public.payment_allocations(payment_id,membership_id,amount) values(v_payment_id,v_membership_id,least(v_amount,v_fee));
 end if;
 return query select v_id,v_student_id,v_membership_id,v_assignment_id,v_payment_id;
end;
$$;
revoke all on function public.register_student_admission_full(text,text,uuid,text,uuid,date,uuid,uuid,numeric,text) from public,anon,authenticated;
grant execute on function public.register_student_admission_full(text,text,uuid,text,uuid,date,uuid,uuid,numeric,text) to service_role;
