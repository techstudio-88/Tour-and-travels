# NFC Card Page – Next GEN Online Services

NFC card tap (ya QR scan) karne par khulne wala multi-page website.
Sirf HTML, CSS aur JavaScript hai. **Backend ya database ki zarurat nahi.**

## Pages

| Page | Kya hai |
|---|---|
| `index.html` | Tap animation, Save Contact, alag Call aur WhatsApp button, star shortcut, quick actions, flip hone wala visiting card (QR ke saath), timing |
| `review.html` | Star chuno → review khud likh jata hai (English / বাংলা / हिन्दी, har language me 500) → copy → Google review khulta hai |
| `services.html` | 25 services ki rate list, search, estimate, WhatsApp order, UPI pay |
| `pay.html` | UPI: koi bhi app / PhonePe / GPay / Paytm, live QR, QR download |
| `contact.html` | Call, WhatsApp, Instagram, map, timing, enquiry form (WhatsApp par jata hai) |

Extra: বাংলা/English toggle, dark/light theme, share QR, "Open now" status.

## Auto review (500 + 500 + 500)

Review `site/assets/js/reviews/` me likhe hain: `en.js`, `bn.js`, `hi.js`. Har file me 500 alag review.

| Rating | Har language me kitne |
|---|---|
| 5 star | 300 |
| 4 star | 120 |
| 3 star | 50 |
| 1–2 star | 30 |

- Customer "What did you like?" wale chips chune to usi topic ka review aata hai. Service (PAN, Aadhaar...) chune to
  uska naam bhi review me jud jata hai.
- **Ek phone par** jab tak us rating ke saare review aa nahi jate, koi dobara nahi aata.
- Alag-alag phone ek dusre ko nahi jante (backend nahi hai), isliye kabhi-kabhar do customers ko same line mil sakti hai.
  Poori dukaan me kabhi repeat na ho, iske liye backend (jaise Supabase) chahiye.
- Line badalni ya jodni ho to file me ek line = ek review. `#5 fast` jaisi line rating aur topic batati hai,
  `#2` matlab 1–2 star, `{name}` ki jagah business ka naam aata hai.

## Local me chalana

```bash
python3 -m http.server 8080 --directory site
```

## Vercel par daalna

- Repo Vercel se connect karo. `vercel.json` pehle se set hai, wahi `site/` folder ko publish karwata hai.
- Live (Production) link `main` branch se banta hai, isliye badlav `main` me merge hone chahiye.
- NFC card me sirf production domain likho (jaise `https://tour-and-travels-seven.vercel.app`),
  kisi ek deploy ka lamba link nahi.
- Vercel ki free (Hobby) plan sirf non-commercial use ke liye hai. Client ki business site ke liye
  Vercel Pro lo, ya Netlify use karo.

## Netlify par daalna

- **Aasaan tarika:** https://app.netlify.com/drop par `site` folder drag karo.
- **GitHub se (recommended):** Netlify → *Add new site* → *Import from GitHub* → ye repo.
  `netlify.toml` pehle se set hai. WhatsApp link preview wali image bhi isi se sahi banti hai.
- Purani website `zesty-creponne-c944e5.netlify.app` ko replace karoge to "Website" button khud chhup jayega.

## NFC card me link likhna

1. Phone me **NFC Tools** app kholo → *Write* → *Add a record* → *URL/URI*.
2. Apna live link daalo → *Write* → card phone ke peeche lagao.
3. Kisi dusre phone se tap karke test karo.
4. *Lock tag* tabhi karo jab link final ho. Lock ke baad badal nahi sakte.

## Naye client ke liye

1. `site/assets/js/config.js` me naam, number, UPI, maps, Instagram, timing aur rate list badlo.
   Review ke chips aur home page ke type hone wale shabd bhi isi me hain.
   Review bank (`site/assets/js/reviews/`) online-service dukaan ke hisaab se likhe hain (form, document, gaon,
   ek line me Tarapur). Dusre tarah ke business ke liye inhe dobara likhna padega.
2. `site/*.html` ke `<head>` me `Next GEN Online Services` ko find & replace karo
   (title aur WhatsApp preview ke liye).
3. `site/assets/img/logo.png` me apna logo rakho (sab jagah — hero, card, topbar, icons — yahi dikhta hai),
   phir `render-logo.mjs` chala ke `icon-*.png`/`og.png` regenerate karo. `site/manifest.webmanifest` ka naam bhi badlo.
4. Apni branding: `config.js` me `poweredBy: { name: 'Aapka brand', url: '...' }`.

**Google Place ID:** Google par "Place ID Finder" search karo, business ka naam daalo aur
ID ko `maps.placeId` me paste karo. Map ke liye `maps.cid` bhi chahiye.

## Admin panel (client khud badle)

`/admin` kholein → password daalein (default: `codvex.dev`) → details, links, WhatsApp
group, UPI, hours, pricing/services (add/edit/delete), typing words — sab kuch Save
karte hi live ho jaata hai. Data Supabase me jaata hai (config.js me `remote`); koi
account nahi chahiye, sirf password. Password badalne ke liye Supabase ke
`save_site_config` function me string badlein.

## Scan/tap tracking (Google Sheet)

Jab bhi koi NFC card tap kare ya QR scan kare, har page-open ki detail (time, page,
phone/browser, referrer) aapki Google Sheet me chali jaati hai. Ye free hai — sirf
Google Apps Script lagta hai. **Poora setup: [GOOGLE-SHEET-SETUP.md](GOOGLE-SHEET-SETUP.md).**

- Sheet ka Apps Script web-app URL `site/assets/js/config.js` me `sheetEndpoint` paste karo.
- `sheetEndpoint: ''` (khaali) = tracking band.

## Zaruri baatein

- **UPI test:** pehle ₹1 bhej kar receiver ka naam check karo. Kuch apps personal UPI ID par
  link se payment rok dete hain. Tab QR ya UPI ID copy wala option kaam karta hai. Zyada payments ho to
  merchant UPI (PhonePe Business / Paytm Business) lo.
- **Google review rules:** sirf asli customer apna sach wala anubhav post kare. Review ke badle
  gift ya discount mat do. Is page par kam star wale customer ko bhi Google ka button milta hai
  (sirf achhe review chhantna Google policy ke khilaf hai).
- **Payment confirmation:** static page ko pata nahi chalta ki paisa aaya ya nahi. Apne UPI app me check karo.

## Backend kab chahiye?

Card ke taps ki logging ab built-in Google Sheet tracking se ho jaati hai
([GOOGLE-SHEET-SETUP.md](GOOGLE-SHEET-SETUP.md)). Backend tab chahiye jab: real-time
dashboard chahiye ho, client khud price badle (admin panel), enquiry/review database me
save karni ho, ya bahut saare clients ek dashboard se chalane ho.
Iske liye Supabase jaisa service lagaya ja sakta hai.

## Licenses

Fonts: Plus Jakarta Sans, Hind Siliguri (SIL OFL, `site/assets/fonts/LICENSE.txt`).
Icons: Lucide (ISC), Simple Icons (CC0). Brand logos unke maalikon ke trademark hain.
QR: qrcode-generator by Kazuhiko Arase (MIT).

## Screenshots & walkthrough

- `media/walkthrough.mp4` — full mobile walkthrough (4:17): home, services, review, pay, contact, share, bangla, light theme, admin panel, 404.
- `media/shots/` — 30 step-by-step screenshots (`01-home-hero` … `30-not-found`).
