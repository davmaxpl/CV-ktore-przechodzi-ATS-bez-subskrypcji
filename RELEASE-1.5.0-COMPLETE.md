# Skuteczne CV 1.5.0

Pakiet kosztuje 49 zł. Główne przyciski i dodatkowe odnośniki do Naffy w czytniku oraz na pasku mobilnym korzystają z tego samego adresu. Przy wyłączonym JavaScript działają dwa podstawowe przyciski, odnośniki do obrazów i spis treści.

## Nowości do sprawdzenia

- Na telefonie wybór motywu znajduje się w menu na stronie głównej i w obu poradnikach. Po zmianie szerokości ekranu ustawienie jest zachowane.
- Po przewinięciu pierwszego ekranu pojawia się pasek zakupu. Jest ukryty przy otwartym menu, ustawieniach cookies i czytniku oraz w trakcie oglądania oferty i stopki.
- Czytnik obejmuje okładkę i cztery udostępnione strony e-booka. Licznik wskazuje miejsce w podglądzie, a tytuł zawiera numer strony w PDF. Można korzystać ze strzałek, klawiatury i gestu przesuwania. Po powiększeniu gest przesuwa obraz.
- Oś czasu pokazuje przykładowy podział 90 minut na pięć etapów. Przed potraktowaniem czasów jako treści książki porównaj je z jej stroną 2.

## Dwa warianty

- Publiczna kompilacja `npm run build` i archiwum GitHub Actions pokazują inicjały DŚ. Źródła i raporty w repozytorium pozostają bez zdjęcia autora.
- Lokalna kompilacja `npm run build:local` korzysta z przygotowanej kopii `../Materialy-lokalne/autor.jpg` poza repozytorium. Do `dist` trafia wyłącznie wersja WebP. Wariant nie uruchomi się w CI. Nie dodawaj zdjęcia, lokalnego podglądu ani paczki z portretem do Gita.
- Każde z tych poleceń odtwarza `dist`. Aby przygotować ZIP dla SEOhost, użyj zawartości wybranego `dist` bez `_headers` i dołącz `deployment/seohost.htaccess` pod nazwą `.htaccess`. Instrukcja wdrożenia znajduje się w [deployment/SEOhost.md](deployment/SEOhost.md).

## Przed wdrożeniem

- Galeria pokazuje autentyczną stronę 24 przy pozycji „Specjalista”. Cztery inne pozycje zawierają oznaczone przykłady treści. Po otrzymaniu oryginalnych podglądów można zastąpić nimi przykłady. Nie dodawaj do strony płatnego PDF ani plików DOCX.
- Publiczny adres i telefon pozostają puste i ukryte. Docelowe wartości wpisz w `sellerAddress` i `contactPhone` w pliku `config.js` w rozpakowanej paczce. Nie wymaga to ponownego zbudowania strony.
- Zweryfikuj informacje o sprzedawcy, warunki zakupu i pliki w Naffy oraz ustawienia retencji w GA4 i na hostingu. Testy nie wykonują płatności ani nie sprawdzają wysyłki zakupionych materiałów.
- Przed instalacją sprawdź wariant sekcji autora, wykonaj kopię serwera i uzyskaj akceptację właściciela. Po publikacji lokalnej paczki zdjęcie będzie widoczne na stronie.
