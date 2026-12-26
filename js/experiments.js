// Live lessons share calculations with the Node regression suite.
(function(root) {
  const fmt = (v,n=3) => !Number.isFinite(v) ? '—' :
    Math.abs(v)>1e5 || (v!==0 && Math.abs(v)<10**(-n)) ? v.toExponential(2) : String(+v.toFixed(n));
  const sum = a => a.reduce((x,y)=>x+y,0);
  const mean = a => a.length ? sum(a)/a.length : null;
  const sq = x => x*x;

  function analyze(points,w,b,raw=false) {
    const rows = points.map(p => {
      const prediction = w*p.x+b;
      const error = p.y-prediction;
      return {...p,prediction,error,value:raw?p.y:error};
    });
    if (!rows.length) return {rows};
    const values = rows.map(p=>p.value).sort((a,b)=>a-b);
    const quantile = f => {
      const rank = f*(values.length-1), i = Math.floor(rank);
      return values[i]+(rank-i)*(values[Math.ceil(rank)]-values[i]);
    };
    const mu = mean(values);
    const sd = values[0]===values.at(-1) ? 0 : Math.sqrt(mean(values.map(v=>sq(v-mu))));
    const q1 = quantile(.25), median = quantile(.5), q3 = quantile(.75), iqr = q3-q1;
    const low = q1-1.5*iqr, high = q3+1.5*iqr;
    const within = values.filter(v=>v>=low && v<=high);
    for (const r of rows) {
      r.z = sd ? (r.value-mu)/sd : null;
      const z = sd>0 && Math.abs(r.z)>=3-1e-12;
      const outside = r.value<low || r.value>high;
      r.flag = outside ? z ? 'Both' : 'IQR only' : z ? 'Z only' : 'Neither';
    }
    return {rows,mu,sd,q1,median,q3,low,high,min:within[0],max:within.at(-1),
      mae:mean(rows.map(r=>Math.abs(r.error))),mse:mean(rows.map(r=>sq(r.error)))};
  }

  // A least-absolute-deviation optimum passes through an observation.
  // Fix that anchor, then minimize over slopes with a weighted median.
  function fits(points) {
    if(new Set(points.map(p=>p.x)).size<2)return null;
    const mx=mean(points.map(p=>p.x)), my=mean(points.map(p=>p.y));
    const w=sum(points.map(p=>(p.x-mx)*(p.y-my)))/sum(points.map(p=>sq(p.x-mx)));
    const b=my-w*mx;
    let best;
    for(const a of points){
      const slopes=points.filter(p=>p.x!==a.x).map(p=>({
        m:(p.y-a.y)/(p.x-a.x),weight:Math.abs(p.x-a.x)
      })).sort((u,v)=>u.m-v.m);
      let remaining=sum(slopes.map(s=>s.weight))/2;
      for(const {m,weight} of slopes){
        remaining-=weight;
        if(remaining>0) continue;
        const c=a.y-m*a.x, mae=mean(points.map(p=>Math.abs(p.y-(m*p.x+c))));
        if(!best || mae<best.mae)best={w:m,b:c,mae};
        break;
      }
    }
    if(!best || ![best.mae,w,b].every(Number.isFinite))return null;
    return [best,{w,b,mse:mean(points.map(p=>sq(p.y-(w*p.x+b))))}];
  }

  function descent(w,b,rate=null) {
    return {w,b,rate,j:0.5*w*w+1.8*b*b};
  }
  function advance(p,rate) {
    return descent(p.w-rate*p.w,p.b-rate*3.6*p.b,rate);
  }
  function status(history) {
    const p=history.at(-1), prev=history.at(-2), earlier=history.at(-3);
    if (Math.hypot(p.w,3.6*p.b)<1e-6) return 'Converged';
    if (!prev) return 'Start';
    if (p.w===prev.w && p.b===prev.b) return 'No movement';
    if (earlier && p.j>prev.j && prev.j>earlier.j) return 'Diverging';
    if (earlier && p.j<prev.j && prev.j<earlier.j) return 'Converging';
    if (Math.abs(p.j-prev.j)<1e-12*Math.max(p.j,prev.j)) return 'Oscillating';
    return p.j<prev.j ? 'Loss fell' : 'Loss rose';
  }
  const svg = (body,h,label) => '<svg viewBox="0 0 500 '+h+'" role="img" aria-label="'+label+'">'+body+'</svg>';
  const line = (x,y,u,v,c='currentColor',dash='') =>
    '<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+c+'" stroke-dasharray="'+dash+'"/>';
  const label = (x,y,t,anchor='middle') =>
    '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" fill="currentColor" font-size="13">'+t+'</text>';
  const circle = (x,y,r,c,id='') => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" '+id+'/>';
  const path = (a,c,width=2) => '<polyline points="'+a.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+width+'" stroke-linejoin="round"/>';
  const blue='var(--accent)',green='var(--success)',red='var(--danger)',grid='var(--border)',paper='var(--bg-surface)';
  const button = (id,text) => '<button type="button" class="btn btn-sm" id="'+id+'">'+text+'</button>';
  const input = (id,title,v) => '<label>'+title+'<input type="number" step="any" min="-10000" max="10000" required id="'+id+'" value="'+v+'"></label>';
  const table = (headers,id) => '<div class="xl-scroll" tabindex="0"><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody id="'+id+'"></tbody></table></div>';
  function coords(el,e) {
    const box=el.querySelector('svg').getBoundingClientRect();
    return [(e.clientX-box.left)*500/box.width,(e.clientY-box.top)*500/box.width];
  }
  function code(el,examples) {
    el.innerHTML='<div class="xl-actions"><h2>Try it in Python</h2>'+button('xlLoop','Loops')+button('xlNumpy','NumPy')+button('xlCopy','Copy')+'</div><pre></pre><small role="status"></small>';
    const pre=el.querySelector('pre'),note=el.querySelector('small');
    const toggle=i=>{
      pre.textContent=examples[i];
      note.textContent='Example function · pass your own inputs';
      ['#xlLoop','#xlNumpy'].forEach((id,k)=>el.querySelector(id).setAttribute('aria-pressed',String(i===k)));
    };
    el.querySelector('#xlLoop').onclick=()=>toggle(0);
    el.querySelector('#xlNumpy').onclick=()=>toggle(1);
    el.querySelector('#xlCopy').onclick=async()=>{
      try {await navigator.clipboard.writeText(pre.textContent);note.textContent='Copied';}
      catch {note.textContent='Select the code to copy it manually.';}
    };
    toggle(0);
  }

  function loss(el) {
    el.innerHTML=`
      <section class="xl-card">
        <div class="xl-actions"><h2>How far did the line miss?</h2><b id="xlCount"></b>${button('xlReset','Reset')}</div>
        <p>Click an empty spot to add a point. Drag a dot or select its row to edit it. Both scores use the same line.</p>
        <div class="xl-grid"><div id="xlPlot" class="xl-plot"></div>
        <div><div class="xl-actions">${input('xlW','Slope w',1)}${input('xlB','Intercept b',0)}</div>
        <p id="xlEq"></p>
        <button class="btn btn-sm" id="xlCompare" type="button" aria-pressed="false">Compare fitted lines</button>
        <p id="xlFits"></p>
        <div class="xl-actions">${input('xlX','Point x',0)}${input('xlY','Point y',0)}</div>
        <div class="xl-actions">${button('xlAdd','Add point')}${button('xlEdit','Update')}${button('xlDelete','Delete')}</div>
        <div id="xlError" role="alert"></div><p id="xlCalc"></p></div></div>
        <div id="xlSummary" class="xl-strip" role="status"></div>
        ${table(['ID','x','y','Prediction','Error','Absolute','Squared','z','Flag'],'xlRows')}
        <p>Each row contributes one error. MAE = sum of absolute errors / n. MSE = sum of squared errors / n. Squaring gives large misses more weight.</p>
      </section>
      <section class="xl-card"><div class="xl-actions"><h2>Which points stand out?</h2>
        <label>Inspect<select id="xlMeasure"><option>Signed errors</option><option>Original y values</option></select></label></div>
        <p id="xlFlag"></p>
        <div class="xl-grid"><div><h3>Population z-score</h3><div id="xlZ"></div><p id="xlStats"></p></div>
        <div><h3>Interquartile range</h3><div id="xlBox"></div><p id="xlFences"></p></div></div>
        <p>Click a dot in either chart to find its row. A flag is a reason to look closer. It never removes data.</p>
      </section><section class="xl-card" id="xlCode"></section>`;
    const $=id=>el.querySelector('#xl'+id);
    let points,selected,next,scale,drag,compare;
    $('Compare').onclick=()=>{compare=!compare;render();};
    function select(id,scroll=true) {
      const p=points.find(p=>p.id===id);
      selected=p?.id;
      $('X').value=p?.x??0; $('Y').value=p?.y??0;
      render();
      if(scroll && p) {
        const row=$('Rows').querySelector('[data-id="'+p.id+'"]');
        const scroller=$('Rows').closest('.xl-scroll');
        scroller.scrollTop=row.getBoundingClientRect().top-scroller.getBoundingClientRect().top+scroller.scrollTop-50;
      }
    }
    function reset(){
      points=[[-3,-2.5],[-2,-2.2],[-1,-.8],[0,.3],[1,.7],[2,2.4],[3,2.8],[4,4.3]].map(([x,y],i)=>({x,y,id:i+1}));
      compare=false;next=9; $('W').value=1; $('B').value=0; $('Measure').selectedIndex=0;
      $('Error').textContent=''; select(1,false);
    }
    function valid(...ids) {
      const ok=ids.every(id=>$(id).checkValidity());
      $('Error').textContent=ok?'':'Use numbers between −10,000 and 10,000.';
      return ok;
    }
    function add(x,y) {
      if(points.length>=200){$('Error').textContent='The live table supports 200 points.';return;}
      points.push({x,y,id:next++});select(next-1);
    }
    function render(){
      if (!valid('W','B')) return;
      const w=+$('W').value,b=+$('B').value;
      const d=analyze(points,w,b,$('Measure').selectedIndex===1);
      const p=d.rows.find(r=>r.id===selected);
      $('Edit').disabled=$('Delete').disabled=!p;
      $('Count').textContent=points.length+' points';
      $('Eq').textContent='Prediction = '+fmt(w)+' × x + ('+fmt(b)+')';
      $('Calc').textContent=p?'#'+p.id+' · '+fmt(p.y)+' − '+fmt(p.prediction)+' = '+fmt(p.error)+' signed error. Squared = '+fmt(sq(p.error))+'.':'Add a point to start.';
      $('Summary').textContent='MAE  '+fmt(d.mae,5)+'    ·    MSE  '+fmt(d.mse,5);
      const highlight=r=>r.id===selected?blue:r.flag==='Neither'?'var(--text-muted)':red;
      const dot=(r,x,y)=>circle(x,y,r.id===selected?7:5,highlight(r),'data-id="'+r.id+'" stroke="'+paper+'" stroke-width="1.5"');
      if(!drag) scale=Math.max(5,...points.flatMap(r=>[Math.abs(r.x)*1.12,Math.abs(r.y)*1.12]));
      const X=x=>250+220*x/scale,Y=y=>160-134*y/scale;
      let graph='';
      for(let i=-2;i<=2;i++){
        const t=i*scale/2;
        graph+=line(X(t),26,X(t),294,i?grid:'currentColor')+line(30,Y(t),470,Y(t),i?grid:'currentColor');
      }
      graph+=label(250,316,'x')+label(250,16,'y')+label(30,316,fmt(-scale,1),'start')+label(470,316,fmt(scale,1),'end');
      $('Compare').setAttribute('aria-pressed',String(compare));
      $('Fits').textContent='';
      if(compare){
        const result=fits(points);
        if(!result)$('Fits').textContent='Need two distinct x values with a measurable difference.';
        else{
          const [a,c]=result;
          for(const [fit,color,dash] of [[a,green,'8 5'],[c,red,'2 4']]){
            graph+=line(30,Y(fit.b-fit.w*scale),470,Y(fit.b+fit.w*scale),color,dash);
          }
          $('Fits').textContent='Dashed · minimum MAE ≈ '+fmt(a.mae,5)+' (w ≈ '+fmt(a.w)+', b ≈ '+fmt(a.b)+'). Dotted · minimum MSE ≈ '+fmt(c.mse,5)+' (w ≈ '+fmt(c.w)+', b ≈ '+fmt(c.b)+'). The table uses your solid line.';
        }
      }
      graph+=line(30,Y(b-w*scale),470,Y(b+w*scale),blue);
      for(const r of d.rows) graph+=line(X(r.x),Y(r.y),X(r.x),Y(r.prediction),highlight(r),'4 3');
      for(const r of d.rows) graph+=dot(r,X(r.x),Y(r.y));
      if(p) graph+=label(X(p.x),Y(p.y)-11,'#'+p.id);
      $('Plot').innerHTML=svg(graph,324,'Editable points, prediction line and signed errors');
      $('Rows').innerHTML=d.rows.map(r=>'<tr data-id="'+r.id+'" aria-selected="'+(r.id===selected)+'"><td><button type="button">#'+r.id+'</button></td>'+
        [r.x,r.y,r.prediction,r.error,Math.abs(r.error),sq(r.error),r.z].map(v=>'<td>'+fmt(v,4)+'</td>').join('')+'<td>'+r.flag+'</td></tr>').join('');
      $('Flag').textContent=p?'#'+p.id+' · '+p.flag+' · value '+fmt(p.value)+' · '+(d.sd?'z = ('+fmt(p.value)+' − '+fmt(d.mu)+') / '+fmt(d.sd)+' ≈ '+fmt(p.z)+' · '+fmt(Math.abs(p.z))+' standard deviations '+(p.z>0?'above the mean':p.z<0?'below the mean':'from the mean'):'All values equal'):'No values yet.';
      if(!p){for(const id of ['Z','Box','Stats','Fences']) $(id).textContent='';return;}
      const left=Math.min(d.low,d.mu-3*d.sd,...d.rows.map(r=>r.value));
      const right=Math.max(d.high,d.mu+3*d.sd,...d.rows.map(r=>r.value));
      const x=v=>left===right?250:34+432*(v-left)/(right-left);
      let zChart='',box='',height=160;
      const stacks=new Map();
      for(const r of d.rows){
        const key=Math.round(x(r.value)/12),level=stacks.get(key)||0;
        stacks.set(key,level+1);height=Math.max(height,86+level*13);
        zChart+=dot(r,x(r.value),46+level*13);
        box+=dot(r,x(r.value),105+level*13);
      }
      let guides='';
      for(let i=-3;i<=3;i++){
        if(!d.sd && i)continue;
        const u=x(d.mu+i*d.sd);
        guides+=line(u,26,u,height-10,i===0?blue:grid,'4 3')+label(u,17,i===0?'μ':i+'σ');
      }
      $('Z').innerHTML=svg(guides+zChart,height,'Observed values and population standard deviations');
      let shape=line(x(d.min),52,x(d.max),52)+
        '<rect x="'+x(d.q1)+'" y="34" width="'+(x(d.q3)-x(d.q1))+'" height="36" fill="var(--accent-tint)" stroke="'+blue+'"/>';
      for(const v of [d.min,d.max,d.median]) shape+=line(x(v),33,x(v),71,blue);
      for(const v of [d.low,d.high]) shape+=line(x(v),20,x(v),84,red,'5 4');
      $('Box').innerHTML=svg(shape+box,height+50,'Box plot with quartiles, whiskers and dashed fences');
      $('Stats').textContent='Mean '+fmt(d.mu)+' · σ '+fmt(d.sd)+'. Flag when |z| ≥ 3. '+(!d.sd?'All values equal. No z-score.':points.length<10?'With fewer than 10 points, a population z-score cannot reach 3.':'');
      $('Fences').textContent='Q1 '+fmt(d.q1)+' · Median '+fmt(d.median)+' · Q3 '+fmt(d.q3)+' · IQR '+fmt(d.q3-d.q1)+'. Outside '+fmt(d.low)+' to '+fmt(d.high)+' is flagged (1.5 × IQR). '+(d.low===d.high?'The box collapses because IQR = 0.':'Whiskers end at in-range observations.');
    }
    for (const id of ['W','B','Measure']) $(id).oninput=()=>render();
    $('Add').onclick=()=>{if(valid('X','Y','W','B'))add(+$('X').value,+$('Y').value);};
    $('Edit').onclick=()=>{if(valid('X','Y','W','B')){Object.assign(points.find(p=>p.id===selected),{x:+$('X').value,y:+$('Y').value});render();}};
    $('Delete').onclick=()=>{if(valid('W','B')){points=points.filter(p=>p.id!==selected);select(points.at(-1)?.id);}};
    $('Reset').onclick=reset;
    for(const id of ['Rows','Z','Box']) $(id).onclick=e=>{
      const item=e.target.closest('[data-id]');
      if(item && valid('W','B')){select(+item.dataset.id,id!=='Rows');if(id==='Rows')$('Rows').querySelector('[aria-selected=true] button').focus({preventScroll:true});}
    };
    const plot=$('Plot');
    function location(e){
      const [x,y]=coords(plot,e);
      const limit=v=>Math.max(-10000,Math.min(10000,+v.toFixed(3)));
      return [limit((x-250)*scale/220),limit((160-y)*scale/134)];
    }
    plot.onpointerdown=e=>{
      if(!valid('W','B')||e.button!==0)return;
      if(!e.target.dataset.id){add(...location(e));return;}
      drag=points.find(p=>p.id===+e.target.dataset.id);
      plot.setPointerCapture(e.pointerId); select(drag.id);
    };
    plot.onpointermove=e=>{
      if(!drag)return;
      [drag.x,drag.y]=location(e);select(drag.id,false);
    };
    plot.onlostpointercapture=()=>{drag=null;render();};
    code($('Code'),[`def errors(points, w, b):
    if not len(points):
        return None, None
    absolute = squared = 0
    for x, y in points:
        e = y - (w*x + b)
        absolute += abs(e)
        squared += e*e
    return absolute/len(points), squared/len(points)`,
    `import numpy as np

def errors(points, w, b):
    if not len(points):
        return None, None
    x, y = np.asarray(points, dtype=float).T
    e = y - (w*x + b)
    return np.abs(e).mean(), (e**2).mean()`]);
    reset();
  }
  function gradient(el) {
    el.innerHTML=`
      <section class="xl-card">
        <div class="xl-actions"><h2>Find the bottom of the bowl</h2><b role="status" id="xlState"></b></div>
        <p>Click the contour map to set a start. Move opposite the slope to reduce loss. Each dot represents one pair of parameters, not a training example.</p>
        <div class="xl-grid"><div><h3>Loss surface · J = ½w² + 1.8b²</h3><div id="xlBowl"></div>
        <label>Rotate view<input type="range" min="-180" max="180" value="34" id="xlAngle"></label></div>
        <div><h3>Contour map · equal loss lines</h3><div class="xl-plot" id="xlMap"></div>
        <p>○ Start · ● Current · <strong style="color:var(--success)">★ Minimum (0, 0, 0)</strong></p></div></div>
        <div class="xl-actions">${input('xlW','Start w',-3.2)}${input('xlB','Start b',2.6)}
        ${button('xlStart','Set start')}${button('xlDefault','Restore defaults')}</div>
        <div id="xlError" role="alert"></div>
        <div class="xl-actions"><label>Next learning rate η<input type="number" min="0" max="2" step="any" value="0.18" required id="xlRate"></label>
        ${button('xlPrev','Previous')}${button('xlPlay','Play')}${button('xlNext','Next')}${button('xlReset','Reset')}
        <label>Speed<select id="xlSpeed"><option value="1000">Slow</option><option value="450" selected>Normal</option><option value="180">Fast</option></select></label></div>
        <label>Step <output id="xlNumber"></output><input type="range" min="0" max="80" value="0" id="xlSeek"></label>
        <div id="xlDetails" class="xl-strip"></div>
        <p id="xlUpdate"></p>
      </section>
      <section class="xl-card"><h2>Loss and learning rate by step</h2>
        <p>Choose a row or a position on the chart to return to a step. Changing the rate keeps the past and replaces future steps.</p>
        <div id="xlHistory"></div>
        ${table(['Step','η used','w','b','J'],'xlRows')}
      </section><section id="xlCode" class="xl-card"></section>`;
    const $=id=>el.querySelector('#xl'+id);
    let history=[descent(-3.2,2.6)],i=0,timer,radius=4;
    const current=()=>history[i];
    function pause(){clearInterval(timer);timer=null;$('Play').textContent='Play';}
    function marker(project,steps){
      const [a,b]=project(steps[0]), [u,v]=project(current()),[x,y]=project(descent(0,0));
      let arrows='';
      for(let j=1;j<steps.length;j++){
        const [sx,sy]=project(steps[j-1]), [tx,ty]=project(steps[j]);
        const angle=Math.atan2(ty-sy,tx-sx);
        if(Math.hypot(tx-sx,ty-sy)>22){
          const mx=(sx+tx)/2,my=(sy+ty)/2;
          arrows+=path([-.52,0,.52].map(k=>k?[mx-8*Math.cos(angle+k),my-8*Math.sin(angle+k)]:[mx,my]),blue);
        }
      }
      return path(steps.map(project),blue,2.6)+arrows+steps.map(p=>circle(...project(p),2.5,blue)).join('')+
        '<circle cx="'+a+'" cy="'+b+'" r="10" stroke="currentColor" stroke-width="2" fill="none"/>'+
        circle(u,v,6,blue)+'<text x="'+x+'" y="'+(y+7)+'" fill="'+green+'" stroke="'+paper+'" stroke-width="2" paint-order="stroke" text-anchor="middle" font-size="24">★</text>';
    }
    function surfaces(steps) {
      const angle=+$('Angle').value*Math.PI/180;
      radius=Math.max(4,...steps.map(p=>Math.max(Math.abs(p.w),Math.abs(p.b))*1.12));
      function project(p){
        const x=p.w/radius,y=p.b/radius;
        return [250+146*(x*Math.cos(angle)-y*Math.sin(angle)),224+50*(x*Math.sin(angle)+y*Math.cos(angle))-62*p.j/sq(radius)];
      }
      const map=p=>[250+145*p.w/radius,172-145*p.b/radius];
      let bowl='',contour='';
      for(let k=-10;k<=10;k++){
        for(const axis of [0,1]){
          const points=Array.from({length:41},(_,t)=>{
            const x=k*radius/10,y=(t-20)*radius/20;
            return project(axis?descent(x,y):descent(y,x));
          });
          bowl+=path(points,k===0?'var(--text-muted)':blue,k===0?1.8:1);
        }
      }
      for(const f of [.08,.17,.28,.42,.58,.76,1]){
        contour+='<ellipse cx="250" cy="172" rx="'+145*f+'" ry="'+145*f/Math.sqrt(3.6)+'" fill="none" stroke="'+blue+'" opacity=".55"/>';
      }
      const axes=line(88,172,414,172)+line(250,20,250,325)+label(428,176,'w')+label(250,14,'b')+
        label(100,193,fmt(-radius,1))+label(400,193,fmt(radius,1));
      $('Map').innerHTML=svg(contour+axes+marker(map,steps),340,'Contour view of w and b');
      $('Bowl').innerHTML=svg('<g opacity=".48">'+bowl+'</g>'+line(250,224,250,38,'currentColor','4 4')+
        label(250,28,'J')+label(...project(descent(radius*1.11,0)),'w')+label(...project(descent(0,radius*1.11)),'b')+
        marker(project,steps),340,'Projected 3D loss bowl with descent path');
    }
    function draw(){
      const steps=history.slice(0,i+1),p=current(),state=status(steps);
      const rate=+$('Rate').value,valid=$('Rate').checkValidity();
      const future=advance(p,rate);
      const overflow=!Number.isFinite(future.j)||future.j>1e12;
      $('State').textContent=state;
      $('State').className=state.startsWith('Converg')?'xl-good':state==='Diverging'?'xl-bad':'';
      $('Error').textContent=!valid?'Enter a learning rate from 0 to 2.':overflow?'Stopped before the loss exceeded the display limit. Reduce η.':'';
      $('Prev').disabled=!i;
      $('Play').disabled=$('Next').disabled=!valid || overflow || i>=80 || state==='Converged';
      if($('Next').disabled)pause();
      $('Seek').value=i; $('Number').textContent=i+' / 80';
      $('Details').textContent='w = '+fmt(p.w,5)+'   ·   b = '+fmt(p.b,5)+'   ·   J = '+fmt(p.j,5);
      $('Update').textContent='Gradient (w, 3.6b) = ('+fmt(p.w,5)+', '+fmt(3.6*p.b,5)+'). '+
        (valid && !overflow && i<80 && state!=='Converged'?'Next (w, b) = current − '+rate+' × gradient = ('+fmt(future.w,5)+', '+fmt(future.b,5)+').':'');
      surfaces(steps);
      const peak=Math.max(1e-12,...history.map(p=>p.j)),n=Math.max(1,history.length-1);
      const x=j=>80+390*j/n;
      const loss=(p,j)=>[x(j),117-94*p.j/peak];
      const rates=(p,j)=>[x(j),200-30*p.rate];
      const chart=line(80,117,470,117,grid)+line(80,200,470,200,grid)+
        label(10,26,fmt(peak,2),'start')+label(10,78,'Loss J','start')+label(10,173,'η used','start')+
        label(80,222,'0')+label(470,222,'Step '+(history.length-1),'end')+
        path(history.map(loss),blue)+path(history.map(rates).slice(1),green)+
        line(x(i),12,x(i),202,'currentColor','4 4')+circle(...loss(p,i),5,blue)+(i?circle(...rates(p,i),5,green):'');
      $('History').innerHTML=svg(chart,232,'Loss and rate at each recorded step');
      $('Rows').innerHTML=history.map((p,j)=>'<tr data-step="'+j+'" aria-selected="'+(j===i)+'"><td><button type="button">'+j+'</button></td>'+
        [p.rate,p.w,p.b,p.j].map(v=>'<td>'+fmt(v,6)+'</td>').join('')+'</tr>').join('');
      const row=$('Rows').children[i],scroller=$('Rows').closest('.xl-scroll');
      scroller.scrollTop+=row.getBoundingClientRect().top-scroller.getBoundingClientRect().top-76;
    }
    function seek(n){
      n=Math.max(0,Math.min(80,n));
      while(history.length<=n && $('Rate').checkValidity()){
        const p=history.at(-1);
        if(Math.hypot(p.w,3.6*p.b)<1e-6)break;
        const next=advance(p,+$('Rate').value);
        if(!Number.isFinite(next.j)||next.j>1e12)break;
        history.push(next);
      }
      i=Math.min(n,history.length-1);
      if(history[i+1])$('Rate').value=history[i+1].rate;
      draw();
    }
    function set(w,b){
      pause();$('W').value=w;$('B').value=b;history=[descent(w,b)];seek(0);
    }
    $('Start').onclick=()=>{
      if(!$('W').checkValidity()||!$('B').checkValidity()){$('Error').textContent='Use starting values between −10,000 and 10,000.';return;}
      set(+$('W').value,+$('B').value);
    };
    $('Default').onclick=()=>{$('Rate').value=.18;$('Angle').value=34;$('Speed').value=450;set(-3.2,2.6);};
    $('Reset').onclick=()=>set(history[0].w,history[0].b);
    $('Angle').oninput=()=>surfaces(history.slice(0,i+1));
    $('Map').onclick=e=>{
      const [x,y]=coords($('Map'),e);
      const limit=v=>Math.max(-10000,Math.min(10000,+v.toFixed(4)));
      set(limit((x-250)*radius/145),limit((172-y)*radius/145));
    };
    $('Rate').oninput=()=>{pause();history.length=i+1;draw();};
    $('Speed').onchange=pause;
    $('Prev').onclick=()=>{pause();seek(i-1);};
    $('Next').onclick=()=>{pause();seek(i+1);};
    $('Seek').oninput=e=>{pause();seek(+e.target.value);};
    $('History').onclick=e=>{pause();seek(Math.round(Math.max(0,Math.min(1,(coords($('History'),e)[0]-80)/390))*(history.length-1)));};
    $('Rows').onclick=e=>{
      const row=e.target.closest('[data-step]');
      if(row){pause();seek(+row.dataset.step);$('Rows').children[i].querySelector('button').focus({preventScroll:true});}
    };
    $('Play').onclick=()=>{
      if(timer)return pause();
      $('Play').textContent='Pause';
      timer=setInterval(()=>seek(i+1),+$('Speed').value);
    };
    code($('Code'),[`def step(w, b, rate):
    updated = []
    for value, slope in [(w, w), (b, 3.6*b)]:
        updated.append(value - rate*slope)
    return tuple(updated)`,
    `import numpy as np

def step(w, b, rate):
    point = np.array([w, b], dtype=float)
    gradient = point * np.array([1, 3.6])
    return tuple(point - rate*gradient)`]);
    draw();
    return pause;
  }

  function mount(host,id,meta,nav){
    const isLoss=id==='loss-functions';
    host.innerHTML='<div class="lab-shell live-lesson"><a href="#studio">← Studio</a><h1 class="page-title">'+meta.title+
      '</h1><div id="experiment"></div><footer class="xl-footer"><div>Prerequisites '+(nav(meta.prerequisites,'←')||'Start here')+
      '</div><div>Next '+(nav(meta.next,'→')||'<a href="#visualizations">Gallery</a>')+'</div></footer></div>';
    return (isLoss?loss:gradient)(host.querySelector('#experiment'));
  }
  const api={fits,analyze,descent,advance,status,mount};
  if(typeof module!=='undefined') module.exports=api;
  else root.LiveExperiments=api;
})(globalThis);
