# v1.1.0 (kandydat do wydania)

- Linki zakupu i podglądu działają bez JS, FAQ używa details/summary.
- Podgląd używa natywnego dialog, obsługuje Escape i powrót fokusu.
- Klawiatura, motyw, fallback menu i animacji, ograniczenie zaufanych URL.
- CSP i nagłówki, osobny katalog dist, optymalizacja grafik podczas budowania.
- Testy statyczne i Playwright/axe oraz dokumentacja publikacji.

## Weryfikacja

Kontrole statyczne wykonane przez integrację GitHub; pełne testy Node, kompresja i testy przeglądarkowe wymagają instalacji zależności. Raport CI po uruchomieniu jest źródłem prawdy o wynikach. Nie wykonano transakcji ani publikacji. Google Fonts nadal zewnętrzne (brak zweryfikowanych lokalnych plików fontu); brak wygenerowanego lockfile do czasu instalacji zależności. Zrzuty referencyjne main i ocena czytelności WebP, pomiary Lighthouse, weryfikacja sprzedawcy i checkoutu pozostają wymaganiami przed scaleniem. Nie obniżać jakości podglądów tylko dla osiągnięcia 700 kB.

# v1.2.0 (kandydat)

Darmowa dwustronicowa checklista ATS, dwa osobne artykuły poradnikowe, canonical, sitemap.xml, robots.txt, testy i pakiet SEOhost v1.2. PDF udostępniany bez rejestracji. Nie dodano analityki ani nowych zależności.

## Korekta redakcyjna v1.2

Polskojęzyczne źródła w obu artykułach i darmowym PDF, zasady redakcyjne oraz automatyczna kontrola odnośników i zgodności PDF z generatorem.

## v1.3.0 (kandydat)

GA4 z dobrowolną zgodą, pomiar odsłon, artykułów, kliknięć PDF i zakupu, scroll 90%, UTM. Funkcje reklamowe wyłączone w kodzie. Podglądy bez pomiaru. Testy i instrukcja konfiguracji. Nie scalono main.

## v1.3.1 (kandydat)

Kompaktowy, responsywny pasek „Pliki cookies i prywatność” na dole widoku, osobna przestrzeń przewijania treści bez nakładki. Równe przyciski, szczegóły i ponowny wybór w stopce. Zachowano klucz, okres i warunki zgody GA4 oraz CSP. Podgląd Netlify demonstruje pasek bez pomiaru. Nowe testy geometrii, zakupu, dostępności i trwałości wyboru. Nie scalono main.

## v1.3.2 (kandydat)

Ultrakompaktowy pasek cookies z krótkim komunikatem, szczegółami i równorzędnymi przyciskami Odrzuć/Akceptuj. Nagłówek dostępny dla technologii asystujących; zachowano pełną informację, brak nakładki, mechanizm zgody i CSP. Dodano testy wysokości i dostępności. Podgląd wyłącznie demonstracyjny, bez GA4. Pakiet po sukcesie CI, bez scalenia main.

## v1.3.3 (kandydat naprawczy)

Osadzony Noto Sans i test renderowania 36 polskich glifów oraz obu stron PDF; naprawa blokady przewijania i kotwic w trybie paska cookies; favicon SVG/ICO, metadane Open Graph i miniatura z okładki; nagłówki H2 stopki i kolory przycisków zgodne z motywem; aktualizacja instrukcji publikacji. Bez zmian identyfikatora GA4, ustawień sprzedawcy, linków sprzedaży, produkcji i main. Ostateczne wyniki: GitHub Actions dla aktualnego commitu.

## 1.3.4 · 12 grudnia 2026

- Zakup za 49 zł na pierwszym ekranie i trzy przykłady z rozdziału 4.
- Krótsza oferta, spis treści w kolejności czytania, wskazówki do pięciu szablonów i informacje o autorze.
- Powiększenie, przewijanie oraz otwieranie strony demonstracyjnej w osobnej karcie.
- Fonty na serwerze strony, opcjonalne dane kontaktowe i opis analityki osobny od prywatności w Naffy.
- Nowe kontrole telefonu, podglądu, spisu, prywatności i kontaktu. Zależności ustalone w package-lock.json.

# 1.4.0

- Logo CV, granatowo-turkusowa paleta i przełączanie okładki oraz wzoru CV na pierwszym ekranie.
- Pasek zawartości pakietu, wyróżnione liczby w przykładach przed i po, uproszczona stopka i prezentacja pakietu przy cenie.
- Galeria pięciu profili z obsługą klawiatury, telefonu i widokiem bez JavaScript. Jeden wzór z e-booka i cztery oznaczone przykłady treści.
- Wariant publiczny z inicjałami i lokalny ze zdjęciem spoza repozytorium.
- Testy galerii, podglądów i wariantu publicznego. Zachowano cenę, adres koszyka i ukryte pola kontaktowe.

# 1.5.0

- Większa okładka na telefonie, odnośniki do planu i oferty oraz zmiana motywu w menu mobilnym.
- Pasek zakupu po przewinięciu pierwszego ekranu. Nie konkuruje z komunikatem cookies, menu, czytnikiem, sekcją zakupu ani stopką.
- Jeden czytnik okładki i czterech stron z licznikiem, powiększaniem, nawigacją dotykową, klawiaturą i przyciskiem zakupu.
- Pięcioetapowy plan na 90 minut z przykładowymi przedziałami czasowymi.
- Testy układu mobilnego, widoczności paska, zmiany stron i obsługi zgody na analitykę. Zachowano wariant lokalny z portretem i publiczny z inicjałami.
