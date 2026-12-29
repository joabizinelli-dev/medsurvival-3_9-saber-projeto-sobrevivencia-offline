/* MEDSURVIVAL 5.0 — Navegação. Um padrão só: aba > lista de temas > um tema por tela.
   Carregar por último: usa as seções e os guias criados pelos outros módulos. */
(()=>{
const Q=s=>document.querySelector(s),QA=s=>[...document.querySelectorAll(s)],main=Q('main');
const el=h=>{const d=document.createElement('div');d.innerHTML=h.trim();return d.firstElementChild};
const ico=d=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;

/* ---------- Abas ---------- */
const ABAS=[['inicio','Início','<path d="M4 11l8-7 8 7v9H4z"/>'],['medicina','Medicina','<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>'],['campo','Campo','<path d="M12 4L2 20h20zM12 11l-4 9h8z"/>'],['navegar','Navegar','<circle cx="12" cy="12" r="9"/><path d="M16 8l-2.500 5.500L8 16l2.500-5.500z"/>'],['mais','Mais','<path d="M4 6h16M4 12h16M4 18h16"/>']];
const bar=el('<nav class="tabbar" aria-label="Seções"></nav>');
ABAS.forEach(([id,n,d])=>{const b=el(`<button type="button" data-tab="${id}">${ico(d)}<span>${n}</span></button>`);b.onclick=()=>go(id);bar.append(b)});
document.body.append(bar);

/* ---------- Temas: [grupo, itens]; item = [chave, nome, detalhe, seção ou ação] ---------- */
const por=f=>guides.filter(f),cat=c=>por(g=>g.cat===c),qt=(n,a,b)=>n+' '+(n===1?a:b);
const lista=(gs,topo)=>{const s=el('<section class="section"></section>');if(topo)s.append(topo);const w=el('<div class="articles one"></div>');gs.forEach(g=>w.append(card(g,()=>openGuide(g))));s.append(w);return s};
const guiasDe=(k,n,gs,topo)=>gs.length===1&&!topo?[k,n,'1 guia',()=>openGuide(gs[0])]:[k,n,qt(gs.length,'guia','guias'),lista(gs,topo)];
const lic=t=>{const s=Q('#licoes-'+t);return[s,qt(s.querySelectorAll('.les').length,'lição','lições')]};
const coord=Q('.coordp'),sCoord=el('<section class="section"></section>');sCoord.append(coord,el('<a id="maplink" href="https://www.openstreetmap.org/" target="_blank" rel="noopener">Abrir no OpenStreetMap (precisa de internet)</a>'));
addEventListener('ms-pos',()=>{let u;try{u=JSON.parse(localStorage.getItem('ms-ult'))}catch{}if(u)Q('#maplink').href=`https://www.openstreetmap.org/?mlat=${u.lat}&mlon=${u.lon}#map=15/${u.lat}/${u.lon}`});
const checar=Q('#ofL').closest('.section');
const [lm,lmN]=lic('medicina'),[la,laN]=lic('abrigo'),[lp,lpN]=lic('plantas'),[ln]=lic('navegar');
[lm,la,lp,ln].forEach(s=>{const d=s.querySelectorAll('details');if(d.length===1)d[0].open=true});
const MENU={
medicina:[
 ['Emergência',[guiasDe('socorros','Primeiros socorros',cat('firstaid')),['licoes','Lições com figuras',lmN,lm],guiasDe('talas','Imobilização',cat('splints')),guiasDe('parto','Parto e recém-nascido',cat('birth'))]],
 ['Bichos e doenças',[['bichos','Bichos peçonhentos',qt(MS_BIB.itens('bichos'),'ficha','fichas'),()=>MS_BIB.abrir('bichos')],['doencas','Doenças da mata',qt(MS_BIB.itens('doencas'),'ficha','fichas'),()=>MS_BIB.abrir('doencas')]]],
 ['Sem hospital por perto',[guiasDe('remedios','Remédios de campo',cat('medplants')),guiasDe('improviso','Cirurgia de mato',por(g=>g.id.startsWith('cir')&&g.cat==='extras'))]]],
campo:[
 ['Sobreviver',[guiasDe('sobreviver','Água, fogo e abrigo',cat('survival').filter(g=>g.id!=='dicionario'),Q('.notice')),['acampar','Acampamento','',Q('#acampamento')],['nos','Nós e amarras',qt(MS_BIB.itens('nos'),'nó','nós'),()=>MS_BIB.abrir('nos')],guiasDe('caca','Caça, pesca e preparo',cat('cacapesca')),['licoes','Lições com figuras',laN,la],['enciclopedia','Enciclopédia',qt(MS_SABER.n,'capítulo','capítulos'),()=>MS_SABER.open()]]],
 ['Plantas',[['fichas','Reconhecer plantas',qt(QA('#plantCards>*').length,'ficha','fichas'),Q('#botanica')],['biomas','Plantas por bioma','6 biomas',Q('#biomas')],['uteis','Plantas úteis','',()=>MS_EXTRAS('p')],['botanica','Lições com figuras',lpN,lp],['cultivo','Cultivo','',Q('#cultivo')]]],
 ['Oficina',[guiasDe('ferramentas','Ferramentas e serras',cat('ferramentas')),guiasDe('materiais','Materiais',cat('materiais')),guiasDe('energia','Energia',cat('energia')),guiasDe('minerais','Minérios e ouro',cat('minerais')),guiasDe('fabricar','Fabricar',por(g=>g.id.startsWith('cria')&&g.cat==='extras'))]],
 ['Reconstruir',[['etapas','Autossuficiência','7 etapas',Q('#conhecimento')],['atlas','Atlas de reconstrução','8 sistemas',Q('#atlas-civilizacao')]]]],
navegar:[
 ['Onde estou',[['mapa','Mapa do Brasil','',null],['bussola','Bússola','',Q('.field-tools')],['coordenadas','Coordenadas e trilha','',sCoord]]],
 ['Sem instrumento',[['sol','Sol e lua','',Q('#sol')],['estrelas','Cruzeiro do Sul','1 lição',ln]]],
 ['Avançado',[['geojson','Mapas GeoJSON','',Q('#mapLibrary')]]]],
mais:[
 ['Consultar',[['bibliotecas','Bibliotecas',MS_BIB.n+' prontas',MS_BIB.sec]]],
 ['Preparar',[['estoque','Estoque','',Q('#estoque')],['checklist','Lista antes de sair','',Q('#prepChecklist').closest('.section')],['ficha','Ficha médica','',()=>MS_SOS('ficha')],['pronto','Pronto sem internet?','',checar]]],
 ['Registrar',[['diario','Diário','',Q('#logEntry').closest('.section')],['backup','Backup','',Q('#dataBackup')]]],
 ['Comunicar',[['morse','Código Morse','',Q('#morse')],['tradutor','Tradutor','inglês e espanhol',()=>MS_EXTRAS('d')],['alertas','Alertas do tempo','precisa de internet',()=>MS_EXTRAS('a')]]],
 ['Sobre',[['dicionario','Dicionário do manual','',Q('#ferr')],['videos','Vídeos','precisa de internet',()=>MS_EXTRAS('v')],['fontes','Fontes e limites','',Q('#fontes')]]]]};
const TEMA={};
Object.entries(MENU).forEach(([t,gs])=>{const ix=el(`<div class="section indice" data-tema="${t}"></div>`);
gs.forEach(([g,its])=>{ix.append(el(`<h2>${g}</h2>`));const L=el('<div class="lista"></div>');its.forEach(([k,n,d,x])=>{const act=typeof x==='function';if(!act){TEMA[t+'/'+k]=n;if(x){x.dataset.tema=t+'/'+k;main.append(x)}}
const b=el(`<button type="button" class="lin"><b>${n}</b><small>${d}</small></button>`);b.onclick=act?x:()=>go(t,k);L.append(b)});ix.append(L)});main.append(ix)});
Q('footer').dataset.tema='mais';main.append(Q('footer'));

/* ---------- Rota: #aba ou #aba/tema. O botão voltar do aparelho usa o histórico normal ---------- */
const ALIAS={plantas:'campo',abrigo:'campo',mapas:'navegar/mapa'},rolo={};let cur=null,antes=null;
try{history.scrollRestoration='manual'}catch{}
const ler=()=>{let h=location.hash.slice(1);h=ALIAS[h]||h;return TEMA[h]||ABAS.some(a=>a[0]===h)?h:'inicio'};
function mostrar(y){const h=ler();if(h===cur)return;if(cur)rolo[cur]=scrollY;const [t,k]=h.split('/');antes=cur;cur=h;
QA('[data-tema]').forEach(e=>e.toggleAttribute('data-off',e.dataset.tema!==h));document.body.dataset.tab=t;
Q('#titulo').textContent=k?TEMA[h]:t==='inicio'?'Medsurvival':ABAS.find(a=>a[0]===t)[1];Q('#titulo').classList.toggle('longo',!!k&&TEMA[h].length>12);Q('#voltar').hidden=!k;
bar.querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',String(b.dataset.tab===t)));
h==='navegar/mapa'?MS_MAPAS.open():MS_MAPAS.close();if(h==='navegar/geojson')requestAnimationFrame(()=>resizeMapCanvas());if(h==='mais/pronto')MS_OFF();
scrollTo(0,y?rolo[h]||0:0)}
function go(t,k){let h=ALIAS[t]||t;if(k)h+='/'+k;if(h===cur){scrollTo(0,0);return}history.pushState({m:1},'','#'+h);mostrar()}
const voltar=()=>{const t=cur.split('/')[0];if(antes===t&&history.state?.m)history.back();else{history.replaceState(history.state,'','#'+t);mostrar(1)}};
Q('#voltar').onclick=voltar;addEventListener('popstate',()=>mostrar(1));addEventListener('hashchange',()=>mostrar(1));
window.MS_GO=go;window.MS_BACK=voltar;
window.MS_SHOW=e=>{const h=e.closest('[data-tema]')?.dataset.tema;if(h)go(...h.split('/'))};

/* ---------- Modo de luz ---------- */
const LUZ=[['noite','Noite','Escuro, para o dia a dia'],['sol','Sol forte','Claro, letra escura'],['vermelha','Luz vermelha','Não ofusca: preserva a visão noturna']],LETRA=[['normal','Normal',16],['grande','Grande',19],['maior','Maior',22]],COR={noite:'#1f2417',sol:'#bdb48c',vermelha:'#000000'},root=document.documentElement;
const px=el(`<div id="luz" hidden role="group" aria-label="Luz e tamanho da letra">${LUZ.map(([k,n,d])=>`<button type="button" data-v="${k}"><b>${n}</b><small>${d}</small></button>`).join('')}<div class="letra"><span>Tamanho da letra</span>${LETRA.map(([k,n,z])=>`<button type="button" data-l="${k}" style="font-size:${z}px">${n}</button>`).join('')}</div></div>`),bt=Q('#luzBt');Q('header').after(px);
const fechar=()=>{px.hidden=true;bt.setAttribute('aria-expanded','false')};
const luz=v=>{if(!COR[v])v='noite';root.dataset.luz=v;Q('meta[name=theme-color]').content=COR[v];px.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===v)));MS_MAPAS.draw();drawOfflineMap()};
bt.onclick=()=>{px.hidden=!px.hidden;bt.setAttribute('aria-expanded',String(!px.hidden))};
const letra=v=>{if(!LETRA.some(l=>l[0]===v))v='normal';root.dataset.letra=v;px.querySelectorAll('[data-l]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.l===v)))};
px.onclick=e=>{const l=e.target.closest('[data-l]')?.dataset.l;if(l){try{localStorage.setItem('ms-letra',JSON.stringify(l))}catch{}letra(l);return}const v=e.target.closest('[data-v]')?.dataset.v;if(!v)return;try{localStorage.setItem('ms-luz',JSON.stringify(v))}catch{}luz(v);fechar()};
document.addEventListener('click',e=>{if(!px.hidden&&!e.target.closest('#luz,#luzBt'))fechar()});
addEventListener('keydown',e=>{if(e.key==='Escape')fechar()});
luz(root.dataset.luz);letra(root.dataset.letra);

const abre=location.hash==='#sos';mostrar();if(abre)MS_SOS();
})();
