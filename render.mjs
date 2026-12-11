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
export async function renderVideo({code,width,height,fps,duration,audio,gain,signal,progress}){
  if(!globalThis.VideoEncoder||!globalThis.VideoFrame)throw new Error('Video eksporti uchun Chrome yoki Edge’ning yangi versiyasini oching.');
  const [htmlImage,mux]=await Promise.all([import(htmlImageURL),import(muxURL)]);
  signal.throwIfAborted();
  const {Output,WebMOutputFormat,BufferTarget,CanvasSource,AudioBufferSource,canEncodeVideo,canEncodeAudio}=mux;
  const bitrate=Math.round(Math.max(1_500_000,Math.min(35_000_000,width*height*fps*.068)));
  const videoOptions={width,height,bitrate};
  const codec=(await canEncodeVideo('vp9',videoOptions))?'vp9':(await canEncodeVideo('vp8',videoOptions))?'vp8':null;
  if(!codec)throw new Error('Brauzer bu o‘lchamni kodlay olmayapti. Pastroq sifat tanlang.');
  if(audio&&(!globalThis.AudioEncoder||!(await canEncodeAudio('opus',{sampleRate:48000,numberOfChannels:2,bitrate:128000}))))
    throw new Error('Bu brauzer Opus ovozini kodlamaydi. Chrome yoki Edge’ni sinang.');
  const [w,h]=logicalSize(width,height), frame=sceneFrame(safeScene(code),w,h);
  Object.assign(frame.style,{position:'fixed',left:'-15000px',top:'0',border:'0'});
  frame.setAttribute('aria-hidden','true');
  const ready=readyFrame(frame);
  document.body.append(frame);
  let output;
  try{
    const doc=await ready;
    if(!doc?.body)throw new Error('HTML sahna o‘qilmadi.');
    await doc.fonts.ready;
    await waitFrame();
    doc.body.getBoundingClientRect();
    const motions=doc.getAnimations();
    for(const animation of motions){animation.pause();animation.currentTime=0;}
    await waitFrame();
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d',{alpha:false});
    if(!ctx)throw new Error('Video uchun canvas ochilmadi.');
    const target=new BufferTarget();
    output=new Output({format:new WebMOutputFormat(),target});
    const source=new CanvasSource(canvas,{codec,bitrate,keyFrameInterval:2});
    output.addVideoTrack(source,{frameRate:fps});
    const audioSource=audio?new AudioBufferSource({codec:'opus',bitrate:128000}):null;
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
    let renderedImage;
    for(let n=0;n<frames;n++){
      signal.throwIfAborted();
      if(n===0||motions.length){
        for(const animation of motions)animation.currentTime=n*1000/fps;
        doc.body.getBoundingClientRect();
        renderedImage=await sceneImage(await htmlImage.toSvg(doc.body,{
          width:w,height:h,skipFonts:true,filter:node=>!['STYLE','LINK','SCRIPT'].includes(node.tagName)
        }));
        ctx.fillStyle='#111827';ctx.fillRect(0,0,width,height);
        ctx.drawImage(renderedImage,0,0,width,height);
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
    if(!target.buffer?.byteLength)throw new Error('Video fayli bo‘sh chiqdi.');
    return new Blob([target.buffer],{type:'video/webm'});
  }catch(error){
    if(output)try{await output.cancel();}catch{}
    throw error;
  }finally{frame.remove();}
}
