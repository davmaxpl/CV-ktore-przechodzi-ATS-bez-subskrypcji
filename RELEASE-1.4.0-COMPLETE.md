# Skuteczne CV 1.4.0

Strona sprzedażowa z dwoma podglądami na pierwszym ekranie, zestawieniem zawartości pakietu, trzema porównaniami opisów pracy, interaktywną galerią i sekcją zakupu za 49 zł. Oba przyciski prowadzą do tego samego produktu w Naffy.

## Dwa warianty

- Publiczna kompilacja `npm run build` i archiwum GitHub Actions pokazują inicjały DŚ. Źródła i raporty w repozytorium pozostają bez zdjęcia autora.
- Lokalna kompilacja `npm run build:local` korzysta z przygotowanej kopii `../Materialy-lokalne/autor.jpg` poza repozytorium. Do `dist` trafia wyłącznie wersja WebP. Wariant nie uruchomi się w CI. Nie dodawaj zdjęcia, lokalnego podglądu ani paczki z portretem do Gita.
- Każde z tych poleceń odtwarza `dist`. Aby przygotować ZIP dla SEOhost, użyj zawartości wybranego `dist` bez `_headers` i dołącz `deployment/seohost.htaccess` pod nazwą `.htaccess`. Instrukcja wdrożenia znajduje się w [deployment/SEOhost.md](deployment/SEOhost.md).

## Przed wdrożeniem

- Galeria pokazuje autentyczną stronę 24 przy pozycji „Specjalista”. Cztery inne pozycje zawierają oznaczone przykłady treści. Po otrzymaniu oryginalnych podglądów można zastąpić nimi przykłady. Nie dodawaj do strony płatnego PDF ani plików DOCX.
- Publiczny adres i telefon pozostają puste i ukryte. Docelowe wartości wpisz w `sellerAddress` i `contactPhone` w pliku `config.js` w rozpakowanej paczce. Nie wymaga to ponownego zbudowania strony.
- Zweryfikuj informacje o sprzedawcy, warunki zakupu i pliki w Naffy oraz ustawienia retencji w GA4 i na hostingu. Testy nie wykonują płatności ani nie sprawdzają wysyłki zakupionych materiałów.
- Przed instalacją sprawdź wariant sekcji autora, wykonaj kopię serwera i uzyskaj akceptację właściciela. Po publikacji lokalnej paczki zdjęcie będzie widoczne na stronie.
