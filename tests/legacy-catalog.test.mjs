import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const raw=JSON.parse(fs.readFileSync('data/fragrances.json'));
const els=new Map();
function makeEl(){return {innerText:'',innerHTML:'',value:'',children:[],style:{},appendChild(e){this.children.push(e);},addEventListener(){},scrollIntoView(){}}}
const document={getElementById(id){if(!els.has(id))els.set(id,makeEl());return els.get(id)},createElement(){return makeEl()},addEventListener(){}}
const context=vm.createContext({document,localStorage:{getItem(){return null},setItem(){}},console,alert(){},fetch:async()=>({ok:true,json:async()=>raw})})
vm.runInContext(fs.readFileSync('app.js','utf8'),context)
await vm.runInContext('fetchPerfumes()',context)
assert.equal(document.getElementById('total-perfumes-count').innerText,2233)
assert.equal(vm.runInContext('perfumesData.length',context),2233)
assert.equal(vm.runInContext('new Set(perfumesData.map(p=>p.id)).size',context),2233)
assert.equal(vm.runInContext('perfumesData.every(p=>Array.isArray(p.pyramid.top)&&Array.isArray(p.pyramid.heart)&&Array.isArray(p.pyramid.base)&&Array.isArray(p.notes))',context),true)
document.getElementById('search-input').value='chanel'
vm.runInContext('applyFilters()',context)
assert.match(document.getElementById('results-count').innerText,/عطر یافت شد/)
assert.ok(parseInt(document.getElementById('results-count').innerText)>0)
vm.runInContext("showDetail(perfumesData[0].id); toggleFav(perfumesData[0].id); showFavoritesModal(); toggleCompare(perfumesData[0].id);showCompareModal()",context)
assert.equal(document.getElementById('fav-count').innerText,1)
assert.equal(document.getElementById('compare-count').innerText,1)
assert.equal(vm.runInContext('escapeHtml("<script>")',context),'&lt;script&gt;')
console.log('Legacy catalog, search, details, favorites, comparison and HTML escaping: passed.')
