# Google Docs Clone - wersja lokalna

Czesc, to jest moj projekt inspirowany edytorem dokumentow online.
Zrobilem go jako cwiczenie frontendu i pracy na stanie aplikacji.

Aplikacja dziala lokalnie w przegladarce, bez logowania i bez backendu.
Dokumenty sa zapisywane w localStorage, wiec po odswiezeniu strony nic nie znika.

## Co umie aplikacja

- tworzenie nowych dokumentow
- edycja tresci w widoku A4
- podstawowe formatowanie (akapity, naglowki, listy, pogrubienie, kursywa, podkreslenie)
- wybor rozmiaru czcionki
- autozapis lokalny
- eksport plikow do TXT, DOCX i PDF
- akcje na dokumentach: otwieranie, zmiana nazwy, usuwanie

## Stack technologiczny

- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Draft.js + react-draft-wysiwyg
- docx
- jsPDF

## Jak uruchomic lokalnie

Wymagania:

- Node.js 18+
- npm

Kroki:

```bash
npm install
npm run dev
```

Po uruchomieniu wejdź na:

http://localhost:3000

## Build produkcyjny

```bash
npm run build
npm run start
```

## Struktura projektu (skrot)

- src/pages - routing aplikacji
- src/features - glowne funkcje (home, edytor, sekcje dokumentow)
- src/components - reuzywalne komponenty UI
- src/services - logika danych i helpery
- src/styles - style globalne

## Informacje techniczne

- projekt nie wymaga zmiennych srodowiskowych
- dane sa trzymane lokalnie w przegladarce
- to nie jest oficjalny produkt Google, tylko projekt edukacyjny inspirowany Google Docs

## Autor

Projekt wykonany przeze mnie w celach edukacyjnych i do portfolio.
