import {stripTypeScriptTypes} from 'node:module';
import {readFileSync, writeFileSync} from 'node:fs';
const source = readFileSync('js/evaluation.ts','utf8');
writeFileSync('js/evaluation.js', stripTypeScriptTypes(source));
import {build} from 'esbuild';
const bundle = await build({
  entryPoints:['editor.mjs'],outfile:'js/editor.bundle.js',bundle:true,
  minify:true,supported:{'template-literal':false},format:'iife',legalComments:'eof',metafile:true,charset:'ascii'
});
const packages = new Set(Object.keys(bundle.metafile.inputs)
  .map(path=>path.match(/^node_modules\/((?:@[^/]+\/)?[^/]+)/)?.[1]).filter(Boolean));
writeFileSync('js/editor-licenses.txt', [...packages].sort().map(name=>
  name+'\n'+readFileSync('node_modules/'+name+'/LICENSE','utf8').trimEnd()
).join('\n\n')+'\n');
