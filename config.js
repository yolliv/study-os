/* Konfiguracja Supabase. Wpisz DWIE wartości z panelu Supabase (Project Settings → API / API Keys).
   To są wartości PUBLICZNE (adres projektu i klucz publiczny) — bezpieczne w repozytorium, bo dostępu do danych
   pilnują reguły RLS z pliku supabase/schema.sql.
   NIGDY nie wpisuj tu klucza "service_role" ani "secret". */
window.STUDYOS_CONFIG={
  SUPABASE_URL:'https://ledjkrxiavkbzuubflss.supabase.co',   // np. https://abcdefgh.supabase.co
  SUPABASE_KEY:'sb_publishable_gRIZx2Gs6aa-bO18nJWi4g_wgW7JrK0'   // "anon public" albo "publishable" (sb_publishable_...)
};
