# Google Sheet me Scan/Tap Tracking — Setup Guide

Jab bhi koi NFC card tap kare ya QR scan kare (ya koi bhi page khole), uski detail
aapki Google Sheet me ek nayi row ban ke chali jaati hai.

Har row me ye detail jaati hai:

| Column | Matlab |
| --- | --- |
| Timestamp (IST) | Kab khola (India time) |
| Page | Kaun sa page (`index.html`, `pay.html`, ...) |
| Language | UI language (`en` / `bn`) |
| Referrer | Kis link se aaya (empty = direct scan) |
| Screen | Phone ka screen size (e.g. `360x800`) |
| Viewport | Khula hua size |
| User agent | Phone/browser ki pehchaan |
| URL | Poori link |

> Note: Sirf itna hi log hota hai — koi naam, number ya personal detail nahi.

---

## Step-by-step (5 minute ka kaam)

### 1. Google Sheet banao
Ek nayi [Google Sheet](https://sheets.new) kholo (ya koi existing use karo).
Naam kuch bhi rakh sakte ho — jaise `NFC Card Scans`.

### 2. Apps Script kholo
Sheet me **Extensions → Apps Script** click karo.

### 3. Code paste karo
Wahan jo sample code dikhe, use hata ke ye poora code paste karo:

```javascript
const SHEET_NAME = 'Scans';

function doPost(e) {
  try {
    const raw = (e.postData && e.postData.contents) || '{}';
    const data = JSON.parse(raw);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName(SHEET_NAME);
    if (!sh) {
      sh = ss.insertSheet(SHEET_NAME);
      sh.appendRow(['Timestamp (IST)', 'Page', 'Language', 'Referrer', 'Screen', 'Viewport', 'User agent', 'URL']);
      sh.setFrozenRows(1);
    }
    const ts = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm:ss');
    sh.appendRow([ts, data.page || '', data.lang || '', data.ref || '', data.screen || '', data.viewport || '', data.ua || '', data.url || '']);
    return ContentService.createTextOutput('ok');
  } catch (err) {
    return ContentService.createTextOutput('err: ' + err);
  }
}
```

Save dabao (💾 ya Ctrl+S).

### 4. Web App banao
1. **Deploy → New deployment** click karo.
2. ⚙️ (gear) → **Web app** choose karo.
3. Settings aise bharo:
   - **Description:** `NFC tap logger` (kuch bhi)
   - **Execute as:** **Me** (aapka Google account)
   - **Who has access:** **Anyone**
4. **Deploy** dabao.
5. Pehli baar Google maangega permission → **Review permissions** → apna account
   chuno → **Advanced** → *"(project name) (unsafe)"* → **Allow**.
   (Ye normal hai — script aapke khud ke Sheet me likhta hai.)
6. Jo **Web app URL** milega, use copy karo —
   `https://script.google.com/macros/s/AKfy.../exec` jaisa.

### 5. Site me URL lagao
Repo me `site/assets/js/config.js` kholo aur `sheetEndpoint` me URL paste karo:

```javascript
  sheetEndpoint: 'https://script.google.com/macros/s/AKfy.../exec',
```

Save karke commit/push karo — Vercel/Netlify apne aap deploy kar dega.

### 6. Test karo
Site ka koi bhi page kholo, phir Sheet kholein — 1 minute me nayi row aa jaani
chahiye. (Apps Script thoda slow ho sakta hai — row kabhi kabhi 1-2 minute leti hai.)

---

## Notes

- **Tracking band karna ho?** `sheetEndpoint: ''` (khaali) kar do.
- **Sheet change karna ho?** Naye Sheet ke liye dobara Step 2–5 karo.
- **Row nahi aa rahi?** Deployment me "Who has access: **Anyone**" zaroori hai,
  warna browser ka request reject ho jaata hai.
- Script tab tak chalta hai jab tak Sheet/Script delete na karo. Koi server ya
  billing zaroori nahi hai.
