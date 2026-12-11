function ts(seconds,separator){
  const total=Math.max(0,Math.round(seconds*1000));
  const fields=[Math.floor(total/3600000),Math.floor(total/60000)%60,Math.floor(total/1000)%60];
  return fields.map(n=>String(n).padStart(2,'0')).join(':')+separator+String(total%1000).padStart(3,'0');
}
const clean=value=>String(value).replace(/[\r\n\t]+/g,' ').trim().replace(/-->/g,'→').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
export function subtitleFiles(cues){
  const active=cues.filter(({start,end,text})=>Number.isFinite(start)&&Number.isFinite(end)&&end>start&&text.trim());
  const srt=active.map(({start,end,text},n)=>[n+1,ts(start,',')+' --> '+ts(end,','),clean(text),''].join('\n')).join('\n');
  const vtt='WEBVTT\n\n'+active.map(({start,end,text})=>[ts(start,'.')+' --> '+ts(end,'.'),clean(text),''].join('\n')).join('\n');
  return {srt:new Blob([srt],{type:'application/x-subrip;charset=utf-8'}),vtt:new Blob([vtt],{type:'text/vtt;charset=utf-8'})};
}
