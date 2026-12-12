# Video AI Studio

HTML va CSS sahnasidan **Baxtiyor ovozida** MP4 yoki WebM video tayyorlaydigan shaxsiy muharrir. Ovoz tanlash, mikrofon yozuvi va WAV yuklash yo‘q. Tayyor ovoz profili shaxsiy havola bilan ochiladi.

## Birinchi videoni tayyorlash

1. Chatdagi **shaxsiy Video AI Studio havolasi**ni Chrome yoki Edge’da oching. Vercel so‘rasa, hisobingizga kiring. Muharrirda «Faqat Baxtiyor ovozi ishlatiladi» degan yozuvni tekshiring.
2. **HTML sahna** bo‘limida **Animatsiyali intro** namunasini tanlang yoki o‘z HTML va CSS kodingizni joylang. **Sahnani yangilash**ni bosing. O‘ng tomonda videoga tushadigan sahna ko‘rinadi. **3 sahnali video** namunasini tanlab, vaqt chizig‘ini surib sahnalar almashishini tekshiring.
3. **O‘qiladigan matn** maydoniga o‘zbekcha matn yozing. Oldin tinglamoqchi bo‘lsangiz, **Baxtiyor ovozini tinglash**ni bosing. Bu qadam majburiy emas: eksport ovozni o‘zi tayyorlaydi. Bir nechta gap alohida ishlanadi va ular orasiga qisqa pauza qo‘shiladi.
4. Ekran nisbati, sifat, FPS, fayl formati va davomiylikni tanlang. Birinchi sinov uchun **1080p, 30 FPS** bilan boshlang. So‘ng kerak bo‘lsa 4K yoki 60 FPS tanlang.
5. **Video yaratish**ni bosing. Ovoz tayyorlanib, HTML sahna kadrma-kadr yig‘iladi. Agar ovoz tanlangan vaqtdan uzun bo‘lsa, u kesilmasligi uchun video davomiyligi uzayadi.
6. **Tayyor video** bo‘limida natijani ko‘ring. **Video yuklab olish** orqali faylni saqlang. **SRT subtitr** tugmasi o‘qilgan gaplarning vaqti bo‘yicha alohida fayl beradi.

### Subtitrni videoga yozish

**Video eksporti → Subtitrni videoga yozish**ni belgilang. Matn tasvirning o‘ziga tushadi va faylni boshqa pleyerda ochganda ham ko‘rinadi. Videoga yozilgan subtitrni keyin o‘chirib bo‘lmaydi. O‘chirish/yoqish kerak bo‘lsa, belgini olib tashlang va alohida **SRT subtitr** faylidan foydalaning.

Subtitr gapning ovozdagi vaqtiga bog‘langan. Uzun gap ikki qatorli bo‘laklarga ajraladi; bo‘laklar vaqti matn uzunligiga qarab taxminiy taqsimlanadi, so‘zma-so‘z sinxron emas. Yozilgan subtitr tayyor videoda ko‘rinadi; HTML sahna ko‘rinishida emas. Belgilangan sozlama loyiha JSON’ida saqlanadi.

### Katta video va loyiha fayli

- Katta video uchun Chrome yoki Edge’da **WebM’ni diskka yozish**ni bosing va fayl saqlanadigan joyni tanlang. Video yozilish davomida diskka uzatiladi. Bu butun chiqish faylini RAM’da yig‘ishning oldini oladi, lekin ovoz modeli va kadrlar baribir xotira ishlatadi. Disk rejimi faqat WebM; oddiy MP4 eksporti saqlangan.
- **Loyihani saqlash** HTML, o‘qiladigan matn va eksport sozlamalarini JSON faylga yozadi. Keyin **Loyihani ochish** orqali davom eting. JSON’da ovoz profili yoki audio yo‘q, ammo yozgan matningiz bor.
- Natija ostida fayl hajmi va aynan shu urinishda sarflangan vaqt ko‘rinadi.

### Qaysi sozlamani tanlash kerak?

| Maqsad | Nisbat | Tavsiya |
| --- | --- | --- |
| Odatdagi gorizontal video | 16:9 | Full HD 1920×1080, 30 FPS |
| Vertikal qisqa video | 9:16 | Full HD 1080×1920, 30 FPS |
| Tez sinov yoki kuchsizroq kompyuter | Amaldagi nisbat | 720p, 24 yoki 30 FPS |
| Katta ekran yoki yuqori sifat | 16:9 | 4K UHD 3840×2160, 30 yoki 60 FPS |
| Aynan 1024×720 kerak bo‘lsa | Maxsus o‘lcham | 1024 va 720 kiriting |

SD, 1024×576, 720p, 1080p, 2K (2048×1080), QHD va 4K mavjud. 24, 25, 30, 50 va 60 FPS tanlanadi. 4K/60 FPS sekinroq kompyuterda uzoqroq vaqt oladi; render paytida varaqni ochiq qoldiring. Videoning yuqori chegarasi 60 soniya.

**MP4 H.264 + AAC** tavsiya etiladigan format. 1080p gacha ayrim brauzerlarda MP4 lokal FFmpeg orqali tayyorlanadi. 2K/4K’da MP4 kodlagichi ishlamasa **WebM** tanlang va kompyuterda MP4’ga aylantiring:

```powershell
py scripts/webm-to-mp4.py video-ai.webm
```

Buning uchun [FFmpeg](https://ffmpeg.org/download.html) o‘rnatilgan va PATH’da bo‘lishi kerak. Fayllar kompyuterdan chiqmaydi.

### Tayyor animatsiyalar

**HTML sahna → Tayyor animatsiyalar** namunasida ikkita sahna va to‘rtta effekt bor. O‘z HTML kodingizdagi elementga quyidagicha qo‘shing:

```html
<h1 data-motion="rise" data-motion-start="0.3" data-motion-duration="0.8">Bugungi mavzu</h1>
```

- `fade`: asta ko‘rinish. `rise`: pastdan ko‘tarilish. `slide`: chapdan kirish. `zoom`: kichikdan kattalashish.
- `data-motion-start`: sahna boshidan necha soniya kutish (standart 0). Masalan, sahna 4-soniyada boshlansa, yuqoridagi sarlavha 4.3-soniyada harakatga tushadi.
- `data-motion-duration`: animatsiya qancha davom etishi (standart 0.6 soniya, eng kami 0.05). Boshlanish va davomiylik yig‘indisi 60 soniyadan oshmasin.
- Ko‘rinish va eksport bir xil vaqtni ishlatadi. CSS animatsiyalari ham ishlaydi; bir elementning aynan bir xususiyatiga ikkala usulni birga qo‘llamang. Sahna JavaScript’i ishga tushmaydi.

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

## Bir video ichida bir nechta HTML sahna

Tayyor **3 sahnali video** namunasida kodni almashtirib ko‘ring. Har sahnani bevosita HTML body ichida yozing:

```html
<section data-scene data-start="0" data-duration="2.5"
  style="display:grid;place-items:center;background:#17365b;color:white">
  <h1>01. Kirish</h1>
</section>
<section data-scene data-start="2.5" data-duration="3"
  style="display:grid;place-items:center;background:#244b42;color:white">
  <h1>02. Asosiy qism</h1>
</section>
```

- **data-start**: sahna qachon boshlanadi, soniyada.
- **data-duration**: sahna qancha turadi, soniyada.
- Sahna ichidagi CSS animatsiyasi shu sahna boshlanganidan hisoblanadi. Vaqt chizig‘i va eksport bir xil vaqt belgisidan foydalanadi. Ovoz oxirgi sahnadan uzun bo‘lsa, oxirgi kadr saqlanadi.

### GitHub’dagi qaysi usullar moslashtirildi?

- [HeyGen HyperFrames](https://github.com/heygen-com/hyperframes) (Apache 2.0): HTML elementlarini boshlanish va davomiylik orqali vaqtga bog‘lash g‘oyasi olindi. Bu saytda alohida dastur yozildi: ko‘rish va eksport bitta vaqt chizig‘idan foydalanadi. HyperFrames’ning serverda Chrome va FFmpeg ishlatadigan rendererini ko‘chirmadik; MP4 va WebM eksporti o‘z brauzerimizda bajariladi.
- [MyShell OpenVoice V2](https://github.com/myshell-ai/OpenVoice/blob/main/openvoice/api.py) (MIT): ovoz xususiyatlarini bir nechta bo‘lakdan o‘rtachalash usuli asosida Ovoz modelining gaplari gapma-gap tayyorlanadi va Baxtiyorning bir xil shaxsiy profili bilan o‘giriladi. Boshqa ovoz tanlovi yoki WAV yuklash qo‘shilmadi.

## Biror narsa ishlamasa

- **«Shaxsiy ovozni ochish…»** yozuvi qolsa, avval Vercel hisobingizga kiring, so‘ng chatdagi to‘liq havolani qayta oching. Oddiy GitHub yoki umumiy domen havolasi ovoz profilini ochmaydi.
- **Ovoz sekin tayyorlansa**, birinchi urinishda brauzer modellarni yuklaydi. Internetni tekshiring va avval qisqa matn bilan sinang.
- **Video yaratilmasa**, so‘nggi Chrome yoki Edge’ni ishlating. 4K/60 o‘rniga 1080p/30 yoki 720p/30 tanlab qayta sinang.
- **Animatsiya yoki rasm chiqmasa**, CSS keyframes va sahnaga ichki joylangan rasm ishlating. JavaScript, masofadagi rasm yoki shrift va ichki iframe eksport qilinmaydi.

## Kod va maxfiylik

- **index.html / studio.css / studio.mjs:** muharrir, sahna ko‘rinishi va ovozli eksport oqimi.
- **templates.mjs:** tayyor HTML sahnalari.
- **motion.mjs:** HTML atributlaridan tayyor kirish effektlarini yaratadi.
- **timeline.mjs:** sahnalar qachon ko‘rinishini va harakatini ko‘rish hamda eksportga bir xil qo‘llaydi.
- **render.mjs:** HTML/CSS kadrlarini chizish, audio trekni qo‘shish va MP4 yoki WebM yig‘ish.
- **profile.mjs / clone.mjs / ovoz.mjs:** shifrlangan shaxsiy profilni ochish, o‘zbekcha talaffuz va Baxtiyor ovozini yaratish.

Mahalliy ko‘rish: loyiha papkasida `python -m http.server 8000` ni ishga tushiring va `http://localhost:8000` ni oching. Ommaviy repoda shaxsiy profil yo‘q, shuning uchun oddiy mahalliy nusxada sahna ko‘rinadi, lekin shaxsiy ovoz va eksport tugmalari yopiq qoladi. Vercel uchun loyiha statik; ovozli versiyani shaxsiy loyiha sifatida saqlang.

Asl audio, shifrlash kaliti va shaxsiy havola bu repoga qo‘yilmaydi. Tayyorlashda matn, ovoz va video brauzerda qoladi. Birinchi foydalanishda faqat ochiq modellar va kutubxonalar yuklanadi.

Kutubxonalar: [Mediabunny](https://mediabunny.dev/), [html-to-image](https://github.com/bubkoo/html-to-image), [Ovoz TTS v1](https://huggingface.co/ali10x/ovoz-tts-v1) va [OpenVoice V2 ONNX](https://huggingface.co/moonbox-dev/OpenVoiceV2-ONNX).

## Keyingi yangilanishlar

Har yangi funksiya bilan shu qo‘llanmadagi tegishli qadamlar, formatlar va cheklovlarni **o‘sha commitning o‘zida** yangilang. [Repo yo‘riqnomasi](AGENTS.md) sinov va maxfiylik talablarini ham ko‘rsatadi.

## Batafsil

[Arxitektura va keyingi bosqichlar](docs/ARCHITECTURE.md) · [Tekshirilgan manbalar](docs/SOURCES.md) · [Tadqiqot V2](docs/RESEARCH_V2.md) · [Litsenziyalar](THIRD_PARTY_NOTICES.md) · [O‘zgarishlar](CHANGELOG.md)
