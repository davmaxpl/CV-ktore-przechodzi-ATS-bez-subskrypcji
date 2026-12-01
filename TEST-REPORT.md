# Raport weryfikacji v1.1.0

Kontrole statyczne na treści odczytanej z GitHub: 16/16.

* OK: 2 linki zakupowe zgodne z config
* OK: cena HTML zgodna z config
* OK: unikalne id
* OK: wszystkie kotwice
* OK: 4 podglądy linki
* OK: 7 FAQ details/summary
* OK: zasoby istnieją
* OK: brak inline script/style
* OK: nagłówki bezpieczeństwa
* OK: domyślnie widoczna treść
* OK: bez zmian palety root
* OK: bez zmian nagłówków H1/H2
* OK: brak pełnego produktu
* OK: 7 oryginalnych grafik
* OK: natywny dialog
* OK: skrypty odwołane

Nie wykonano npm test ani testów przeglądarkowych lokalnie: środowisko nie może pobrać repozytorium i zależności z sieci. Workflow ma wykonać testy na GitHub. Nie wykonano pomiarów Lighthouse, wizualnego porównania z main ani zakupu w Naffy. Grafiki zostaną przetworzone podczas build, rozmiar i czytelność wymagają sprawdzenia. Font pozostaje z Google Fonts. Wymagany przegląd danych sprzedawcy, praw konsumenta, zgodności ceny i faktycznej dostawy w Naffy. Brak lockfile do czasu instalacji pakietów. Brak zgody na scalanie automatyczne.
