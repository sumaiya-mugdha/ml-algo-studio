import {stripTypeScriptTypes} from 'node:module';
import {readFileSync, writeFileSync} from 'node:fs';
const source = readFileSync('js/evaluation.ts','utf8');
writeFileSync('js/evaluation.js', stripTypeScriptTypes(source));
