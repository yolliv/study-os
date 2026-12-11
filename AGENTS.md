# AGENTS.md — Study OS

Aplikacja webowa do planowania i śledzenia nauki (matura), napisana w czystym HTML/CSS/vanilla JS z synchronizacją przez Supabase.

## Środowisko i wdrożenie
- **Hosting produkcyjny**: GitHub Pages pod adresem `https://yolliv.github.io/study-os/` (podścieżka `/study-os/`).
- **Brak kroku builda / bundlera**: wszystkie pliki serwowane są statycznie bez kompilacji.
- **Ścieżki względne**: wszystkie odwołania do zasobów muszą być względne (np. `style.css?v=...`, nigdy `/style.css`), aby działały zarówno lokalnie, jak i pod `/study-os/`.
- **Cache-busting**: w `index.html` pliki `.css` i `.js` mają parametr wersji (`?v=10`). Przy zmianach kierowanych na produkcję podbijaj numer wersji w `index.html` (oraz ewentualnie w komentarzu nagłówkowym), żeby ominąć cache przeglądarki / GitHub Pages.
- **Lokalny podgląd**: `python3 -m http.server 8080` w katalogu głównym i otwarcie `http://localhost:8080/`.

## Struktura i kolejność ładowania skryptów
Kolejność `<script>` w `index.html` ma znaczenie (współdzielony globalny stan `S` i funkcje):
1. `config.js` — publiczna konfiguracja `window.STUDYOS_CONFIG`.
2. `@supabase/supabase-js` (CDN).
3. `script.js` — stan `S`, helpery (`$`, `esc`, `save`, `toast`), przedmioty, podstawa programowa, testy, kolory, główny `render()`.
4. `lektury.js` — lista lektur `LEK` (kolejność pozycji = stabilne ID `lk01…`; nie przestawiaj istniejących wierszy, nowe dopisuj na końcu).
5. `notatki.js` — edytor notatek `NT` z czyszczeniem HTML (whitelist) i limitem rozmiaru zdjęć `NT.MAX`.
6. `planner.js` — widok „Dzisiaj”, kalendarz/serie, licznik sesji i `startApp()`.
7. `sync.js` — warstwa `window.Sync` (LWW per rekord, `localStorage` cache + Realtime), na końcu wywołuje `Sync.init()`, które uruchamia `startApp()`.

## Dane, Supabase i bezpieczeństwo
- Każdą zmianę stanu `S` zapisuj przez `save()`, nigdy bezpośrednio omijając `Sync`.
- Nie usuwaj ani nie nadpisuj legacy danych z `localStorage` (`studyos.v1`).
- W `config.js` mogą znajdować się **wyłącznie** publiczne wartości (`SUPABASE_URL` i klucz `publishable`/`anon`). Nigdy nie dodawaj klucza `service_role` ani sekretów.
- Zmiany w bazie dopisuj do `schema.sql` w sposób **idempotentny** (`if not exists`, `drop ... if exists`), z zachowaniem RLS i modelu LWW (`updated_at`, `deleted`), aby ponowne uruchomienie skryptu w Supabase SQL Editor nie niszczyło danych.
- Przy dodawaniu nowych kolekcji danych zsynchronizowanych z chmurą zaktualizuj jednocześnie `schema.sql`, `KINDS`/`flat()`/`unflat()` w `sync.js` oraz `normalizeS()`.
- Wszystkie dane użytkownika renderowane w szablonach HTML escapuj przez `esc(...)`, a bogaty HTML notatek przepuszczaj przez `NT.clean(...)`.

## Konwencje pracy
- Język interfejsu użytkownika, komunikatów i komentarzy w kodzie: **polski**.
- Wprowadzaj zmiany możliwie zwięźle i spójnie z istniejącym stylem kodu.
- Przy pracy z przeglądarką / weryfikacją UI korzystaj z `localhost` (pamiętając, że logowanie Supabase i przekierowania `redirectTo` używają `location.origin + location.pathname`).
