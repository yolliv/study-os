-- =====================================================================
-- Study OS — schemat Supabase (wersja 1)
-- Wklej całość w: Supabase → SQL Editor → New query → Run.
-- Skrypt można uruchomić ponownie bez szkody (nie kasuje danych) — także po aktualizacji aplikacji,
-- gdy dochodzą nowe tabele (wersja 4: study_books = lektury; wersja 8: study_notes = notatki do tematów).
--
-- Model: każda tabela ma ten sam układ — jeden rekord = jeden wiersz:
--   user_id    właściciel (z konta Supabase Auth)
--   id         identyfikator rekordu w aplikacji
--   data       zawartość rekordu (JSON)
--   deleted    znacznik usunięcia (usunięcia też się synchronizują)
--   updated_at kiedy rekord ostatnio zmieniono (decyduje, która wersja jest nowsza)
--   synced_at  kiedy serwer go zapisał (do pobierania zmian od ostatniej synchronizacji)
-- Powiązania (temat → dział) są w danych (data._sec), bez kluczy obcych: przy
-- synchronizacji rekordy mogą dotrzeć w dowolnej kolejności.
-- =====================================================================

-- Starszy zapis nigdy nie nadpisuje nowszego; właściciela rekordu nie można zmienić.
create or replace function public.study_lww() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    if new.user_id <> old.user_id then
      raise exception 'user_id jest niezmienne';
    end if;
    if new.updated_at < old.updated_at then
      return null;               -- starsza wersja: pomiń zapis po cichu
    end if;
  end if;
  new.synced_at := now();
  return new;
end $$;

do $$
declare t text; tn text;
begin
  foreach t in array array['sessions','plan_blocks','series','exams','goal_sets',
                           'temp_goals','weekly_goals','quiz_results','sections','topics','settings','books','notes']
  loop
    tn := 'study_' || t;

    execute format($f$
      create table if not exists public.%I (
        user_id    uuid        not null default auth.uid() references auth.users(id) on delete cascade,
        id         text        not null,
        data       jsonb       not null default '{}'::jsonb,
        deleted    boolean     not null default false,
        updated_at timestamptz not null default now(),
        synced_at  timestamptz not null default now(),
        primary key (user_id, id)
      )$f$, tn);

    execute format('create index if not exists %I on public.%I (user_id, synced_at)', tn || '_sync_idx', tn);

    execute format('drop trigger if exists study_lww_trg on public.%I', tn);
    execute format('create trigger study_lww_trg before insert or update on public.%I
                    for each row execute function public.study_lww()', tn);

    -- Row Level Security: każdy widzi i zmienia WYŁĄCZNIE własne wiersze.
    execute format('alter table public.%I enable row level security', tn);
    execute format('alter table public.%I force row level security', tn);
    execute format('drop policy if exists "wlasne: odczyt" on public.%I', tn);
    execute format('drop policy if exists "wlasne: dodawanie" on public.%I', tn);
    execute format('drop policy if exists "wlasne: zmiana" on public.%I', tn);
    execute format('create policy "wlasne: odczyt" on public.%I for select to authenticated
                    using ((select auth.uid()) = user_id)', tn);
    execute format('create policy "wlasne: dodawanie" on public.%I for insert to authenticated
                    with check ((select auth.uid()) = user_id)', tn);
    execute format('create policy "wlasne: zmiana" on public.%I for update to authenticated
                    using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', tn);
    -- brak polityki DELETE: usuwanie odbywa się znacznikiem "deleted", nie fizycznie

    execute format('revoke all on public.%I from anon, authenticated', tn);
    execute format('grant select, insert, update on public.%I to authenticated', tn);

    -- Realtime: zmiany pojawiają się na innych urządzeniach bez odświeżania
    begin
      execute format('alter publication supabase_realtime add table public.%I', tn);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;

-- =====================================================================
-- TEST IZOLACJI KONT (opcjonalnie, w SQL Editor, po założeniu dwóch kont):
--   1) Authentication → Users: skopiuj UUID konta A i konta B.
--   2) Uruchom (podmień UUID):
--        begin;
--        set local role authenticated;
--        set local request.jwt.claims = '{"sub":"UUID-KONTA-B"}';
--        select count(*) from public.study_sessions;   -- powinno być 0 (dane A niewidoczne)
--        insert into public.study_sessions(user_id,id) values ('UUID-KONTA-A','x');  -- błąd RLS
--        rollback;
-- =====================================================================
