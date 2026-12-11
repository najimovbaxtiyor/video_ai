# Video AI Studio

O‘zbekcha matndan ovoz va WebM video yaratadigan brauzer ilovasi. HTML va JS fayllarni HTTP orqali oching yoki Vercel’ga statik loyiha sifatida joylang. API kaliti yoki Python server talab qilinmaydi.

1. Sahna matni va fonni tanlang.
2. Ovoz bo‘limiga o‘qiladigan matnni yozing. Standart ovoz uchun **O‘zbekcha AI ovoz** tugmasini bosing.
3. Shaxsiy versiyada ilova egasiga berilgan maxsus havola orqali tayyor shifrlangan ovoz profili ochiladi. WAV yuklash shart emas. Modellar birinchi ishga tushirishda yuklanadi.
4. **WebM eksport** tugmasini bosing. Tayyor video ekranda ochiladi va uni yuklab olishingiz mumkin.

Matn, tanlangan media, ovoz namunasi va ovoz profili serverga yuborilmaydi. Ilova faqat ommaviy model va runtime fayllarini yuklab oladi. Shaxsiy audio va ovoz profili repozitoriyga kiritilmagan. Tarqatayotganda AI ovoz ekanini belgilang.

Modellar: [Ovoz TTS v1](https://huggingface.co/ali10x/ovoz-tts-v1) (Apache-2.0); [MyShell OpenVoice V2](https://github.com/myshell-ai/OpenVoice), [Moonbox ONNX porti](https://huggingface.co/moonbox-dev/OpenVoiceV2-ONNX) (MIT). Tegishli litsenziya fayllari shu repoda.
