// AES-GCM voice profile. The URL fragment and the clear profile never reach the server.
const storageKey='video-ai-private-voice-v1';
function keyText() {
  const fragment=new URLSearchParams(location.hash.slice(1)).get('voice');
  if(fragment)return fragment;
  try{return sessionStorage.getItem(storageKey);}catch{return null;}
}
export function hasVoiceKey() { return Boolean(keyText()); }
export async function openVoiceProfile() {
  const key=keyText();
  if(!key||!/^[0-9a-f]{64}$/.test(key)||!globalThis.crypto?.subtle)throw new Error('Havola kaliti xato.');
  const bytes=Uint8Array.from(key.match(/../g),hex=>Number.parseInt(hex,16));
  const cryptokey=await crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['decrypt']);
  const response=await fetch('/voice-profile.enc',{cache:'no-store'});
  if(!response.ok)throw new Error('Profil topilmadi.');
  const box=new Uint8Array(await response.arrayBuffer());
  if(box.length!==12+1024+16)throw new Error('Profil fayli xato.');
  const plaintext=await crypto.subtle.decrypt({name:'AES-GCM',iv:box.slice(0,12)},cryptokey,box.slice(12));
  const data=new DataView(plaintext);
  const result=Float32Array.from({length:256},(_,i)=>data.getFloat32(i*4,true));
  if(!result.every(Number.isFinite))throw new Error('Profil ma’lumoti xato.');
  try {
    sessionStorage.setItem(storageKey,key);
    if(location.hash)history.replaceState(null,'',location.pathname+location.search);
  } catch {}
  return result;
}
