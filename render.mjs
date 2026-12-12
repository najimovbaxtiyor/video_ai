import {createDiskTarget} from './disk.mjs';
import {createTimeline} from './timeline.mjs';
import {createCaptionPainter} from './burn-captions.mjs';
const htmlImageURL='https://cdn.jsdelivr.net/npm/html-to-image@1.11.13/+esm';
const muxURL='https://cdn.jsdelivr.net/npm/mediabunny@1.66.7/+esm';

export function logicalSize(width,height){
  const scale=1280/Math.max(width,height);
  return [Math.round(width*scale),Math.round(height*scale)];
}
export function safeScene(code){
  const doc=new DOMParser().parseFromString(code,'text/html');
  // Templates are visual media. No scripts, embeds, forms or remote requests.
  doc.querySelectorAll('script, iframe, frame, object, embed, link, meta, base, video, audio, source, track, form, template, svg animate, svg animateTransform, svg animateMotion, svg set, foreignObject').forEach(e=>e.remove());
  for(const element of doc.querySelectorAll('*')){
    for(const a of [...element.attributes]){
      const name=a.name.toLowerCase(), value=a.value.trim();
      if(name.startsWith('on')||['srcdoc','srcset','action','formaction','ping','poster','autofocus','autoplay','contenteditable'].includes(name)
        || (['src','href','xlink:href','background'].includes(name) && !/^(?:#|data:image\/(?:png|jpe?g|gif|webp|avif);base64,)/i.test(value))) element.removeAttribute(a.name);
    }
    if(element.tagName.toLowerCase()==='a')element.removeAttribute('href');
  }
  const css=doc.createElement('style');
  css.textContent='html,body{margin:0;width:100%;height:100%;overflow:hidden} body{background:#111827}';
  doc.head.prepend(css);
  const csp=doc.createElement('meta');
  csp.httpEquiv='Content-Security-Policy';
  csp.content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; font-src data:; form-action 'none'; base-uri 'none'";
  doc.head.prepend(csp);
  return '<!doctype html>'+doc.documentElement.outerHTML;
}
export function sceneFrame(html,w,h){
  const iframe=document.createElement('iframe');
  iframe.setAttribute('sandbox','allow-same-origin'); // parent reads DOM only; the scene cannot run JavaScript
  iframe.setAttribute('referrerpolicy','no-referrer');
  iframe.title='HTML sahna';
  iframe.style.width=w+'px';
  iframe.style.height=h+'px';
  iframe.style.pointerEvents='none';
  iframe.srcdoc=html;
  return iframe;
}
const waitFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
function readyFrame(frame){
  return new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>reject(new Error('HTML sahna ochilmadi.')),8000);
    frame.addEventListener('load',()=>{clearTimeout(timeout);resolve(frame.contentDocument);},{once:true});
  });
}
function sceneImage(uri){
  const im=new Image();
  return new Promise((resolve,reject)=>{
    im.onload=()=>resolve(im);
    im.onerror=()=>reject(new Error('HTML sahna rasmini yaratib bo‘lmadi.'));
    im.src=uri;
  });
}
async function usableAudio(blob,gain,duration){
  const decoded=await new OfflineAudioContext(1,1,48000).decodeAudioData(await blob.arrayBuffer());
  const audioContext=new OfflineAudioContext(Math.min(2,decoded.numberOfChannels),Math.ceil(duration*48000),48000);
  const source=audioContext.createBufferSource(), level=audioContext.createGain();
  source.buffer=decoded;
  level.gain.value=gain;
  source.connect(level).connect(audioContext.destination);
  source.start();
  return audioContext.startRendering();
}
export async function renderVideo({code,width,height,fps,duration,audio,gain,signal,progress,format='webm',status=()=>{},fileHandle=null,burnCues=[]}){
  if(!globalThis.VideoEncoder||!globalThis.VideoFrame)throw new Error('Video eksporti uchun Chrome yoki Edge’ning yangi versiyasini oching.');
  const [htmlImage,mux]=await Promise.all([import(htmlImageURL),import(muxURL)]);
  signal.throwIfAborted();
  const {Output,Mp4OutputFormat,WebMOutputFormat,BufferTarget,StreamTarget,CanvasSource,AudioBufferSource,canEncodeVideo,canEncodeAudio}=mux;
  if(fileHandle&&format!=='webm')throw new Error('Diskka bevosita yozishda WebM ishlatiladi.');
  const bitrate=Math.round(Math.max(1_500_000,Math.min(35_000_000,width*height*fps*.068)));
  const videoOptions={width,height,bitrate};
  const audioOptions={sampleRate:48000,numberOfChannels:1,bitrate:128000};
  const nativeMp4=format==='mp4'&&await canEncodeVideo('avc',videoOptions)
    && (!audio||await canEncodeAudio('aac',audioOptions));
  if(format==='mp4'&&!nativeMp4&&(Math.max(width,height)>1920||width*height>1920*1080))
    throw new Error('Bu brauzer yuqori o‘lchamda MP4 H.264 + AAC kodlamaydi. WebM tanlang yoki 1080p gacha tushiring.');
  const codec=nativeMp4?'avc':(await canEncodeVideo('vp9',videoOptions))?'vp9':(await canEncodeVideo('vp8',videoOptions))?'vp8':null;
  const audioCodec=nativeMp4?'aac':'opus';
  if(!codec)throw new Error('Brauzer bu o‘lchamni kodlay olmayapti. Pastroq sifat tanlang.');
  if(audio&&!await canEncodeAudio(audioCodec,audioOptions))
    throw new Error('Brauzer tanlangan format uchun audio kodlamaydi. Chrome yoki Edge’ni sinang.');
  const [w,h]=logicalSize(width,height), frame=sceneFrame(safeScene(code),w,h);
  Object.assign(frame.style,{position:'fixed',left:'-15000px',top:'0',border:'0'});
  frame.setAttribute('aria-hidden','true');
  const ready=readyFrame(frame);
  document.body.append(frame);
  let output,disk;
  try{
    const doc=await ready;
    if(!doc?.body)throw new Error('HTML sahna o‘qilmadi.');
    await doc.fonts.ready;
    await waitFrame();
    const timeline=createTimeline(doc);
    timeline.seek(0);
    await waitFrame();
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d',{alpha:false});
    if(!ctx)throw new Error('Video uchun canvas ochilmadi.');
    disk=fileHandle?await createDiskTarget(fileHandle,StreamTarget):null;
    const target=disk?.target??new BufferTarget();
    output=new Output({format:nativeMp4?new Mp4OutputFormat({fastStart:'in-memory'}):new WebMOutputFormat(),target});
    const source=new CanvasSource(canvas,{codec,bitrate,keyFrameInterval:2});
    output.addVideoTrack(source,{frameRate:fps});
    const audioSource=audio?new AudioBufferSource({codec:audioCodec,bitrate:128000}):null;
    if(audioSource)output.addAudioTrack(audioSource);
    const frames=Math.max(1,Math.round(duration*fps));
    const audioBuffer=audioSource?await usableAudio(audio,gain,frames/fps):null;
    signal.throwIfAborted();
    await output.start();
    let audioJob;
    if(audioSource){
      audioJob=audioSource.add(audioBuffer).then(()=>audioSource.close());
      audioJob.catch(()=>{});
    }
    const captions=burnCues.length?createCaptionPainter(ctx,burnCues,width,height):null;
    let renderedImage, lastCaption=null;
    for(let n=0;n<frames;n++){
      signal.throwIfAborted();
      const time=n/fps;
      const sceneChanged=timeline.seek(time);
      const caption=captions?.at(time)??null;
      if(n===0||sceneChanged){
        doc.body.getBoundingClientRect();
        renderedImage=await sceneImage(await htmlImage.toSvg(doc.body,{
          width:w,height:h,skipFonts:true,filter:node=>!['STYLE','LINK','SCRIPT'].includes(node.tagName)
        }));
      }
      if(n===0||sceneChanged||caption!==lastCaption){
        ctx.fillStyle='#111827';ctx.fillRect(0,0,width,height);
        ctx.drawImage(renderedImage,0,0,width,height);
        if(caption)captions.draw(caption);
        lastCaption=caption;
      }
      await source.add(n/fps,1/fps,n===0?{keyFrame:true}:undefined);
      if(n===frames-1||n%Math.max(1,Math.round(fps/5))===0){
        progress((n+1)/frames,n+1,frames);
        await waitFrame();
      }
    }
    source.close();
    if(audioJob)await audioJob;
    signal.throwIfAborted();
    await output.finalize();
    signal.throwIfAborted();
    if(disk)return await disk.commit();
    if(!target.buffer?.byteLength)throw new Error('Video fayli bo‘sh chiqdi.');
    const blob=new Blob([target.buffer],{type:nativeMp4?'video/mp4':'video/webm'});
    if(format==='mp4'&&!nativeMp4){
      const {mp4FromWebm}=await import('./mp4.mjs');
      return mp4FromWebm(blob,signal,status);
    }
    return blob;
  }catch(error){
    if(output)try{await output.cancel();}catch{}
    throw error;
  }finally{if(disk)await disk.discard();frame.remove();}
}
