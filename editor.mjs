import {basicSetup} from 'codemirror';
import {EditorView, keymap} from '@codemirror/view';
import {Compartment} from '@codemirror/state';
import {indentWithTab} from '@codemirror/commands';
import {indentUnit} from '@codemirror/language';
import {python} from '@codemirror/lang-python';
import {oneDark} from '@codemirror/theme-one-dark';

window.createPythonEditor = (parent, change, run) => {
  const theme = new Compartment();
  const palette = () => document.documentElement.dataset.theme === 'dark' ? oneDark : [];
  const view = new EditorView({
    parent,
    extensions: [
      basicSetup, python(), indentUnit.of('    '), theme.of(palette()),
      EditorView.contentAttributes.of({'aria-label':'Python editor'}),
      keymap.of([{key:'Mod-Enter',run:()=>{run();return true;}},indentWithTab]),
      EditorView.updateListener.of(update=>{
        if(update.docChanged) change(update.state.doc.toString());
      })
    ]
  });
  const observer = new MutationObserver(()=>view.dispatch({effects:theme.reconfigure(palette())}));
  observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  return {
    get value(){return view.state.doc.toString();},
    set(insert){
      view.dispatch({changes:{from:0,to:view.state.doc.length,insert},selection:{anchor:0},scrollIntoView:true});
    },
    focus(){view.focus();view.requestMeasure();},
    select(){view.dispatch({selection:{anchor:0,head:view.state.doc.length}});view.focus();},
    destroy(){observer.disconnect();view.destroy();}
  };
};
