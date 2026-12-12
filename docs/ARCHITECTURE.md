# Arxitektura va rivojlantirish rejasi

## Hozir ishlaydigan oqim

```text
Vercel: statik HTML, CSS va JavaScript
  ├─ Sahna HTML/CSS → izolyatsiyalangan iframe → vaqt chizig‘i → video kadrlari
  ├─ Matn → Ovoz TTS → OpenVoice + shaxsiy profil → WAV va gap vaqtlari
  └─ Kadrlar + WAV → Mediabunny/WebCodecs → WebM yoki MP4
                                          └─ zarur bo‘lsa brauzer FFmpeg → MP4
     Gap vaqtlari → SRT / pleyerdagi WebVTT / ixtiyoriy kadrga yozish
     Ixtiyoriy WebM → StreamTarget → lokal disk
     HTML + matn + sozlamalar ↔ loyiha JSON v1
```

4K render, model va kodlash Vercel funksiyasida emas, brauzerda. Maxfiy profil shifrlangan holda deployda saqlanadi; kalit va asl ovoz GitHub’ga kiritilmaydi. Tayyor animatsiyalar (`data-motion`) ilova tomonidan [Web Animations API](https://developer.mozilla.org/en-US/docs/Web/API/Element/animate) orqali yaratiladi va odatiy CSS animatsiyalari bilan bitta sahna soatida ishlaydi. JavaScript sahnalari hozirgi iframe’da ishga tushmaydi. Bu foydalanuvchi kodini asosiy sayt va shaxsiy kalitdan ajratadi.

**Doimiy subtitr:** `burn-captions.mjs` matnni [`measureText`](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/measureText) bilan joylaydi va kadrga [`fillText`](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/fillText) bilan yozadi. Matn almashsa, HTML qayta suratga olinmaydi: tayyor sahna kadri ustidan yangidan chiziladi.

**MP4:** brauzer H.264 va AAC’ni kodlasa bevosita ishlatiladi. Aks holda 1080p gacha lokal WASM FFmpeg yo‘li sinab ko‘riladi. 2K/4K’da brauzer uchun og‘ir bo‘lsa WebM oling va `scripts/webm-to-mp4.py` orqali kompyuterda H.264/AAC’ga aylantiring.

## Yuborilgan rejaning loyihaga mos qarorlari

| Taklif | Qaror |
| --- | --- |
| HTML/CSS timeline va kadrma-kadr eksport | Amalda mavjud, Vercel varianti saqlanadi |
| MP4, WebM va SRT | Shu bosqichda qo‘shildi. SRT gap vaqtiga asoslanadi, avtomatik so‘z tekislashi emas |
| Chatterbox Uzbek | Ruxsat talab qiluvchi model; og‘irliklar olinmadi va shaxsiy yozuv tashqi servisga yuborilmadi |
| F5-TTS Uzbek | Tijoriy foydalanish cheklovi sabab asosiy MVP modeliga kiritilmadi |
| Alohida Python/FastAPI + HyperFrames CLI | Hozirgi ishlaydigan brauzer yo‘lini almashtirmaydi. JS/GSAP/Canvas uchun keyingi lokal variant sifatida sinov kerak |
| MOV, MP3, GIF, musiqa miks, loyiha saqlash, resume | Hozircha joriy qilinmagan |

### Keyingi lokal variant uchun mezon

Vercel sahifasidan himoyasiz localhost portini chaqirish o‘rniga Python worker va muharrirni bir lokal manzilda ishlatish ma’qul. HTML/JS render muhiti maxfiy fayllar va xizmatlardan ajratiladi. Faqat ishlaydigan HyperFrames CLI flaglari, resurs chegaralari va Windows sinovi tasdiqlangach, lokal yo‘lni asosiy qo‘llanmaga qo‘shamiz. Shaxsiy ovoz uchun yangi model sinovi alohida olib boriladi; muvaffaqiyatsiz bo‘lsa boshqa ovozga yashirin almashmaydi.

[Tadqiqot V2](RESEARCH_V2.md): oqimli yozish, umumiy loyiha formati va lokal renderer uchun keyingi mezonlar.
