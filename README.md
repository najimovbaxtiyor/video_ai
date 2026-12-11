# Video AI Studio

HTML va CSS sahnasidan **Baxtiyor ovozida** WebM video tayyorlaydigan shaxsiy muharrir. Ovoz tanlash, mikrofon yozuvi va WAV yuklash yo‘q. Tayyor ovoz profili shaxsiy havola bilan ochiladi.

## Birinchi videoni tayyorlash

1. Chatdagi **shaxsiy Video AI Studio havolasi**ni Chrome yoki Edge’da oching. Vercel so‘rasa, hisobingizga kiring. Muharrirda «Faqat Baxtiyor ovozi ishlatiladi» degan yozuvni tekshiring.
2. **HTML sahna** bo‘limida **Animatsiyali intro** namunasini tanlang yoki o‘z HTML va CSS kodingizni joylang. **Sahnani yangilash**ni bosing. O‘ng tomonda videoga tushadigan sahna ko‘rinadi.
3. **O‘qiladigan matn** maydoniga o‘zbekcha matn yozing. Oldin tinglamoqchi bo‘lsangiz, **Baxtiyor ovozini tinglash**ni bosing. Bu qadam majburiy emas: eksport ovozni o‘zi tayyorlaydi.
4. Ekran nisbati, sifat, FPS va davomiylikni tanlang. Birinchi sinov uchun **1080p, 30 FPS** bilan boshlang. So‘ng kerak bo‘lsa 4K yoki 60 FPS tanlang.
5. **Video yaratish**ni bosing. Ovoz tayyorlanib, HTML sahna kadrma-kadr yig‘iladi. Agar ovoz tanlangan vaqtdan uzun bo‘lsa, u kesilmasligi uchun video davomiyligi uzayadi.
6. **Tayyor video** bo‘limida natijani ko‘ring. **WebM yuklab olish** orqali faylni saqlang.

### Qaysi sozlamani tanlash kerak?

| Maqsad | Nisbat | Tavsiya |
| --- | --- | --- |
| Odatdagi gorizontal video | 16:9 | Full HD 1920×1080, 30 FPS |
| Vertikal qisqa video | 9:16 | Full HD 1080×1920, 30 FPS |
| Tez sinov yoki kuchsizroq kompyuter | Amaldagi nisbat | 720p, 24 yoki 30 FPS |
| Katta ekran yoki yuqori sifat | 16:9 | 4K UHD 3840×2160, 30 yoki 60 FPS |
| Aynan 1024×720 kerak bo‘lsa | Maxsus o‘lcham | 1024 va 720 kiriting |

SD, 1024×576, 720p, 1080p, 2K (2048×1080), QHD va 4K mavjud. 24, 30, 50 va 60 FPS tanlanadi. 4K/60 FPS sekinroq kompyuterda uzoqroq vaqt oladi; render paytida varaqni ochiq qoldiring. Videoning yuqori chegarasi 60 soniya.

### Sinab ko‘rish uchun HTML

Quyidagini HTML muharririga joylang. Sarlavha birinchi yarim soniyada sekin paydo bo‘ladi.

```html
<style>
  body {
    margin: 0; min-height: 100vh; display: grid; place-items: center;
    background: linear-gradient(135deg, #0f1830, #2b5299);
    color: #f5f8ff; font: 800 8vw/1 system-ui;
  }
  h1 { margin: 0; animation: kirish .5s ease-out both; }
  @keyframes kirish {
    from { opacity: 0; transform: translateY(24px); }
    to { opacity: 1; transform: translateY(0); }
  }
</style>
<h1>Bugungi mavzu</h1>
```

## Biror narsa ishlamasa

- **«Shaxsiy ovozni ochish…»** yozuvi qolsa, avval Vercel hisobingizga kiring, so‘ng chatdagi to‘liq havolani qayta oching. Oddiy GitHub yoki umumiy domen havolasi ovoz profilini ochmaydi.
- **Ovoz sekin tayyorlansa**, birinchi urinishda brauzer modellarni yuklaydi. Internetni tekshiring va avval qisqa matn bilan sinang.
- **Video yaratilmasa**, so‘nggi Chrome yoki Edge’ni ishlating. 4K/60 o‘rniga 1080p/30 yoki 720p/30 tanlab qayta sinang.
- **Animatsiya yoki rasm chiqmasa**, CSS keyframes va sahnaga ichki joylangan rasm ishlating. JavaScript, masofadagi rasm yoki shrift va ichki iframe eksport qilinmaydi.

## Kod va maxfiylik

- **index.html / studio.css / studio.mjs:** muharrir, sahna ko‘rinishi va ovozli eksport oqimi.
- **templates.mjs:** tayyor HTML sahnalari.
- **render.mjs:** HTML/CSS kadrlarini chizish, audio trekni qo‘shish va WebM yig‘ish.
- **profile.mjs / clone.mjs / ovoz.mjs:** shifrlangan shaxsiy profilni ochish, o‘zbekcha talaffuz va Baxtiyor ovozini yaratish.

Mahalliy ko‘rish: loyiha papkasida `python -m http.server 8000` ni ishga tushiring va `http://localhost:8000` ni oching. Ommaviy repoda shaxsiy profil yo‘q, shuning uchun oddiy mahalliy nusxada sahna ko‘rinadi, lekin shaxsiy ovoz va eksport tugmalari yopiq qoladi. Vercel uchun loyiha statik; ovozli versiyani shaxsiy loyiha sifatida saqlang.

Asl audio, shifrlash kaliti va shaxsiy havola bu repoga qo‘yilmaydi. Tayyorlashda matn, ovoz va video brauzerda qoladi. Birinchi foydalanishda faqat ochiq modellar va kutubxonalar yuklanadi.

Kutubxonalar: [Mediabunny](https://mediabunny.dev/), [html-to-image](https://github.com/bubkoo/html-to-image), [Ovoz TTS v1](https://huggingface.co/ali10x/ovoz-tts-v1) va [OpenVoice V2 ONNX](https://huggingface.co/moonbox-dev/OpenVoiceV2-ONNX).

## Keyingi yangilanishlar

Har yangi funksiya bilan shu qo‘llanmadagi tegishli qadamlar, formatlar va cheklovlarni **o‘sha commitning o‘zida** yangilang. [Repo yo‘riqnomasi](AGENTS.md) sinov va maxfiylik talablarini ham ko‘rsatadi.
