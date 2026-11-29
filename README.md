# Gyerekjáték

Játékok a legkisebbeknek, egy helyen. Telepíthető webapp: QR-kóddal bárki megnyithatja, a kezdőképernyőre tehető, és internet nélkül is működik.

**Cím:** https://strattila90-hue.github.io/GYEREKJATEK/

| Játék | Kor | Mappa |
|---|---|---|
| **Ugri Béka**: koppints a levélre, és a béka odaugrik. 6 békafajta, 300 pálya, „Kicsiknek” (mindig könnyű) és „Nagyoknak” (a végére nagyon nehéz) mód, zene. | 3 év felett | `ugri-beka/` |
| **Grimasz Baba**: nagy kontrasztú, grimaszoló baba-figura kezekkel, dajkanyelv-szerű hanggal. Integet, tapsol, kukucsozik, puszit dob, „Ekkora!”, csiki-csiki; érintésre pacsi. Bújócska, állatok és tárgyak, testrészek, anya és apa. Szülői beállítások: mi legyen benne, saját hangfelvétel, saját fotó anyának és apának (csak a telefonon tárolódik). Időzítő (2–20 perc vagy korlátlan), lezárás, feloldás a bal felső sarok 15 mp-es nyomva tartásával. | 0–12 hónap (alapból 9–12) | `grimasz-baba/` |
| **Színes formák**: húzd a formát a helyére; kimondja a színt és a formát, körről körre több forma. | 2–3 év | `szin-forma/` |

- **Android alkalmazás (APK):** https://github.com/strattila90-hue/GYEREKJATEK/releases/download/apk/gyerekjatek.apk (az `android/` mappából a GitHub Actions építi, `.github/workflows/apk.yml`)
- `qr-plakat.png`: nyomtatható QR-kód a platform címével
- `manifest.webmanifest`, `sw.js`: telepíthetőség és offline működés

## GitHub Pages bekapcsolása (egyszer kell)

Repó › **Settings** › **Pages** › Source: **Deploy from a branch** › Branch: `main`, mappa: `/ (root)` › **Save**. Pár perc múlva él a cím.
