# SEOhost DirectAdmin: skutecznecv.davmax.pl
1. W DirectAdmin dodaj skutecznecv.davmax.pl jako osobną domenę. Zanotuj docelowy katalog i właściwy IPv4 hostingu.
2. U aktywnego operatora DNS domeny davmax.pl (OVH tylko jeśli obsługuje jej aktywną strefę) dodaj rekord A: skutecznecv -> IPv4 SEOhost. Zachowaj MX, TXT i rekordy pozostałych usług. Nie twórz konfliktującego CNAME/AAAA.
3. Po wskazaniu DNS wystaw certyfikat Let's Encrypt dla skutecznecv.davmax.pl i włącz wymuszenie HTTPS w DirectAdmin.
4. Zrób kopię dotychczasowych plików. Wybierz lokalną paczkę z portretem lub artefakt z inicjałami z GitHub Actions po udanym CI. W przypadku pobrania artefaktu rozpakuj najpierw zewnętrzne archiwum. Właściwy plik `SkuteczneCV_v1.5.0_SEOhost.zip` prześlij do katalogu public_html tej subdomeny i rozpakuj. Usuń archiwum z public_html. index.html musi znajdować się bezpośrednio w katalogu docelowym. Nie przesyłaj pełnego e-booka, źródeł projektu ani node_modules.
5. Plik .htaccess jest dołączony z nagłówkami bezpieczeństwa Apache/LiteSpeed; sprawdź obsługę i nagłówki po publikacji. Jeżeli wystąpi HTTP 500, przywróć poprzednią konfigurację i skontaktuj się z hostingiem. HTTPS wymusza DirectAdmin, nie .htaccess.
6. Sprawdź HTTPS, grafikę, menu, FAQ, oba motywy, przyciski i poprawność danych/prawnych informacji sprzedawcy oraz dostawy przez Naffy. Nie wykonuj rzeczywistej płatności bez zgody. Zachowaj Netlify jako preview.
7. Pakiet nie wymaga Node.js na SEOhost. GitHub tworzy pakiet po pomyślnych testach. Przed publikacją przejrzyj właściwy wariant strony i uzyskaj zgodę właściciela.

8. Przed instalacją sprawdź raport `playwright-report` z tego samego commitu, w tym katalog `pdf-report` z renderami obu stron PDF i planszą polskich znaków. Sprawdź również podgląd Netlify: menu i kotwice przed zgodą, ponowne otwarcie ustawień w stopce po odmowie/akceptacji, oba motywy, wszystkie 3 strony, favicon i obraz Open Graph. Po instalacji sprawdź faktyczny odbiór zdarzeń GA4 po zgodzie oraz brak pomiaru bez zgody. Zachowaj poprzedni pakiet do przywrócenia. Przed publikacją zweryfikuj dane sprzedawcy i dokumenty prawne.

## Wersja 1.5.0

Lokalny ZIP zawiera zdjęcie autora. Zdjęcie będzie publicznie dostępne po wdrożeniu tej paczki. Wersja z GitHub Actions ma inicjały DŚ. Zweryfikuj dane z listy w RELEASE-1.5.0-COMPLETE.md. Pamiętaj o katalogu assets/fonts i pliku .htaccess. Wersja lokalna ZIP zawiera bezpośrednio pliki serwera. Tylko przy pobieraniu z GitHub Actions występuje dodatkowe opakowanie artefaktu ZIP.
