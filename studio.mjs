import {intro,title,scenes,motion} from './templates.mjs';
import {createTimeline} from './timeline.mjs';
import {subtitleFiles} from './captions.mjs';
import {diskAvailable,chooseWebmFile} from './disk.mjs';
import {encodeProject,decodeProject} from './project.mjs';
import {safeScene,logicalSize,sceneFrame,renderVideo} from './render.mjs';
import {hasVoiceKey,openVoiceProfile} from './profile.mjs';
const $=id=>document.getElementById(id);
const presets={sd:[854,480],'1024':[1024,576],hd:[1280,720],fhd:[1920,1080],'2k':[2048,1080],qhd:[2560,1440],'4k':[3840,2160]};
let applied='', preview, personalProfile, voiceBusy=false, renderJob, voiceBlob, voiceUrl, voicedText='', voiceSeconds=0, voiceCues=[], videoUrl, srtUrl, vttUrl;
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
  return {width,height,fps,duration,format:$('format').value};
}
function fit(){
  if(!preview)return;
  const {frame,w,h}=preview, monitor=$('monitor'), s=Math.min(monitor.clientWidth/w,monitor.clientHeight/h);
  $('viewport').style.width=Math.floor(w*s)+'px';
  $('viewport').style.height=Math.floor(h*s)+'px';
  frame.style.transform='scale('+s+')';
}
let timeNow=0, playback=0, clock;
function sceneDuration(){return Math.max(.5,Math.min(60,Number($('duration').value)||8));}
function seekPreview(t){
  timeNow=Math.min(sceneDuration(),Math.max(0,t));
  preview?.timeline?.seek(timeNow);
  $('seek').max=sceneDuration();
  $('seek').value=timeNow;
  $('sceneTime').textContent=timeNow.toFixed(1).replace('.',',')+' / '+sceneDuration()+' s';
}
function pausePreview(){
  if(playback)cancelAnimationFrame(playback);
  playback=0;$('togglePreview').textContent='▶ Ko‘rish';
}
function startPreview(){
  if(!preview?.timeline)return;
  pausePreview();
  if(timeNow>=sceneDuration())seekPreview(0);
  clock=performance.now()-timeNow*1000;
  $('togglePreview').textContent='Ⅱ Pauza';
  const tick=now=>{
    seekPreview((now-clock)/1000);
    if(timeNow>=sceneDuration()){pausePreview();return;}
    playback=requestAnimationFrame(tick);
  };
  playback=requestAnimationFrame(tick);
}
function previewScene(autoplay=false){
  pausePreview();
  try{
    const [width,height]=dimensions(),[w,h]=logicalSize(width,height);
    applied=$('code').value;
    const frame=sceneFrame(safeScene(applied),w,h);
    $('togglePreview').disabled=$('seek').disabled=true;
    frame.addEventListener('load',()=>{
      if(preview?.frame!==frame||!frame.contentDocument?.body)return;
      try{
        preview.timeline=createTimeline(frame.contentDocument);
        const {sceneCount,motionCount,end}=preview.timeline;
        $('timelineInfo').textContent=[
          sceneCount ? sceneCount+' ta sahna · oxiri '+end+' s' : '',
          motionCount ? motionCount+' ta tayyor effekt' : '',
        ].filter(Boolean).join(' · ') || 'Vaqt chizig‘i eksport bilan bir xil ishlaydi.';
        $('togglePreview').disabled=$('seek').disabled=false;
        seekPreview(0);
        if(autoplay)startPreview();
      }catch(e){$('timelineInfo').textContent=e.message;}
    },{once:true});
    preview={frame,w,h};$('viewport').replaceChildren(frame);fit();
    $('previewMeta').textContent=width+' × '+height;
    $('summary').textContent=width+' × '+height+' · '+$('fps').value+' FPS';
  }catch(e){$('exportStatus').textContent=e.message;}
}
new ResizeObserver(fit).observe($('monitor'));
$('template').addEventListener('change',()=>{
  if(!$('template').value)return;
  $('code').value={intro,title,scenes,motion}[$('template').value];
  if(['scenes','motion'].includes($('template').value))$('duration').value=8;
  previewScene(true);
});
$('apply').onclick=()=>previewScene(true);
$('restart').onclick=()=>{seekPreview(0);startPreview();};
$('togglePreview').onclick=()=>playback?pausePreview():startPreview();
$('seek').oninput=()=>{pausePreview();seekPreview(Number($('seek').value));};
$('duration').addEventListener('change',()=>seekPreview(timeNow));
for(const k of ['quality','ratio','width','height','fps']){
  $(k).addEventListener('change',()=>{
    $('custom').hidden=$('quality').value!=='custom';
    $('ratio').disabled=!$('custom').hidden;
    previewScene();
  });
}
function setAudio(blob,text='',duration=0,cues=[]){
  if(voiceUrl)URL.revokeObjectURL(voiceUrl);
  voiceBlob=blob;voicedText=text;voiceSeconds=duration;voiceCues=cues;
  voiceUrl=blob?URL.createObjectURL(blob):null;
  if(blob)$('audio').src=voiceUrl;
  else{$('audio').removeAttribute('src');$('audio').load();}
  $('audioSet').hidden=!blob;
}
$('speech').oninput=()=>{
  if(voicedText && $('speech').value.trim()!==voicedText){
    setAudio(null);
    $('voiceStatus').textContent='Matn o‘zgardi. Video uchun ovoz qayta yaratiladi.';
  }
};
$('volume').oninput=()=>{
  $('volumeText').textContent=$('volume').value+'%';
  $('audio').volume=Math.min(1,Number($('volume').value)/100);
};
function updateLocks(){
  const working=Boolean(renderJob);
  $('mine').disabled=!personalProfile||voiceBusy||working;
  $('export').disabled=!personalProfile||voiceBusy||working;
  $('speech').readOnly=voiceBusy||working;
  $('volume').disabled=working;
  $('format').disabled=working;
  $('burnCaptions').disabled=working;
  $('cancel').hidden=!working;
  $('diskExport').disabled=$('export').disabled;
  for(const id of ['saveProject','openProject'])$(id).disabled=working||voiceBusy;
}
async function loadPersonalProfile(){
  if(!hasVoiceKey()||personalProfile)return;
  $('profileStatus').textContent='Shaxsiy ovoz ochilmoqda…';
  try{
    personalProfile=await openVoiceProfile();updateLocks();
    $('profileStatus').textContent='Faqat Baxtiyor ovozi ishlatiladi. Ovoz fayli kerak emas.';
  }catch{$('profileStatus').textContent='Shaxsiy ovozni ochish uchun chatdagi to‘liq havolani qayta oching.';}
}
window.addEventListener('hashchange',loadPersonalProfile);
loadPersonalProfile();
function narration(){
  const text=$('speech').value.trim();
  if(!text||text.length>500)throw new Error('Ovoz uchun 1–500 belgidan iborat matn kiriting.');
  return text;
}
async function prepareVoice(text,signal){
  if(!personalProfile)throw new Error('Shaxsiy ovoz profili ochilmagan.');
  if(voiceBlob&&voicedText===text)return;
  const say=s=>{$('voiceStatus').textContent=s;};
  say('Baxtiyor ovozi yaratilmoqda…');
  const result=await (await import('./clone.mjs')).cloneUzbek(text,personalProfile,say);
  signal?.throwIfAborted();
  setAudio(result.blob,text,result.seconds,result.cues);
  say('Baxtiyor ovozi tayyor.');
}
function fitDuration(){
  if(Number($('duration').value)<voiceSeconds+.25){
    $('duration').value=Math.ceil((voiceSeconds+.25)*2)/2;
    seekPreview(timeNow);
  }
}
$('mine').onclick=async()=>{
  if(voiceBusy||renderJob||!personalProfile)return;
  voiceBusy=true;updateLocks();
  try{
    await prepareVoice(narration());fitDuration();
    try{await $('audio').play();}catch{}
  }catch(e){$('voiceStatus').textContent='Ovoz yaratilmadi: '+e.message;}
  finally{voiceBusy=false;updateLocks();}
};
updateLocks();
$('cancel').onclick=()=>renderJob?.abort();
async function exportVideo(directDisk=false){
  if(renderJob||voiceBusy||!personalProfile)return;
  const desc=$('exportStatus'), prog=$('progress');
  try{
    const initial=settings(), burn=$('burnCaptions').checked;
    const text=narration();
    if(!$('code').value.trim())throw new Error('Avval HTML sahna yozing.');
    const code=$('code').value;
    if(code!==applied)previewScene();
    const controller=new AbortController();
    renderJob=controller;updateLocks();prog.hidden=false;prog.value=0;
    $('exportMetrics').hidden=true;
    // The browser picker needs the click's transient user activation. Open it before any await.
    const fileHandle=directDisk?await chooseWebmFile('video-ai-'+initial.width+'x'+initial.height+'-'+initial.fps+'fps.webm'):null;
    controller.signal.throwIfAborted();
    const started=performance.now();
    $('audio').pause();pausePreview();
    desc.textContent='Baxtiyor ovozi tayyorlanmoqda…';
    await prepareVoice(text,controller.signal);
    controller.signal.throwIfAborted();
    fitDuration();
    const config=settings();if(fileHandle)config.format='webm';
    desc.textContent='Eksport tayyorlanmoqda… 4K eksport vaqt olishi mumkin.';
    const blob=await renderVideo({...config,code,audio:voiceBlob,gain:Number($('volume').value)/100,signal:controller.signal,
      fileHandle,burnCues:burn?voiceCues:[],progress:(value,n,total)=>{prog.value=value;desc.textContent='Kadrlar: '+n+' / '+total;},
      status:message=>{desc.textContent=message;}
    });
    for(const url of [videoUrl,srtUrl,vttUrl])if(url)URL.revokeObjectURL(url);
    videoUrl=URL.createObjectURL(blob);
    const {srt,vtt}=subtitleFiles(voiceCues);
    srtUrl=URL.createObjectURL(srt);
    $('video').replaceChildren();
    if(!burn){
      vttUrl=URL.createObjectURL(vtt);
      const track=document.createElement('track');
      track.kind='subtitles';track.label='O‘zbekcha';track.srclang='uz';track.src=vttUrl;
      $('video').append(track);
    }else vttUrl=undefined;
    $('resultCaptionHint').textContent=burn
      ? 'Subtitr videoning ichiga yozildi. SRT faylini ham alohida yuklash mumkin.'
      : 'Subtitrni pleyerda yoqish yoki SRT faylini alohida yuklab olish mumkin.';
    $('video').src=videoUrl;
    const filename='video-ai-'+config.width+'x'+config.height+'-'+config.fps+'fps';
    $('download').href=videoUrl;
    $('download').textContent='↓ '+config.format.toUpperCase()+' yuklab olish';
    $('download').download=fileHandle?.name??filename+'.'+config.format;
    $('downloadSrt').href=srtUrl;$('downloadSrt').download=filename+'.srt';
    $('result').hidden=false;
    desc.textContent=(fileHandle?'WebM diskka yozildi: ':config.format.toUpperCase()+' video tayyor: ')+config.width+' × '+config.height+' · '+config.fps+' FPS.';
    $('exportMetrics').textContent=(blob.size/1048576).toFixed(2)+' MB · tayyorlash '+((performance.now()-started)/1000).toFixed(1)+' s';
    $('exportMetrics').hidden=false;
    $('result').scrollIntoView({block:'nearest'});
  }catch(e){desc.textContent=e.name==='AbortError'?'Eksport to‘xtatildi.':e.message;}
  finally{renderJob=undefined;updateLocks();prog.hidden=true;}
}
$('export').onclick=()=>exportVideo(false);
$('diskExport').hidden=!diskAvailable();
$('diskExport').onclick=()=>exportVideo(true);
const projectControls=['ratio','quality','format','fps','duration','width','height','volume'];
const projectNumbers=new Set(['fps','duration','width','height','volume']);
function projectSettings(){
  return {...Object.fromEntries(projectControls.map(k=>[k,projectNumbers.has(k)?Number($(k).value):$(k).value])),burnCaptions:$('burnCaptions').checked};
}
$('saveProject').onclick=()=>{
  try{
    const blob=encodeProject($('code').value,$('speech').value,projectSettings());
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download='video-ai-loyiha.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),10000);
    $('projectStatus').textContent='Loyiha JSON fayli saqlandi. Unda ovoz profili yo‘q.';
  }catch(e){$('projectStatus').textContent=e.message;}
};
$('openProject').onclick=()=>$('projectFile').click();
$('projectFile').onchange=async()=>{
  const file=$('projectFile').files[0];$('projectFile').value='';
  if(!file||renderJob||voiceBusy)return;
  try{
    const project=await decodeProject(file);
    if(renderJob||voiceBusy)return;
    $('code').value=project.html;$('speech').value=project.narration;
    for(const id of projectControls)$(id).value=project.settings[id];
    $('burnCaptions').checked=project.settings.burnCaptions===true;
    $('template').value='';
    $('custom').hidden=$('quality').value!=='custom';$('ratio').disabled=!$('custom').hidden;
    $('volume').oninput();$('format').onchange();setAudio(null);
    $('voiceStatus').textContent='Ovoz loyiha matnidan qayta yaratiladi.';
    for(const url of [videoUrl,srtUrl,vttUrl])if(url)URL.revokeObjectURL(url);
    videoUrl=srtUrl=vttUrl=undefined;
    $('video').removeAttribute('src');$('video').replaceChildren();$('video').load();
    $('result').hidden=true;$('exportMetrics').hidden=true;$('exportStatus').textContent='';
    previewScene(true);
    $('projectStatus').textContent='Loyiha ochildi. Sahna, ovoz matni va eksport sozlamalari tiklandi.';
  }catch(e){$('projectStatus').textContent=e.message;}
};
$('format').onchange=()=>{
  $('codecInfo').textContent=$('format').value==='mp4'?'MP4 H.264 + AAC · Chrome yoki Edge':'WebM VP9/VP8 + Opus · Chrome yoki Edge';
};
previewScene(true);
