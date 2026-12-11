const core='https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm/';
async function coreAsset(file,type,signal){
  const response=await fetch(core+file,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok)throw new Error('FFmpeg core yuklanmadi.');
  const body=await response.arrayBuffer();
  return new Blob([body],{type});
}
export async function mp4FromWebm(blob,signal,status=()=>{}){
  signal.throwIfAborted();
  if(blob.size>100_000_000)throw new Error('Fayl konvertatsiya uchun katta. WebM saqlang yoki GitHub’dagi mahalliy FFmpeg yordamchisidan foydalaning.');
  let coreURL,wasmURL,worker;
  try{
    status('MP4 uchun lokal FFmpeg yuklanmoqda…');
    const [js,wasm,video]=await Promise.all([
      coreAsset('ffmpeg-core.js','text/javascript',signal),
      coreAsset('ffmpeg-core.wasm','application/wasm',signal),
      blob.arrayBuffer()
    ]);
    signal.throwIfAborted();
    coreURL=URL.createObjectURL(js);wasmURL=URL.createObjectURL(wasm);
    worker=new Worker(new URL('./mp4-worker.mjs',import.meta.url),{type:'module'});
    return await new Promise((resolve,reject)=>{
      const onAbort=()=>reject(signal.reason??new DOMException('Bekor qilindi.','AbortError'));
      signal.addEventListener('abort',onAbort,{once:true});
      const settle=(fn,value)=>{signal.removeEventListener('abort',onAbort);fn(value);};
      worker.onerror=()=>settle(reject,new Error('MP4 worker ishga tushmadi.'));
      worker.onmessage=({data})=>{
        if(data.status)status(data.status);
        else if(data.error)settle(reject,new Error(data.error));
        else if(data.mp4)settle(resolve,new Blob([data.mp4],{type:'video/mp4'}));
      };
      worker.postMessage({coreURL,wasmURL,video},[video]);
    });
  }catch(error){
    signal.throwIfAborted();
    throw new Error('MP4 tayyorlanmadi. WebM’dan foydalaning yoki GitHub qo‘llanmasidagi FFmpeg yordamchisini ishlating. ('+error.message+')');
  }finally{worker?.terminate();if(coreURL)URL.revokeObjectURL(coreURL);if(wasmURL)URL.revokeObjectURL(wasmURL);}
}
