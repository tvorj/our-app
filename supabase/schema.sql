-- =============================================
-- Копилка — упрощённая схема (без профилей)
-- Запусти в Supabase SQL Editor
-- =============================================

-- Удалить старые таблицы если есть
drop table if exists expenses cascade;
drop table if exists profiles cascade;
drop table if exists spaces cascade;

-- Только таблица расходов
create table expenses (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null,
  user_id uuid not null,
  user_email text,
  amount numeric(12,2) not null check (amount > 0),
  description text,
  category text not null default 'other',
  receipt_url text,
  date date not null default current_date,
  created_at timestamptz default now()
);

create index on expenses(space_id, date desc);

alter table expenses enable row level security;

create policy "read expenses" on expenses
  for select using (auth.uid() is not null);

create policy "insert own expenses" on expenses
  for insert with check (user_id = auth.uid());

create policy "delete own expenses" on expenses
  for delete using (user_id = auth.uid());

-- Storage для фото чеков
insert into storage.buckets (id, name, public)
values ('receipts', 'receipts', true)
on conflict do nothing;

create policy "upload receipts" on storage.objects
  for insert with check (bucket_id = 'receipts' and auth.uid() is not null);

create policy "read receipts" on storage.objects
  for select using (bucket_id = 'receipts');
