// Rebuilds ../libs.min.js. In this folder: npm i esbuild animejs@4.5.0 motion@15.0.1 two.js@0.8.24 && node build.mjs
import {build} from 'esbuild';import fs from 'fs';
// The site draws only ribbons, so shapes, text and sprites are left out of Two.js
const skip=/two\.js\/src\/(shapes\/(arc-segment|circle|ellipse|points|polygon|rectangle|rounded-rectangle|star)|text|effects\/(image-sequence|sprite))\.js$/;
const names=s=>[...s.matchAll(/export (?:class|const|function) (\w+)/g)].map(m=>m[1]);
await build({entryPoints:['libs.js'],bundle:true,minify:true,format:'iife',target:'es2022',legalComments:'none',outfile:'../libs.min.js',banner:{js:'/* anime.js 4.5.0, Motion 15.0.1, Two.js 0.8.24, Ola: only the parts this site uses. Licenses: LICENSES.txt */'},plugins:[{name:'skip',setup(b){b.onLoad({filter:skip},a=>({contents:names(fs.readFileSync(a.path,'utf8')).map(n=>`export class ${n}{}`).join('\n')}))}}]});
