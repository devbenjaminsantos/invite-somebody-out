create extension if not exists pgcrypto;

create table public.forms (
  id text primary key,
  title text not null,
  description text not null default '',
  estimated_minutes integer not null default 5 check (estimated_minutes > 0),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.form_sections (
  id text primary key,
  form_id text not null references public.forms(id) on delete cascade,
  title text not null,
  eyebrow text not null default '',
  position integer not null check (position > 0),
  unique (form_id, position)
);

create table public.questions (
  id text primary key,
  form_id text not null references public.forms(id) on delete cascade,
  section_id text not null references public.form_sections(id) on delete cascade,
  type text not null check (
    type in (
      'single-choice',
      'multiple-choice',
      'scale',
      'short-text',
      'long-text',
      'binary-choice'
    )
  ),
  title text not null,
  description text,
  required boolean not null default false,
  position integer not null check (position > 0),
  config jsonb not null default '{}'::jsonb check (jsonb_typeof(config) = 'object'),
  unique (form_id, position)
);

create table public.question_options (
  id text not null,
  question_id text not null references public.questions(id) on delete cascade,
  label text not null,
  description text,
  position integer not null check (position > 0),
  primary key (question_id, id),
  unique (question_id, position)
);

create table public.form_responses (
  id uuid primary key default gen_random_uuid(),
  form_id text not null references public.forms(id),
  respondent_name text check (char_length(respondent_name) <= 60),
  started_at timestamptz not null,
  completed_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table public.response_answers (
  id uuid primary key default gen_random_uuid(),
  response_id uuid not null references public.form_responses(id) on delete cascade,
  question_id text not null references public.questions(id),
  value jsonb not null,
  created_at timestamptz not null default now(),
  unique (response_id, question_id)
);

create index questions_form_id_idx on public.questions(form_id);
create index form_responses_form_id_idx on public.form_responses(form_id);
create index response_answers_response_id_idx on public.response_answers(response_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger forms_set_updated_at
before update on public.forms
for each row execute function public.set_updated_at();

alter table public.forms enable row level security;
alter table public.form_sections enable row level security;
alter table public.questions enable row level security;
alter table public.question_options enable row level security;
alter table public.form_responses enable row level security;
alter table public.response_answers enable row level security;

grant select on public.forms, public.form_sections, public.questions, public.question_options
to anon, authenticated;

revoke all on public.form_responses, public.response_answers from anon, authenticated;

create policy "published forms are public"
on public.forms for select
to anon, authenticated
using (status = 'published');

create policy "sections of published forms are public"
on public.form_sections for select
to anon, authenticated
using (
  exists (
    select 1 from public.forms
    where forms.id = form_sections.form_id and forms.status = 'published'
  )
);

create policy "questions of published forms are public"
on public.questions for select
to anon, authenticated
using (
  exists (
    select 1 from public.forms
    where forms.id = questions.form_id and forms.status = 'published'
  )
);

create policy "options of published forms are public"
on public.question_options for select
to anon, authenticated
using (
  exists (
    select 1
    from public.questions
    join public.forms on forms.id = questions.form_id
    where questions.id = question_options.question_id and forms.status = 'published'
  )
);

create or replace function public.submit_form_response(
  p_form_id text,
  p_respondent_name text,
  p_answers jsonb,
  p_started_at timestamptz,
  p_completed_at timestamptz
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_response_id uuid;
begin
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
    form_id, respondent_name, started_at, completed_at
  ) values (
    p_form_id,
    nullif(trim(p_respondent_name), ''),
    p_started_at,
    p_completed_at
  ) returning id into v_response_id;

  insert into public.response_answers (response_id, question_id, value)
  select v_response_id, answer.key, answer.value
  from jsonb_each(p_answers) as answer;

  return v_response_id;
end;
$$;

revoke all on function public.submit_form_response(text, text, jsonb, timestamptz, timestamptz) from public;
grant execute on function public.submit_form_response(text, text, jsonb, timestamptz, timestamptz) to anon, authenticated;

insert into public.forms (id, title, description, estimated_minutes, status)
values (
  'demo',
  'Um pouco mais sobre você',
  'Uma conversa leve sobre as pequenas coisas que ajudam alguém a te conhecer de verdade.',
  4,
  'published'
);

insert into public.form_sections (id, form_id, title, eyebrow, position) values
  ('care', 'demo', 'Cuidado e presença', 'Primeiro, sobre acolhimento', 1),
  ('trust', 'demo', 'Confiança no dia a dia', 'Agora, sobre conexão', 2),
  ('rhythm', 'demo', 'Seu jeito e seu ritmo', 'Por fim, sobre você', 3);

insert into public.questions (
  id, form_id, section_id, type, title, description, required, position, config
) values
  ('welcome-style', 'demo', 'care', 'single-choice', 'Quando você está mal, como prefere ser acolhido?', 'Escolha o gesto que mais parece cuidado para você.', true, 1, '{}'),
  ('remembered', 'demo', 'care', 'short-text', 'O que costuma fazer você se sentir realmente lembrado?', 'Pode ser um gesto simples, uma mensagem ou um pequeno detalhe.', true, 2, '{"max": 120, "placeholder": "Eu me sinto lembrado quando…"}'),
  ('conflict-time', 'demo', 'care', 'binary-choice', 'Em um conflito, qual cenário combina mais com você?', null, true, 3, '{}'),
  ('trust-traits', 'demo', 'trust', 'multiple-choice', 'Quais características fazem você confiar em alguém?', 'Escolha até três que mais pesam para você.', true, 4, '{"minSelections": 1, "maxSelections": 3}'),
  ('planning', 'demo', 'trust', 'scale', 'Quanto você gosta de planejar as coisas com antecedência?', null, true, 5, '{"min": 1, "max": 5, "minLabel": "Improviso", "maxLabel": "Tudo planejado"}'),
  ('most-myself', 'demo', 'rhythm', 'short-text', 'Complete: “Eu me sinto mais eu quando…”', null, true, 6, '{"max": 140, "placeholder": "…"}'),
  ('distance', 'demo', 'rhythm', 'long-text', 'O que costuma te afastar emocionalmente de alguém?', 'Responda só até onde for confortável. Esta pergunta é opcional.', false, 7, '{"max": 400, "placeholder": "Você pode contar um pouco, se quiser…"}'),
  ('ideal-night', 'demo', 'rhythm', 'binary-choice', 'Qual dessas noites combina mais com você agora?', null, true, 8, '{}');

insert into public.question_options (
  id, question_id, label, description, position
) values
  ('listen', 'welcome-style', 'Com alguém me ouvindo sem tentar resolver', null, 1),
  ('space', 'welcome-style', 'Com um pouco de espaço e tempo', null, 2),
  ('presence', 'welcome-style', 'Com companhia, mesmo em silêncio', null, 3),
  ('practical', 'welcome-style', 'Com ajuda prática para aliviar o momento', null, 4),
  ('now', 'conflict-time', 'Conversar logo', 'Prefiro esclarecer enquanto o assunto está fresco.', 1),
  ('later', 'conflict-time', 'Pensar primeiro', 'Preciso organizar o que sinto antes de conversar.', 2),
  ('consistency', 'trust-traits', 'Coerência', null, 1),
  ('honesty', 'trust-traits', 'Honestidade gentil', null, 2),
  ('presence', 'trust-traits', 'Presença', null, 3),
  ('respect', 'trust-traits', 'Respeito aos limites', null, 4),
  ('humor', 'trust-traits', 'Bom humor', null, 5),
  ('curiosity', 'trust-traits', 'Curiosidade verdadeira', null, 6),
  ('quiet', 'ideal-night', 'Uma noite tranquila', 'Comida gostosa, conversa e nenhum compromisso com a hora.', 1),
  ('adventure', 'ideal-night', 'Uma aventura inesperada', 'Um convite de última hora e uma história nova para contar.', 2);
