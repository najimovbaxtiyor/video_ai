// Small FFmpeg core adapter. Protocol stays local; no path or command is accepted from HTML scenes.
self.onmessage=async({data})=>{
  try{
    self.postMessage({status:'MP4 H.264 + AAC kodlanmoqda…'});
    const {default:createCore}=await import(data.coreURL);
    const metadata=btoa(JSON.stringify({wasmURL:data.wasmURL,workerURL:''}));
    const ffmpeg=await createCore({mainScriptUrlOrBlob:data.coreURL+'#'+metadata});
    ffmpeg.FS.writeFile('/source.webm',new Uint8Array(data.video));
    ffmpeg.exec('-i','/source.webm','-map','0:v:0','-map','0:a:0','-c:v','libx264','-threads','2','-preset','ultrafast','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart','-y','/result.mp4');
    if(ffmpeg.ret!==0)throw new Error('FFmpeg kodlash xatosi.');
    const output=ffmpeg.FS.readFile('/result.mp4').slice();
    if(output.byteLength<64)throw new Error('MP4 fayli bo‘sh chiqdi.');
    self.postMessage({mp4:output.buffer},[output.buffer]);
  }catch(error){self.postMessage({error:error.message});}
};
