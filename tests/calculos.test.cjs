// Rode com: npm test
const test=require('node:test'),A=require('node:assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const S=require('../field-sos.js'),M=require('../field-mapas.js'),root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const utcH=ms=>{const d=new Date(ms);return d.getUTCHours()+d.getUTCMinutes()/60};
test('sol: equinócio no equador nasce às ~6h e a leste',()=>{const t=S.sunTimes(2026,2,20,0,0);A.ok(Math.abs(utcH(t.rise)-6.06)<.1,utcH(t.rise));A.ok(Math.abs(utcH(t.set)-18.18)<.1);A.ok(Math.abs(S.sunPos(t.rise,0,0).az-90)<1);A.ok(Math.abs(S.sunPos(t.set,0,0).az-270)<1);A.ok(Math.abs(S.sunPos(t.rise,0,0).alt+.833)<.2)});
test('sol: São Paulo no solstício de dezembro tem ~13h35 de luz',()=>{const t=S.sunTimes(2026,11,21,-23.55,-46.63);A.ok(Math.abs((t.set-t.rise)/36e5-13.58)<.08,(t.set-t.rise)/36e5);A.ok(Math.abs(utcH(t.rise)-3-5.3)<.15,'~5h17 em Brasília')});
test('sol: noite polar não inventa horário',()=>A.strictEqual(S.sunTimes(2026,5,21,-80,0).rise,null));
test('lua: cheia de 3/mar/2026 e nova de 17/fev/2026',()=>{A.ok(S.moon(Date.UTC(2026,2,3,11,38)).light>97);A.ok(S.moon(Date.UTC(2026,1,17,12)).light<3)});
test('água: 4 pessoas por 3 dias',()=>{A.strictEqual(S.need(4,3,false).agua,36);A.strictEqual(S.need(4,3,true).agua,54)});
test('bússola: aparelho deitado, com inclinação leve e em pé',()=>{const src=read('field-ui.js').match(/function compassHeading[\s\S]*?\n/)[0],f=vm.runInNewContext('const rad=Math.PI/180;'+src+';compassHeading'),near=(a,b)=>Math.abs(((a-b+540)%360)-180);
for(const h of[0,45,90,200,300])for(const b of[-20,0,1,30,59,61,85])A.ok(near(f(360-h,b,0),h)<1,`rumo ${h} inclinação ${b}: ${f(360-h,b,0)}`);for(const g of[-30,30])A.ok(near(f(270,0,g),90)<1)});
test('mapa: base tem 27 UFs e todos os municípios; ponto cai no estado certo',()=>{const w={};vm.runInNewContext(read('dados-mapa-base.js'),{window:w});const p=M.basePack(w.MS_BASE);A.strictEqual(p.pg.length,27);A.ok(p.mu.length>=5570);const at=(la,lo)=>p.pg.find(g=>M.pip(M.mx(lo),M.my(la),g.r))?.n;A.strictEqual(at(-5.2,-39.3),'Ceará');A.strictEqual(at(-22.9,-47.06),'São Paulo');A.strictEqual(M.near(p.mu,{la:-3.73,lo:-38.52}).m.n,'Fortaleza')});
test('distância e rumo: Fortaleza a Recife ~630 km a sudeste',()=>{const a={la:-3.73,lo:-38.52},b={la:-8.05,lo:-34.88};A.ok(Math.abs(M.kmLL(a,b)-628)<8,M.kmLL(a,b));const r=M.rumo(a,b);A.ok(r>130&&r<150,r)});
test('offline: todo arquivo usado pela página está no cache do service worker',()=>{const sw=read('sw.js');[...read('index.html').matchAll(/<(?:script src|link rel="(?:stylesheet|manifest)" href)="([^"]+)"/g)].forEach(m=>A.ok(sw.includes('"./'+m[1]+'"'),m[1]))});
test('dicionário não tem definição quebrada',()=>{const m=read('field-campo.js').match(/const DIC='([\s\S]*?)'\.split/)[1];m.split(';').forEach(l=>A.strictEqual(l.split('|').length,2,l))});
