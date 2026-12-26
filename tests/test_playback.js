// Shared behavior can be checked without downloading Python or running Docker.
const assert = require('node:assert/strict');
global.window = global;
global.MLAlgorithms = require('../js/algorithms');
require('../js/playback');
require('../js/playground');

(async () => {
  const data = {
    algo: 'logistic_reg', params: {lr:.2},
    points: [{x:-1,y:0,label:0},{x:1,y:0,label:1}],
    models: {logistic: {w1:0,w2:0,b:0,epoch:0}}
  };
  let requests = 0;
  global.fetch = async (url, options) => {
    requests++;
    assert.equal(url, '/training/logistic_reg');
    const body = JSON.parse(options.body);
    assert.deepEqual(body.labels,[0,1]);
    return {ok:true, json:async()=>Array.from({length:80},(_,i)=>({weights:[i,0,0]}))};
  };
  for(let step=0;step<80;step++){
    assert.deepEqual((await Playback.nextFrame(data)).weights,[step,0,0]);
    data.models.logistic.epoch++;
  }
  assert.equal(requests,1);
  await Playback.nextFrame(data);
  assert.equal(requests,2);
  data.params.lr=.3;
  await Playback.nextFrame(data);
  assert.equal(requests,3);
  Playback.invalidate();
  global.fetch=(_,options)=>new Promise((resolve,reject)=>{
    options.signal.addEventListener('abort',()=>reject(Error('experiment changed')));
  });
  const pending=Playback.nextFrame(data);
  Playback.invalidate();
  assert.equal(await pending,null);

  const model=MLAlgorithms.evalLogisticRegression(data.points,-1000,0,0);
  const result=Playback.snapshot(data.algo,data.points,model,data.params);
  assert.deepEqual(result.rows.map(row=>row.at(-1)),[1000,1000]);
  assert.deepEqual(Playground.parseTable(JSON.stringify(result)),result);
  for(const invalid of [null,{}, {...result,rows:[[1,2]]}, {...result,plots:[['x','missing'],['x','y']]},
                        {...result,columns:['<p>']}, {...result,rows:Array(1001).fill(result.rows[0])}]){
    assert.throws(()=>Playground.parseTable(JSON.stringify(invalid)),/Cannot plot/);
  }
  console.log('Playback batching, invalidation and custom result validation passed');
})().catch(error=>{console.error(error);process.exitCode=1;});
