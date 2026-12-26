// Exact MSE around the least-squares minimum, evaluated from centered moments.
(function(){
  function render(stage,points,model){
    if(!model.valid){stage.textContent='Add two observations to explore the surface.';return;}
    if(!stage.querySelector('.mse-view')){
      stage.innerHTML='<div class="mse-view"></div><label>Rotate surface <input type="range" min="-180" max="180" value="32"></label><p class="curve-hint"></p>';
    }
    const slider=stage.querySelector('input'), view=stage.querySelector('.mse-view');
    const best=MLAlgorithms.fitLinearRegressionOLS(points);
    const mean=points.reduce((sum,p)=>sum+p.x,0)/points.length;
    const variance=points.reduce((sum,p)=>sum+(p.x-mean)**2,0)/points.length;
    const radius=Math.max(1,Math.abs(model.w-best.w)*1.15,Math.abs(model.b-best.b)*1.15);
    const du=(model.w-best.w)/radius, dv=(model.b-best.b)/radius;
    // With u and v in units of radius, excess loss equals
    // radius² [Var(x) u² + (mean(x) u + v)²].
    const scale=variance+(Math.abs(mean)+1)**2;
    function draw(){
      const a=Number(slider.value)*Math.PI/180;
      function project(u,v){
        const z=(variance*u*u+(mean*u+v)**2)/scale;
        return [250+137*(Math.cos(a)*u-Math.sin(a)*v),206+52*(Math.sin(a)*u+Math.cos(a)*v)-115*z];
      }
      let mesh='';
      for(let j=-8;j<=8;j++){
        for(const swap of [true,false]){
          const line=Array.from({length:33},(_,i)=>swap?project(j/8,(i-16)/16):project((i-16)/16,j/8));
          mesh+='<polyline points="'+line.map(pair=>pair.join(',')).join(' ')+'" opacity="'+(j===0?1:.4)+'"/>';
        }
      }
      const [x,y]=project(du,dv);
      const label=(u,v,name)=>{
        const [x,y]=project(u,v);
        return '<text x="'+x+'" y="'+y+'" text-anchor="middle">'+name+'</text>';
      };
      Playback.patch(view,'<svg viewBox="0 0 500 308" width="540" role="img" aria-label="Mean squared error by slope and intercept">'+
        '<g fill="none" stroke="var(--accent)">'+mesh+'</g><g fill="currentColor" font-size="14">'+
        label(1.12,0,'w')+label(0,1.12,'b')+'<text x="12" y="21">MSE ↑</text></g>'+
        '<circle cx="250" cy="206" r="9" stroke="var(--success)" stroke-width="3" fill="none"/>'+
        '<circle cx="'+x+'" cy="'+y+'" r="5" fill="var(--accent)"/></svg>');
    }
    slider.oninput=draw;
    draw();
    stage.querySelector('p').textContent='Blue dot · current MSE '+model.mse.toPrecision(5)+
      '   /   Green ring · minimum '+best.mse.toPrecision(5)+' at w = '+best.w.toPrecision(4)+
      ', b = '+best.b.toPrecision(4)+'. Both axes span ±'+radius.toPrecision(3)+' around the minimum.'+
      (variance===0?' Constant x gives a whole line of minima.':'');
  }
  window.CostSurface={render};
})();
