> Dla wersji 1.5.0 na SEOhost użyj [instrukcji instalacji](deployment/SEOhost.md) oraz [listy kontrolnej](RELEASE-1.5.0-COMPLETE.md). Pakiet lokalny zawiera portret autora. GitHub Actions buduje wariant z inicjałami. Oba obsługują koszyk Naffy. Poniższe notatki historyczne dotyczą wcześniejszych wdrożeń.

# Publikacja strony sprzedażowej i podłączenie płatności (Netlify + Naffy / Easycart)

Główny katalog repozytorium jest całkowicie samodzielną, statyczną stroną sprzedażową gotową do publikacji.

> **Bezpieczeństwo produktu cyfrowego:** Pełny plik `CV-na-ktore-odpowiadaja-rekruterzy.pdf` oraz 5 plików `.docx` **NIE znajdują się** w repozytorium i katalogu `dist/`. Na stronie udostępniono wyłącznie zoptymalizowane obrazy podglądowe 4 stron demonstracyjnych oraz okładki.

---

## Krok 1: Wgraj pełny produkt do Naffy lub Easycart

1. Zaloguj się do **Naffy.io** (możliwe także w ramach działalności nierejestrowanej) lub **Easycart.pl**.
2. Utwórz jeden produkt cyfrowy: *„CV, na które odpowiadają rekruterzy — E-book PDF + 5 szablonów DOCX”*.
3. Wgraj jako pliki do pobrania po zakupie:
   - `CV-na-ktore-odpowiadaja-rekruterzy.pdf` (z katalogu głównego projektu),
   - archiwum ZIP z 5 plikami z folderu `szablony-cv-docx/`.
4. Ustaw docelową cenę w PLN i skopiuj **bezpośredni link do koszyka / strony zakupu**.

## Krok 2: Uzupełnij plik `config.js`

Otwórz plik `config.js` i uzupełnij:
- `checkoutUrl` — wklej skopiowany link z Naffy lub Easycart,
- `priceText` — wpisz wybraną cenę (np. `"49 zł"`),
- dane sprzedawcy (`sellerName`, `sellerTaxInfo`, `sellerAddress`, `contactEmail`),
- linki do dokumentów prawnych (`termsUrl`, `privacyUrl`, `consumerRightsUrl`).

## Krok 3: Opublikuj stronę na Netlify (2 sposoby)

- **Sposób A (najszybszy — Drag & Drop, 60 sekund):**
  1. Wejdź na [app.netlify.com/drop](https://app.netlify.com/drop).
  2. Uruchom `npm install` i `npm run build`, a następnie przeciągnij wyłącznie folder `dist/`.
  3. Po chwili strona działa pod adresem HTTPS (możesz podpiąć własną domenę).
- **Sposób B (przez GitHub + Netlify):**
  1. Połącz repozytorium z Netlify. Katalog bazowy to główny katalog repozytorium, komenda budowania `npm run build`, katalog publikacji `dist`.
  2. Pliki `netlify.toml` oraz `_headers` są już skonfigurowane.

## Wersja 1.3.3: kontrola przed publikacją

1. Zainstaluj Node.js 22 i wykonaj `npm install`.
2. Uruchom `npm test` (kontrole statyczne) oraz `npm run build` (generowanie dist i optymalizacja grafik).
3. Zainstaluj Poppler (macOS: `brew install poppler`), wykonaj `npm run test:pdf`, `npx playwright install` i `npm run test:browser`.
4. Porównaj stronę z main w obu motywach na telefonie, tablecie i komputerze. Sprawdź czytelność powiększonych obrazów.
5. Zweryfikuj dane sprzedawcy, cenę i dokumenty Naffy oraz dostawę pełnego produktu niezależnie od testów technicznych.
6. Nie publikuj bez zatwierdzenia podglądu. Przywrócenie poprzedniego wdrożenia w Netlify stanowi procedurę awaryjną.

Cena i adres koszyka w config.js oraz statycznym HTML muszą być zgodne; test wykrywa rozbieżności. Google Fonts pozostaje do czasu przygotowania lokalnych licencjonowanych fontów. Katalog dist nie zawiera testów, źródeł narzędzi ani płatnego produktu.

Darmowa checklista jest odtwarzana podczas `npm test` i `npm run build` z osadzonym Noto Sans. Wynik trafia do `dist/assets/downloads/`. Pakiet SEOhost: `SkuteczneCV_v1.3.3_SEOhost.zip` z udanego CI. Uzupełnienie danych sprzedawcy wymaga zweryfikowanych informacji i decyzji właściciela. Instrukcja: `deployment/SEOhost.md`. Sprawdź wizualnie oba rendery PDF i widoki Playwright; sam wynik automatyczny nie zastępuje przeglądu.
