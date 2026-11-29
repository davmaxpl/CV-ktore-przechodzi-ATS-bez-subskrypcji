# Publikacja strony sprzedażowej i podłączenie płatności (Netlify + Naffy / Easycart)

Katalog `strona-sprzedazowa/` jest całkowicie samodzielną, statyczną stroną sprzedażową gotową do publikacji.

> **Bezpieczeństwo produktu cyfrowego:** Pełny plik `CV-na-ktore-odpowiadaja-rekruterzy.pdf` oraz 5 plików `.docx` **NIE znajdują się** w katalogu `strona-sprzedazowa/`. Na stronie udostępniono wyłącznie zoptymalizowane obrazy podglądowe 4 stron demonstracyjnych oraz okładki.

---

## Krok 1: Wgraj pełny produkt do Naffy lub Easycart

1. Zaloguj się do **Naffy.io** (możliwe także w ramach działalności nierejestrowanej) lub **Easycart.pl**.
2. Utwórz jeden produkt cyfrowy: *„CV, na które odpowiadają rekruterzy — E-book PDF + 5 szablonów DOCX”*.
3. Wgraj jako pliki do pobrania po zakupie:
   - `CV-na-ktore-odpowiadaja-rekruterzy.pdf` (z katalogu głównego projektu),
   - archiwum ZIP z 5 plikami z folderu `szablony-cv-docx/`.
4. Ustaw docelową cenę w PLN i skopiuj **bezpośredni link do koszyka / strony zakupu**.

## Krok 2: Uzupełnij plik `config.js`

Otwórz plik `strona-sprzedazowa/config.js` i uzupełnij:
- `checkoutUrl` — wklej skopiowany link z Naffy lub Easycart,
- `priceText` — wpisz wybraną cenę (np. `"49 zł"`),
- dane sprzedawcy (`sellerName`, `sellerTaxInfo`, `sellerAddress`, `contactEmail`),
- linki do dokumentów prawnych (`termsUrl`, `privacyUrl`, `consumerRightsUrl`).

## Krok 3: Opublikuj stronę na Netlify (2 sposoby)

- **Sposób A (najszybszy — Drag & Drop, 60 sekund):**
  1. Wejdź na [app.netlify.com/drop](https://app.netlify.com/drop).
  2. Przeciągnij **wyłącznie folder `strona-sprzedazowa/`** (NIE cały katalog główny projektu!).
  3. Po chwili strona działa pod adresem HTTPS (możesz podpiąć własną domenę).
- **Sposób B (przez GitHub + Netlify):**
  1. Wypchnij zawartość folderu `strona-sprzedazowa/` do repozytorium GitHub (lub ustaw w Netlify `Base directory: strona-sprzedazowa` i `Publish directory: strona-sprzedazowa`).
  2. Pliki `netlify.toml` oraz `_headers` są już skonfigurowane.
