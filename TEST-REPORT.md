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

## Wyniki CI z 1 grudnia 2026 (commit 5af6572)

Przebieg 46735018106: npm install OK, npm test 8/8, build OK. Grafiki: 653212 B (oryginały 1436740 B, ok. 54,5% redukcji). Netlify Deploy Preview: success. Instalacja przeglądarek zakończyła się błędem: Ubuntu 26.04 nie jest obsługiwane przez Playwright 1.51.1. Testy przeglądarkowe pominięto. npm zgłosił 3 podatności high bez szczegółowej listy.

Korekta: runner przypięty do Ubuntu 24.04, Playwright zaktualizowany do 1.58.2 (zawiera poprawkę CVE-2025-59288), dodano audyt npm i artefakty lockfile oraz raportu. Weryfikacja nowego commitu oczekuje na CI. Nie obniżono wymagań testów i nie zmieniono wyglądu strony. Brak scalenia z main.

## Wyniki commitu d8573d7

Przebieg 46737505408: instalacja przeglądarek OK, 23/27 Playwright, 4 błędy: Chromium FAQ bez JS timeout, kontrast axe w trzech silnikach. Audyt: 1 high; JSON nie był widoczny w logach. Zmieniono odcienie tekstu dla kontrastu, usunięto przejście koloru tła nagłówka i płynne przewijanie bez JS. sharp 0.35.6 zastępuje 0.33.5 ze względu na opublikowane advisories (https://github.com/lovell/sharp/security/advisories/GHSA-wq5f-xc86-pv6w). Dokładny wynik audytu będzie widoczny w kolejnych logach. Dodano generowanie pakietu SEOhost tylko po sukcesie wszystkich kontroli. Nie scalono main.

## v1.2

Bazą jest bd8fdf0: 8/8 testów statycznych, 27/27 Playwright, 0 podatności npm. Dwa nowe testy statyczne i trzy testy Playwright w każdym z trzech silników sprawdzają nowy PDF, poradniki, canonical, sitemapę, nawigację bez JS oraz dostępność. Nowa wersja wymaga wyników CI. Odtworzono PDF z tych samych 15 punktów (zmieniono układ techniczny i krój PDF na Helvetica; oryginalnego binarnego PDF nie można bezpośrednio przekazać integracją). Wymagana kontrola wizualna PDF i podglądu przed publikacją. Nie scalono main.

## Lokalizacja źródeł na Polskę

Przebieg 46877522101 dla 11a5238 zakończył się sukcesem, łącznie z audytem i pakietem SEOhost. Zmieniono źródła w obu artykułach i PDF na polskojęzyczne, zapisano zasady redakcyjne i dodano test zakresu źródeł oraz zgodności PDF z generatorem. Nowe CI oczekuje na wynik. Nie zmieniono stylów ani procesu płatności.

## v1.3.0

Dodano test statyczny oraz trzy scenariusze Playwright w trzech silnikach. Atrapą sprawdzamy zgodę, zdarzenia i wycofanie. Wymagana weryfikacja rzeczywista po publikacji oraz kontrola prywatności i ustawień GA4. Brak integracji purchase z Naffy.

### Korekta testów FAQ (v1.3)

Przebieg 48544684364 dla 62bc438: 39/45 Playwright, 6 nieudanych testów (dwa scenariusze FAQ w Chromium, Firefox, WebKit), wszystkie 9 scenariuszy analityki zaliczone, npm test i build zaliczone, npm audit 0 podatności. Netlify success. Przyczyna: ogólne selektory summary/details wybierały nowy panel prywatności zamiast FAQ. Testy ograniczono do #faq details.faq-item, zachowano wszystkie asercje i liczbę testów; dodano kontrolę 7 pytań, niezależności panelu prywatności i jego ukrycia bez JS. Kod produkcyjny, CSP, zgody, analityka i konfiguracja pakietu niezmienione. Nowy przebieg CI wymagany; pakiet SEOhost powstaje wyłącznie po pełnym sukcesie. Nie scalono main.

## v1.3.1

Wynik wersji bazowej be59ef6: 12/12 statycznych, 45/45 Playwright, npm audit 0. Zmieniono układ paska na osobną przestrzeń, zachowując istniejące testy. Dodano testy geometrii i klikalności przed wyborem, obu motywów, ustawień i przewijania. Weryfikacja nowego commitu przez CI; pakiet wyłącznie po pełnym sukcesie. Realny odbiór zdarzeń GA4 wymaga kontroli na produkcji. Nie scalono main.

## v1.3.2

Baza ab72c6a: 13/13 statycznych, 54/54 Playwright, npm audit 0. Zmieniono układ i skrócono etykiety, zachowano wszystkie scenariusze i prywatność. Dodatkowy test w każdym silniku weryfikuje wysokość, obszary dotykowe, dostępne nazwy, szczegóły i obsługę klawiaturą. Pakiet SEOhost tylko po pełnym sukcesie CI. Realny pomiar GA4 do sprawdzenia na produkcji.

Przebieg 48558605692: 13/13 statycznych, 54/57 Playwright, 0 podatności npm. Trzy niepowodzenia dotyczą limitu 112 px przy szerokości 390 px (114,03/114,10/113 px). Zmniejszono wyłącznie pionowy padding na telefonach z 5 do 3 px, zachowując obszary dotykowe 44 px, fonty, pełną informację, CSP i wszystkie wymagania testowe. Ponowne CI wymagane.

## v1.3.3

Zakres regresji: osadzanie fontów i mapa Unicode, kontrola treści i rzeczywistego renderu dwóch stron oraz 36 glifów Noto Sans Regular/Bold; geometria paska i nagłówka przy ponownym otwarciu ustawień i nawigacji z kotwicą (także przeładowanie), oba rozmiary viewport; nagłówki stopki, metadane społecznościowe, favicon i dostępność plików. Poppler oznaczał pole sub jako no mimo subset:true; wymagana jest rzeczywista obecność osadzonego fontu i mapy Unicode, poprawny tekst i raster, nie określony sposób nazwania podzbioru. Wyników CI nie deklarujemy przed zakończeniem testów. Dane sprzedawcy wymagają niezależnej weryfikacji. Przed publikacją obowiązkowy przegląd wizualny renderów PDF i podglądu oraz akceptacja właściciela.

Kolejny test rasteryzacji wykazał pusty glif ą mimo osadzonego podzbioru. Zmieniono generator na pełne osadzanie obu krojów Noto Sans (subset:false); test nadal wymaga niepustej rasteryzacji wszystkich 36 glifów i różnicy względem bazowych liter. Wynik pełnego osadzenia wymaga potwierdzenia w kolejnym CI.

### Regresja Chromium po commicie 9ac840c

Oba przebiegi CI: 15/15 statycznych, 65/66 Playwright, test PDF (36/36 glifów i render obu stron) zaliczony, npm audit 0. Bezpośrednie wejście /#checklista przesuwało nagłówek i panel o 85 px przy window.scrollY=0. Hipoteza: przewijanie programowe body z overflow:hidden. Wprowadzono overflow:clip na html i body, zerowanie scrollTop/scrollLeft obu elementów oraz test bezpośredniego wejścia z UTM, próby przewijania body i przywrócenia historii. Zachowano wszystkie wcześniejsze testy geometrii i prywatności. Wynik wymaga potwierdzenia w nowym CI.

## 1.3.4 · kontrola przed wydaniem

Pierwszy przebieg lokalny w Chromium przy 390 × 844 px z paskiem cookies dał początek przycisku na ok. 343 px i wysokość strony 7485 px po załadowaniu kroju pisma. Przy 320 × 568 px przycisk również mieścił się w całości w widoku. Rozwinięcie spisu treści zwiększa długość strony. Wyniki dotyczą układu, nie sprzedaży.

Uruchomienie z czystego katalogu wymaga Node 22 lub nowszego, Popplera oraz przeglądarek Playwright.

```sh
npm ci
npm test
npm run test:pdf
npm run build
npx playwright install chromium firefox webkit
npm run test:browser
npm audit --audit-level=high
```

Oczekiwany zakres obejmuje 17 kontroli statycznych, wyrenderowanie obu stron PDF i 36 glifów oraz 27 scenariuszy w trzech silnikach. Raport z GitHub Actions dla danego commitu rozstrzyga o wyniku CI. Kliknięcie zakupu nie jest potwierdzeniem płatności. Nie ma transakcji ani danych klientów w testach.

# Weryfikacja 1.4.0

Zakres obejmuje 19 kontroli statycznych, dwie strony PDF i 36 glifów oraz 30 scenariuszy w każdym z trzech silników. Dodatkowe przypadki obejmują zmianę kolejności dokumentów, otwieranie właściwego obrazu, galerię z klawiaturą i działanie bez JavaScript.

GitHub Actions sprawdza standardową kompilację z inicjałami. Wynik dla danego commitu znajduje się w raporcie CI. W celu sprawdzenia lokalnej paczki po testach statycznych i PDF wykonaj `npm run build:local` i uruchom testy przeglądarkowe. Porównaj pliki z publicznym wynikiem budowania, sprawdź odnośnik do obrazu i brak metadanych w WebP. Nie udostępniaj raportów z portretem w repozytorium.

# Weryfikacja 1.5.0

Zakres obejmuje 21 kontroli statycznych, dwie strony PDF z 36 sprawdzanymi glifami oraz 36 scenariuszy w każdym z trzech silników przeglądarkowych. Wynik publicznej kompilacji dla danego commitu jest w GitHub Actions.

Nowe testy sprawdzają ukrywanie paska zakupu, przenoszenie wyboru motywu po zmianie szerokości, pięć widoków czytnika, gesty, nawigację, powiększenie, dostępność oraz zmianę ceny i adresu koszyka. Testy analityki używają lokalnego identyfikatora oraz atrapy skryptu Google. Nie realizują transakcji.

Przy lokalnym sprawdzaniu wersji z portretem zbuduj ją przez `npm run build:local`. Porównaj pliki z wynikiem `npm run build` i zachowaj raporty zawierające portret poza repozytorium.
