/* Konfiguracja Supabase. Wpisz DWIE wartości z panelu Supabase (Project Settings → API / API Keys).
   To są wartości PUBLICZNE (adres projektu i klucz publiczny) — bezpieczne w repozytorium, bo dostępu do danych
   pilnują reguły RLS z pliku supabase/schema.sql.
   NIGDY nie wpisuj tu klucza "service_role" ani "secret". */
window.STUDYOS_CONFIG={
  SUPABASE_URL:'TWOJ_ADRES_PROJEKTU',   // np. https://abcdefgh.supabase.co
  SUPABASE_KEY:'TWOJ_KLUCZ_PUBLICZNY'   // "anon public" albo "publishable" (sb_publishable_...)
};
