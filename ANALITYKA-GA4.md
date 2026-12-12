# Skuteczne CV 1.5.0 · GA4

Identyfikator G-97DPZ2VWJG. Pomiar tylko na produkcyjnym HTTPS po zgodzie. Podglądy Netlify nie mierzą, localhost używa fikcyjnego ID. Wycofanie zgody w stopce.

## Przed publikacją
1. W GA4 sprawdź strumień danych, domenę i ID. Wyłącz pomiar zaawansowany (unikamy dublowania zdarzeń i zbierania dowolnych parametrów), Google signals, personalizację reklam i zbieranie danych użytkownika. Zweryfikuj ustawienia redakcji danych i okres przechowywania zdarzeń (np. 2 miesiące). Sprawdź informacje o prywatności administratora i transferach danych; panel to propozycja techniczna, nie audyt prawny.
2. Po sukcesie CI pobierz pakiet SEOhost. Zrób kopię obecnej witryny i wgraj pliki. W oknie prywatnym sprawdź brak żądań Google przed zgodą oraz po odmowie, po zgodzie sprawdź Tag Assistant i raport Czas rzeczywisty. Wycofaj zgodę i zweryfikuj brak kolejnych żądań. Testy z atrapą tagu nie potwierdzają rzeczywistego odbioru danych.
3. W GA4 możesz oznaczyć buy_click jako kluczowe zdarzenie zainteresowania. Nie oznaczaj jako purchase; sprzedaż sprawdzaj w Naffy.

## Zdarzenia

Od wersji 1.5.0 zdarzenie `buy_click` obejmuje również przyciski zakupu w czytniku i na pasku mobilnym. Wszystkie cztery miejsca podlegają temu samemu ustawieniu zgody. Rzeczywiste zamówienia sprawdzaj w Naffy.

page_view (odsłona), article_view (otwarcie artykułu), checklist_download (kliknięcie pobrania PDF), buy_click (kliknięcie do Naffy), scroll_90 (90% długości strony).

UTM: facebook, linkedin, instagram, youtube, tiktok, newsletter, google; organic_social, organic, email, referral; checklista_ats, ebook_cv, poradnik_cv, skuteczne_cv; post_1, short_1, karuzela_1 itd. Kod filtruje parametry page_location. Nie umieszczaj danych osobowych w URL. Sprawdź rzeczywiste parametry Google.

https://skutecznecv.davmax.pl/?utm_source=facebook&utm_medium=organic_social&utm_campaign=checklista_ats#checklista

https://skutecznecv.davmax.pl/?utm_source=linkedin&utm_medium=organic_social&utm_campaign=checklista_ats#checklista

Dokumentacja: https://developers.google.com/tag-platform/security/concepts/consent-mode?hl=pl oraz https://developers.google.com/analytics/devguides/collection/ga4/reference/config?hl=pl .

Pasek v1.3.1 znajduje się w osobnym wierszu widoku, nie nad treścią. Podgląd Netlify pokazuje pasek bez uruchamiania GA4; ustawienia zgody z v1.3.0 zachowują ważność.

W v1.3.2 skrócono widoczny komunikat i umieszczono pełne wyjaśnienie w Szczegółach. Nagłówek jest dostępny dla czytników ekranu. Pola dotykowe decyzji mają co najmniej 44 px. Klucz zgody i mechanizm pomiaru pozostają niezmienione.

## Wersja 1.3.3

Naprawa blokady przewijania dokumentu i obsługi kotwic, również przy bezpośrednim wejściu z fragmentem URL. Klucz zgody, identyfikator pomiaru, CSP i zdarzenia GA4 bez zmian. Testy sprawdzają geometrię paska i nagłówka na telefonie i komputerze po kliknięciu kotwic i ponownym otwarciu ustawień. W podglądzie Netlify pomiar pozostaje wyłączony. Po wdrożeniu sprawdź odmowę, akceptację, wycofanie zgody i odbiór zdarzeń w prawdziwym GA4.
