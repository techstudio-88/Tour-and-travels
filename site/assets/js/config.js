/*
 * ============================================================
 *  CLIENT CONFIG  –  Naye client ke liye sirf ye file badlo
 * ============================================================
 *  Har jagah { en: '...', bn: '...' } = English aur Bangla text.
 */
window.CLIENT = {
  name: { en: 'Next GEN Online Services', bn: 'নেক্সট জিইএন অনলাইন সার্ভিসেস' },
  logoText: 'NG',
  logoImg: 'assets/img/logo.png',

  // Har scan/tap (page open) ki detail Google Sheet me chali jaati hai.
  // Setup ke liye GOOGLE-SHEET-SETUP.md dekho — Apps Script ka /exec URL yahan
  // paste karo. Khaali '' = tracking band.
  sheetEndpoint: '',

  // WhatsApp group (home + contact par "Join group" button). Khaali '' = button chhup jaata hai.
  whatsappGroup: 'https://chat.whatsapp.com/KlHuahgxL3FLJjORgdoWsG?s=sh&p=a&iam=2',

  // Admin panel (/admin) ka database — yahan se client ki saved details aati hain.
  // Ise mat badlo. Admin password: admin page par login hota hai.
  remote: {
    url: 'https://fngachxdcmaqrfhxeape.supabase.co',
    key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZuZ2FjaHhkY21hcXJmaHhlYXBlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc5NTMwNDMsImV4cCI6MjExMzUyOTA0M30.TMN_N-msCI7mhnH0UmCD-gK6Z8_O1sEnQKn2TadZEY8'
  },
  category: { en: 'Online Service Centre', bn: 'অনলাইন সার্ভিস সেন্টার' },
  tagline: { en: 'Online & government work, all in one place', bn: 'সব অনলাইন ও সরকারি কাজ, এক জায়গায়' },

  // Home page par type hone wale shabd
  highlights: {
    en: ['PAN card', 'Aadhaar print', 'Voter card', 'Ration card', 'Certificates', 'Govt scheme forms', 'Xerox & printing'],
    bn: ['প্যান কার্ড', 'আধার প্রিন্ট', 'ভোটার কার্ড', 'রেশন কার্ড', 'সার্টিফিকেট', 'সরকারি প্রকল্পের ফর্ম', 'জেরক্স ও প্রিন্ট']
  },

  // Call aur WhatsApp ke alag button, number same
  phone: '+918145803005',
  phoneDisplay: '+91 81458 03005',
  whatsapp: '918145803005',

  printing: 'https://acting-building-howard-transcripts.trycloudflare.com',
  instagram: 'https://www.instagram.com/alok.sarkar18?dmpr=Ymk0MzMybnZkZzE3',
  instagramHandle: '@alok.sarkar18',
  youtube: 'https://youtube.com/@alkarff?si=MDkK29LCZ3tsbqLR',
  facebook: 'https://www.facebook.com/share/1AMrpHhh3k/',
  discord: 'https://discord.com/invite/byDcMbeW',
  telegram: 'https://t.me/NextGenOnlineSarvice',

  // Khali '' chhodo to "Website" button chhup jayega
  website: 'https://zesty-creponne-c944e5.netlify.app/',

  maps: {
    link: 'https://maps.app.goo.gl/DBAfNMJ8gmjtvPKh8?g_st=ac',
    // Google Business ki ID (maps link se nikali hui). Review isi par jata hai.
    placeId: 'ChIJlUPhZJ9X-TkRiX8HFkNKs2A',
    cid: '6967994700465143689'
  },

  address: {
    en: 'Vill. Tarapuri, P.O. Gopalpurghat, P.S. Hogalbaria, Tarapur, West Bengal – 741122',
    bn: 'গ্রাম: তারাপুরী, পোস্ট: গোপালপুরঘাট, থানা: হোগলবেড়িয়া, তারাপুর, পশ্চিমবঙ্গ – ৭৪১১২২'
  },
  area: { en: 'Tarapur, West Bengal', bn: 'তারাপুর, পশ্চিমবঙ্গ' },

  upi: {
    id: 'nextgenonlinesarvice@ybl',
    payeeName: 'Next GEN Online Services',
    quickAmounts: [20, 50, 100, 200, 500]
  },

  // Sunday (0) se Saturday (6) tak. Band din ke liye null.
  hours: {
    timeZone: 'Asia/Kolkata',
    week: [
      ['08:00', '18:00'], // Sunday
      ['07:00', '18:00'], // Monday
      ['07:00', '18:00'], // Tuesday
      ['07:00', '18:00'], // Wednesday
      ['07:00', '18:00'], // Thursday
      ['07:00', '18:00'], // Friday
      ['08:00', '18:00']  // Saturday
    ]
  },

  // Review page par "kya kaam karwaya" wale chips. enText = sentence ke beech me.
  reviewServices: [
    { id: 'pan', en: 'PAN card', bn: 'প্যান কার্ড', hi: 'पैन कार्ड' },
    { id: 'aadhaar', en: 'Aadhaar card', bn: 'আধার কার্ড', hi: 'आधार कार्ड' },
    { id: 'voter', en: 'Voter card', bn: 'ভোটার কার্ড', hi: 'वोटर कार्ड' },
    { id: 'ration', en: 'Ration card', enText: 'ration card', bn: 'রেশন কার্ড', hi: 'राशन कार्ड' },
    { id: 'print', en: 'Xerox & printing', enText: 'Xerox and printing', bn: 'জেরক্স ও প্রিন্ট', hi: 'ज़ेरॉक्स-प्रिंट' },
    { id: 'photo', en: 'Passport photo', enText: 'passport photo', bn: 'পাসপোর্ট ছবি', hi: 'पासपोर्ट फोटो' },
    { id: 'certificate', en: 'Certificate', enText: 'certificate', bn: 'সার্টিফিকেট', hi: 'सर्टिफिकेट' },
    { id: 'scheme', en: 'Govt scheme form', enText: 'government scheme form', bn: 'সরকারি প্রকল্পের ফর্ম', hi: 'सरकारी योजना फॉर्म' },
    { id: 'land', en: 'Land records', enText: 'land record', bn: 'জমির পর্চা', hi: 'ज़मीन के रिकॉर्ड' },
    { id: 'typing', en: 'Typing', enText: 'typing', bn: 'টাইপিং', hi: 'टाइपिंग' }
  ],

  // Rate list (client ki website se). priceMax = "80 se 100" wali range.
  services: [
    {
      id: 'printing',
      name: { en: 'Printing, Xerox & Scan', bn: 'প্রিন্টিং, জেরক্স এবং স্ক্যানিং' },
      items: [
        { id: 'bw1', icon: 'printer', price: 2.5, perPage: true, en: 'B&W Xerox (1 side)', bn: 'সাদা-কালো জেরক্স (১ সাইড)' },
        { id: 'bw2', icon: 'copy', price: 3, perPage: true, en: 'B&W Xerox (2 sides)', bn: 'সাদা-কালো জেরক্স (২ সাইড)' },
        { id: 'color', icon: 'printer', price: 10, perPage: true, en: 'Colour print', bn: 'রঙিন প্রিন্ট' },
        { id: 'scan', icon: 'scan-line', price: 5, perPage: true, en: 'Scanning', bn: 'স্ক্যানিং' },
        { id: 'photo', icon: 'camera', price: 30, en: 'Passport size photo (6 copies)', bn: 'পাসপোর্ট সাইজ ছবি (৬ কপি)' },
        { id: 'pvc', icon: 'credit-card', price: 100, en: 'PVC card print (Aadhaar, Voter, PAN etc.)', bn: 'পিভিসি কার্ড প্রিন্ট (আধার, ভোটার, প্যান ইত্যাদি)' },
        { id: 'lam-s', icon: 'layers', price: 10, en: 'Lamination – small card', bn: 'ল্যামিনেশন – ছোট কার্ড' },
        { id: 'lam-a4', icon: 'layers', price: 30, en: 'Lamination – A4 size', bn: 'ল্যামিনেশন – A4 সাইজ' },
        { id: 'visiting', icon: 'square-pen', price: 500, en: 'Visiting card design & print (100 pcs)', bn: 'ভিজিটিং কার্ড ডিজাইন ও প্রিন্ট (১০০ পিস)' },
        { id: 'typing', icon: 'keyboard', price: 50, perPage: true, en: 'English or Bangla typing', bn: 'ইংরেজি বা বাংলা টাইপিং' }
      ]
    },
    {
      id: 'ids',
      name: { en: 'Government Cards & IDs', bn: 'জরুরি সরকারি কার্ড ও পরিচয়পত্র' },
      items: [
        { id: 'pan', icon: 'id-card', price: 200, en: 'New PAN card or correction', bn: 'নতুন প্যান কার্ডের আবেদন বা কারেকশন' },
        { id: 'aadhaar', icon: 'fingerprint', price: 20, en: 'Aadhaar download & B&W print', bn: 'আধার কার্ড ডাউনলোড এবং ব্ল্যাক এন্ড হোয়াইট প্রিন্ট' },
        { id: 'voter', icon: 'vote', price: 80, en: 'New Voter card or correction', bn: 'নতুন ভোটার কার্ডের আবেদন বা সংশোধন' },
        { id: 'ration', icon: 'wheat', price: 50, en: 'Ration card (new, correction, transfer)', bn: 'রেশন কার্ড (নতুন আবেদন, নাম সংশোধন বা ট্রান্সফার)' },
        { id: 'ekyc', icon: 'badge-check', price: 30, en: 'Ration card–Aadhaar link (e-KYC)', bn: 'রেশন কার্ডের সাথে আধার লিঙ্ক (e-KYC)' },
        { id: 'health', icon: 'heart-handshake', price: 30, en: 'Ayushman Bharat / Swasthya Sathi card', bn: 'আয়ুষ্মান ভারত বা স্বাস্থ্যসাথী কার্ড আবেদন ও ডাউনলোড' },
        { id: 'eshram', icon: 'users', price: 100, en: 'e-Shram card apply & print', bn: 'ই-শ্রম কার্ড অ্যাপ্লাই এবং প্রিন্ট' },
        { id: 'udyam', icon: 'store', price: 100, en: 'Udyam (MSME) registration', bn: 'Udyam (MSME) রেজিস্ট্রেশন' }
      ]
    },
    {
      id: 'schemes',
      name: { en: 'Govt Schemes & Certificates', bn: 'রাজ্য সরকারের প্রকল্প ও সার্টিফিকেট' },
      items: [
        { id: 'krishak', icon: 'tractor', price: 20, en: 'Krishak Bandhu & farmer registration', bn: 'কৃষক বন্ধু ও ফার্মার রেজিস্ট্রেশন' },
        { id: 'pension', icon: 'hand-coins', price: 100, en: 'Lakshmir Bhandar, old-age/widow pension, Yuga Shakti form', bn: 'লক্ষ্মীর ভান্ডার, বার্ধক্য বা বিধবা ভাতা, যুগশক্তি ফর্ম ফিলাপ' },
        { id: 'caste', icon: 'file-badge', price: 80, priceMax: 100, en: 'Caste certificate (SC/ST/OBC)', bn: 'কাস্ট সার্টিফিকেট (SC/ST/OBC আবেদন)' },
        { id: 'income', icon: 'file-check', price: 80, priceMax: 100, en: 'Income or domicile certificate (e-District)', bn: 'ইনকাম বা ডোমিসাইল সার্টিফিকেট (e-District)' },
        { id: 'land', icon: 'map', price: 50, note: 'govt', en: 'Land record / khatian (Banglarbhumi)', bn: 'জমির পর্চা বা দাগ-খতিয়ানের তথ্য (Banglarbhumi)' },
        { id: 'trade', icon: 'scroll-text', price: 100, priceMax: 150, note: 'govt', en: 'Trade licence application', bn: 'ট্রেড লাইসেন্স আবেদন' },
        { id: 'deed', icon: 'book-open', price: 800, en: 'Certified copy of land deed', bn: 'জমির দলিলের নকল তোলা' }
      ]
    }
  ],

  // Footer me aapka brand: e.g. { name: 'My NFC Cards', url: 'https://wa.me/91XXXXXXXXXX' }
  poweredBy: { name: '', url: '' },

  defaultLang: 'auto' // 'auto' | 'en' | 'bn'
};
