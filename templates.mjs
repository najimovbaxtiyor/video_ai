export const intro = `<style>
  body { margin:0; color:#f8f9ff; font-family:system-ui,sans-serif; }
  .scene { min-height:100vh; display:grid; align-content:center; padding:8vw;
    box-sizing:border-box; overflow:hidden;
    background:radial-gradient(ellipse at 85% 15%,#2b4e8c 0%,transparent 58%),#0e1630; }
  .kicker { letter-spacing:.22em; color:#a3fcd6; font-size:clamp(13px,2.2vw,28px); }
  h1 { font-size:clamp(36px,8vw,108px); margin:.16em 0; line-height:1;
    letter-spacing:-.06em; animation:enter .75s both; }
  p { color:#c3d2f2; font-size:clamp(17px,3vw,36px); animation:enter .9s .15s both; }
  .line { width:24vw; height:6px; border-radius:6px; background:#a3fcd6;
    transform-origin:left; animation:grow 1.4s both; }
  @keyframes enter { from { opacity:0; transform:translateY(32px); } to {opacity:1;transform:translateY(0);} }
  @keyframes grow { from { transform:scaleX(.05); } to { transform:scaleX(1); } }
</style>
<main class="scene">
  <div class="kicker">VIDEO AI STUDIO</div>
  <h1>G‘oyadan videoga</h1>
  <p>HTML sahnangizni ovozli videoga aylantiring.</p>
  <div class="line"></div>
</main>`;

export const title = `<style>
  body{margin:0;font-family:system-ui,sans-serif;color:#f8f2ff;background:#20123b}
  .stage{min-height:100vh;box-sizing:border-box;display:grid;place-content:center;
   text-align:center;padding:6vw;background:linear-gradient(135deg,#20123b,#52358c)}
  small{letter-spacing:.18em;color:#e1cbff;font-size:clamp(14px,2vw,26px)}
  h1{font-size:clamp(34px,9vw,120px);max-width:88vw;line-height:1.05;margin:.25em 0}
  p{font-size:clamp(18px,3vw,34px)}
</style>
<section class="stage"><small>01 / KIRISH</small><h1>Sarlavhani yozing</h1><p>Izoh yoki taglavha</p></section>`;

export const scenes=`<style>
  body { margin:0; color:#f7faff; font-family:system-ui,sans-serif; background:#101827 }
  section { display:grid; align-content:center; padding:9vw; }
  .one { background:radial-gradient(ellipse at 85% 15%,#2b4e8c,transparent 65%),#101827 }
  .two { background:linear-gradient(140deg,#11464a,#102734) }
  .three { background:linear-gradient(140deg,#4a255f,#281a36) }
  small { letter-spacing:.18em; color:#a3fcd6; font-size:clamp(13px,2vw,25px); }
  h1 { font-size:clamp(34px,8vw,108px); line-height:1; margin:.2em 0; animation:enter .65s both; }
  p { font-size:clamp(16px,2.8vw,34px); }
  @keyframes enter { from {opacity:0;transform:translateY(28px)} to {opacity:1;transform:translateY(0)} }
</style>
<section class="one" data-scene data-start="0" data-duration="2.5">
  <small>01 / KIRISH</small><h1>Bugungi mavzu</h1><p>Videoning bosh g‘oyasini yozing.</p>
</section>
<section class="two" data-scene data-start="2.5" data-duration="3">
  <small>02 / ASOSIY QISM</small><h1>Muhim fikr</h1><p>Misol yoki asosiy fikrni ko‘rsating.</p>
</section>
<section class="three" data-scene data-start="5.5" data-duration="2.5">
  <small>03 / YAKUN</small><h1>Xulosa</h1><p>Tomoshabinga bitta aniq fikr qoldiring.</p>
</section>`;

// This example uses only declarative presets, no custom scene animation CSS.
export const motion = `<style>
  body { margin:0; font-family:system-ui,sans-serif; background:#111827; color:#f8fafc }
  section { display:grid; align-content:center; gap:1.4vw; padding:8vw; overflow:hidden }
  .first { background:radial-gradient(ellipse at 85% 25%,#194a56,transparent 64%),#0d1f29 }
  .second { background:linear-gradient(145deg,#221940,#4b2660) }
  small { color:#a7f5d6; letter-spacing:.17em; font-size:clamp(12px,2vw,27px) }
  h1 { font-size:clamp(35px,8vw,105px); line-height:.98; margin:0; letter-spacing:-.045em }
  p { font-size:clamp(16px,2.7vw,36px); margin:0; color:#e0e8f8 }
  i { display:block; background:#a7f5d6; width:16vw; height:6px; border-radius:4px }
</style>
<section class="first" data-scene data-start="0" data-duration="4">
  <small data-motion="fade">01 / KIRISH</small>
  <h1 data-motion="rise" data-motion-start=".2">Sarlavha shu yerda</h1>
  <p data-motion="slide" data-motion-start=".55">Birinchi fikrni bitta jumlada yozing.</p>
  <i data-motion="zoom" data-motion-start=".75" aria-hidden="true"></i>
</section>
<section class="second" data-scene data-start="4" data-duration="4">
  <small data-motion="fade">02 / XULOSA</small>
  <h1 data-motion="zoom" data-motion-start=".25" data-motion-duration=".85">Asosiy xulosa</h1>
  <p data-motion="rise" data-motion-start=".7">Tomoshabinga esda qoladigan fikr qoldiring.</p>
</section>`;
