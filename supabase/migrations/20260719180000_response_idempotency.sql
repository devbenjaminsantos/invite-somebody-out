alter table public.form_responses
add column client_submission_id uuid not null default gen_random_uuid();

create unique index form_responses_client_submission_id_key
on public.form_responses(client_submission_id);

drop function if exists public.submit_form_response(text, text, jsonb, timestamptz, timestamptz);

create function public.submit_form_response(
  p_form_id text,
  p_respondent_name text,
  p_answers jsonb,
  p_started_at timestamptz,
  p_completed_at timestamptz,
  p_client_submission_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_response_id uuid;
  v_existing_form_id text;
begin
  select id, form_id
  into v_response_id, v_existing_form_id
  from public.form_responses
  where client_submission_id = p_client_submission_id;

  if v_response_id is not null then
    if v_existing_form_id <> p_form_id then
      raise exception 'submission identifier belongs to another form';
    end if;
    return v_response_id;
  end if;

  if jsonb_typeof(p_answers) <> 'object' then
    raise exception 'answers must be a JSON object';
  end if;

  if not exists (
    select 1 from public.forms where id = p_form_id and status = 'published'
  ) then
    raise exception 'form is not available';
  end if;

  if exists (
    select 1
    from jsonb_object_keys(p_answers) as answer_key
    where not exists (
      select 1 from public.questions
      where questions.id = answer_key and questions.form_id = p_form_id
    )
  ) then
    raise exception 'answers contain an unknown question';
  end if;

  if exists (
    select 1
    from public.questions
    where questions.form_id = p_form_id
      and questions.required
      and (
        not (p_answers ? questions.id)
        or p_answers -> questions.id is null
        or p_answers -> questions.id = 'null'::jsonb
        or p_answers -> questions.id = '""'::jsonb
        or p_answers -> questions.id = '[]'::jsonb
      )
  ) then
    raise exception 'a required answer is missing';
  end if;

  if exists (
    select 1
    from public.questions
    where questions.form_id = p_form_id
      and p_answers ? questions.id
      and case questions.type
        when 'single-choice' then
          jsonb_typeof(p_answers -> questions.id) <> 'string'
          or not exists (
            select 1 from public.question_options
            where question_options.question_id = questions.id
              and question_options.id = p_answers ->> questions.id
          )
        when 'binary-choice' then
          jsonb_typeof(p_answers -> questions.id) <> 'string'
          or not exists (
            select 1 from public.question_options
            where question_options.question_id = questions.id
              and question_options.id = p_answers ->> questions.id
          )
        when 'multiple-choice' then
          jsonb_typeof(p_answers -> questions.id) <> 'array'
          or jsonb_array_length(p_answers -> questions.id) < coalesce((questions.config ->> 'minSelections')::integer, 0)
          or jsonb_array_length(p_answers -> questions.id) > coalesce((questions.config ->> 'maxSelections')::integer, 2147483647)
          or exists (
            select 1
            from jsonb_array_elements_text(p_answers -> questions.id) as selected_option(option_id)
            where not exists (
              select 1 from public.question_options
              where question_options.question_id = questions.id
                and question_options.id = selected_option.option_id
            )
          )
        when 'scale' then
          jsonb_typeof(p_answers -> questions.id) <> 'number'
          or (p_answers ->> questions.id)::numeric < coalesce((questions.config ->> 'min')::numeric, 1)
          or (p_answers ->> questions.id)::numeric > coalesce((questions.config ->> 'max')::numeric, 5)
        when 'short-text' then
          jsonb_typeof(p_answers -> questions.id) <> 'string'
          or char_length(p_answers ->> questions.id) > coalesce((questions.config ->> 'max')::integer, 500)
        when 'long-text' then
          jsonb_typeof(p_answers -> questions.id) <> 'string'
          or char_length(p_answers ->> questions.id) > coalesce((questions.config ->> 'max')::integer, 500)
        else true
      end
  ) then
    raise exception 'an answer has an invalid value';
  end if;

  insert into public.form_responses (
    form_id,
    respondent_name,
    started_at,
    completed_at,
    client_submission_id
  ) values (
    p_form_id,
    nullif(trim(p_respondent_name), ''),
    p_started_at,
    p_completed_at,
    p_client_submission_id
  )
  on conflict (client_submission_id) do nothing
  returning id into v_response_id;

  if v_response_id is null then
    select id, form_id
    into v_response_id, v_existing_form_id
    from public.form_responses
    where client_submission_id = p_client_submission_id;

    if v_existing_form_id <> p_form_id then
      raise exception 'submission identifier belongs to another form';
    end if;
    return v_response_id;
  end if;

  insert into public.response_answers (response_id, question_id, value)
  select v_response_id, answer.key, answer.value
  from jsonb_each(p_answers) as answer;

  return v_response_id;
end;
$$;

revoke all on function public.submit_form_response(text, text, jsonb, timestamptz, timestamptz, uuid) from public;
grant execute on function public.submit_form_response(text, text, jsonb, timestamptz, timestamptz, uuid) to anon, authenticated;
