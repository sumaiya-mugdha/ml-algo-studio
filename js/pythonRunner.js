// Run each edit in a disposable Web Worker under an opaque iframe origin.
// No page DOM, cookies, server keys or application storage are passed to it.
(function(){
  async function workerMain(event){
    const send=self.postMessage.bind(self);
    const code=event.data;
    let output='', ready=false;
    try{
      const indexURL='https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
      importScripts(indexURL+'pyodide.js');
      const py=await loadPyodide({indexURL});
      const write=line=>{
        output+=line+'\n';
        if(output.length>100000)throw Error('Output limit reached. Print fewer rows.');
      };
      await py.loadPackagesFromImports(code,{messageCallback:()=>{}});
      py.setStdout({batched:write});
      py.setStderr({batched:write});
      send({type:'ready'});
      ready=true;
      await py.runPythonAsync(code,{filename:'playground.py'});
      let data;
      if(py.globals.has('result')){
        try{
          data=py.runPython('import json\njson.dumps(result, default=lambda v: v.tolist(), allow_nan=False)');
        }catch{write('Cannot plot result. Use a table with finite numbers.');}
      }
      send({type:'done',output:output.slice(0,100000),data,ok:true});
    }catch(error){
      const detail=String(error);
      const line=detail.indexOf('  File "playground.py"');
      const message=line>=0 ? detail.slice(line) : detail;
      send({type:'done',ok:false,output:output.slice(0,90000)+(ready?'':'Python runtime or package loading failed.\n')+message});
    }
  }
  function bridge(){
    addEventListener('message',e=>{
      const port=e.ports[0];
      const url=URL.createObjectURL(new Blob([e.data.worker],{type:'text/javascript'}));
      const worker=new Worker(url);
      worker.onmessage=msg=>port.postMessage(msg.data);
      worker.onerror=()=>port.postMessage({type:'done',ok:false,output:'Worker failed to load. Check the browser console.'});
      worker.postMessage(e.data.code);
      port.onmessage=()=>worker.terminate();
    },{once:true});
  }
  function browser(code,signal,ready){
    return new Promise((resolve,reject)=>{
      const frame=document.createElement('iframe'), channel=new MessageChannel();
      frame.hidden=true;
      frame.setAttribute('sandbox','allow-scripts');
      let timer;
      function finish(value,error){
        clearTimeout(timer);
        signal.removeEventListener('abort',cancel);
        channel.port1.postMessage('stop');
        channel.port1.close();
        frame.remove();
        if(error)reject(Error(error));
        else resolve(value);
      }
      const cancel=()=>finish(null,'Stopped.');
      signal.addEventListener('abort',cancel,{once:true});
      timer=setTimeout(()=>finish(null,'Python download timed out. Check your connection.'),120000);
      let started=false;
      channel.port1.onmessage=({data})=>{
        if(data?.type==='ready' && !started){
          started=true;
          ready();
          clearTimeout(timer);
          timer=setTimeout(()=>finish(null,'Stopped after 10 seconds of execution.'),10000);
        }else if(data?.type==='done')finish(data);
      };
      frame.onload=()=>frame.contentWindow.postMessage({
        code,worker:'self.onmessage='+workerMain.toString()
      },'*',[channel.port2]);
      frame.srcdoc='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' \'unsafe-eval\' https://cdn.jsdelivr.net/pyodide/v0.27.7/full/; worker-src blob:; connect-src https://cdn.jsdelivr.net/pyodide/v0.27.7/full/"><script>('+bridge.toString()+')()</script>';
      document.body.appendChild(frame);
    });
  }

  async function server(code,key,signal){
    const response=await fetch('/playground/run',{
      method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'text/plain'},
      body:code,signal:AbortSignal.any([signal,AbortSignal.timeout(20000)])
    });
    const result=await response.json();
    if(!response.ok)throw Error(result.detail||'Server run failed.');
    const marker='\n__STUDIO_TABLE__', at=result.output.lastIndexOf(marker);
    if(at!==-1){
      result.data=result.output.slice(at+marker.length);
      result.output=result.output.slice(0,at);
    }
    return result;
  }
  window.PythonRunner={browser,server};
})();
