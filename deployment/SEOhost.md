# SEOhost DirectAdmin: skutecznecv.davmax.pl
1. W DirectAdmin dodaj skutecznecv.davmax.pl jako osobną domenę. Zanotuj docelowy katalog i właściwy IPv4 hostingu.
2. U aktywnego operatora DNS domeny davmax.pl (OVH tylko jeśli obsługuje jej aktywną strefę) dodaj rekord A: skutecznecv -> IPv4 SEOhost. Zachowaj MX, TXT i rekordy pozostałych usług. Nie twórz konfliktującego CNAME/AAAA.
3. Po wskazaniu DNS wystaw certyfikat Let's Encrypt dla skutecznecv.davmax.pl i włącz wymuszenie HTTPS w DirectAdmin.
4. Po udanym CI dla zaakceptowanego commitu pobierz artefakt `SkuteczneCV_v1.2_SEOhost` z GitHub Actions. Rozpakuj pobrane archiwum, a znajdujący się w nim plik `SkuteczneCV_v1.2_SEOhost.zip` prześlij do katalogu public_html tej subdomeny i rozpakuj. Zrób kopię istniejących plików. Usuń archiwum z public_html. index.html musi znajdować się bezpośrednio w katalogu docelowym. Nie przesyłaj pełnego ebooka, źródeł projektu ani node_modules.
5. Plik .htaccess jest dołączony z nagłówkami bezpieczeństwa Apache/LiteSpeed; sprawdź obsługę i nagłówki po publikacji. Jeżeli wystąpi HTTP 500, przywróć poprzednią konfigurację i skontaktuj się z hostingiem. HTTPS wymusza DirectAdmin, nie .htaccess.
6. Sprawdź HTTPS, grafikę, menu, FAQ, oba motywy, przyciski i poprawność danych/prawnych informacji sprzedawcy oraz dostawy przez Naffy. Nie wykonuj rzeczywistej płatności bez zgody. Zachowaj Netlify jako preview.
7. Pakiet nie wymaga Node.js na SEOhost. Generowany jest tylko, gdy CI zakończy kontrole sukcesem; przed publikacją nadal wymagany jest przegląd wizualny i akceptacja właściciela.
