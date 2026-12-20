# Glowacs Training App 2.0

Aplikacja statyczna w języku polskim, bez serwera i bez zewnętrznych bibliotek.

## Aktualizacja na GitHub Pages

1. W dotychczasowej aplikacji naciśnij Eksport JSON i zachowaj kopię.
2. Rozpakuj ZIP. Wgraj wszystkie pliki z paczki do katalogu publikowanego przez GitHub Pages (w przypadku ustawienia /root, bezpośrednio do głównego katalogu repozytorium).
3. Zastąp poprzedni index.html i dodaj manifest.webmanifest, sw.js oraz oba pliki ikon. README.md jest opcjonalny.
4. Zatwierdź zmiany w repozytorium. Po wdrożeniu otwórz dotychczasowy adres strony i odśwież.
5. Przy tej samej przeglądarce i dokładnie tym samym originie (protokół, host i port) plany i historia powinny być nadal dostępne. W razie potrzeby możesz użyć importu JSON w zakładce Eksport. Import zastępuje dane.

Jeżeli dopiero zakładasz repozytorium, ustaw GitHub Pages na publikowanie z odpowiedniej gałęzi i katalogu (np. main / root).

## Funkcje

- Własne ćwiczenia, plany treningowe, treningi bez planu.
- Edytowalne serie, powtórzenia, czas izometrii, obciążenie, przerwy, grupy superserii, RIR, RPE, tempo, wariant i notatki.
- Bieżące wyniki zapisywane lokalnie, także po odświeżeniu.
- Timer przerwy uruchamiany po wykonanej serii lub ręcznie. Przy superserii odpoczynek automatyczny uruchamia się po oznaczeniu wszystkich serii o tym samym numerze i grupie jako wykonanych.
- Kalendarz treningów zapisanych i zaplanowanych, edytowalna historia, poprzednie wyniki, rekordy oraz statystyki.
- Eksport XLSX (arkusze Serie i Podsumowanie), CSV i kopiowanie tabeli do Google Sheets. W Eksport wybierz zakres dat, źródło, plan i ćwiczenie. Szablony nie mają dat, a planowane treningi są eksportowane według bieżącej zawartości planu.
- Eksport i import JSON. Kopie obejmują plany, bibliotekę, kalendarz, historię oraz bieżącą sesję.
- Zakładka Kontakt z linkiem do telefonu i e-maila.

Eksport Google Sheets nie synchronizuje danych z kontem Google. Po skopiowaniu tabeli otwórz arkusz i wklej dane do A1 lub zaimportuj CSV.

## Na telefonie

Na stronie GitHub Pages przez HTTPS otwórz menu przeglądarki i wybierz dodanie do ekranu głównego lub instalację aplikacji (zależnie od przeglądarki). Po pierwszym pomyślnym załadowaniu wszystkich plików aplikacja może działać offline za pomocą service workera. Sam index.html działa także bez pozostałych zasobów, lecz nie zapewnia pełnej instalacji PWA ani trybu offline.

Dane zapisują się w localStorage na danym urządzeniu, dla danego originu. Czyszczenie danych witryny może je usunąć. Regularnie pobieraj kopię JSON. Nie ma automatycznej synchronizacji między urządzeniami. Dane treningowe nie są automatycznie wysyłane do Google ani do serwera.

Zakładka Kontakt zawiera udostępnione przez właściciela dane kontaktowe. Po publicznym wdrożeniu będzie widoczna dla każdego odwiedzającego.
