# Dokumentacja projektu Drugs Rem

## 1. Opis koncepcji programu - lista wymagan

Projekt **Drugs Rem** jest aplikacja mobilna sluzaca do wspierania regularnego przyjmowania lekow. Program pozwala uzytkownikowi ustawic jedna lub wiele codziennych godzin przyjecia dawki, sprawdzac aktualny status leku oraz prowadzic lokalna historie wykonanych i pominietych dawek. Aplikacja jest przeznaczona do pracy na urzadzeniach mobilnych, a dodatkowo posiada wariant webowy uruchamiany przez Expo.

Lista wymagan funkcjonalnych:

- uzytkownik moze zdefiniowac codzienne godziny przyjmowania leku,
- uzytkownik moze dodawac kolejne godziny dawkowania,
- uzytkownik moze usuwac zapisane godziny dawkowania, jezeli istnieje wiecej niz jedna pozycja,
- aplikacja pokazuje aktualny status dawki: brak konfiguracji, nadchodzaca dawka, dawka do przyjecia, dawka opozniona, dawka przyjeta lub dawka pominieta,
- aplikacja wyswietla odliczanie do najblizszej zaplanowanej dawki,
- uzytkownik moze potwierdzic przyjecie dawki przyciskiem „Wzialem lek”,
- aplikacja zapisuje, czy dawka zostala przyjeta o czasie, z opoznieniem albo zostala pominieta,
- aplikacja automatycznie oznacza jako pominiete dawki, dla ktorych uplynal termin i nie zapisano potwierdzenia,
- aplikacja prezentuje podsumowanie historii w postaci liczby dawek przyjetych o czasie, opoznionych i pominietych,
- aplikacja pokazuje liste ostatnich wpisow historii,
- dane uzytkownika sa przechowywane lokalnie na urzadzeniu,
- aplikacja dziala w trybie jasnym i ciemnym zgodnie z ustawieniami systemu,
- interfejs powinien byc czytelny, prosty i dostosowany do kontekstu medycznego.

Lista wymagan niefunkcjonalnych:

- aplikacja powinna dzialac na Androidzie, iOS oraz w przegladarce internetowej,
- interfejs powinien zachowywac bezpieczne odstepy od krawedzi ekranu i elementow systemowych,
- dane powinny pozostac dostepne po ponownym uruchomieniu aplikacji,
- logika obliczania statusu dawki powinna byc oddzielona od warstwy widoku,
- struktura projektu powinna umozliwiac dalsza rozbudowe, np. o powiadomienia, wiele lekow lub eksport historii.

## 2. Opis technologii wykonania - uzyta technologia i biblioteki

Aplikacja zostala wykonana w technologii **Expo** z uzyciem **React Native** i **TypeScript**. Expo zapewnia srodowisko uruchomieniowe, konfiguracje projektu mobilnego oraz narzedzia do budowania aplikacji na Androida, iOS i web. Projekt korzysta z Expo SDK 56, ktore zgodnie z dokumentacja tej wersji jest powiazane z React Native 0.85, React 19.2.3 oraz React Native Web 0.21.0.

Najwazniejsze technologie i biblioteki:

- **Expo SDK 56** - zestaw bibliotek i narzedzi do tworzenia aplikacji React Native. W projekcie odpowiada za konfiguracje aplikacji, uruchamianie, budowanie oraz integracje z platformami mobilnymi.
- **React 19.2.3** - biblioteka do budowy interfejsu uzytkownika w modelu komponentowym.
- **React Native 0.85.3** - framework pozwalajacy tworzyc natywne widoki mobilne za pomoca komponentow React.
- **TypeScript 6.0.3** - jezyk oparty na JavaScript, dodajacy statyczne typowanie. W projekcie typowane sa m.in. ustawienia leku, rekordy historii, statusy dawek i kolory motywu.
- **expo-router** - biblioteka routingu dla Expo. Projekt uzywa routingu plikowego, w ktorym pliki z katalogu `src/app` odpowiadaja ekranom aplikacji.
- **expo-router/unstable-native-tabs** - mechanizm natywnych zakladek uzywany w aplikacji mobilnej.
- **expo-router/ui** - zestaw komponentow routingu uzywany w wariancie webowym do budowy niestandardowej listy zakladek.
- **expo-sqlite** - biblioteka dostepu do SQLite. Projekt wykorzystuje modul `expo-sqlite/kv-store`, czyli magazyn klucz-wartosc oparty o SQLite, do lokalnego zapisu ustawien i historii na platformach natywnych.
- **localStorage** - webowy mechanizm przechowywania danych. W wariancie webowym zastępuje natywny magazyn SQLite KV.
- **expo-symbols** - biblioteka ikon systemowych, wykorzystywana do prezentacji statusow dawek oraz elementow interfejsu.
- **react-native-safe-area-context** - biblioteka obslugujaca bezpieczne obszary ekranu, np. wyciecia, pasek statusu i dolne obszary systemowe.
- **react-native-screens** - biblioteka usprawniajaca prace z natywnymi ekranami w nawigacji.
- **react-native-gesture-handler** oraz **react-native-reanimated** - biblioteki wspierajace gesty i animacje w ekosystemie React Native.
- **expo-splash-screen** - konfiguracja ekranu startowego aplikacji.
- **expo-font**, **expo-image**, **expo-system-ui**, **expo-linking**, **expo-web-browser** - biblioteki Expo dostarczajace dodatkowe funkcje zwiazane z fontami, obrazami, integracja systemowa, linkami i otwieraniem stron.
- **ESLint z eslint-config-expo** - narzedzia do kontroli jakosci i stylu kodu.

Konfiguracja projektu znajduje sie w pliku `app.json`. Zawiera m.in. nazwe aplikacji, identyfikatory pakietow, konfiguracje ikon, ustawienie orientacji pionowej, schemat linkow `drugsrem`, konfiguracje splash screena, plugin `expo-router`, plugin `expo-sqlite` oraz eksperymenty `typedRoutes` i `reactCompiler`.

## 3. Opis implementacji - struktura programu i rola elementow

Projekt ma strukture typowa dla aplikacji Expo Router. Kod zrodlowy aplikacji znajduje sie w katalogu `src`, a konfiguracja natywnych projektow Android i iOS znajduje sie odpowiednio w katalogach `android` i `ios`.

Glowne elementy katalogu glownego:

- `app.json` - glowna konfiguracja Expo: nazwa aplikacji, slug, wersja, ikony, identyfikatory pakietow, pluginy i ustawienia platform.
- `package.json` - lista zaleznosci, wersja aplikacji oraz skrypty uruchomieniowe: `start`, `android`, `ios`, `web`, `lint`.
- `tsconfig.json` - konfiguracja TypeScript.
- `eslint.config.js` - konfiguracja ESLint.
- `README.md` - bazowy opis projektu Expo i instrukcje uruchomienia.
- `DESIGN.md` - opis zalozen wizualnych aplikacji, kolorystyki, typografii, komponentow i stylu interfejsu.
- `assets` - zasoby statyczne, m.in. ikony aplikacji, ikony zakladek i grafiki startowe.
- `android` - wygenerowany projekt natywny Android.
- `ios` - wygenerowany projekt natywny iOS wraz z konfiguracja Xcode i Podami.
- `scripts` - skrypty pomocnicze, np. reset projektu.
- `reports` - materialy projektowe, np. plan.

Struktura katalogu `src`:

- `src/app` - ekrany aplikacji obslugiwane przez Expo Router.
- `src/components` - komponenty wspolne i komponenty nawigacji.
- `src/constants` - stale projektowe, przede wszystkim motyw, kolory i odstepy.
- `src/domain` - logika domenowa zwiazana z dawkami lekow.
- `src/hooks` - hooki React laczace logike aplikacji z komponentami.
- `src/storage` - warstwa zapisu i odczytu danych lokalnych.
- `src/global.css` - globalne style dla wersji webowej.

Opis najwazniejszych plikow aplikacji:

- `src/app/_layout.tsx` - glowny layout aplikacji. Ustawia motyw `ThemeProvider`, wyswietla animowana nakladke startowa oraz renderuje zakladki aplikacji przez komponent `AppTabs`.
- `src/app/index.tsx` - ekran glowny „Dzisiaj”. Pobiera status z hooka `useMedication`, wyswietla aktualna informacje o dawce, harmonogram oraz przycisk potwierdzenia przyjecia leku, jezeli dawka jest dostepna do potwierdzenia.
- `src/app/settings.tsx` - ekran ustawien. Pozwala ustawic godzine dawki, dodawac nowe godziny, usuwac zapisane pozycje oraz zapisuje harmonogram przez `saveDoseTimes`.
- `src/app/summary.tsx` - ekran podsumowania. Pokazuje liczbe dawek przyjetych o czasie, opoznionych i pominietych oraz liste ostatnich rekordow historii.
- `src/components/app-tabs.tsx` - natywna implementacja dolnej nawigacji w zakladkach z uzyciem `NativeTabs`.
- `src/components/app-tabs.web.tsx` - webowa implementacja nawigacji zakladkowej z uzyciem `expo-router/ui`.
- `src/components/animated-icon.tsx` oraz `src/components/animated-icon.web.tsx` - komponent animowanej ikony lub nakladki startowej, rozdzielony na implementacje natywna i webowa.
- `src/components/themed-text.tsx` i `src/components/themed-view.tsx` - komponenty pomocnicze, ktore stosuja kolory z motywu.
- `src/components/external-link.tsx`, `src/components/hint-row.tsx`, `src/components/web-badge.tsx` - komponenty pomocnicze uzywane do budowy interfejsu i elementow informacyjnych.
- `src/constants/theme.ts` - definicja kolorow jasnego i ciemnego motywu, typ `ThemeColor`, rodziny fontow, skala odstepow, wysokosc dolnej nawigacji oraz maksymalna szerokosc tresci.
- `src/hooks/use-theme.ts` - hook zwracajacy aktywny zestaw kolorow na podstawie aktualnego schematu systemowego.
- `src/hooks/use-color-scheme.ts` i `src/hooks/use-color-scheme.web.ts` - platformowe warianty pobierania schematu kolorow.
- `src/hooks/use-medication.ts` - glowny hook aplikacyjny. Laduje ustawienia i historie, odswieza status po wejściu na ekran, aktualizuje czas co 30 sekund, zapisuje godziny dawek, potwierdza przyjecie dawki i udostepnia komponentom gotowe dane.
- `src/domain/medication.ts` - centralna logika biznesowa. Zawiera typy `MedicationSettings`, `DoseRecord`, `DoseStatus`, `CurrentDoseStatus` i `DoseSummary`, funkcje normalizacji godzin, obliczania najblizszej i aktualnej dawki, oznaczania dawki jako przyjetej lub pominietej, liczenia podsumowania oraz formatowania dat i godzin w jezyku polskim.
- `src/storage/medication-storage.ts` - punkt eksportu warstwy storage. W aktualnej strukturze eksportuje implementacje webowa jako domyslna dla importow wspolnych.
- `src/storage/medication-storage.native.ts` - natywna implementacja storage z uzyciem `expo-sqlite/kv-store`. Przechowuje ustawienia pod kluczem `medication.settings` oraz historie pod kluczem `medication.doseRecords`.
- `src/storage/medication-storage.web.ts` - implementacja storage dla przegladarki, oparta o `globalThis.localStorage`.

Przeplyw danych w aplikacji:

1. Komponent ekranu wywoluje hook `useMedication`.
2. Hook laduje ustawienia i rekordy historii z warstwy `storage`.
3. Dane sa normalizowane przez funkcje domenowe, np. `normalizeMedicationSettings` i `normalizeDoseTimes`.
4. Funkcja `markMissedDoses` dopisuje pominięte dawki, jezeli harmonogram wskazuje zalegle wpisy bez potwierdzenia.
5. Funkcja `getCurrentDoseStatus` oblicza aktualny stan dawki na podstawie harmonogramu, historii i biezacego czasu.
6. Ekrany prezentuja status, szczegoly harmonogramu i podsumowanie historii.
7. Po nacisnieciu „Wzialem lek” funkcja `takeDose` wywoluje `markDoseAsTaken`, zapisuje nowy rekord i odswieza stan interfejsu.

Logika statusow:

- `unconfigured` - brak ustawionego harmonogramu,
- `upcoming` - istnieje zaplanowana dawka, ale jej czas jeszcze nie nadszedl,
- `due` - dawka jest w godzinnym oknie przyjecia o czasie,
- `late` - od zaplanowanej godziny minela ponad godzina,
- `taken` - dawka ma zapisany rekord przyjecia,
- `missed` - dawka zostala oznaczona jako pominieta.

Warstwa przechowywania danych zapisuje dwa typy informacji: ustawienia harmonogramu oraz rekordy historii dawek. Rekord historii zawiera identyfikator dawki, czas planowany, opcjonalny czas przyjecia oraz status. Identyfikator dawki jest tworzony na podstawie daty i godziny planowanej dawki, dzieki czemu ta sama dawka nie jest zapisywana wielokrotnie.

## 4. Opis warstwy uzytkowej - widoki ekranu do uzupelnienia

Warstwa uzytkowa zostala zaprojektowana jako prosta aplikacja z trzema glownymi widokami dostepnymi z nawigacji zakladkowej. Interfejs wykorzystuje karty, duze naglowki, czytelne statusy kolorystyczne oraz ikony symbolizujace stan dawki. Styl aplikacji jest zgodny z zalozeniami z `DESIGN.md`: ma byc kliniczny, spokojny, czytelny i pomocny w szybkim sprawdzeniu informacji.

### Widok „Dzisiaj”

Rola widoku:

- pokazuje aktualny stan najblizszej lub aktywnej dawki,
- informuje, czy dawka jest nadchodzaca, gotowa do przyjecia, opozniona, przyjeta albo pominieta,
- wyswietla zaplanowane godziny przyjmowania leku,
- udostepnia przycisk potwierdzenia „Wzialem lek”, kiedy potwierdzenie jest mozliwe,
- pokazuje dodatkowa informacje o kolejnym kroku, np. odliczanie, aktywny przycisk lub zapis w historii.

Miejsce na zrzut ekranu:

![Widok Dzisiaj](sciezka/do/zrzutu-ekranu-dzisiaj.png)

### Widok „Ustawienia”

Rola widoku:

- pozwala zdefiniowac godzine przyjmowania leku,
- prezentuje zapisane godziny dawek,
- pozwala dodawac kolejna dawke do harmonogramu,
- pozwala usuwac dawki, jezeli harmonogram zawiera wiecej niz jedna godzine,
- wykorzystuje prosty wybor godziny i minut za pomoca przyciskow zwiekszania oraz zmniejszania wartosci.

Miejsce na zrzut ekranu:

![Widok Ustawienia](sciezka/do/zrzutu-ekranu-ustawienia.png)

### Widok „Wyniki” / „Podsumowanie”

Rola widoku:

- prezentuje statystyki historii dawek,
- pokazuje liczbe dawek przyjetych o czasie,
- pokazuje liczbe dawek przyjetych z opoznieniem,
- pokazuje liczbe dawek pominietych,
- wyswietla liste ostatnich wpisow z data planowanej dawki i opcjonalna godzina przyjecia.

Miejsce na zrzut ekranu:

![Widok Wyniki](sciezka/do/zrzutu-ekranu-wyniki.png)

### Nawigacja i zachowanie interfejsu

Aplikacja korzysta z trzech zakladek: „Dzisiaj”, „Ustawienia” i „Wyniki”. Na urzadzeniach mobilnych nawigacja jest realizowana przez natywne zakladki, natomiast w wersji webowej przez niestandardowa liste zakladek. Widoki sa przewijane, uwzgledniaja bezpieczne obszary ekranu oraz maksymalna szerokosc tresci, dzieki czemu pozostaja czytelne na roznych rozmiarach ekranow.

Kolory statusow pelnia funkcje informacyjne:

- niebieski oznacza informacje glowna lub dawke nadchodzaca,
- zielony oznacza dawke przyjeta,
- bursztynowy oznacza opoznienie,
- czerwony oznacza dawke pominieta,
- neutralny kolor oznacza brak konfiguracji.

Zrzuty ekranow mozna dodac w miejscach oznaczonych w tym rozdziale, podmieniajac przykladowe sciezki obrazow na rzeczywiste pliki zapisane w projekcie.
