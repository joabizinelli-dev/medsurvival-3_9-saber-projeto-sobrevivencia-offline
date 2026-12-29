/* MEDSURVIVAL 5.1 — Bibliotecas: ler, buscar, exportar e importar. Tudo fica no aparelho (IndexedDB "ms-biblioteca").
   Arquivo de troca: {formato:'medsurvival-biblioteca',v:1,nome,lingua,fonte,itens:[{t,d,h}]}. */
(()=>{
const FMT='medsurvival-biblioteca',MAX=40e6;
/* ---------- Limpeza de HTML vindo de fora: só estas etiquetas, nenhum atributo, imagem só embutida ---------- */
const TAGS=new Set('h2 h3 p b i em strong ul ol li br table tbody thead tr th td figure figcaption img'.split(' ')),FORA='script,style,iframe,object,embed,svg,math,template,noscript,title,head,link,meta,form,select,textarea';
function limpar(h){const d=new DOMParser().parseFromString('<body>'+h,'text/html'),out=document.createElement('div');
const anda=(de,p)=>de.childNodes.forEach(n=>{if(n.nodeType===3){p.append(n.data);return}if(n.nodeType!==1||n.matches(FORA))return;const t=n.localName;
if(t==='img'){const s=n.getAttribute('src')||'';if(/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/.test(s)){const i=document.createElement('img');i.src=s;i.alt=(n.getAttribute('alt')||'').slice(0,300);p.append(i)}return}
if(TAGS.has(t)){const e=document.createElement(t);if(t==='p'&&n.className==='warn')e.className='warn';p.append(e);anda(n,e)}else anda(n,p)});
anda(d.body,out);return out.innerHTML}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const curto=(s,n)=>String(s??'').replace(/\s+/g,' ').trim().slice(0,n);
function validar(o){if(!o||o.formato!==FMT||!Array.isArray(o.itens))throw Error('Este arquivo não é uma biblioteca do Medsurvival.');
if(o.v>1)throw Error('Esta biblioteca foi feita numa versão mais nova do app. Atualize o app e tente de novo.');
const itens=o.itens.slice(0,2000).map(x=>({t:curto(x?.t,140),d:curto(x?.d,200),h:String(x?.h??'')})).filter(x=>x.t&&x.h);
if(!itens.length)throw Error('A biblioteca está vazia.');return{nome:curto(o.nome,80)||'Biblioteca sem nome',lingua:curto(o.lingua,30),fonte:curto(o.fonte,400),itens}}
function doTexto(nome,t){/* .txt/.md: cada linha "# Título" abre um item; sem títulos, vira um item só */
const itens=[];let a=null;String(t).replace(/\r\n?/g,'\n').split('\n').forEach(l=>{const m=/^#{1,3}\s+(.+)/.exec(l);if(m){a={t:curto(m[1],140),d:'',l:[]};itens.push(a)}else{if(!a){if(!l.trim())return;a={t:nome,d:'',l:[]};itens.push(a)}a.l.push(l)}});
const corpo=L=>L.join('\n').split(/\n\s*\n/).map(b=>b.trim()).filter(Boolean).map(b=>{const l=b.split('\n');return l.every(x=>/^\s*[-*]\s+/.test(x))?'<ul>'+l.map(x=>'<li>'+esc(x.replace(/^\s*[-*]\s+/,''))+'</li>').join('')+'</ul>':l.every(x=>/^\s*\d+[.)]\s+/.test(x))?'<ol>'+l.map(x=>'<li>'+esc(x.replace(/^\s*\d+[.)]\s+/,''))+'</li>').join('')+'</ol>':'<p>'+l.map(esc).join('<br>')+'</p>'}).join('');
return{formato:FMT,v:1,nome,itens:itens.map(x=>({t:x.t,d:x.d,h:corpo(x.l)||'<p>Sem texto.</p>'}))}}
if(typeof module!=='undefined'&&module.exports){module.exports={validar,doTexto,FMT};return}

const Q=(s,r=document)=>r.querySelector(s),el=h=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstElementChild},qt=(n,a,b)=>n+' '+(n===1?a:b);
const tam=n=>n<1e6?Math.max(1,Math.round(n/1e3))+' KB':(n/1e6).toFixed(1).replace('.',',')+' MB';

/* ---------- Bibliotecas do app ---------- */
const FIG=window.MS_BIB_FIG,fig=(h,t)=>h.replace(/\{([a-zA-Z0-9]+)\}/g,(m,k)=>FIG[k]?`<figure class="figb"><img src="data:image/webp;base64,${FIG[k][2]}" width="${FIG[k][0]}" height="${FIG[k][1]}" alt="${esc('Desenho: '+t)}"></figure>`:m);
const LIBS=window.MS_BIB_DADOS.map(l=>({...l,g:l.g||'mata',itens:l.itens.map(([k,t,d,h])=>({k,t,d,h:fig(h,t)}))}));
Object.assign(CATS,Object.fromEntries(LIBS.map(l=>['bib-'+l.id,l.nome])));
LIBS.forEach(l=>l.itens.forEach(x=>guides.push({id:`bib-${l.id}-${x.k}`,cat:'bib-'+l.id,title:x.t,desc:x.d,tag:l.nome,body:`<h2>${x.t}</h2>${x.h}`})));
const PRO='Textos do Medsurvival. Conteúdo de apoio: ainda precisa de revisão por profissional de saúde e não substitui atendimento.';
const dos=(id,g,nome,fonte,f)=>LIBS.push({id,g,nome,fonte,/* só na primeira leitura: field-sos.js ainda vai criar guias */get itens(){return this.pronto||=guides.filter(f).map(x=>({t:x.title,d:x.desc,h:x.body.replace(/^\s*<h2>[\s\S]*?<\/h2>/,'')}))}});
const cat=c=>x=>x.cat===c,GER='Textos do Medsurvival.';
dos('socorros','med','Primeiros socorros',PRO,x=>x.cat==='firstaid'||x.cat==='splints');
LIBS.push({id:'licoes',g:'med',nome:'Medicina com figuras',fonte:PRO,les:1,itens:[...document.querySelectorAll('#licoes-medicina .les')].map(e=>({t:Q('summary b',e).textContent,d:'',e:Q('.lb',e),h:''}))});
dos('parto','med','Parto e recém-nascido',PRO,cat('birth'));
dos('remedios','med','Remédios de campo',PRO,cat('medplants'));
dos('improviso','med','Cirurgia de mato',PRO,x=>x.cat==='extras'&&x.id.startsWith('cir'));
dos('sobreviver','saber','Sobrevivência',GER,cat('survival'));
dos('enciclopedia','saber','Enciclopédia',GER,cat('saber'));
dos('biomas','saber','Plantas por bioma',GER,cat('biomas'));
dos('oficina','saber','Oficina',GER,x=>['ferramentas','materiais','energia','minerais','cacapesca'].includes(x.cat)||x.cat==='extras'&&x.id.startsWith('cria'));

/* ---------- Bibliotecas do usuário ---------- */
const DB=()=>new Promise((ok,no)=>{if(!window.indexedDB)return no(Error('Este navegador não guarda arquivos. Saia da navegação privada e tente de novo.'));const r=indexedDB.open('ms-biblioteca',1);r.onupgradeneeded=()=>r.result.createObjectStore('l',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(Error('Não foi possível abrir o armazenamento do aparelho.'))});
const tx=async(modo,f)=>{const d=await DB();try{return await new Promise((ok,no)=>{const t=d.transaction('l',modo),r=f(t.objectStore('l'));t.oncomplete=()=>ok(r?.result);t.onabort=t.onerror=()=>no(t.error?.name==='QuotaExceededError'?Error('Falta espaço no aparelho.'):Error('Não foi possível guardar no aparelho.'))})}finally{d.close()}};
let MINHAS=[];const carregar=async()=>{try{MINHAS=(await tx('readonly',s=>s.getAll())).sort((a,b)=>b.em-a.em)}catch{MINHAS=[]}};
const guardar=async l=>{await tx('readwrite',s=>s.put(l));navigator.storage?.persist?.().catch?.(()=>{});await carregar();tela()};
const novoId=()=>'m'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const BAIXAR=[['manual-exercito-eua-pt','Manual de sobrevivência do Exército dos EUA','em português, 0,8 MB'],['livro-nos-verrill-pt','Livro de nós, 148 figuras','em português, 2,1 MB']];

/* ---------- Exportar ---------- */
async function svgImg(s){const c=s.cloneNode(true),a=[s,...s.querySelectorAll('*')],b=[c,...c.querySelectorAll('*')];
a.forEach((e,i)=>{const g=getComputedStyle(e);['fill','stroke','stroke-width','stroke-dasharray','stroke-linecap','stroke-linejoin','opacity','font-size','font-weight','text-anchor'].forEach(p=>b[i].style.setProperty(p,g.getPropertyValue(p)));if(e.localName==='text')b[i].style.fontFamily='sans-serif'});
const v=s.viewBox.baseVal,w=v.width*2,h=v.height*2;c.setAttribute('width',w);c.setAttribute('height',h);c.setAttribute('xmlns','http://www.w3.org/2000/svg');
const i=new Image();i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(c));await i.decode();const k=document.createElement('canvas');k.width=w;k.height=h;const x=k.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(i,0,0,w,h);return k.toDataURL('image/png')}
async function licao(e){const c=e.cloneNode(true);const A=[...e.querySelectorAll('svg')],B=[...c.querySelectorAll('svg')];
for(let i=0;i<A.length;i++){const m=new Image();m.alt=A[i].getAttribute('aria-label')||'';m.src=await svgImg(A[i]);B[i].replaceWith(m)}return limpar(c.innerHTML)}
const pronta=async l=>{const itens=[];for(const x of l.itens)itens.push({t:x.t,d:x.d,h:x.e?await licao(x.e):limpar(x.h)});return{formato:FMT,v:1,nome:l.nome,lingua:l.lingua||'português',fonte:l.fonte,itens}};
const pagina=L=>`<!DOCTYPE html><html lang="${L.length===1&&L[0].lingua==='inglês'?'en':'pt-BR'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(L.length===1?L[0].nome:'Bibliotecas Medsurvival')}</title><style>body{max-width:720px;margin:0 auto;padding:16px;font:17px/1.6 system-ui,sans-serif;color:#1a1d10;background:#fff}h1{line-height:1.15}h2{margin-top:2em;border-top:2px solid #1a1d10;padding-top:.6em}img{max-width:100%;max-height:420px;height:auto}figure{margin:1em 0}a{color:#2f3a1c}nav li{margin:.4em 0}.warn{border-left:4px solid #b3261e;padding-left:12px}table{border-collapse:collapse}td,th{border:1px solid #888;padding:6px;text-align:left;vertical-align:top}small{color:#555}@media print{nav{display:none}h2{break-after:avoid}img,li{break-inside:avoid}}</style></head><body>${L.map((l,n)=>`<h1>${esc(l.nome)}</h1><nav><ol>${l.itens.map((x,i)=>`<li><a href="#i${n}-${i}">${esc(x.t)}</a></li>`).join('')}</ol></nav>${l.itens.map((x,i)=>`<section id="i${n}-${i}"><h2>${esc(x.t)}</h2>${x.h}</section>`).join('')}<p><small>${esc(l.fonte||'')}</small></p>`).join('<hr>')}</body></html>`;
const arq=(n,t,x)=>new File([x],n,{type:t}),nomeArq=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)||'biblioteca';
const baixar=f=>{const a=document.createElement('a'),u=URL.createObjectURL(f);a.href=u;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)};
const toque=matchMedia('(pointer:coarse)').matches;
const entregar=async f=>{if(toque&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f],title:f.name});return'Arquivo enviado.'}catch(e){if(e.name==='AbortError')return''}}baixar(f);return`Salvo em Downloads: ${f.name}`};
const arqPagina=L=>arq((L.length===1?nomeArq(L[0].nome):'bibliotecas-medsurvival')+'.html','text/html',pagina(L)),arqApp=o=>arq(nomeArq(o.nome)+'.json','application/json',JSON.stringify(o));

/* ---------- Tela com a lista de bibliotecas ---------- */
const sec=el('<section class="section" id="biblioteca"><div id="bL"></div></section>');Q('main').append(sec);
const GR=[['mata','Para usar na mata'],['med','Medicina'],['saber','Mais conhecimento']];
const linha=(id,n,d)=>`<button type="button" class="lin" data-lib="${id}"><b>${esc(n)}</b><small>${esc(d)}</small></button>`;
const det=l=>l.tipo?`${l.tipo==='application/pdf'?'PDF':'Imagem'}, ${tam(l.arq.size)}`:qt(l.itens.length,'item','itens')+(l.lingua==='inglês'?', em inglês':'');
let aviso='';
function tela(){const falta=BAIXAR.filter(b=>!MINHAS.some(l=>l.de===b[0]));
Q('#bL').innerHTML=`<p class="muted">Leia sem internet e exporte para outro celular ou para imprimir.</p>`+GR.map(([g,n])=>`<h2>${n}</h2><div class="lista">${LIBS.filter(l=>l.g===g).map(l=>linha(l.id,l.nome,det(l))).join('')}</div>`).join('')
+`<h2>Suas bibliotecas</h2>${MINHAS.length?`<div class="lista">${MINHAS.map(l=>linha(l.id,l.nome,det(l))).join('')}</div>`:'<p class="muted">Nenhuma ainda. Importe um arquivo que você já tem.</p>'}<label class="secondary-tool" for="bF">Importar arquivo</label><input type="file" id="bF" class="oculto" accept=".json,.pdf,.txt,.md,image/png,image/jpeg,image/webp" multiple><p class="muted">Aceita biblioteca do Medsurvival, PDF, texto e imagem.</p><p id="bS" role="status">${esc(aviso)}</p>`
+(falta.length?`<h2>Para baixar</h2><div class="lista">${falta.map(b=>`<button type="button" class="lin" data-dl="${b[0]}"><b>${b[1]}</b><small>${b[2]}</small></button>`).join('')}</div>`:'')
+`<h2>Exportar tudo</h2><p class="muted">As ${LIBS.length} bibliotecas do app numa página só, que abre em qualquer navegador.</p><button type="button" class="secondary-tool" id="bTudo">Exportar tudo</button>`}
const diz=t=>{aviso=t;const s=Q('#bS');if(s)s.textContent=t};
async function importar(fs){const ok=[],mal=[];for(const f of fs){try{if(f.size>MAX)throw Error(`Passa do limite de ${tam(MAX)}.`);const n=curto(f.name.replace(/\.[^.]+$/,''),80)||'Arquivo',b={id:novoId(),em:Date.now()};
if(/\.pdf$/i.test(f.name)||f.type==='application/pdf'){if(await f.slice(0,5).text()!=='%PDF-')throw Error('O arquivo não é um PDF válido.');Object.assign(b,{nome:n,tipo:'application/pdf',arq:new Blob([f],{type:'application/pdf'})})}
else if(/^image\/(png|jpeg|webp)$/.test(f.type))Object.assign(b,{nome:n,tipo:f.type,arq:new Blob([f],{type:f.type})});
else if(/\.(txt|md)$/i.test(f.name))Object.assign(b,validar(doTexto(n,await f.text())));
else if(/\.json$/i.test(f.name)){let o;try{o=JSON.parse(await f.text())}catch{throw Error('O arquivo está incompleto ou estragado.')}Object.assign(b,validar(o));b.itens.forEach(x=>x.h=limpar(x.h))}
else throw Error('Tipo de arquivo não aceito.');
await tx('readwrite',s=>s.put(b));ok.push(b.nome)}catch(e){mal.push(`${f.name}: ${e.message}`)}}
await carregar();aviso=[ok.length?`Importado: ${ok.join(', ')}.`:'',...mal].filter(Boolean).join(' ');tela();Q('#bS').scrollIntoView({block:'center'})}
async function pegar(id,b){if(b.disabled)return;b.disabled=true;Q('small',b).textContent='Baixando…';try{const r=await fetch(`./bibliotecas/${id}.json`);if(!r.ok)throw 0;const o=validar(await r.json());o.itens.forEach(x=>x.h=limpar(x.h));aviso=`${o.nome}: pronta para ler sem internet.`;await guardar({id:novoId(),em:Date.now(),de:id,...o});Q('#bS').scrollIntoView({block:'center'})}catch(e){b.disabled=false;Q('small',b).textContent=e instanceof Error&&!(e instanceof TypeError)?e.message:'Sem internet. Toque para tentar de novo.'}}
sec.onchange=e=>{if(e.target.id==='bF'&&e.target.files.length)importar([...e.target.files])};
sec.onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.lib)abrir(b.dataset.lib);else if(b.dataset.dl)pegar(b.dataset.dl,b);
else if(b.id==='bTudo'){b.disabled=true;b.textContent='Preparando…';let m='';try{const L=[];for(const l of LIBS)L.push(await pronta(l));m=await entregar(arqPagina(L))}catch{m='Não foi possível exportar.'}b.disabled=false;b.textContent=m||'Exportar tudo'}};

/* ---------- Biblioteca aberta ---------- */
const box=el('<div id="msB" class="msov" hidden role="dialog" aria-modal="true" aria-labelledby="bH"><div class="ov-h"><b id="bH"></b><button type="button" id="bX">Fechar</button></div><div class="ov-b"><input type="search" id="bQ" placeholder="Buscar nesta biblioteca" aria-label="Buscar nesta biblioteca" autocomplete="off"><div id="bB"></div></div></div>');document.body.append(box);
let L=null,url='';const solta=()=>{if(url){URL.revokeObjectURL(url);url=''}};
new MutationObserver(()=>{if(box.hidden)solta()}).observe(box,{attributes:true,attributeFilter:['hidden']});
const minha=()=>MINHAS.includes(L);
const ler=x=>openGuide({tag:esc(L.nome),body:`<h2>${esc(x.t)}</h2>${x.e?x.e.innerHTML:minha()?limpar(x.h):x.h}`});
function lista(){const v=norm(Q('#bQ').value),r=L.itens.map((x,i)=>[x,i]).filter(([x])=>!v||norm(x.t+' '+x.d+' '+(x.e?x.e.textContent:x.h.replace(/<[^>]*>/g,' '))).includes(v));
Q('#bLst').innerHTML=r.length?r.map(([x,i])=>`<button type="button" class="article" data-i="${i}"><span class="t">${esc(x.t)}</span><span class="d">${esc(x.d)}</span></button>`).join(''):'<p class="muted">Nada encontrado. Tente outra palavra.</p>'}
function abrir(id){L=LIBS.find(l=>l.id===id)||MINHAS.find(l=>l.id===id);if(!L)return;solta();Q('#bH').textContent=L.nome;Q('#bQ').value='';Q('#bQ').hidden=!!L.tipo||L.itens.length<8;
const apaga=minha()?'<button type="button" class="ov-sec" id="bApaga">Apagar deste aparelho</button>':'';
if(L.tipo){url=URL.createObjectURL(L.arq);Q('#bB').innerHTML=(L.tipo==='application/pdf'?`<a class="ov-main" id="bPdf" href="${url}" target="_blank" rel="noopener">Abrir PDF</a>`:`<figure class="figb solta"><img src="${url}" alt="${esc(L.nome)}"></figure>`)+`<button type="button" class="ov-sec" id="bCopia">Exportar arquivo</button>${apaga}<p id="bM" role="status"></p>`}
else{Q('#bB').innerHTML=`<div class="articles one" id="bLst"></div><h2>Exportar</h2><button type="button" class="ov-sec" id="bPag">Página para ler ou imprimir</button><button type="button" class="ov-sec" id="bApp">Arquivo para outro Medsurvival</button>${apaga}<p id="bM" role="status"></p><p class="muted">${esc(L.fonte)}</p>`;lista()}
box.hidden=false;Q('.ov-b',box).scrollTop=0}
Q('#bQ').oninput=lista;Q('#bX').onclick=()=>{box.hidden=true};
Q('#bB').onclick=async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.i){ler(L.itens[b.dataset.i]);return}const m=Q('#bM');
if(b.id==='bApaga'){if(!confirm(`Apagar "${L.nome}" deste aparelho?`))return;try{await tx('readwrite',s=>s.delete(L.id))}catch(x){m.textContent=x.message;return}box.hidden=true;aviso='Biblioteca apagada.';await carregar();tela();return}
b.disabled=true;m.textContent='Preparando…';try{m.textContent=await entregar(b.id==='bCopia'?arq(nomeArq(L.nome)+({'application/pdf':'.pdf','image/png':'.png','image/webp':'.webp'}[L.tipo]||'.jpg'),L.tipo,L.arq):b.id==='bApp'?arqApp(await pronta(L)):arqPagina([await pronta(L)]))}catch{m.textContent='Não foi possível exportar.'}b.disabled=false};

addEventListener('DOMContentLoaded',()=>{tela();carregar().then(tela)});
/* ---------- Backup: o que é do usuário vai junto, até 100 MB somados ---------- */
const TIPOS=['application/pdf','image/png','image/jpeg','image/webp'],b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result.slice(r.result.indexOf(',')+1));r.onerror=()=>no(Error('Um arquivo das Bibliotecas não pôde ser lido.'));r.readAsDataURL(b)});
const paraBackup=async()=>{await carregar();const L=[],fora=[];let t=0;for(const l of MINHAS){const {arq:a,...x}=l,n=a?a.size:JSON.stringify(x).length;if(t+n>1e8){fora.push(l.nome);continue}t+=n;L.push(a?{...x,arq:await b64(a)}:x)}return{L,fora}};
function doBackup(L){if(!Array.isArray(L)||L.length>500)throw Error('As bibliotecas do backup são inválidas.');return L.map(x=>{if(!x||!/^m[a-z0-9]{6,20}$/.test(x.id))throw Error('Uma biblioteca do backup é inválida.');const b={id:x.id,em:Number.isFinite(x.em)?x.em:Date.now()};if(BAIXAR.some(d=>d[0]===x.de))b.de=x.de;
if(x.tipo!==undefined){if(!TIPOS.includes(x.tipo)||typeof x.arq!=='string')throw Error('Uma biblioteca do backup é inválida.');const s=atob(x.arq),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return{...b,nome:curto(x.nome,80)||'Arquivo',tipo:x.tipo,arq:new Blob([u],{type:x.tipo})}}
const v=validar({formato:FMT,v:1,...x});v.itens.forEach(i=>i.h=limpar(i.h));return{...b,...v}})}
const guardarTodas=async L=>{if(L.length)await tx('readwrite',s=>{L.forEach(l=>s.put(l))})};
window.MS_BIB={paraBackup,doBackup,guardarTodas,sec,abrir,n:LIBS.length,itens:id=>LIBS.find(l=>l.id===id).itens.length,limpar};
})();
