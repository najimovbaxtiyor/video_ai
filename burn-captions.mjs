export function wrapCaption(text, measure, maxWidth) {
  const lines=[];
  let line='';
  for (const word of text.trim().split(/\s+/u)) {
    if (!word) continue;
    const candidate=line ? line+' '+word : word;
    if (measure(candidate)<=maxWidth) {line=candidate;continue;}
    if (line) lines.push(line);
    line='';
    if (measure(word)<=maxWidth) {line=word;continue;}
    const chars=typeof Intl.Segmenter==='function'
      ? [...new Intl.Segmenter('uz',{granularity:'grapheme'}).segment(word)].map(x=>x.segment)
      : Array.from(word);
    for (const char of chars) {
      if (line && measure(line+char)>maxWidth) {lines.push(line);line='';}
      line+=char;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function captionPages(cues, measure, maxWidth) {
  return cues.flatMap(({start,end,text})=>{
    if (!Number.isFinite(start) || !Number.isFinite(end) || end<=start ||
        typeof text!=='string' || !text.trim()) return [];
    const lines=wrapCaption(text,measure,maxWidth);
    const pages=[];
    for(let i=0;i<lines.length;i+=2) pages.push(lines.slice(i,i+2));
    const weights=pages.map(p=>p.join(' ').length);
    const sum=weights.reduce((a,b)=>a+b,0);
    let cumulative=0;
    return pages.map((lines,i)=>{
      const from=i===0?start:start+(end-start)*cumulative/sum;
      cumulative+=weights[i];
      return {start:from,end:i===pages.length-1?end:start+(end-start)*cumulative/sum,lines};
    });
  });
}

export function createCaptionPainter(ctx,cues,width,height) {
  const size=Math.round(Math.min(width,height)*.057);
  const font='700 '+size+'px system-ui,sans-serif';
  const lineHeight=Math.ceil(size*1.32), padX=Math.ceil(size*.58),padY=Math.ceil(size*.26);
  const maxTextWidth=Math.floor(width*.86)-2*padX;
  ctx.save();ctx.font=font;
  const pages=captionPages(cues,text=>ctx.measureText(text).width,maxTextWidth).map(page=>({
    ...page,boxWidth:Math.ceil(Math.max(...page.lines.map(text=>ctx.measureText(text).width)))+2*padX,
  }));
  ctx.restore();
  return {
    at:seconds=>pages.find(page=>seconds>=page.start&&seconds<page.end)??null,
    draw(page){
      const boxHeight=page.lines.length*lineHeight+2*padY;
      const y=Math.round(height*(width<height?.84:.92))-boxHeight;
      ctx.save();
      ctx.fillStyle='rgba(6,10,18,.86)';
      ctx.beginPath();
      ctx.roundRect((width-page.boxWidth)/2,y,page.boxWidth,boxHeight,Math.round(size*.3));
      ctx.fill();
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=font;ctx.fillStyle='#fff';
      page.lines.forEach((text,i)=>ctx.fillText(text,width/2,y+padY+(i+.5)*lineHeight,maxTextWidth));
      ctx.restore();
    },
  };
}
