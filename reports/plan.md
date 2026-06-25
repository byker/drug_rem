# Plan budowy aplikacji przypominającej o lekach na iOS

## Cel aplikacji

Prosta aplikacja mobilna na iOS, która pozwala ustawić godzinę przyjęcia leku, pokazuje aktualny status dawki oraz prowadzi lokalną historię przyjęć. Wszystkie dane są przechowywane wyłącznie na urządzeniu.

## Zakres MVP

- Użytkownik ustala jedną stałą godzinę przyjęcia leku w ciągu dnia.
- Aplikacja pokazuje, czy aktualnie jest czas przyjęcia leku.
- Przed godziną dawki aplikacja odlicza czas do następnej dawki.
- Po nadejściu czasu dawki pojawia się przycisk `Wziąłem lek`.
- Przyjęcie leku do 1 godziny od ustalonej godziny liczy się jako dawka pobrana o czasie.
- Przyjęcie po czasie dłuższym niż 1 godzina liczy się jako dawka pobrana z opóźnieniem.
- Brak potwierdzenia przed następną zaplanowaną dawką liczy się jako dawka pominięta.
- Ekran podsumowania pokazuje liczbę dawek: o czasie, opóźnionych i pominiętych.

## Proponowana nawigacja

Aplikacja może użyć istniejącego Expo Routera i trzech ekranów w zakładkach lub prostego stosu ekranów:

1. `Ustawienia dawki` - konfiguracja godziny przyjęcia leku.
2. `Dzisiaj` - status aktualnej lub następnej dawki.
3. `Podsumowanie` - statystyki lokalnej historii przyjęć.

## Kolory z DESIGN.md

Plan implementacji powinien korzystać z palety `Clinical Clarity` z pliku `DESIGN.md`. Kolory mają znaczenie semantyczne, więc powinny komunikować stan dawki, poziom pilności i hierarchię interfejsu.

### Kolory bazowe

- Tło aplikacji: `background` - `#faf9fe`.
- Główne powierzchnie i karty: `surface-container-lowest` - `#ffffff`.
- Drugorzędne powierzchnie: `surface-container-low` - `#f4f3f8`.
- Podziały i delikatne separatory: `outline-variant` - `#c1c6d7`.
- Główny tekst: `on-surface` - `#1a1b1f`.
- Drugorzędny tekst i opisy: `on-surface-variant` - `#414755`.

### Kolory akcji i nawigacji

- Główna akcja, aktywna zakładka i zapis ustawień: `primary` - `#0058bc`.
- Tekst na głównych przyciskach: `on-primary` - `#ffffff`.
- Wzmocniony stan aktywny lub większy komponent akcji: `primary-container` - `#0070eb`.
- Tekst na kontenerze primary: `on-primary-container` - `#fefcff`.

### Kolory statusów dawki

- Dawka pobrana o czasie: `secondary` - `#006e28`.
- Jasne tło statusu pobranego o czasie: `secondary-fixed` - `#72fe88`.
- Tekst na jasnym statusie sukcesu: `on-secondary-fixed` - `#002107`.
- Dawka pobrana z opóźnieniem: `tertiary` - `#894d00`.
- Jasne tło statusu opóźnienia: `tertiary-fixed` - `#ffdcbf`.
- Tekst na jasnym statusie opóźnienia: `on-tertiary-fixed` - `#2d1600`.
- Dawka pominięta lub błąd krytyczny: `error` - `#ba1a1a`.
- Jasne tło statusu pominięcia: `error-container` - `#ffdad6`.
- Tekst na jasnym statusie pominięcia: `on-error-container` - `#93000a`.

### Zastosowanie na ekranach

- Ekran ustawień używa `primary` dla przycisku `Zapisz godzinę` i `outline` / `outline-variant` dla pól wyboru czasu.
- Ekran `Dzisiaj` używa `primary` dla przycisku `Wziąłem lek`, gdy dawka czeka na potwierdzenie.
- Status `Dawka przyjęta o czasie` używa zieleni `secondary` lub `secondary-fixed`.
- Status `Dawka przyjęta z opóźnieniem` używa bursztynowego `tertiary` lub `tertiary-fixed`.
- Status `Dawka pominięta` używa `error` lub `error-container`.
- Ekran podsumowania powinien używać tych samych kolorów statusów przy licznikach, żeby znaczenie było spójne w całej aplikacji.

## Ekran 1: Ustalanie godziny przyjęcia leku

### Elementy interfejsu

- Nagłówek: `Godzina przyjęcia leku`.
- Selektor czasu dla godziny i minut.
- Przycisk zapisu: `Zapisz godzinę`.
- Krótka informacja o aktualnie zapisanej godzinie.

### Zachowanie

- Po pierwszym uruchomieniu użytkownik widzi pustą konfigurację lub domyślną godzinę, np. `08:00`.
- Po zapisaniu godziny aplikacja utrwala ustawienie lokalnie.
- Zmiana godziny wpływa na kolejne dawki, ale nie powinna usuwać wcześniejszej historii.
- Po zapisaniu można automatycznie przejść na ekran `Dzisiaj`.

## Ekran 2: Status dawki

### Elementy interfejsu

- Aktualna zaplanowana godzina dawki.
- Główny komunikat statusu:
  - `Do następnej dawki pozostało: HH:MM`.
  - `Czas wziąć lek`.
  - `Dawka przyjęta o czasie`.
  - `Dawka przyjęta z opóźnieniem`.
  - `Dawka pominięta`.
- Przycisk `Wziąłem lek`, widoczny od ustalonej godziny do momentu potwierdzenia dawki lub oznaczenia jej jako pominiętej.

### Reguły statusu

Dla każdego dnia aplikacja wylicza jedną planowaną dawkę na podstawie zapisanej godziny.

- Jeśli aktualny czas jest przed dzisiejszą godziną dawki: pokazuj odliczanie do dzisiejszej dawki.
- Jeśli aktualny czas jest od ustalonej godziny do 1 godziny po niej: pokazuj `Czas wziąć lek` i przycisk `Wziąłem lek`.
- Jeśli użytkownik kliknie `Wziąłem lek` w oknie 1 godziny: zapisz dawkę jako `onTime`.
- Jeśli użytkownik kliknie `Wziąłem lek` później niż 1 godzina po ustalonej godzinie, ale przed kolejną dawką: zapisz dawkę jako `late`.
- Jeśli rozpocznie się kolejny dzień dawki, a poprzednia dawka nie została potwierdzona: zapisz poprzednią jako `missed`.
- Po potwierdzeniu dawki przycisk znika do następnej zaplanowanej dawki.

## Ekran 3: Podsumowanie

### Elementy interfejsu

- Licznik: `Pobrano o czasie`.
- Licznik: `Pobrano z opóźnieniem`.
- Licznik: `Pominięto`.
- Opcjonalnie lista ostatnich dawek z datą, godziną planowaną, godziną faktyczną i statusem.

### Zakres statystyk

Na start wystarczy podsumowanie całej lokalnej historii.

## Model danych lokalnych

### Ustawienia

```ts
type MedicationSettings = {
  doseTime: string; // format HH:mm, np. "08:00"
};
```

### Historia dawek

```ts
type DoseStatus = "onTime" | "late" | "missed";

type DoseRecord = {
  id: string;
  scheduledAt: string; // ISO datetime planowanej dawki
  takenAt?: string; // ISO datetime potwierdzenia, brak dla missed
  status: DoseStatus;
};
```

### Przechowywanie

- Użyć lokalnego storage, np. `AsyncStorage` albo `expo-sqlite`.
- Dla MVP wystarczy `AsyncStorage`, bo dane są niewielkie i mają prostą strukturę.
- Klucze danych:
  - `medication.settings` - zapisane ustawienia dawki.
  - `medication.doseRecords` - tablica historii dawek.

## Logika domenowa

Warto wydzielić osobne funkcje niezależne od UI:

- `getTodayScheduledDose(settings, now)` - zwraca datę i godzinę dzisiejszej dawki.
- `getNextScheduledDose(settings, now)` - zwraca najbliższą przyszłą dawkę.
- `getCurrentDoseStatus(settings, records, now)` - zwraca status dla ekranu `Dzisiaj`.
- `markDoseAsTaken(settings, records, now)` - zapisuje dawkę jako `onTime` albo `late`.
- `markMissedDoses(settings, records, now)` - dopisuje pominięte dawki, gdy użytkownik wraca po czasie.
- `getSummary(records)` - liczy dawki według statusu.

Takie wydzielenie ułatwi testowanie reguły 1 godziny bez uruchamiania aplikacji.

## Powiadomienia i odliczanie

### MVP bez powiadomień systemowych

Pierwsza wersja może działać tylko po otwarciu aplikacji:

- ekran `Dzisiaj` odświeża odliczanie co minutę,
- status jest przeliczany przy wejściu na ekran,
- pominięte dawki są dopisywane przy starcie aplikacji lub wejściu na ekran statusu.

### Kolejny etap: lokalne powiadomienia iOS

Po MVP można dodać `expo-notifications`:

- poprosić użytkownika o zgodę na powiadomienia,
- zaplanować lokalne powiadomienie na zapisaną godzinę,
- po zmianie godziny anulować stare powiadomienie i zaplanować nowe,
- treść powiadomienia: `Czas wziąć lek`.

## Proponowane etapy implementacji

1. Dodać zależność do lokalnego storage, np. `@react-native-async-storage/async-storage`.
2. Utworzyć moduł danych, np. `src/storage/medication-storage.ts`.
3. Utworzyć moduł logiki dawek, np. `src/domain/medication.ts`.
4. Zbudować ekran ustawiania godziny.
5. Zbudować ekran statusu z odliczaniem i przyciskiem `Wziąłem lek`.
6. Zbudować ekran podsumowania.
7. Dodać podstawowe testy dla logiki statusów, jeśli projekt dostanie konfigurację testów.
8. Opcjonalnie dodać lokalne powiadomienia iOS.

## Przypadki brzegowe do uwzględnienia

- Użytkownik zmienia godzinę dawki po zapisaniu historii.
- Użytkownik nie otwiera aplikacji przez kilka dni.
- Użytkownik klika `Wziąłem lek` po oknie 1 godziny.
- Użytkownik uruchamia aplikację przed pierwszą konfiguracją godziny.
- Zmiana daty lub strefy czasowej na urządzeniu.
- Brak zgody na powiadomienia, jeśli zostaną dodane w późniejszym etapie.

## Kryteria akceptacji MVP

- Można zapisać godzinę przyjęcia leku lokalnie.
- Ekran statusu poprawnie pokazuje odliczanie przed dawką.
- Po nadejściu godziny dawki pojawia się przycisk `Wziąłem lek`.
- Kliknięcie przycisku w ciągu 1 godziny zapisuje dawkę jako pobraną o czasie.
- Kliknięcie przycisku po 1 godzinie zapisuje dawkę jako pobraną z opóźnieniem.
- Niepotwierdzona dawka zostaje oznaczona jako pominięta przy kolejnej dawce.
- Ekran podsumowania pokazuje poprawne liczniki dla `onTime`, `late` i `missed`.
- Dane pozostają dostępne po zamknięciu i ponownym uruchomieniu aplikacji.
