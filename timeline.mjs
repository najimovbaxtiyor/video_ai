// Declarative data-start / data-duration timing inspired by HeyGen HyperFrames.
// No upstream renderer code is copied; preview and export share this DOM clock.
import {addMotionPresets} from './motion.mjs';

export function createTimeline(doc){
  const scenes=[...doc.body.children].filter(node=>node.hasAttribute('data-scene')||(
    node.hasAttribute('data-start')&&node.hasAttribute('data-duration')
  )).map(node=>{
    const start=Number(node.getAttribute('data-start')??0);
    const duration=Number(node.getAttribute('data-duration'));
    if(!Number.isFinite(start)||start<0||start>=60||!Number.isFinite(duration)||duration<=0||start+duration>60)
      throw new Error('data-start va data-duration 0–60 soniya oralig‘ida bo‘lsin; sahna davomiyligi 0 dan katta bo‘lishi kerak.');
    // Timed scenes are full-stage overlays; ordinary children remain untouched.
    node.style.position='absolute';
    node.style.inset='0';
    node.style.setProperty('box-sizing','border-box');
    return {node,start,end:start+duration,initial:node.style.getPropertyValue('opacity'),priority:node.style.getPropertyPriority('opacity'),active:null};
  });
  doc.body.getBoundingClientRect();
  const existing=doc.getAnimations();
  const presets=addMotionPresets(doc);
  const animations=[...existing,...presets].map(animation=>{
    const subject=animation.effect?.target;
    const element=subject?.nodeType===1?subject:subject?.element;
    const scene=scenes.find(s=>element&&s.node.contains(element));
    animation.pause();animation.currentTime=0;
    return {animation,scene};
  });
  const end=Math.max(0,...scenes.map(s=>s.end));
  let last=-1;
  function seek(seconds){
    const t=Math.max(0,Number(seconds)||0);
    const time=end&&t>=end?end-0.00001:t;
    if(time===last)return false;
    let changed=false;
    for(const s of scenes){
      const active=time>=s.start&&time<s.end;
      if(s.active===active)continue;
      s.active=active;changed=true;
      if(!active)s.node.style.setProperty('opacity','0','important');
      else if(s.initial)s.node.style.setProperty('opacity',s.initial,s.priority);
      else s.node.style.removeProperty('opacity');
    }
    for(const {animation,scene} of animations){
      if(scene&&!scene.active)continue;
      const t=Math.max(0,(time-(scene?.start??0))*1000);
      if(animation.currentTime!==t){animation.currentTime=t;changed=true;}
    }
    last=time;
    return changed;
  }
  return {seek,sceneCount:scenes.length,motionCount:presets.length,end};
}
