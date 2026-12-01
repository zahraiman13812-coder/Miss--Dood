import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createRequire} from 'node:module';
const ts=createRequire(import.meta.url)('typescript');
import vm from 'node:vm';
const file='src/components/home/LatestProducts.tsx';
const src=readFileSync(file,'utf8');
let timer, cleanup, calls=[], paused=false, reduced=false, hidden=false, hover=false;
const listeners=new Map();
const list={scrollLeft:0,clientWidth:300,scrollWidth:900,firstElementChild:{getBoundingClientRect:()=>({width:284})},matches:s=>s===':hover'&&hover,scrollTo:o=>{calls.push(o);list.scrollLeft=o.left},addEventListener:(s,f)=>listeners.set(s,f),removeEventListener:s=>listeners.delete(s)};
const window={setTimeout:f=>{timer=f;return 1},clearTimeout:()=>{timer=undefined},addEventListener:(s,f)=>listeners.set(s,f),removeEventListener:s=>listeners.delete(s)};
const products=[{slug:'a'},{slug:'b'},{slug:'c'},{slug:'d'}];
const modules={'react':{useRef:()=>({current:list}),useState:()=>[paused,()=>{}],useEffect:f=>{cleanup=f()}},'react/jsx-runtime':{jsx:()=>null,jsxs:()=>null},'@/features/store/useStore':{useStore:()=>({products,catalogStatus:'ready'})}};
const exports={}; const document={get hidden(){return hidden}};
vm.runInNewContext(ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require:id=>modules[id]??{},window,document,matchMedia:q=>({matches:q.includes('reduced')?reduced:true}),getComputedStyle:()=>({columnGap:'16px'})});
function mount(){exports.default({settings:{title:'test',mode:'manual',slugs:['d','a','b','c']}})}
mount(); timer(); assert.equal(calls.at(-1).left,-300); timer(); assert.equal(calls.at(-1).left,-600); timer(); assert.equal(calls.at(-1).left,0);
let n=calls.length; hidden=true;timer();hidden=false; reduced=true;timer();reduced=false;hover=true;timer();hover=false;listeners.get('pointerdown')();timer();assert.equal(calls.length,n);listeners.get('pointerup')();timer();assert.equal(calls.length,n+1);
list.scrollWidth=300;n=calls.length;timer();assert.equal(calls.length,n);cleanup();assert.equal(listeners.size,0);assert.equal(timer,undefined);
paused=true;list.scrollWidth=900;mount();timer();assert.equal(calls.length,n);cleanup();
assert.match(src,/settings\.slugs\.flatMap/);assert.match(src,/ref=\{track\}/);
for(const p of ['placeholder.webp','categories/lighters.webp','categories/hookah.webp','categories/charcoal.webp','categories/fuel.webp','hero/miss-dood-1.webp','hero/miss-dood-2.webp','hero/miss-dood-3.webp']){const path='public/images/'+p;assert.ok(existsSync(path));assert.equal(readFileSync(path).subarray(8,12).toString(),'WEBP')}
assert.match(readFileSync('src/features/decor/DecorPhoto.tsx','utf8'),/<CatalogImage/);
assert.doesNotMatch(readFileSync('src/app/(store)/page.tsx','utf8'),/<HeroSlider/);
console.log('Home display: RTL advance, wrap, pause, hidden/reduced motion/hover/touch, no overflow, cleanup, legacy image assets and no hero checks passed.');
