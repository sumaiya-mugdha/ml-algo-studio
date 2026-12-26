// Linked figures for one labeled example or the unlabeled query ring.
(function(root) {
  const ML=root.MLAlgorithms;
  const fmt=n=>n===0?'0':Math.abs(n)<.0001||Math.abs(n)>=1e4?n.toExponential(2):String(+n.toFixed(4));
  const ink='currentColor', blue='var(--accent)', green='var(--success)', muted='var(--text-muted)';
  const text=(x,y,value,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="currentColor">'+value+'</text>';
  const line=(x,y,u,v,color=muted,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+color+'" stroke-dasharray="'+dash+'"/>';
  const dot=(x,y,color=blue)=>'<circle cx="'+x+'" cy="'+y+'" r="5" stroke="var(--bg-surface)" stroke-width="2" fill="'+color+'"/>';
  const curve=(points,color,dash='')=>'<polyline fill="none" stroke="'+color+'" stroke-width="2.4" stroke-dasharray="'+dash+'" points="'+points.map(a=>a.join(',')).join(' ')+'"/>';
  const sample=fn=>Array.from({length:161},(_,i)=>fn(i/160));
  const fig=(title,svg,caption)=>'<figure><h3>'+title+'</h3><svg viewBox="0 0 320 198" role="img" aria-label="'+title+'">'+svg+'</svg><figcaption>'+caption+'</figcaption></figure>';

  function figures(model,point){
    const {w1,w2,b}=model;
    const terms=[w1*point.x,w2*point.y,b];
    const z=terms[0]+terms[1]+b, p=ML.sigmoid(z);
    const total=Math.max(1,Math.abs(z),...terms.map(Math.abs));
    const X=v=>160+90*v/total;
    let bars=line(160,10,160,162,muted,'3 3');
    [...terms,z].forEach((v,i)=>{
      const y=29+i*39;
      bars+=text(5,y+4,['w₁x','w₂y','b','z'][i],'start')+
        '<rect x="'+Math.min(160,X(v))+'" y="'+(y-7)+'" height="14" rx="3" width="'+Math.abs(X(v)-160)+'" fill="'+(i===3?blue:muted)+'"/>'+
        text(315,y+4,fmt(v),'end');
    });
    bars+=text(160,184,'0')+text(69,184,'−')+text(250,184,'+');
    const first=fig('1 · Linear score',bars,'z = '+fmt(w1)+' × ('+fmt(point.x)+') + '+fmt(w2)+' × ('+fmt(point.y)+') + ('+fmt(b)+') ≈ <b>'+fmt(z)+'</b>.');
    const sx=v=>174+15*v, sy=v=>158-134*v;
    const edge=Math.min(8,Math.max(-8,z));
    const sigmoid=line(54,158,294,158)+line(174,18,174,158)+line(54,91,294,91,muted,'4 4')+
      text(30,29,'1')+text(30,95,'0.5')+text(30,162,'0')+text(54,178,'−8')+text(174,178,'0')+text(294,178,'8')+
      text(174,194,'Score z')+curve(sample(t=>[sx(t*16-8),sy(ML.sigmoid(t*16-8))]),blue)+
      line(sx(edge),158,sx(edge),sy(p),ink,'3 4')+dot(sx(edge),sy(p));
    const second=fig('2 · Sigmoid',sigmoid,'p = 1 / (1 + exp(−z)) ≈ <b>'+fmt(p)+'</b>. At p ≥ 0.5 choose class 1. Prediction · <b>class '+(p>=.5?1:0)+'</b>.'+(edge!==z?' Score outside ±8. Marker pinned to edge.':''));
    const lx=v=>54+240*v,ly=v=>158-22*Math.min(6,v);
    let loss=line(54,26,54,158)+line(54,158,294,158)+text(32,30,6)+text(32,96,3)+text(32,162,0)+
      text(54,178,0)+text(174,178,0.5)+text(294,178,1)+text(174,194,'Probability of class 1')+
      line(lx(p),20,lx(p),158,ink,'3 4');
    let caption='Solid · class 1 uses −ln(p). Dashed · class 0 uses −ln(1 − p). ';
    for(const y of [1,0]){
      const color=y?blue:green;
      loss+=curve(sample(t=>[lx(t),ly(-Math.log(y?t:1-t))]),color,y?'':'5 4');
      if(point.label==null||point.label===y){
        const value=ML.binaryLogLoss(z,y);
        loss+=dot(lx(p),ly(value),color);
        caption+=(point.label==null?'If class ':'True class ')+y+' · <b>'+fmt(value)+'</b>. ';
      }
    }
    return first+second+fig('3 · Log loss',loss,caption+'Plot capped at 6. Scores use the full value.');
  }

  function render(stage,points,model,query){
    if(!points.length){stage.textContent='Add a labeled point to inspect the three calculations.';return;}
    let select=stage.querySelector('#logisticExample');
    if(!select){
      stage.innerHTML='<label class="lr-picker">Follow <select id="logisticExample"></select></label><div class="lr-figures"></div>';
      select=stage.querySelector('#logisticExample');
    }
    const rows=points.concat(query?[query]:[]);
    const refresh=()=>{
      const chosen=select.value==='probe'?query:points[Number(select.value)];
      const container=stage.querySelector('.lr-figures'), html=figures(model,chosen||points[0]);
      if(root.Playback)root.Playback.patch(container,html);
      else container.innerHTML=html;
    };
    if(select.source!==points || select.options.length!==rows.length || select.hasProbe!==!!query){
      const previous=select.source===points?select.chosen:null;
      select.replaceChildren();
      points.forEach((pt,i)=>select.add(new Option('Row '+(i+1)+' · class '+pt.label,i)));
      if(query)select.add(new Option('Query ring · drag to explore','probe'));
      if(previous==='probe' && query)select.value='probe';
      else if(points.includes(previous))select.value=String(points.indexOf(previous));
      select.source=points;
      select.hasProbe=!!query;
    }
    select.onchange=event=>{
      if(event && select.value!=='probe')document.getElementById('studioResults')?.pickRow?.(+select.value);
      select.chosen=select.value==='probe'?'probe':points[Number(select.value)];
      refresh();
    };
    select.onchange();
  }
  root.LogisticFigures={figures,render};
})(globalThis);
