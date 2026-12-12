# Skuteczne CV 1.3.4

Wersja do kontroli przed publikacją. Zakres obejmuje pierwszy ekran, trzy przykłady, spis treści, powiększanie stron, pięć opisów szablonów, sekcję autora, uproszczoną ofertę, lokalne fonty i informacje o prywatności.

Cena wynosi 49 zł. Oba przyciski zakupu prowadzą do tego samego produktu w Naffy. Wersja zawiera wyłącznie bezpłatną checklistę i fragmenty e-booka.

## Przed wdrożeniem

- Zatwierdź tekst autora. Zamiast zdjęcia wyświetlane są inicjały.
- Uzupełnij publiczny adres i telefon w polach `sellerAddress` i `contactPhone` w pliku `config.js`. Na życzenie właściciela pola pozostają puste i niewidoczne. Przy edycji rozpakowanej paczki nie trzeba ponownie budować aplikacji. Dane dopisane do publicznego repozytorium pozostaną w jego historii.
- Sprawdź spójność danych i dokumentów Naffy oraz faktyczne ustawienia retencji w GA4 i na hostingu. Uzupełnij właściwe okresy przechowywania w informacji o prywatności.
- Porównaj ofertę z załącznikami w Naffy. Testy automatyczne nie obciążają rachunku i nie potwierdzają wysyłki plików po opłaceniu zamówienia.
- Po pomyślnych testach wykonaj kopię serwera i skorzystaj z instrukcji w `deployment/SEOhost.md`. Publikację i scalenie z gałęzią główną zatwierdza właściciel.
