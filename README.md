# Gyerekjáték

Játékok a legkisebbeknek, egy helyen. Telepíthető webapp: QR-kóddal bárki megnyithatja, a kezdőképernyőre tehető, és internet nélkül is működik.

**Cím:** https://strattila90-hue.github.io/gyerekjatek/

| Játék | Kor | Mappa |
|---|---|---|
| **Ugri Béka**: koppints a levélre, és a béka odaugrik. 3 pálya, legyek, zene. | 3 év felett | `ugri-beka/` |
| **Grimasz Baba**: nagy kontrasztú, grimaszoló arc dajkanyelv-szerű hanggal. Integet, tapsol, kukucsozik. Időzítő, lezárás, feloldás a bal felső sarok 15 mp-es nyomva tartásával. | 0–12 hónap (alapból 9–12) | `grimasz-baba/` |

- `qr-plakat.png`: nyomtatható QR-kód a platform címével
- `manifest.webmanifest`, `sw.js`: telepíthetőség és offline működés

## GitHub Pages bekapcsolása (egyszer kell)

Repó › **Settings** › **Pages** › Source: **Deploy from a branch** › Branch: `main`, mappa: `/ (root)` › **Save**. Pár perc múlva él a cím.
