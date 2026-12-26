// One request represents one complete experiment. Never display mixed revisions.
(function () {
  const pending = new WeakMap();
  // Measure real cell widths after layout. Expand once per lesson to avoid
  // alternating between layouts during playback or when a scrollbar appears.
  const tableSize=typeof ResizeObserver==='undefined'?null:new ResizeObserver(entries=>{
    for(const {target} of entries){
      const host=target.closest('.live-results');
      if(!host || host.wideTable!=null || !matchMedia('(min-width:961px)').matches)continue;
      const area=target.parentElement;
      if(area.clientWidth && target.offsetWidth>area.clientWidth+1){
        // Defer geometry changes until the observer has finished its delivery.
        requestAnimationFrame(()=>{
          if(!target.isConnected || host.wideTable!=null || !area.clientWidth ||
             !matchMedia('(min-width:961px)').matches || target.offsetWidth<=area.clientWidth+1)return;
          host.wideTable=true;
          host.placeTable?.();
        });
      }
    }
  });
  const format = n => typeof n !== 'number' ? String(n ?? '—') :
    n !== 0 && (Math.abs(n)<.0001 || Math.abs(n)>=1e5) ? n.toExponential(3) : String(+n.toFixed(5));
  const esc = value => format(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const name = key => esc(key).replaceAll('_',' ');
  const pairs = pts => pts.map(pt=>[pt.x,pt.y]);

  function plot(result, axes, color) {
    const [x,y]=axes.map(key=>result.columns.indexOf(key));
    const dots=result.rows.map((row,i)=>[row[x],row[y],i]).filter(([a,b])=>Number.isFinite(a)&&Number.isFinite(b));
    const range=j=>{
      const values=dots.map(d=>d[j]);
      const low=Math.min(...values), high=Math.max(...values);
      return high===low?[low-1,high+1]:[low,high];
    };
    if(!dots.length)return '<figure>No defined values yet.</figure>';
    const [left,right]=range(0),[bottom,top]=range(1);
    const X=a=>74+306*(a-left)/(right-left), Y=b=>172-146*(b-bottom)/(top-bottom);
    const label=(a,b,t,anchor='middle')=>'<text x="'+a+'" y="'+b+'" text-anchor="'+anchor+'">'+esc(t)+'</text>';
    let svg='';
    for(const tick of [0,.5,1]){
      const b=bottom+(top-bottom)*tick;
      svg+='<path d="M74 '+Y(b)+'h306" stroke="var(--border)"/>'+label(64,Y(b)+4,+b.toPrecision(3),'end');
    }
    if(bottom<0&&top>0)svg+='<path d="M74 '+Y(0)+'h306" stroke="currentColor" stroke-dasharray="4 4"/>';
    svg+=label(74,194,left,'start')+label(380,194,right,'end')+label(227,214,name(axes[0]));
    svg+=dots.map(([a,b,i])=>'<circle data-index="'+i+'" cx="'+X(a)+'" cy="'+Y(b)+'" r="4" fill="'+color+'"><title>Row '+(i+1)+' · '+format(a)+', '+format(b)+'</title></circle>').join('');
    const heading=name(axes[1])+' by '+name(axes[0]);
    return '<figure><figcaption>'+heading+'</figcaption><svg viewBox="0 0 408 224" role="img" aria-label="'+heading+'">'+svg+'</svg></figure>';
  }

  function display(host, result, focus, onSelect, source='Python · FastAPI') {
    const {columns,rows,plots}=result;
    const signature=JSON.stringify([columns,rows.length]);
    if(!host.querySelector('tbody') || signature!==host.signature){
      const html=rows.map((row,i)=>'<tr data-index="'+i+'"><td><button type="button" aria-label="Select row '+(i+1)+'">'+(i+1)+'</button></td>'+
        row.map(()=>'<td></td>').join('')+'</tr>').join('');
      const split=host.parentElement?.matches('.workspace,.lab-grid');
      const compact={Row:'#',label:'True',prediction:'Pred',mean_depth:'Depth',agreement:'Vote',error:'Err'};
      const heading=c=>split && Object.hasOwn(compact,c)
        ? '<th><span class="long-label">'+name(c)+'</span><abbr title="'+name(c)+'">'+compact[c]+'</abbr></th>'
        : '<th>'+name(c)+'</th>';
      const toggle=split?'<button class="btn btn-sm table-size" type="button"></button>':'';
      Playback.patch(host,'<div class="linked-charts"><div class="live-heading"><h2>Explore the numbers</h2><span></span></div>'+
        '<p></p><div class="live-plots"></div></div><div class="linked-data">'+toggle+'<p class="live-selected"></p>'+
        '<div class="xl-scroll" tabindex="0"><table><thead><tr>'+
        ['Row',...columns].map(heading).join('')+'</tr></thead><tbody>'+html+'</tbody></table></div></div>');
      if(split){
        const panel=host.querySelector('.linked-data');
        const button=panel.querySelector('.table-size');
        host.placeTable=()=>{
          const wide=host.wideTable===true;
          panel.classList.toggle('wide-table',wide);
          button.textContent=wide?'Move to sidebar':'Full width';
        };
        button.onclick=()=>{
          host.wideTable=!panel.classList.contains('wide-table');
          host.placeTable();
          button.scrollIntoView({block:'nearest'});
        };
        host.placeTable();
        tableSize?.observe(panel.querySelector('table'));
      }
      host.signature=signature;
    }
    const area=host.querySelector('.xl-scroll');
    const tbody=area.querySelector('tbody');
    const put=(el,value)=>{if(el.textContent!==value)el.textContent=value;};
    put(host.querySelector('.live-heading span'),source);
    put(host.querySelector('.live-heading + p'),result.title);
    Playback.patch(host.querySelector('.live-plots'),plot(result,plots[0],'var(--accent)')+plot(result,plots[1],'var(--success)'));
    rows.forEach((row,i)=>{
      const cells=tbody.rows[i].cells;
      row.forEach((v,j)=>put(cells[j+1],format(v)));
    });
    function select(i, jump) {
      host.selected=i;
      host.querySelectorAll('[aria-selected=true],.marked,[data-index=\"'+i+'\"]').forEach(node=>{
        const chosen=Number(node.dataset.index)===i;
        if(node.tagName==='TR')node.setAttribute('aria-selected',String(chosen));
        else node.classList.toggle('marked',chosen);
      });
      host.querySelector('.live-selected').textContent='Row '+(i+1)+' · '+rows[i].map((v,k)=>columns[k].replaceAll('_',' ')+' '+format(v)).join('   ·   ');
      const row=tbody.rows[i];
      if((jump || focus!=null) && (row.offsetTop<area.scrollTop+36 || row.offsetTop+row.offsetHeight>area.scrollTop+area.clientHeight)){
        area.scrollTop=row.offsetTop-area.clientHeight/2;
      }

    }
    host.pickRow=i=>{if(rows[i])select(i,true);};
    if(rows.length)select(Math.max(0,Math.min(focus??host.selected??0,rows.length-1)),false);
    host.onclick=e=>{
      const item=e.target.closest('[data-index]');
      if(!item)return;
      if(host.hasAttribute('aria-busy'))return;
      const i=Number(item.dataset.index);
      select(i,item.tagName!=='TR');
      onSelect?.(i);
    };
  }

  function run(host,topic,points,params,model={},focus,onSelect,after,frame,source) {
    if(!host || host.closest('.portal-view.hidden, [hidden]'))return;
    const old=pending.get(host);
    const body=JSON.stringify({points:pairs(points),params,model:model||{}});
    if(old && host.dataset.lesson===topic && host.payload===body && !old.failed){
      old.focus=focus;
      if(focus!=null)host.pickRow?.(focus);
      if(old.result && after)after(old.result);
      return;
    }
    clearTimeout(old?.timer);
    old?.controller.abort();
    const request={controller:new AbortController(),focus};
    pending.set(host,request);
    if(host.dataset.lesson!==topic) {
      host.dataset.lesson=topic;
      host.wideTable=null;
      host.placeTable=null;
      host.selected=0;
      host.textContent='';
    }
    host.payload=body;
    if(frame){
      host.removeAttribute('aria-busy');
      display(host,frame,focus,onSelect,source);
      return;
    }
    host.setAttribute('aria-busy','true');
    host.onclick=null;
    host.pickRow=null;
    if(!host.firstChild)host.textContent='Calculating…';
    request.timer=setTimeout(async()=>{
      try {
        const reply=await fetch('/lessons/'+topic,{method:'POST',headers:{'Content-Type':'application/json'},body,signal:request.controller.signal});
        if(!reply.ok)request.failed=true;
        if(reply.status>=500){
          if(pending.get(host)===request)host.textContent='Python could not calculate these results. Check the server log and retry.';
          return;
        }
        if(!reply.headers.get('content-type')?.includes('application/json'))throw Error();
        const result=await reply.json();
        if(!host.isConnected || pending.get(host)!==request)return;
        if(!reply.ok){
          host.textContent=typeof result.detail==='string'?result.detail:'Check the inputs.';
          return;
        }
        request.result=result;
        display(host,result,request.focus,onSelect);
        after?.(result);
      } catch(e) {
        if(request.controller.signal.aborted)return;
        request.failed=true;
        host.innerHTML='<p>Start FastAPI to calculate this experiment. Run <code>python -m uvicorn api:app</code> in the project folder and open <a href="http://127.0.0.1:8000/">localhost:8000</a>.</p>';
      } finally {
        if(pending.get(host)===request)host.removeAttribute('aria-busy');
      }
    },45);
  }

  function lab(id,s,def){
    const params=Object.fromEntries((def.controls||[]).map(c=>[c.id,s[c.id]]));
    let points=s.points||s.trainPoints||[], model={}, after;
    if(id==='what-is-a-model')model={w:s.w,b:s.b};
    if(id==='overfitting-underfitting')params.validation=pairs(s.valPoints||[]);
    if(id==='bias-variance')params.samples=s.trainingSets;
    if(id==='ridge-regression'||id==='lasso-regression'){
      params.lasso=id==='lasso-regression';
      params.a=s.olsX??(params.lasso?2.3:2.2);
      params.b=s.olsY??(params.lasso ? .9 : 1.4);
    }
    if(id==='decision-boundaries'){
      const split=MLAlgorithms.splitArena(points);
      points=split.train;
      params.test=split.test.map(t=>[t.x,t.y,t.label]);
      model=s.fittedTree;
    }
    if(id==='kernel-trick'||id==='perceptron')points=s.displayRows;
    if(id==='attention'){params.tokens=s.tokens;params.scores=s.scores;}
    if(id==='t-sne'){
      params.extraClusters=s.extraClusters||0;
      after=result=>def.drawEmbedding?.(document.getElementById('labCanvas'),s,result);
    }
    if(points.length && (points[0].label!=null||points[0].yTrue!=null))params.labels=points.map(q=>q.label??q.yTrue);
    run(document.getElementById('labResults'),id,points,params,model,null,null,after);
  }

  function studio(state,model){
    const params={...state.params,labels:state.points.map(pt=>pt.label??0),
      query:[state.probePoint?.x??0,state.probePoint?.y??0]};
    const host=document.getElementById('studioResults');
    const picker=state.algo==='logistic_reg' && document.getElementById('logisticExample');
    if(picker)picker.oninput=()=>{ if(picker.value!=='probe')host.selected=+picker.value; };
    const select=picker ? i=>{ picker.value=String(i); picker.onchange(); } : null;
    if(picker && picker.value!=='probe')host.selected=Number(picker.value)||0;
    const compact={...model};
    for(const key of ['lossHistory','accHistory','trails','supportIndices','assignments','accuracies'])delete compact[key];
    const frame=state.playbackSource && state.points.length && Playback.snapshot(state.algo,state.points,compact,params);
    run(host,state.algo,state.points,params,compact,null,select,null,frame,state.playbackSource);
  }
  window.LiveResults={run,lab,studio,display};
})();
