// First standalone React component. Run the build command in README after edits.
                                                                         
                                                
                                                                                                                                         ;
                                                                      

(() => {
  const host = document.getElementById('scores') ;
  let latest                = null;
  const percent = (x       ) => (100*x).toFixed(1)+'%';
  // The static site remains usable without the optional React CDN.
  let render           = result => {
    host.textContent = result
      ? 'Training ('+result.n_train+') '+percent(result.train)+' · Test ('+result.n_test+') '+percent(result.test)
      : '';
  };
  window.addEventListener('evaluation', event => {
    latest = (event                            ).detail;
    render(latest);
  });
  function mount(react         , createRoot      ) {
    const root = createRoot(host);
    const h = react.createElement;
    function ScoresView({result}                ) {
      const row = (label       , n       , value       ) =>
        h('div',null,h('strong',null,label+' ('+n+') '+percent(value)),
          h('meter',{min:0,max:1,value,'aria-label':label+' accuracy',style:{width:'100%'}}));
      return h('div',null,row('Training',result.n_train,result.train),row('Test',result.n_test,result.test));
    }
    render = result => root.render(result ? react.createElement(ScoresView,{result}) : null);
    render(latest);
  }
  const cdn = 'https://esm.sh/';
  Promise.all([import(cdn+'react@18.3.1'), import(cdn+'react-dom@18.3.1/client?deps=react@18.3.1')])
    .then(([react,dom]) => mount(react,dom.createRoot))
    .catch(() => { /* Keep the text renderer when offline. */ });
})();
