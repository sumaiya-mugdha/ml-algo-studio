// Feed real renderer state through the request adapter without a running web server.
const path = require('node:path');
global.window=global;
const nodes={};
global.document={
  documentElement:{getAttribute:()=>null},
  getElementById(id){return nodes[id]??={dataset:{},closest:()=>null,setAttribute(){}}}
};
global.setTimeout=()=>0;
global.MLAlgorithms=require('../js/algorithms');
for(const file of ['catalog','labs_foundations','labs_advanced','liveResults','examples','education']){
  require(path.resolve(__dirname,'../js/'+file+'.js'));
}
const ctx = new Proxy({},{get:(o,k)=>o[k]??(()=>{})});
const canvas={getContext:()=>ctx,getBoundingClientRect:()=>({width:450,height:320})};
const points=[[-2,0,0],[-1,0,0],[0,1,1],[1,2,1],[1,-1,0],[2,2,1]].map(([x,y,label])=>({x,y,label}));
const M=MLAlgorithms;
const models={
  linear_reg:M.fitLinearRegressionOLS(points),
  logistic_reg:M.evalLogisticRegression(points,.4,-.4,0),
  decision_tree:M.fitDecisionTree(points,3,2),
  random_forest:M.fitRandomForest(points,5,3,2,M.createPRNG(23)),
  naive_bayes:M.fitGaussianNB(points),
  svm:M.evalLinearSVM(points,.5,-.5,0,0,2),
  neural_net:M.initNeuralNet(points,5,'tanh',M.createPRNG(23)),
  gradient_boosting:M.fitGradientBoosting(points,4,.3,2),
  kmeans:M.initKMeans(points,2,M.createPRNG(23)),
  pca:M.fitPCA(points)
};
const inputs={};
for(const item of MLCatalog.ALGORITHMS){
  const id=item.studioId||item.id;
  const host=document.getElementById(item.studioId?'studioResults':'labResults');
  if(item.studioId){
    LiveResults.studio({algo:id,points,params:{k:3,svmC:2,metric:'euclidean'},probePoint:{x:0,y:0}},models[id]);
  }else if(id==='loss-functions'){
    LiveResults.run(host,id,points.map((p,i)=>({...p,y:i===4?10:0})).slice(0,5),{w:0,b:0,raw:false});
  }else if(id==='gradient-descent'){
    LiveResults.run(host,id,[],{w:-3.2,b:2.6,rates:[.18,.18,.6]});
  }else{
    const def=MLLabsRegistry[id];
    const s=Object.fromEntries(def.controls.map(c=>[c.id,c.value]));
    def.render(canvas,s,{setMetrics(){}});
    LiveResults.lab(id,s,def);
  }
  inputs[id]={payload:JSON.parse(host.payload),code:Object.fromEntries(["snippet","numpy","sklearn"].map(key=>[key,lessonExample(id,EDUCATION_DATA[id].code,key)]))};
}
process.stdout.write(JSON.stringify(inputs));
