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
    const multiline=level<4 && entries.join(', ').length>72;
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
    return [inputs(payload),'',src.source,'',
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

  const template='<div class="pg-bar">'+
    '<label>Run in <select data-pg="mode"><option value="browser">Browser · Pyodide</option><option value="server">Server · isolated</option></select></label>'+
    '<input hidden data-pg="key" type="password" autocomplete="off" placeholder="Host run key" aria-label="Host run key">'+
    '<button class="btn btn-primary" data-pg="run">Run</button><button class="btn" data-pg="stop" disabled>Stop</button>'+
    '<button class="btn" data-pg="expand">Expand</button></div>'+
    '<p data-pg="info"></p><div class="pg-bar pg-tools">'+
    '<select data-pg="example" aria-label="Load reference code"><option value="">Edit example…</option><option value="snippet">From scratch</option><option value="numpy">NumPy</option></select><button class="btn" data-pg="load">Load Current Experiment</button><button class="btn" data-pg="reset">Reset code</button>'+
    '<button class="btn" data-pg="copy">Copy</button><button class="btn" data-pg="save">Download .py</button></div>'+
    '<div class="pg-code"><div class="pg-lines" aria-hidden="true"></div><pre aria-hidden="true"></pre>'+
    '<textarea spellcheck="false" wrap="off" autocorrect="off" autocapitalize="off" aria-label="Python editor"></textarea></div>'+
    '<div class="pg-bar pg-status"><strong>Console</strong><span role="status"></span>'+
    '<button class="btn" data-pg="apply" disabled>Apply Results to Visualization</button></div>'+
    '<pre class="pg-output" tabindex="0"></pre><section class="live-results" aria-label="Playground visualization"></section>';

  function editor(root,remember){
    const area=root.querySelector('textarea'), pre=root.querySelector('.pg-code pre'), lines=root.querySelector('.pg-lines');
    function scroll(){lines.scrollTop=pre.scrollTop=area.scrollTop;pre.scrollLeft=area.scrollLeft;}
    function paint(){
      const text=area.value;
      const count=text.split('\n').length;
      if(lines.dataset.count!==String(count)){
        lines.textContent=Array.from({length:count},(_,i)=>i+1).join('\n');
        lines.dataset.count=String(count);
      }
      const grammar=window.Prism?.languages?.python;
      if(grammar && text.length<40000)pre.innerHTML=Prism.highlight(text+'\n',grammar,'python');
      else pre.textContent=text+'\n';
      scroll();
    }
    area.oninput=()=>{paint();remember(area.value);};
    area.onscroll=scroll;
    area.onkeydown=e=>{
      if(e.key==='Enter' && (e.ctrlKey||e.metaKey)){e.preventDefault();root.querySelector('[data-pg=run]').click();return;}
      if(e.key!=='Enter'&&e.key!=='Tab')return;
      if(e.key==='Tab' && (e.shiftKey||e.ctrlKey))return;
      e.preventDefault();
      const line=area.value.slice(0,area.selectionStart).split('\n').at(-1);
      const insert=e.key==='Tab'?'    ':'\n'+line.match(/^\s*/)[0]+(line.trimEnd().endsWith(':')?'    ':'');
      if(!document.execCommand('insertText',false,insert)){
        area.setRangeText(insert,area.selectionStart,area.selectionEnd,'end');
        area.oninput();
      }
    };
    return {area,set(text){area.value=text;area.scrollTop=area.scrollLeft=0;paint();remember(text);}};
  }

  function mount(root,topic,data,host){
    root.innerHTML=template;
    const $=name=>root.querySelector('[data-pg="'+name+'"]');
    const output=root.querySelector('.pg-output'), status=root.querySelector('[role=status]');
    const chart=root.querySelector('.live-results');
    let controller, result, initial, dirty=false;
    const edit=editor(root,text=>{
      drafts.set(topic,{text,initial});
      $('load').disabled=!text.includes(beginning)||!text.includes(end);
      dirty=text!==initial;
      $('apply').disabled=true;
      if(result){
        chart.replaceChildren();
        status.textContent='Edited · run to refresh';
      }
    });
    function reset(text){initial=text;edit.set(text);}
    function mode(){
      const server=$('mode').value==='server';
      $('key').hidden=!server;
      if(!server)$('key').value='';
      $('info').textContent=server?'Only Run sends code and embedded data to the host. Requires a configured sandbox and run key.':
        'Python loads on first Run. Edits stay in this tab. Ctrl + Enter runs your code. Shift + Tab leaves the editor.';
    }
    $('mode').onchange=mode;mode();
    $('expand').onclick=()=>{
      $('expand').textContent=root.classList.toggle('pg-wide')?'Collapse':'Expand';
      edit.area.focus();
    };
    root.onkeydown=e=>{if(e.key==='Escape'&&root.classList.contains('pg-wide'))$('expand').click();};
    $('reset').onclick=()=>{
      if(!dirty||confirm('Discard edits and restore the starting code?'))reset(initial);
    };
    $('copy').onclick=async()=>{
      try{await navigator.clipboard.writeText(edit.area.value);status.textContent='Copied';}
      catch{edit.area.select();status.textContent='Press Ctrl + C to copy';}
    };
    $('save').onclick=()=>{
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([edit.area.value],{type:'text/plain'}));
      a.download=topic+'.py';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    };
    $('example').onchange=e=>{
      const version=e.target.value;
      e.target.value='';
      if(!version || (dirty&&!confirm('Replace your edits with this example?')))return;
      edit.set(data.code[version]);
      status.textContent='Example · Reset code restores the experiment';
    };
    $('load').onclick=()=>{
      const text=edit.area.value,a=text.indexOf(beginning),b=text.indexOf(end,a);
      if(!host?.payload || host.dataset.lesson!==topic){status.textContent='Open a valid experiment first.';return;}
      if(a<0||b<a){status.textContent='Restore the input markers or reset the code to load data.';return;}
      if(!confirm('Replace only the marked input block with the current experiment?'))return;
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
      const code=edit.area.value, server=$('mode').value==='server';
      if(server&&!$('key').value){status.textContent='Enter the host run key first.';return;}
      controller=new AbortController();
      for(const key of ['run','apply','mode','load','reset','example'])$(key).disabled=true;
      $('stop').disabled=false;
      status.textContent=server?'Starting isolated run…':'Loading Python and packages…';
      result=null;
      output.textContent='';chart.replaceChildren();
      let start=performance.now();
      try{
        const response=server?await PythonRunner.server(code,$('key').value,controller.signal):
          await PythonRunner.browser(code,controller.signal,()=>{start=performance.now();status.textContent='Running…';});
        if(controller.signal.aborted)throw Error('Stopped.');
        status.textContent=(response.ok?'Completed':'Error')+' · '+Math.round(performance.now()-start)+' ms';
        output.textContent=String(response.output||'').slice(0,100000)||'No console output.';
        if(response.ok && response.data){
          try{result=parseTable(response.data);}
          catch(error){output.textContent+='\n'+error.message;}
        }else if(response.ok)output.textContent+='\nNo plot returned. Assign a compatible table to result to enable Apply.';
        $('apply').disabled=!result||edit.area.value!==code;
        if(edit.area.value!==code)status.textContent='Edited during run · rerun to apply';
      }catch(error){
        status.textContent=controller.signal.aborted?'Stopped':'Run failed';
        output.textContent=controller.signal.aborted?'Execution cancelled.':error.message;
      }finally{
        controller=null;
        for(const key of ['run','mode','load','reset','example'])$(key).disabled=false;
        $('stop').disabled=true;
        $('load').disabled=!edit.area.value.includes(beginning)||!edit.area.value.includes(end);
      }
    };
    const saved=drafts.get(topic);
    if(saved){
      initial=saved.initial;edit.set(saved.text);
    }else{
      edit.area.readOnly=true;
      $('run').disabled=$('load').disabled=$('reset').disabled=$('example').disabled=true;
      status.textContent='Loading lesson…';
      fetch('/lessons/'+topic+'/source').then(r=>{if(!r.ok)throw Error();return r.json();}).then(source=>{
        if(!root.isConnected)return;
        if(!host?.payload || host.dataset.lesson!==topic)throw Error();
        reset(program(topic,source,host.payload));status.textContent='Ready';
      }).catch(()=>{
        if(!root.isConnected)return;
        reset(data.code.numpy||data.code.snippet);
        status.textContent='Example mode · start FastAPI for current inputs';
      }).finally(()=>{
        edit.area.readOnly=false;
        $('run').disabled=$('load').disabled=$('reset').disabled=$('example').disabled=false;
      });
    }
    root.dispose=()=>{controller?.abort();$('key').value='';root.classList.remove('pg-wide');};
  }
  window.Playground={mount,parseTable,program};
})();
