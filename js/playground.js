(function(){
  const drafts=new Map();
  const beginning='# --- Current experiment ---', end='# --- End inputs ---';
  // Use Python literals, keeping each point small and directly editable.
  function literal(v,level=0){
    if(v===null)return 'None';
    if(typeof v==='boolean')return v?'True':'False';
    if(typeof v!=='object')return JSON.stringify(v);
    const list=Array.isArray(v);
    const entries=Object.entries(v).map(([k,x])=>(list?'':JSON.stringify(k)+': ')+literal(x,level+1));
    const multiline=(level<2 || list && typeof v[0]==='object') && entries.join(', ').length>72;
    const line=multiline?'\n'+'    '.repeat(level):'';
    const indent=multiline?line+'    ':'';
    return (list?'[':'{')+indent+entries.join(multiline?','+indent:', ')+line+(list?']':'}');
  }
  function inputs(payload){
    const data=JSON.parse(payload);
    // Keep the editor focused on inputs instead of derived diagnostics.
    if(data.params.rates?.length && data.params.rates.every(rate=>rate===data.params.rates[0])){
      const rates=data.params.rates;
      return beginning+'\nlearning_rate = '+rates[0]+'\niterations = '+rates.length+
        '\ncase = '+literal({...data,params:{w:data.params.w,b:data.params.b}})+
        '\ncase["params"]["rates"] = [learning_rate] * iterations\n'+end;
    }
    return beginning+'\ncase = '+literal(data)+'\n'+end;
  }
  function program(topic,src,payload){
    const fit={
      linear_reg: [
        '# Fit the current points, or continue from the displayed weights.',
        'if params.get("regSolver") == "ols":',
        '    dx = x - x.mean()',
        '    model["w"] = float(dx @ (y - y.mean()) / (dx @ dx)) if dx @ dx else 0.0',
        '    model["b"] = y.mean() - model["w"] * x.mean()',
        'else:',
        '    extra_steps = 0  # Try 10 to continue training',
        '    for step in range(extra_steps):',
        '        error = model["w"] * x + model["b"] - y',
        '        model["w"] -= params["lr"] * 2 * np.mean(error * x)',
        '        model["b"] -= params["lr"] * 2 * error.mean()',
        'print("Slope and intercept", model["w"], model["b"])'
      ],
      logistic_reg:[
        '# Change extra_steps to train from the displayed coefficients.',
        'extra_steps = 0',
        'labels = np.asarray(params["labels"])',
        'for step in range(extra_steps):',
        '    z = model["w1"] * x + model["w2"] * y + model["b"]',
        '    error = np.exp(-np.logaddexp(0, -z)) - labels',
        '    model["w1"] -= params["lr"] * np.mean(error * x)',
        '    model["w2"] -= params["lr"] * np.mean(error * y)',
        '    model["b"] -= params["lr"] * error.mean()',
        'print("Weights and intercept", model["w1"], model["w2"], model["b"])'
      ]
    };
    return [src.source,'',inputs(payload),'',
      'x, y = np.asarray(case["points"], dtype=float).reshape(-1, 2).T',
      'params, model = case["params"], case["model"]',...(fit[topic]||[]),
      '# Keep result to plot your calculation. Print anything else below.',
      'result = '+src.function+'(x, y, params, model)',
      'print(result["title"])','print(*result["columns"])',
      'for row in result["rows"][:10]:','    print(*row)',''].join('\n');
  }

  function parseTable(text){
    const fail=()=>{throw Error('Cannot plot this output. Keep result as a table with title, columns, rows and two numeric axis pairs.');};
    if(typeof text!=='string' || text.length>1000000)fail();
    let r;
    try{r=JSON.parse(text);}catch{fail();}
    const vec=Array.isArray;
    if(!r||typeof r.title!=='string'||r.title.length>500||!vec(r.columns)||!vec(r.rows)||!vec(r.plots)||
       r.plots.length!==2||r.columns.length>24||new Set(r.columns).size!==r.columns.length||
       !r.columns.every(k=>typeof k==='string' && /^[a-zA-Z0-9_ ]{1,48}$/.test(k))||
       !r.rows.length||r.rows.length>1000||!r.rows.every(row=>vec(row)&&row.length===r.columns.length&&
         row.every(t=>t===null || (Number.isFinite(t)&&Math.abs(t)<1e100) || (typeof t==='string'&&t.length<=150))))fail();
    for(const pair of r.plots){
      if(!vec(pair)||pair.length!==2||!pair.every(k=>r.columns.includes(k))||
         !r.rows.some(row=>pair.every(k=>Number.isFinite(row[r.columns.indexOf(k)]))))fail();
    }
    return r;
  }

  // Compare against the frozen inputs, never the current animation frame.
  function compare(topic, actual, expected){
    if(actual.rows.length!==expected.rows.length)
      return 'Expected '+expected.rows.length+' rows, received '+actual.rows.length+'. Check the input block.';
    const close=(a,b)=>a===b || (Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=1e-6+1e-5*Math.abs(b));
    const failures=[];
    expected.columns.forEach((name,j)=>{
      const index=actual.columns.indexOf(name);
      if(index<0){failures.push('Missing column '+name);return;}
      const axis=topic==='pca' && ['pc1','pc2'].includes(name);
      const flip=axis&&expected.rows.every((row,i)=>{
        const value=actual.rows[i][index];
        return Number.isFinite(value)&&close(-value,row[j]);
      });
      const cluster=name==='cluster' && ['kmeans','dbscan'].includes(topic);
      const forward=new Map(), reverse=new Map();
      let count=0, first;
      expected.rows.forEach((row,i)=>{
        const a=actual.rows[i][index],b=row[j];
        let ok=flip||close(a,b);
        if(cluster){
          ok=Number.isSafeInteger(a)&&a>=-1&&(a===-1)===(b===-1)&&
            (!forward.has(a)||forward.get(a)===b)&&(!reverse.has(b)||reverse.get(b)===a);
          if(ok){forward.set(a,b);reverse.set(b,a);}
        }
        if(!ok){
          count++;
          first??='row '+(i+1)+' · yours '+JSON.stringify(a)+' · reference '+JSON.stringify(b);
        }
      });
      if(count)failures.push(name+' · '+count+' differences · '+first);
    });
    return failures.length ? 'Check '+failures.length+' columns against the loaded experiment\n'+failures.join('\n') :
      'Matched '+expected.columns.length+' columns across '+expected.rows.length+' rows for this experiment.';
  }

  const template='<div class="pg-bar">'+
    '<button class="btn btn-primary" data-pg="run">Run</button><button class="btn" data-pg="stop" disabled>Stop</button>'+
    '<button class="btn" data-pg="verify" disabled>Verify My Code</button>'+
    '<button class="btn" data-pg="expand">Expand</button></div>'+
    '<div class="pg-check" role="status"></div><p data-pg="info"></p><div class="pg-bar pg-tools">'+
    '<select data-pg="example" aria-label="Load reference code"><option value="">Edit example…</option><option value="snippet">From Scratch</option><option value="numpy">Vectorized (NumPy)</option><option value="sklearn">Scikit-learn</option></select><button class="btn" data-pg="load">Load Current Experiment</button><button class="btn" data-pg="reset">Reset code</button>'+
    '<button class="btn" data-pg="copy">Copy</button><button class="btn" data-pg="save">Download .py</button></div>'+
    '<div class="pg-code"></div>'+
    '<div class="pg-bar pg-status"><strong>Console</strong><span role="status"></span>'+
    '<button class="btn" data-pg="apply" disabled>Apply Results to Visualization</button></div>'+
    '<pre class="pg-output" tabindex="0"></pre><section class="live-results" aria-label="Playground visualization"></section>';

  function mount(root,topic,data,host){
    root.innerHTML=template;
    const controls=new Map([...root.querySelectorAll('[data-pg]')].map(el=>[el.dataset.pg,el]));
    const $=name=>controls.get(name);
    const editorBox=root.querySelector('.pg-code');
    const output=root.querySelector('.pg-output'), status=root.querySelector('.pg-status [role=status]');
    const chart=root.querySelector('.live-results');
    const feedback=root.querySelector('.pg-check');
    let controller, result, initial, dirty=false, snapshot, revision=0;
    function remember(text){
      revision++;
      drafts.set(topic,{text,initial,snapshot});
      $('load').disabled=!!controller||!text.includes(beginning)||!text.includes(end);
      dirty=text!==initial;
      $('apply').disabled=$('verify').disabled=true;
      feedback.textContent='';
      if(result){
        result=null;
        chart.replaceChildren();
        status.textContent='Edited · run to refresh';
      }
    }
    const edit=window.createPythonEditor(editorBox,remember,()=>$('run').click());
    function reset(text){initial=text; edit.set(text); remember(text);}
    $('info').textContent='Pyodide runs in your browser · Ctrl / ⌘ + Enter to run · Esc then Tab to leave the editor. Verify compares result with FastAPI for the loaded inputs. Use Load Current Experiment to sync changes.';
    $('verify').onclick=async()=>{
      if(!result||!snapshot||$('verify').disabled)return;
      const current=revision, table=result;
      $('verify').disabled=true;
      feedback.textContent='Checking against FastAPI…';
      feedback.scrollIntoView({block:'nearest'});
      try{
        const response=await fetch('/lessons/'+topic,{
          method:'POST',headers:{'Content-Type':'application/json'},body:snapshot,
          signal:AbortSignal.timeout(20000)
        });
        if(!response.ok)throw Error();
        const expected=await response.json();
        if(current===revision)feedback.textContent=compare(topic,table,expected);
      }catch{
        if(current===revision)feedback.textContent='Could not verify. Check FastAPI and the original input data, then retry.';
      }finally{
        if(current===revision)$('verify').disabled=false;
      }
    };
    $('expand').onclick=()=>{
      $('expand').textContent=root.classList.toggle('pg-wide')?'Collapse':'Expand';
      edit.focus();
    };
    root.onkeydown=e=>{if(e.key==='Escape'&&root.classList.contains('pg-wide'))$('expand').click();};
    $('reset').onclick=()=>{
      if(!dirty||confirm('Discard edits and restore the starting code?'))reset(initial);
    };
    $('copy').onclick=async()=>{
      try{await navigator.clipboard.writeText(edit.value);status.textContent='Copied';}
      catch{edit.select();status.textContent='Press Ctrl + C to copy';}
    };
    $('save').onclick=()=>{
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([edit.value],{type:'text/plain'}));
      a.download=topic+'.py';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    };
    $('example').onchange=e=>{
      root.loadExample(e.target.value);
      e.target.value='';
    };
    root.loadExample=version=>{
      if($('example').disabled)return;
      if(!version || (dirty&&!confirm('Replace your edits with this example?')))return;
      edit.set(window.lessonExample(topic,data.code,version));
      status.textContent='Example · Reset code restores the experiment';
    };
    $('load').onclick=()=>{
      const text=edit.value,a=text.indexOf(beginning),b=text.indexOf(end,a);
      if(!host?.payload || host.dataset.lesson!==topic){status.textContent='Open a valid experiment first.';return;}
      if(a<0||b<a){status.textContent='Restore the input markers or reset the code to load data.';return;}
      if(!confirm('Replace only the marked input block with the current experiment?'))return;
      snapshot=host.payload;
      initial=initial.slice(0,initial.indexOf(beginning))+inputs(snapshot)+initial.slice(initial.indexOf(end)+end.length);
      edit.set(text.slice(0,a)+inputs(host.payload)+text.slice(b+end.length));
      status.textContent='Inputs updated · press Run';
    };
    $('apply').onclick=()=>{
      if(!result)return;
      LiveResults.display(chart,result,0,null,'Playground · your run');
      chart.scrollIntoView({block:'nearest'});
    };
    $('stop').onclick=()=>controller?.abort();
    $('run').onclick=async()=>{
      if(controller)return;
      const code=edit.value, runRevision=++revision;
      feedback.textContent='';
      controller=new AbortController();
      for(const key of ['run','apply','verify','load','reset','example'])$(key).disabled=true;
      $('stop').disabled=false;
      status.textContent='Loading Python and packages…';
      result=null;
      output.textContent='';chart.replaceChildren();
      let start=performance.now();
      try{
        const response=await PythonRunner.browser(code,controller.signal,()=>{start=performance.now();status.textContent='Running…';});
        if(controller.signal.aborted)throw Error('Stopped.');
        status.textContent=(response.ok?'Completed':'Error')+' · '+Math.round(performance.now()-start)+' ms';
        output.textContent=String(response.output||'').slice(0,100000)||'No console output.';
        if(response.ok && response.data){
          try{result=parseTable(response.data);}
          catch(error){output.textContent+='\n'+error.message;}
        }else if(response.ok)output.textContent+='\nNo plot returned. Assign a compatible table to result to enable Apply.';
        $('apply').disabled=!result||revision!==runRevision;
        $('verify').disabled=$('apply').disabled||!snapshot;
        if(revision!==runRevision)status.textContent='Edited during run · rerun to apply';
        else if(!response.ok)output.scrollIntoView({block:'nearest'});
      }catch(error){
        status.textContent=controller.signal.aborted?'Stopped':'Run failed';
        output.textContent=controller.signal.aborted?'Execution cancelled.':error.message;
      }finally{
        controller=null;
        for(const key of ['run','load','reset','example'])$(key).disabled=false;
        $('stop').disabled=true;
        $('load').disabled=!edit.value.includes(beginning)||!edit.value.includes(end);
      }
    };
    const saved=drafts.get(topic);
    let ready=Promise.resolve();
    if(saved){
      snapshot=saved.snapshot; initial=saved.initial;edit.set(saved.text);remember(saved.text);status.textContent="Draft restored";
    }else{
      editorBox.inert=true;
      $('run').disabled=$('load').disabled=$('reset').disabled=$('example').disabled=true;
      status.textContent='Loading lesson…';
      ready=fetch('/lessons/'+topic+'/source').then(r=>{if(!r.ok)throw Error();return r.json();}).then(source=>{
        if(!editorBox.isConnected)return;
        if(!host?.payload || host.dataset.lesson!==topic)throw Error();
        snapshot=host.payload;reset(program(topic,source,snapshot));status.textContent='Ready';
      }).catch(()=>{
        if(!editorBox.isConnected)return;
        reset(window.lessonExample(topic,data.code,'numpy'));
        status.textContent='Example mode · start FastAPI for current inputs';
      }).finally(()=>{
        editorBox.inert=false;
        $('load').disabled=!snapshot;
        $('run').disabled=$('reset').disabled=$('example').disabled=false;
      });
    }
    root.openExample=version=>ready.then(()=>{
      if(editorBox.isConnected && !controller)root.loadExample(version);
    });
    root.dispose=()=>{
      root.openExample=null;
      revision++;
      controller?.abort();
      edit.destroy();
      root.replaceChildren();
      root.classList.remove('pg-wide');
      root.loadExample=null;
      root.dispose=null;
      root.onkeydown=null;
    };
  }
  window.Playground={mount,parseTable,program,compare};
})();
