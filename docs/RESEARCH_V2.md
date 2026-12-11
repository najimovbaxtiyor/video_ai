# Tadqiqot V2: nimani oldik va nimani hozircha qoldirdik?

Yuborilgan tadqiqotda 42 ta manba bor. Bu yerdagi jadval ishlaydigan tizimga eng yaqin variantlarni ajratadi. Manba kartasidagi da’vo mahalliy benchmark sifatida ko‘rsatilmaydi.

| Manba | Tekshirilgan qism va litsenziya | Qaror |
| --- | --- | --- |
| [HTMV — Bookklik Technologies](https://github.com/bookklik-technologies/htmv) | README: HTML/CSS, Canvas 2D, WebCodecs; MIT | Brauzer yo‘lining mos misoli. Ikkinchi render dvigateli qo‘shilmadi: mavjud HTML/CSS + Mediabunny shu vazifani bajaradi. |
| [Mediabunny — Vanilagy](https://mediabunny.dev/guide/writing-media-files#usage-with-the-file-system-api) | 1.66.7, MPL-2.0; StreamTarget va File System API | WebM bo‘laklari diskka, fayldagi kerakli pozitsiyaga yoziladi. Qarshi bosim enkoderga uzatiladi; chiqish faylini bitta BufferTarget’da yig‘ish shart emas. |
| [Html2Mp4 — KleivinX](https://github.com/KleivinX/Html2Mp4) | README: Electron va vaqtini aniq boshqariladigan lokal HTML renderi; MIT | Windows mahalliy variantini loyihalash uchun manba. EXE, FFmpeg distributivi yoki uning kodi paketlanmadi. |
| [FrameForge — ElMagoCT](https://github.com/ElMagoCT/frameforge) | README: Chromium sahnani kadrma-kadr oladi, FFmpeg oqimni parallel kodlaydi | Oqimli yozish g‘oyasi foydali. Ilovaning o‘zi va 4K ishlash tezligi sinovdan o‘tkazilmadi. |
| [Navoiy TTS — Aisha / CosyVoice2](https://huggingface.co/aisha-org/navoiy-tts) | Asosiy model kartasi: CosyVoice2-0.5B, Apache-2.0 | O‘zbekcha lokal klon uchun nomzod. Og‘irliklar o‘rnatilmadi, ovoz sifati va Windows CPU vaqti o‘lchanmadi. |
| [Qwen3-TTS Uzbek — mrmuminov](https://huggingface.co/mrmuminov/Qwen3-TTS-12Hz-0.6B-Uzbek) | Model kartasida qisqa namuna bilan klonlash va CUDA misoli | CPU/RAM sinovi kerak. Parametrlar soni modelni tanlash uchun yetarli emas. |
| [Uzbek Chatterbox LoRA — Abduqayum](https://huggingface.co/Abduqayum/uzbek-tts-natural-speech-chatterbox) | O‘zbekcha klonlashga moslashtirish uchun nomzod | Ovoz sifati, asosiy model va o‘qitish ma’lumotlari shartlari alohida tekshiriladi. Hozirgi profil o‘rniga qo‘yilmadi. |

Tadqiqotdagi qolgan loyihalar bu bosqichda ishlatiladigan dependency emas. Avtomatik YouTube yuklash, ko‘p vazifali navbat, boshqa ovozlar va EXE joriy qilinmadi.

## Hozir qo‘shilgan ish

- **WebM’ni diskka yozish**: HTTPS va File System Access API mavjud Chrome/Edge’da faylni oldindan tanlang. Render WebM’ni to‘liq operativ xotirada yig‘maydi; fayl yakunida yozuv tasdiqlanadi. Kadrlarni rasterlash va ovoz modeli hanuz RAM ishlatadi.
- **Loyihani saqlash / ochish**: versiyalangan Video AI Studio JSON fayli HTML, matn va eksport sozlamalarini boshqa sessiyaga ko‘chiradi. Profil, kalit, ovoz va video fayllari unga kirmaydi. Bu kelajakdagi lokal renderer uchun hujjatlashtirilgan kirish formati, tayyor ikkinchi renderer emas.
- Eksport tugagach, aniq fayl hajmi va shu urinish uchun o‘lchangan tayyorlash vaqti chiqadi.

## Keyingi ovoz benchmarki

Bir xil tasdiqlangan namunada va bir xil sinov matnlarida: apostrof, sanalar, raqamlar, texnik atamalar, uzun paragraf. Model hajmi, CPU vaqti, eng yuqori RAM, talaffuz, ovoz o‘xshashligi va klipdagi buzilishlar solishtiriladi. Sinov mahalliy bo‘ladi. Shu vaqtgacha ishlayotgan Ovoz TTS + OpenVoice profili o‘zgarishsiz qoladi.

### Tekshirilgan reviziyalar va haqiqiy natija

- HTML manbalari: [HTMV `985919a`](https://github.com/bookklik-technologies/htmv/tree/985919a0ce996944b1368010bbffe5ce7a11075e), [Html2Mp4 `638fd1e`](https://github.com/KleivinX/Html2Mp4/tree/638fd1e44d3bf8cfae96b2d644abc98dc19fc770), [FrameForge `6ae318a`](https://github.com/ElMagoCT/frameforge/tree/6ae318ae974d512b7690b47395d8585c4394ea4d).
- Model kartalari: [Navoiy `9445f41`](https://huggingface.co/aisha-org/navoiy-tts/tree/9445f41ee5f38bd3a34eb16b0279dc05f9997fc2), [Qwen3 Uzbek `7ab3d46`](https://huggingface.co/mrmuminov/Qwen3-TTS-12Hz-0.6B-Uzbek/tree/7ab3d4683dee67c1dfc2584a72d37054ce85492a), [Chatterbox LoRA `4fe29a7`](https://huggingface.co/Abduqayum/uzbek-tts-natural-speech-chatterbox/tree/4fe29a7261cdce1faeaaaaa6b885397bbf1f9833). Qwen og‘irliklari kirish tasdig‘ini talab qiladi.
- Headless Chromium’da brauzerning lokal fayl ombori (OPFS) orqali haqiqiy FileSystemWritableFileStream yozuvi test qilindi; native fayl tanlash oynasi testda OPFS handle bilan almashtirildi. Tekshirilgan WebM: VP9, 3840×2160, 60 FPS, 120 kadr va Opus audio. Bekor qilinganda oldingi fayl baytlari o‘zgarmadi. Windows fayl tanlash oynasi va qurilmadagi eng yuqori RAM alohida o‘lchanmagan.
- Barqaror mini-testlar: `node --test tests/storage.test.mjs`. JSON aylana saqlash, xato fayl va fayl yozish tranzaksiyasini tekshiradi.
