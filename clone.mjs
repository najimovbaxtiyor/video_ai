// Browser port of the OpenVoice V2 spectrogram and tone-conversion path (MIT).
// Sources: MyShell OpenVoice V2 and Moonbox OpenVoiceV2-ONNX.
import { synthesizeUzbek } from './ovoz.mjs';
import { splitSentences } from './uz-frontend.mjs';
const runtime = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.23.2/dist/';
const weights = 'https://huggingface.co/moonbox-dev/OpenVoiceV2-ONNX/resolve/1be2e319a10a88ff2d268eb1ec2977740df729f2/int8/';
const N = 1024, hop = 256, bins = 513, rate=22050, pad=(N-hop)/2;
const win=Float32Array.from({length:N},(_,i)=>0.5-0.5*Math.cos(2*Math.PI*i/N));
const rev=Uint16Array.from({length:N},(_,i)=>{let x=i,y=0;for(let b=0;b<10;b++){y=(y<<1)|(x&1);x>>=1;}return y;});
const cos=Float64Array.from({length:N/2},(_,i)=>Math.cos(-2*Math.PI*i/N));
const sin=Float64Array.from({length:N/2},(_,i)=>Math.sin(-2*Math.PI*i/N));
let models;
function loadModels() {
  if (!models) models=(async()=>{
    const ort=await import(runtime+'ort.wasm.min.mjs');
    ort.env.wasm.numThreads=1;
    ort.env.wasm.wasmPaths=runtime;
    const opt={executionProviders:['wasm']};
    const encoder=await ort.InferenceSession.create(weights+'ref_encoder.onnx',opt);
    try {
      const converter=await ort.InferenceSession.create(weights+'converter.onnx',opt);
      return {ort,encoder,converter};
    } catch (error) {await encoder.release();throw error;}
  })().catch(error=>{models=undefined;throw error;});
  return models;
}
async function decodeMono(blob) {
  const audio=await new OfflineAudioContext(1,1,rate).decodeAudioData(await blob.arrayBuffer());
  const out=audio.getChannelData(0).slice();
  for(let ch=1;ch<audio.numberOfChannels;ch++){
    const samples=audio.getChannelData(ch);
    for(let i=0;i<out.length;i++)out[i]+=samples[i];
  }
  if(audio.numberOfChannels>1)for(let i=0;i<out.length;i++)out[i]/=audio.numberOfChannels;
  return out;
}
function spec(samples, transpose=false) {
  const frames=1+Math.floor((samples.length+2*pad-N)/hop);
  const values=new Float32Array(frames*bins), re=new Float64Array(N), im=new Float64Array(N);
  for(let t=0;t<frames;t++){
    im.fill(0);
    for(let j=0;j<N;j++){
      let idx=t*hop+j-pad;
      if(idx<0)idx=-idx;
      if(idx>=samples.length)idx=2*samples.length-2-idx;
      re[rev[j]]=samples[idx]*win[j];
    }
    for(let width=2;width<=N;width*=2){
      const half=width/2, step=N/width;
      for(let base=0;base<N;base+=width)for(let j=0;j<half;j++){
        const a=base+j,b=a+half,k=j*step;
        const dr=cos[k]*re[b]-sin[k]*im[b], di=cos[k]*im[b]+sin[k]*re[b];
        re[b]=re[a]-dr;im[b]=im[a]-di;re[a]+=dr;im[a]+=di;
      }
    }
    for(let k=0;k<bins;k++)values[transpose?t*bins+k:k*frames+t]=Math.sqrt(re[k]**2+im[k]**2+1e-6);
  }
  return {values,frames};
}
function noises(length) {
  let state=8245991;
  const uniform=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return ((state>>>0)+1)/4294967297;};
  const out=new Float32Array(length);
  for(let i=0;i<length;i+=2){
    const mag=Math.sqrt(-2*Math.log(uniform())),angle=2*Math.PI*uniform();
    out[i]=mag*Math.cos(angle);
    if(i+1<length)out[i+1]=mag*Math.sin(angle);
  }
  return out;
}
function wav(output) {
  let peak=0;
  for(const x of output)peak=Math.max(peak,Math.abs(x));
  if(!Number.isFinite(peak)||peak<.005)throw new Error('Ovoz bo‘sh chiqdi. Boshqa WAV namunani sinang.');
  const gain=Math.min(1,.95/peak), bytes=new ArrayBuffer(44+2*output.length), view=new DataView(bytes);
  const write=(at,text)=>[...text].forEach((c,i)=>view.setUint8(at+i,c.charCodeAt(0)));
  write(0,'RIFF');view.setUint32(4,bytes.byteLength-8,true);write(8,'WAVE');write(12,'fmt ');
  view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);
  view.setUint32(24,rate,true);view.setUint32(28,2*rate,true);view.setUint16(32,2,true);view.setUint16(34,16,true);
  write(36,'data');view.setUint32(40,2*output.length,true);
  for(let i=0;i<output.length;i++)view.setInt16(44+2*i,Math.round(gain*32767*output[i]),true);
  return new Blob([bytes],{type:'audio/wav'});
}
export async function cloneUzbek(text, profile, status) {
  if(!(profile instanceof Float32Array)||profile.length!==256||!profile.every(Number.isFinite))
    throw new Error('Shaxsiy ovoz profili ochilmadi.');
  const sentences=splitSentences(text);
  if(!sentences.length||sentences.length>16)throw new Error('Matnni 16 tagacha qisqa gap qilib yozing.');
  status('O‘zbekcha ovoz modeli tayyorlanmoqda…');
  const parts=[];
  const pause=Math.round(.18*rate);
  let total=0;
  for(let i=0;i<sentences.length;i++){
    status('O‘zbekcha matn o‘qilmoqda: '+(i+1)+' / '+sentences.length);
    const source=await synthesizeUzbek(sentences[i]);
    const pcm=await decodeMono(source.blob);
    if(pcm.length<1024)throw new Error('Juda qisqa gapni keyingi gap bilan birlashtiring.');
    total+=pcm.length+(i?pause:0);
    if(total>45*rate)throw new Error('Klon ovoz 45 soniyadan oshmasin. Matnni qisqartiring.');
    parts.push(pcm);
  }
  status('Klonlash modellari tayyorlanmoqda…');
  const {ort,encoder,converter}=await loadModels();
  const tensor=(data,shape)=>new ort.Tensor('float32',data,shape);
  // Adapt the OpenVoice multi-segment embedding average to our single Ovoz source speaker.
  // The owner profile is immutable and remains the target for every sentence.
  const avg=new Float32Array(256);
  for(const pcm of parts){
    const {values,frames}=spec(pcm,true);
    const output=(await encoder.run({spec:tensor(values,[1,frames,bins])}))[encoder.outputNames[0]];
    for(let j=0;j<256;j++)avg[j]+=output.data[j]/parts.length;
    output.dispose?.();
  }
  const sourceEmbedding=tensor(avg,[1,256,1]);
  const targetEmbedding=tensor(profile,[1,256,1]);
  const rendered=[];
  try{
    for(let i=0;i<parts.length;i++){
      status('Baxtiyor ovoziga moslanmoqda: '+(i+1)+' / '+parts.length);
      const {values,frames}=spec(parts[i]);
      const output=(await converter.run({
        spec:tensor(values,[1,bins,frames]),
        noise:tensor(noises(192*frames),[1,192,frames]),
        src_se:sourceEmbedding,tgt_se:targetEmbedding
      }))[converter.outputNames[0]];
      const pcm=Float32Array.from(output.data);
      output.dispose?.();
      const ramp=Math.min(Math.round(.006*rate),Math.floor(pcm.length/2));
      for(let n=0;n<ramp;n++){
        const gain=n/ramp;
        pcm[n]*=gain;pcm[pcm.length-1-n]*=gain;
      }
      rendered.push(pcm);
    }
  }finally{
    sourceEmbedding.dispose?.();targetEmbedding.dispose?.();
  }
  const joined=new Float32Array(rendered.reduce((n,a)=>n+a.length,0)+pause*(rendered.length-1));
  let cursor=0;
  const cues=[];
  for(const [i,pcm] of rendered.entries()){
    joined.set(pcm,cursor);
    cues.push({start:cursor/rate,end:(cursor+pcm.length)/rate,text:sentences[i]});
    cursor+=pcm.length+pause;
  }
  return {blob:wav(joined),seconds:joined.length/rate,cues};
}
