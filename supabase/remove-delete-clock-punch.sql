begin;
drop function if exists
public.delete_clock_punch(
uuid,text);
notify pgrst, 'reload schema';
commit;
