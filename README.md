# Gyerekjáték

Játékok a legkisebbeknek, egy helyen. Telepíthető webapp: QR-kóddal bárki megnyithatja, a kezdőképernyőre tehető, és internet nélkül is működik.

**Cím:** https://strattila90-hue.github.io/GYEREKJATEK/

| Játék | Kor | Mappa |
|---|---|---|
| **Brekike**: gondozós játék. Egy békapetéből kikelő ebihalat kell minden nap etetni, fürdetni, játszani vele és elaltatni; a gondozott napokkal a valódi életciklus szerint nő (pete, ebihal, hátsó lábak, négy láb, kisbéka, béka). Hét szoba: konyha (31 féle étel és ital négy fülön: béka eleség, gyümölcs és zöldség, kenyér-sajt-tojás-tej, „Csak néha” ételek napi kettővel; szivárvány tányér a színes gyümölcsökért és zöldségekért), fürdő, WC (kisbéka kortól: pisi, lehúzás, kézmosás, törölközés, matricatábla), mosókonyha (válogatás, mosás, teregetés), alvás, játék, gardrób (sapkák, szemüvegek, nyakba és testre való ruhák, 8 békaszín érméért, felpróbálással). Kisjátékok: Légyfogó (számolás), Párkereső (memória), Sorrend (életciklus), Ugrálj velem (mozgás), Mosás. Szülői beállítások: napi játékidő (15/20/30 perc vagy korlátlan), korosztály, gyors bemutató mód, név; a lakat gombot 3 mp-ig nyomva tartva. Simogatásra csiklandós nevetés, hosszan nyomva ölelés; a játszószobában pattogó labda és beszélő betűkockák; időnként lepke (este szentjánosbogár) repül át, elkapva egy érme (naponta legfeljebb 8). Nem tud elpusztulni, nincs reklám, offline működik. | 3–7 év | `brekike/` |
| **Jó éjt, állatok!**: esti altatós játék. Minden képen egy állat és mellette egy lámpa; a nagy, kerek kapcsolóval (napsárga villanykörte, lekapcsolva hold) le lehet kapcsolni a lámpát, az állat ásít és elalszik. Magyar háztáji és vadon élő állatok, mind külön jelenetben: racka bárány, mangalica malac, szürke marha borjú, kendermagos tyúk csibékkel, liba, puli, cica, sün, róka, mezei nyúl, őzgida, gólya, kuvik. Velük van egy pizsamás kisgyerek, aki integet, a végén ő is lefekszik, és a házban sorban kialszanak a fények. Érintésre az állatok reagálnak (állathang, szívecske), alvás közben csak megmocorognak. Halk, nyugtató zene, beszéd nélkül. Rövid este (6 állat) vagy hosszú este (mind a 13). | 2–6 év | `jo-ejt/` |
| **Ugri Béka**: koppints a levélre, és a béka odaugrik. 6 békafajta, 300 pálya, „Kicsiknek” (mindig könnyű) és „Nagyoknak” (a végére nagyon nehéz) mód, zene. | 3 év felett | `ugri-beka/` |
| **Grimasz Baba**: nagy kontrasztú, grimaszoló baba-figura kezekkel, dajkanyelv-szerű hanggal. Integet, tapsol, kukucsozik, puszit dob, „Ekkora!”, csiki-csiki; érintésre pacsi. Bújócska, állatok és tárgyak, testrészek, anya és apa. Szülői beállítások: mi legyen benne, saját hangfelvétel, saját fotó anyának és apának (csak a telefonon tárolódik). Időzítő (2–20 perc vagy korlátlan), lezárás, feloldás a bal felső sarok 15 mp-es nyomva tartásával. | 0–12 hónap (alapból 9–12) | `grimasz-baba/` |
| **Színes formák**: húzd a formát a helyére; kimondja a színt és a formát, körről körre több forma. | 2–3 év | `szin-forma/` |

- **Android alkalmazás (APK):** https://github.com/strattila90-hue/GYEREKJATEK/releases/download/apk/gyerekjatek.apk (az `android/` mappából a GitHub Actions építi, `.github/workflows/apk.yml`)
- `qr-plakat.png`: nyomtatható QR-kód a platform címével (mind az öt játékkal)
- `qr-letoltes.png`: nyomtatható QR-kód az Android alkalmazás (APK) letöltéséhez
- `manifest.webmanifest`, `sw.js`: telepíthetőség és offline működés
- `gyerekzar.js`: gyerekzár minden játékban: a „vissza a játékokhoz” gombok és a Vissza gomb/gesztus csak a szülői kapun át lépnek ki (sárga gomb 3 mp nyomva tartása). Az Android appban a Vissza gomb sem lép ki magától, a kezdőlapon pedig a „Gyerekzár bekapcsolása” gomb rögzíti az appot a képernyőn (képernyőrögzítés).
- `update.js`: automatikus frissítés (új verziónál a kezdőlap azonnal, játék közben egy Frissítés gomb, vagy 20 mp tétlenség után magától frissít); a kezdőlapon kézi Frissítés gomb és verziószám

## GitHub Pages bekapcsolása (egyszer kell)

Repó › **Settings** › **Pages** › Source: **Deploy from a branch** › Branch: `main`, mappa: `/ (root)` › **Save**. Pár perc múlva él a cím.
