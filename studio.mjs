import {intro,title} from './templates.mjs';
import {safeScene,logicalSize,sceneFrame,renderVideo} from './render.mjs';
import {hasVoiceKey,openVoiceProfile} from './profile.mjs';
const $=id=>document.getElementById(id);
const presets={sd:[854,480],'1024':[1024,576],hd:[1280,720],fhd:[1920,1080],'2k':[2048,1080],qhd:[2560,1440],'4k':[3840,2160]};
let applied='', preview, personalProfile, voiceBusy=false, renderJob, voiceBlob, voiceUrl, videoUrl;
$('code').value=intro;
$('speech').value='Assalomu alaykum! Bugun HTML sahnadan ovozli video tayyorlaymiz.';
function dimensions(){
  if($('quality').value==='custom'){
    const width=Number($('width').value),height=Number($('height').value);
    if(![width,height].every(n=>Number.isInteger(n)&&n>=256&&n<=3840&&n%2===0)||width*height>3840*2160)
      throw new Error('Maxsus o‘lcham juft sonlardan iborat bo‘lsin: 256–3840 px, 4K maydonidan oshmasin.');
    return [width,height];
  }
  const [w,h]=presets[$('quality').value];
  if($('ratio').value==='tall')return [h,w];
  if($('ratio').value==='square')return [h,h];
  return [w,h];
}
function settings(){
  const [width,height]=dimensions(), fps=Number($('fps').value), duration=Number($('duration').value);
  if(!Number.isFinite(duration)||duration<.5||duration>60)throw new Error('Davomiylik 0,5–60 soniya bo‘lsin.');
  return {width,height,fps,duration};
}
function fit(){
  if(!preview)return;
  const {frame,w,h}=preview, monitor=$('monitor'), s=Math.min(monitor.clientWidth/w,monitor.clientHeight/h);
  $('viewport').style.width=Math.floor(w*s)+'px';
  $('viewport').style.height=Math.floor(h*s)+'px';
  frame.style.transform='scale('+s+')';
}
function previewScene(){
  try{
    const [width,height]=dimensions(),[w,h]=logicalSize(width,height);
    applied=$('code').value;
    const frame=sceneFrame(safeScene(applied),w,h);
    $('viewport').replaceChildren(frame);preview={frame,w,h};fit();
    $('previewMeta').textContent=width+' × '+height;
    $('summary').textContent=width+' × '+height+' · '+$('fps').value+' FPS';
  }catch(e){$('exportStatus').textContent=e.message;}
}
new ResizeObserver(fit).observe($('monitor'));
$('template').addEventListener('change',()=>{
  if(!$('template').value)return;
  $('code').value=$('template').value==='intro'?intro:title;previewScene();
});
$('apply').onclick=previewScene;
$('restart').onclick=previewScene;
for(const k of ['quality','ratio','width','height','fps']){
  $(k).addEventListener('change',()=>{
    $('custom').hidden=$('quality').value!=='custom';
    $('ratio').disabled=!$('custom').hidden;
    previewScene();
  });
}
function setAudio(blob){
  if(voiceUrl)URL.revokeObjectURL(voiceUrl);
  voiceBlob=blob;
  voiceUrl=blob?URL.createObjectURL(blob):null;
  if(blob)$('audio').src=voiceUrl;else{$('audio').removeAttribute('src');$('audio').load();}
  $('audioSet').hidden=!blob;
}
$('audioFile').onchange=()=>{
  const file=$('audioFile').files[0];
  if(!file)return;
  if(file.size>35_000_000){$('voiceStatus').textContent='Audio 35 MB dan oshmasin.';return;}
  setAudio(file);
  $('voiceStatus').textContent='Audio video trekiga qo‘shildi.';
};
$('clearAudio').onclick=()=>{setAudio(null);$('audioFile').value='';$('voiceStatus').textContent='Audio olib tashlandi.';};
$('volume').oninput=()=>{
  $('volumeText').textContent=$('volume').value+'%';
  $('audio').volume=Math.min(1,Number($('volume').value)/100);
};
$('audio').onerror=()=>{if(voiceBlob){$('voiceStatus').textContent='Audio ochilmadi. WAV yoki MP3 faylni sinang.';setAudio(null);}};
$('audio').onloadedmetadata=()=>{
  const length=$('audio').duration;
  if(Number.isFinite(length)&&length>Number($('duration').value)){
    if(length<=60)$('duration').value=Math.ceil(length*2)/2;
    else $('voiceStatus').textContent='Ovoz 60 soniyadan uzun. Video oxirida kesiladi.';
  }
};
function updateLocks(){
  const working=Boolean(renderJob);
  for(const k of ['voice','mine','audioFile','clearAudio'])$(k).disabled=voiceBusy||working;
  $('export').disabled=voiceBusy||working;
  $('cancel').hidden=!working;
}
if(hasVoiceKey()){
  $('profileStatus').hidden=false;
  $('profileStatus').textContent='Shaxsiy ovoz ochilmoqda…';
  openVoiceProfile().then(profile=>{
    personalProfile=profile;$('mine').hidden=false;
    $('profileStatus').textContent='Shaxsiy ovoz tayyor. WAV yuklash shart emas.';
  }).catch(()=>{$('profileStatus').textContent='Shaxsiy ovozni ochish uchun chatdagi to‘liq havolani ishlating.';});
}
async function voiceMine(personal){
  if(voiceBusy||renderJob)return;
  const text=$('speech').value.trim();
  if(!text||text.length>500)return void ($('voiceStatus').textContent='1–500 belgi orasida matn kiriting.');
  if(personal&&!personalProfile)return void ($('voiceStatus').textContent='Shaxsiy profil ochilmagan.');
  const say=s=>{$('voiceStatus').textContent=s;};
  voiceBusy=true;updateLocks();say('Ovoz modeli tayyorlanmoqda…');
  try{
    const result=personal?await (await import('./clone.mjs')).cloneUzbek(text,personalProfile,say):
      await (await import('./ovoz.mjs')).synthesizeUzbek(text,(i,n)=>say('Ovoz yaratilmoqda: '+i+' / '+n));
    setAudio(result.blob);
    if(result.seconds<=59&&Number($('duration').value)<result.seconds+.25)$('duration').value=Math.ceil((result.seconds+.25)*2)/2;
    say('Ovoz tayyor. Tinglang yoki video yarating.');
  }catch(e){say('Ovoz yaratilmadi: '+e.message);}
  finally{voiceBusy=false;updateLocks();}
}
$('voice').onclick=()=>voiceMine(false);
$('mine').onclick=()=>voiceMine(true);
$('cancel').onclick=()=>renderJob?.abort();
$('export').onclick=async()=>{
  if(renderJob||voiceBusy)return;
  const desc=$('exportStatus'), prog=$('progress');
  try{
    const config=settings();
    if(!$('code').value.trim())throw new Error('Avval HTML sahna yozing.');
    const code=$('code').value;
    if(code!==applied)previewScene();
    const controller=new AbortController();
    renderJob=controller;updateLocks();prog.hidden=false;prog.value=0;
    desc.textContent='Eksport tayyorlanmoqda… 4K eksport vaqt olishi mumkin.';
    const blob=await renderVideo({...config,code,audio:voiceBlob,gain:Number($('volume').value)/100,signal:controller.signal,
      progress:(value,n,total)=>{prog.value=value;desc.textContent='Kadrlar: '+n+' / '+total;}
    });
    if(videoUrl)URL.revokeObjectURL(videoUrl);
    videoUrl=URL.createObjectURL(blob);
    $('video').src=videoUrl;
    $('download').href=videoUrl;
    $('download').download='video-ai-'+config.width+'x'+config.height+'-'+config.fps+'fps.webm';
    $('result').hidden=false;
    desc.textContent='Video tayyor: '+config.width+' × '+config.height+' · '+config.fps+' FPS.';
    $('result').scrollIntoView({block:'nearest'});
  }catch(e){desc.textContent=e.name==='AbortError'?'Eksport to‘xtatildi.':e.message;}
  finally{renderJob=undefined;updateLocks();prog.hidden=true;}
};
previewScene();
