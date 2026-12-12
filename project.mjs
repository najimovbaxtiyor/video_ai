export const PROJECT_LIMIT=2_000_000;
const schema='video-ai-studio';
const enums={ratio:['wide','tall','square'],quality:['sd','1024','hd','fhd','2k','qhd','4k','custom'],
  format:['mp4','webm'],fps:[24,25,30,50,60]};
export function validateProject(project){
  const p=project?.settings;
  if(!project||project.schema!==schema||project.version!==1||!p||typeof p!=='object')
    throw new Error('Bu Video AI Studio v1 loyiha fayli emas.');
  if(typeof project.html!=='string'||project.html.length>1_200_000||typeof project.narration!=='string'||project.narration.length>500)
    throw new Error('Loyihadagi HTML yoki ovoz matni noto‘g‘ri.');
  if(!Object.entries(enums).every(([name,options])=>options.includes(p[name]))
      ||!Number.isFinite(p.duration)||p.duration<.5||p.duration>60
      ||![p.width,p.height].every(n=>Number.isInteger(n)&&n>=256&&n<=3840&&n%2===0)
      ||(p.quality==='custom'&&p.width*p.height>3840*2160)
      ||(p.burnCaptions!==undefined&&typeof p.burnCaptions!=='boolean')
      ||!Number.isInteger(p.volume)||p.volume<10||p.volume>150)
    throw new Error('Loyiha eksport sozlamalari xato.');
  const {ratio,quality,format,fps,duration,width,height,volume}=p;
  // Whitelist the portable fields. Never serialize profile, tokens, audio, or the current URL.
  return {schema,version:1,html:project.html,narration:project.narration,
    settings:{ratio,quality,format,fps,duration,width,height,volume,...(p.burnCaptions===true?{burnCaptions:true}:{})}};
}
export function encodeProject(html,narration,settings){
  const clean=validateProject({schema,version:1,html,narration,settings});
  const blob=new Blob([JSON.stringify(clean,null,2)+'\n'],{type:'application/json'});
  if(blob.size>PROJECT_LIMIT)throw new Error('Loyiha hajmi 2 MB dan oshmasin.');
  return blob;
}
export async function decodeProject(file){
  if(!file||file.size>PROJECT_LIMIT)throw new Error('2 MB gacha JSON loyiha faylini tanlang.');
  let parsed;
  try{parsed=JSON.parse(await file.text());}
  catch{throw new Error('JSON loyiha fayli o‘qilmadi.');}
  return validateProject(parsed);
}
