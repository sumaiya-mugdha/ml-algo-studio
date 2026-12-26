// Preserve mounted charts, focused buttons and scroll positions across frames.
// Markup comes exclusively from Studio templates with escaped labels.
(function () {
  function reconcile(node, next) {
    if(node.nodeName!==next.nodeName){ node.replaceWith(next); return; }
    if(node.nodeType!==1){
      if(node.nodeValue!==next.nodeValue)node.nodeValue=next.nodeValue;
      return;
    }
    for(const attr of Array.from(node.attributes)){
      if(!next.hasAttribute(attr.name))node.removeAttribute(attr.name);
    }
    for(const attr of next.attributes){
      if(node.getAttribute(attr.name)!==attr.value)node.setAttribute(attr.name,attr.value);
    }
    children(node,next);
  }
  function children(parent, next){
    const list=Array.from(next.childNodes);
    for(let i=0;i<list.length;i++){
      if(parent.childNodes[i])reconcile(parent.childNodes[i],list[i]);
      else parent.appendChild(list[i]);
    }
    while(parent.childNodes.length>list.length)parent.lastChild.remove();
  }
  function patch(node,markup){
    if(!node.firstChild){node.innerHTML=markup;return;}
    const template=node.cloneNode(false);
    template.innerHTML=markup;
    children(node,template);
  }

  // A batch contains coefficients only. Reconstruct per-row values locally,
  // so one large CSV never gets transferred 80 times.
  let batch;
  function invalidate(){
    batch?.controller.abort();
    batch=null;
  }
  async function nextFrame(state){
    const logistic=state.algo==='logistic_reg';
    const current=logistic?state.models.logistic:state.models.linear;
    const key=[state.algo,state.params.lr,current.epoch].join('/');
    if(!batch || batch.key!==key){
      invalidate();
      const active=batch={controller:new AbortController(),key};
      const payload={
        points:state.points.map(p=>[p.x,p.y]),
        labels:logistic?state.points.map(p=>p.label):[],
        rate:state.params.lr,
        start:logistic?[current.w1,current.w2,current.b]:[current.w,current.b]
      };
      try{
        const response=await fetch('/training/'+state.algo,{
          method:'POST',body:JSON.stringify(payload),headers:{'Content-Type':'application/json'},
          signal:AbortSignal.any([active.controller.signal,AbortSignal.timeout(10000)])
        });
        if(!response.ok)throw Error('Training unavailable');
        active.frames=await response.json();
      }catch{
        if(active!==batch)return null;
        active.frames=Array(80).fill(null); // local model fallback
      }
      if(active!==batch)return null;
    }
    const frame=batch.frames.shift();
    batch.key=batch.frames.length?[state.algo,state.params.lr,current.epoch+1].join('/'):null;
    return frame;
  }

  function snapshot(topic,points,m,p){
    const result=(title,columns,plots,project)=>({title,columns:columns.split(' '),plots,rows:points.map(project)});
    if(topic==='linear_reg'){
      return result('MSE '+m.mse.toPrecision(5)+' · residual = actual − prediction',
        'x actual prediction error absolute squared',[['x','prediction'],['x','error']],({x,y})=>{
          const fit=m.w*x+m.b, error=y-fit;
          return [x,y,fit,error,Math.abs(error),error*error];
        });
    }
    if(topic==='logistic_reg'){
      return result('Mean log loss '+m.loss.toPrecision(6)+' · each dot is one training row',
        'x y label score probability prediction log_loss',[['score','probability'],['score','log_loss']],({x,y,label})=>{
          const z=m.w1*x+m.w2*y+m.b, probability=MLAlgorithms.sigmoid(z);
          return [x,y,label,z,probability,Number(probability>=.5),MLAlgorithms.binaryLogLoss(z,label)];
        });
    }
    if(topic==='neural_net'){
      return result('Forward pass · probability assigned to the true label',
        'x y label prediction true_probability log_loss',[['x','y'],['true_probability','log_loss']],pt=>{
          const pred=MLAlgorithms.predictNeuralNet(m,pt), prob=pred.probs[pt.label];
          return [pt.x,pt.y,pt.label,pred.label,prob,-Math.log(prob)];
        });
    }
    if(topic==='svm'){
      return result('Points with margin below one contribute hinge loss',
        'x y label score margin hinge weighted',[['x','score'],['margin','hinge']],({x,y,label})=>{
          const z=m.w1*x+m.w2*y+m.b, margin=(2*label-1)*z, hinge=Math.max(0,1-margin);
          return [x,y,label,z,margin,hinge,p.svmC*hinge];
        });
    }
    if(topic==='kmeans' && m.centroids.length){
      return result('Squared distance to the nearest center',
        'x y cluster center_x center_y squared_distance',[['x','y'],['cluster','squared_distance']],({x,y})=>{
          const distances=m.centroids.map(c=>(c.x-x)**2+(c.y-y)**2);
          const distance=Math.min(...distances), i=distances.indexOf(distance), c=m.centroids[i];
          return [x,y,i,c.x,c.y,distance];
        });
    }
  }
  window.Playback={patch,invalidate,nextFrame,snapshot};
})();
