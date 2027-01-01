/* 8.000 A.C. — Modo Clan / construcción por horizontes culturales · vista 2.5D isométrica tipo Caesar III/Faraón
   Jugador = Ancestro que ordena. Mapa fijo tipo Tierra (cuna elegida), escala en metros:
   persona adulta 1,7 m · árbol 8–22 m de alto, copa 5–14 m · 1 año = 1 h (estación 15 min). */
(function(){
'use strict';
const $=s=>document.querySelector(s);
const BIOME_INFO={fluvial:{name:'Tierras Fluviales · Éufrates 36,6°N 38,8°E',short:'Éufrates',lon:38.8,lat:36.6,ground:'#5d6b35',tree:.7},bosque:{name:'Bosque Templado · Cantabria 43,45°N 3,9°O',short:'Cantabria',lon:-3.9,lat:43.45,ground:'#3f5a2e',tree:1.4},arida:{name:'Estepa Árida · Atlas 34°N 6,5°O',short:'Atlas',lon:-6.5,lat:34,ground:'#8a6f3c',tree:.35},tundra:{name:'Tundra Boreal · Beringia 65,6°N 166°O',short:'Beringia',lon:-166,lat:65.6,ground:'#6b7256',tree:.55}};
const ORDERS=[['explorar','🧭 Explorar'],['piedra','⛏ Piedra'],['madera','🪓 Madera'],['agua','💧 Agua'],['alimentos','🧺 Alimentos'],['cazar','🏹 Cazar'],['atacar','👊 Atacar/defender'],['pescar','🎣 Pescar'],['mineral','💎 Minerales'],['orilla','🐚 Orilla/agua'],['camino','🛤 Camino'],['descansar','🔥 Descansar']];
const CLAN_ROLES=['sin rol','recolector/a','leñador/a','cantero/a','cazador/a','pescador/a','aguador/a','cuidador/a','explorador/a','defensor/a','artesano/a'];
const ROLE_ORDER={'recolector/a':'alimentos','leñador/a':'madera','cantero/a':'piedra','cazador/a':'cazar','pescador/a':'pescar','aguador/a':'agua','cuidador/a':'descansar','explorador/a':'alimentos','defensor/a':'descansar','artesano/a':'piedra'};
const SPRITES={};
const MODEL_CATS=['hombre','mujer','nina','nino','anciana','anciano','bebe'];
MODEL_CATS.forEach(c=>{for(let i=0;i<10;i++){const n='modelo-'+c+'-'+i,im=new Image();im.onerror=()=>{if(!im.src.endsWith('.svg'))im.src='./public/assets/personajes/'+c+'-'+i+'.svg'};im.src='./public/assets/personajes/'+c+'-'+i+'.webp';SPRITES[n]=im}});
function modelCat(m){return m.role==='bebé'?'bebe':m.age<13?(m.sex==='F'?'nina':'nino'):m.age>60?(m.sex==='F'?'anciana':'anciano'):(m.sex==='F'?'mujer':'hombre')}
['entrada-cueva','pino','roble','roca','arbusto-bayas','ciervo','mamut','lobo','oso','hoguera','jugador-camina','jugador-idle','jugador-recolecta','tienda','montana','cesped-verde'].forEach(n=>{const im=new Image();im.onerror=()=>{if(!im.src.endsWith('.svg'))im.src='./public/assets/anime/'+n+'.svg'};im.src='./public/assets/anime/'+n+'.webp';SPRITES[n]=im});
function esc(t){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const HORIZONS=['Paleolítico','Neolítico','Calcolítico','Cobre','Bronce','Hierro','Urbano'];
const REL_TIERS=[[-100,'enemigo','⚔'],[-60,'hostil','😠'],[-20,'neutral','😐'],[20,'amigo','🙂'],[50,'comerciante','⚖'],[80,'socio','🤝']];
const GROUP_NAMES=['Clan del Río','Gente del Roble','Clan de la Peña','Gente del Vado','Clan del Cuervo','Gente de la Sal','Clan del Bisonte','Gente del Fuego','Clan de la Loma','Gente del Junco','Clan del Oso','Gente de la Cueva Alta','Clan del Manantial','Gente del Pedernal','Clan de la Bruma','Gente del Camino'];
const TECH=[
 {id:'fuego',era:'Paleolítico',name:'Fuego domesticado',cost:0,desc:'Hoguera permanente'},
 {id:'talla',era:'Paleolítico',name:'Talla lítica',cost:3,desc:'+50% piedra/madera'},
 {id:'hacha',era:'Paleolítico',name:'Hacha de piedra',cost:5,req:'talla',desc:'Fabrícala en la tarjeta por 5 piedra + 2 madera y equípala para talar árboles (arbustos a mano)'},
 {id:'anzuelo',era:'Paleolítico',name:'Anzuelo y red',cost:4,desc:'Pesca eficaz'},
 {id:'nadar',era:'Paleolítico',name:'Nadar',cost:4,req:'anzuelo',desc:'Aprender a nadar (tarjeta): cruzar agua >0,50 m sin ahogarse'},
 {id:'trampas',era:'Paleolítico',name:'Trampas',cost:8,req:'talla',desc:'Caza más segura',order:['trampas','🪤 Trampas']},
 {id:'arco',era:'Paleolítico',name:'Arco',cost:10,req:'talla',desc:'Caza +100%'},
 {id:'ceramica',era:'Neolítico',name:'Cerámica',cost:14,req:'fuego',desc:'Almacén agua/comida',order:['arcilla','🏺 Arcilla']},
 {id:'cultivo',era:'Neolítico',name:'Cultivo',cost:18,req:'ceramica',desc:'Sembrar cereales',order:['cultivar','🌾 Cultivar']},
 {id:'domesticacion',era:'Neolítico',name:'Domesticación',cost:20,req:'trampas',desc:'Animales del clan',order:['domesticar','🐐 Domesticar']},
 {id:'aldea',era:'Neolítico',name:'Aldea',cost:26,req:'cultivo',desc:'Cabañas y granero',order:['construir','🏠 Construir']},
 {id:'cobre',era:'Calcolítico',name:'Cobre',cost:40,req:'aldea',desc:'Metalurgia inicial',order:['cobre','⛏ Cobre']},
 {id:'bronce',era:'Bronce',name:'Bronce',cost:60,req:'cobre',desc:'Herramientas superiores'},
 {id:'rueda',era:'Cobre',name:'Rueda y carros',cost:55,req:'cobre',desc:'Transporte pesado'},
 {id:'hierro',era:'Hierro',name:'Hierro',cost:80,req:'bronce',desc:'Armas y herramientas de hierro'},
 {id:'urbanismo',era:'Urbano',name:'Urbanismo',cost:100,req:'hierro',desc:'Centro urbano y ayuntamientos'}];
const BUILD_CATS=[['vivienda','🏠 Vivienda'],['caminos','🛤 Caminos'],['talleres','🛠 Talleres'],['servicios','🏺 Servicios'],['militares','🏹 Militares']];
const BUILDINGS=[
 {id:'refugio',cat:'vivienda',icon:'⛺',name:'Refugio',era:'Paleolítico',cost:{madera:15,piedra:5},desc:'Vivienda inicial · +5 plazas',housing:5},
 {id:'cabana',cat:'vivienda',icon:'🏠',name:'Cabaña',era:'Neolítico',req:'aldea',cost:{madera:30,piedra:10},desc:'Vivienda de aldea · +8 plazas',housing:8},
 {id:'casa_piedra',cat:'vivienda',icon:'🏡',name:'Casa de piedra',era:'Neolítico',req:'ceramica',cost:{piedra:45,madera:15,arcilla:10},desc:'Resistente · +12 plazas',housing:12},
 {id:'centro_urbano',cat:'vivienda',icon:'🏛',name:'Centro urbano',era:'Urbano',req:'urbanismo',cost:{madera:120,piedra:120,arcilla:40},desc:'Corazón de la ciudad · +30 plazas',housing:30},
 {id:'sendero',cat:'caminos',icon:'👣',name:'Sendero',era:'Paleolítico',cost:{},desc:'Tramo de 30 m girable (R) · +20% velocidad al pisarlo'},
 {id:'camino_piedra',cat:'caminos',icon:'🛤',name:'Camino de piedra',era:'Neolítico',req:'aldea',cost:{piedra:30},desc:'Empedrado girable (R) · +30% velocidad al pisarlo'},
 {id:'puente',cat:'caminos',icon:'🌉',name:'Puente',era:'Cobre',req:'rueda',cost:{madera:60,piedra:20},desc:'Cruza el río, girable (R) · +30% velocidad'},
 {id:'taller_litico',cat:'talleres',icon:'🪓',name:'Taller lítico',era:'Paleolítico',req:'talla',cost:{piedra:15,madera:10},desc:'Herramientas de piedra · +🧠'},
 {id:'horno',cat:'talleres',icon:'🏺',name:'Horno de cerámica',era:'Neolítico',req:'ceramica',cost:{arcilla:25,piedra:15},desc:'Vasijas y almacén · +🧠'},
 {id:'fragua_cobre',cat:'talleres',icon:'🔥',name:'Fragua de cobre',era:'Calcolítico',req:'cobre',cost:{piedra:40,carbon:10},desc:'Metalurgia inicial · +🧠'},
 {id:'fragua_bronce',cat:'talleres',icon:'⚒',name:'Fragua de bronce',era:'Bronce',req:'bronce',cost:{piedra:60,carbon:20,bronce:10},desc:'Herramientas superiores · +🧠'},
 {id:'fragua_hierro',cat:'talleres',icon:'⚒',name:'Fragua de hierro',era:'Hierro',req:'hierro',cost:{piedra:70,carbon:30,hierro:15},desc:'Hierro trabajado · +🧠'},
 {id:'almacen',cat:'servicios',icon:'📦',name:'Almacén',era:'Neolítico',req:'ceramica',cost:{madera:25,arcilla:10},desc:'Guarda comida y agua'},
 {id:'granero',cat:'servicios',icon:'🌾',name:'Granero',era:'Neolítico',req:'cultivo',cost:{madera:40},desc:'Cosecha a resguardo'},
 {id:'pozo',cat:'servicios',icon:'💧',name:'Pozo',era:'Neolítico',req:'aldea',cost:{piedra:30},desc:'Agua junto a las viviendas · +20 agua'},
 {id:'mercado',cat:'servicios',icon:'⚖',name:'Mercado',era:'Cobre',req:'rueda',cost:{madera:60,piedra:30},desc:'Intercambio del centro urbano · +🧠'},
 {id:'empalizada',cat:'militares',icon:'🪵',name:'Empalizada',era:'Paleolítico',req:'trampas',cost:{madera:40},desc:'Defensa del campamento · +5% resistencia'},
 {id:'atalaya',cat:'militares',icon:'🗼',name:'Atalaya',era:'Paleolítico',req:'arco',cost:{madera:35,piedra:10},desc:'Vigía: revela el entorno'},
 {id:'cuartel',cat:'militares',icon:'🛡',name:'Cuartel',era:'Bronce',req:'bronce',cost:{madera:60,piedra:40},desc:'Defensores organizados · +10% resistencia'}];
function horizonName(i){return HORIZONS[Math.max(0,Math.min(HORIZONS.length-1,i||0))]}
function currentHorizon(){return horizonName(S?S.horizon:0)}
function currentEra(){return currentHorizon()} // alias: ya no son edades, son horizontes culturales
TECH.forEach(t=>t.hor=HORIZONS.indexOf(t.era));BUILDINGS.forEach(b=>b.hor=HORIZONS.indexOf(b.era));
function relationOf(g){if(g.status==='conquistado')return{key:'conquistado',label:'conquistado',icon:'🏳'};
 if(g.friendship>=80)return{key:'socio',label:'socio',icon:'🤝'};
 if(g.friendship>=50)return{key:'comerciante',label:'comerciante',icon:'⚖'};
 if(g.friendship>=20)return{key:'amigo',label:'amigo',icon:'🙂'};
 if(g.friendship>-20)return{key:'neutral',label:'neutral',icon:'😐'};
 if(g.friendship>-60)return{key:'hostil',label:'hostil',icon:'😠'};
 return{key:'enemigo',label:'enemigo',icon:'⚔'}}
function relationColor(g){return{enemigo:'#ff5040',hostil:'#ff9a4a',neutral:'#d8d2c4',amigo:'#7ee787',comerciante:'#ffd76a',socio:'#6ee7ff',conquistado:'#c9a2ff'}[relationOf(g).key]||'#fff'}
function discoveredGroups(){return (S.groups||[]).filter(g=>g.discovered||g.status==='conquistado')}
function ownedCaveCount(){return 1+(S.groups||[]).filter(g=>g.status==='conquistado'||relationOf(g).key==='socio').length}
function makeMission(R){const res=['comida','madera','piedra','agua'][Math.floor(R()*4)];
 return{res,amount:20+Math.floor(R()*26),rewardRes:['piedra','madera','comida','conocimiento'][Math.floor(R()*4)],reward:12+Math.floor(R()*22)}}
function makeGroup(R,baseHorizon,existing,mountains,idx){
 for(let tries=0;tries<240;tries++){
  const a=R()*6.283,dist=105+R()*185,x=Math.cos(a)*dist,y=Math.sin(a)*dist;
  if(Math.abs(x)>292||Math.abs(y)>292)continue;
  const rx=(x-165)/42,ry=y/340;if(rx*rx+ry*ry<1.12)continue; // no en el agua
  if(mountains.some(mt=>Math.hypot(x-mt.x,y-mt.y)<mt.r+18))continue; // donde cuadre: llano junto a la cueva
  if(Math.hypot(x,y)<92)continue;
  if(existing.some(g=>Math.hypot(g.x-x,g.y-y)<72))continue;
  const ahead=R()<.45?1:0; // relación con tu horizonte: igual o +1, nunca más
  const horizon=Math.min(HORIZONS.length-1,baseHorizon+ahead);
  const pop=14+Math.floor(R()*21),friendship=Math.round(-85+R()*150);
  const maxhp=420+pop*16+horizon*90;
  const used=new Set(existing.map(g=>g.name));let gname=GROUP_NAMES[(idx+Math.floor(R()*5))%GROUP_NAMES.length];for(let k=0;k<GROUP_NAMES.length&&used.has(gname);k++)gname=GROUP_NAMES[(idx+k)%GROUP_NAMES.length];
  return{id:'g'+Math.random().toString(36).slice(2,9),name:gname,x,y,pop,horizon,ahead,friendship,
   caveHp:maxhp,caveMaxhp:maxhp,status:'libre',discovered:false,credited:false,mission:makeMission(R),tradeCd:0,attackCd:0,raidCd:90+R()*160,warnCd:0,type:'cueva'};
 }
 return null}
function spawnGroups(n){const made=[];for(let i=0;i<n;i++){const g=makeGroup(Math.random,S.horizon,S.groups,S.mountains,S.groups.length+i);
  if(g){S.groups.push(g);made.push(g)}}return made}
function checkSedentary(){
 if(S.sedentary||S.population<150)return false;
 S.sedentary=true;S.cave.type='ayuntamiento';S.housing+=60;
 for(const g of S.groups)if(g.status==='conquistado'||relationOf(g).key==='socio')g.type='ayuntamiento';
 log('🏛 ¡SEDENTARISMO! La población llega a '+Math.floor(S.population)+' (150): todas vuestras cuevas se transforman en AYUNTAMIENTOS y se desbloquea construir VIVIENDAS.');
 return true}
function addPopulation(n,why){if(!n)return;S.population=Math.max(alive().length,S.population+n);
 if(why)log('👥 Población '+Math.floor(S.population)+'/150 para sedentarismo · '+why);checkSedentary()}
function advanceHorizon(){
 if(S.horizon>=HORIZONS.length-1){S.caveCredits=Math.min(5,S.caveCredits);return}
 S.horizon++;S.caveCredits=Math.max(0,S.caveCredits-5);S.knowledge+=10;
 for(const g of S.groups){if(g.status==='conquistado')continue;
  g.horizon=Math.min(HORIZONS.length-1,Math.max(g.horizon,S.horizon+(g.ahead?1:0))); // nunca más de +1 sobre ti
  g.caveMaxhp=420+g.pop*16+g.horizon*90;g.caveHp=Math.min(g.caveMaxhp,g.caveHp+120)}
 const nuevos=spawnGroups(5);
 log('🌅 ¡CAMBIO DE HORIZONTE CULTURAL: '+currentHorizon()+'! Cinco cuevas conquistadas o socias lo han hecho posible. Nuevos grupos llegan al territorio ('+nuevos.length+'), como mucho un horizonte por delante de ti. +10 🧠.')}
function gainCaveCredit(g,how){
 if(g.credited)return;g.credited=true;S.caveCredits++;S.housing+=30;if(S.sedentary)g.type='ayuntamiento';
 const joined=how==='conquista'?Math.max(6,Math.round(g.pop*.65)):g.pop;
 addPopulation(joined,(how==='conquista'?'supervivientes de ':'población socia de ')+g.name+' se suma (+'+joined+'). Cuevas para el próximo horizonte: '+S.caveCredits+'/5.');
 log('🕳 Cueva '+(how==='conquista'?'conquistada y ocupada':'socia')+': '+g.name+' · '+S.caveCredits+'/5 para cambiar de horizonte cultural ('+currentHorizon()+(S.horizon<HORIZONS.length-1?' → '+horizonName(S.horizon+1):'')+').');
 if(S.caveCredits>=5)advanceHorizon()}
function changeFriendship(g,delta,why){
 const before=relationOf(g).key;g.friendship=Math.max(-100,Math.min(100,g.friendship+delta));
 const after=relationOf(g);
 if(why)log(after.icon+' '+g.name+': amistad '+Math.round(g.friendship)+' ('+after.label+') · '+why);
 if(before!=='socio'&&after.key==='socio'&&g.status!=='conquistado')gainCaveCredit(g,'socio');
 return after}
function fmtNum(v){v=Math.floor(v);return v>=1000?(v/1000).toFixed(v>=10000?0:1).replace('.',',')+'k':String(v)}
function visibleResources(){const r=S.res,t=S.tech;
 const defs=[['comida','🍖','com',1],['agua','💧','agu',1],['madera','🪵','mad',1],['piedra','🪨','pie',1],
  ['oro','🟡','Au',r.oro>0||t.has('cobre')],['plata','⚪','Ag',r.plata>0],
  ['hierro','🔩','Fe',r.hierro>0||t.has('cobre')],['carbon','⚫','C',r.carbon>0||t.has('cobre')],
  ['bronce','🟠','Br',r.bronce>0||t.has('bronce')],
  ['arcilla','🏺','arc',r.arcilla>0||t.has('ceramica')],['arena','🏖','are',r.arena>0||t.has('aldea')],
  ['perlas','🦪','per',r.perlas>0],['conchas','🐚','con',r.conchas>0],['juncos','🌾','jun',r.juncos>0]];
 return `<span title="población / sedentarismo a 150">👥pob ${Math.floor(S.population)}/150</span><span title="horizonte cultural">🌅${currentHorizon()}</span><span title="cuevas conquistadas o socias para el próximo horizonte">🕳${S.caveCredits}/5</span>`+defs.filter(d=>d[3]).map(d=>`<span title="${d[0]}">${d[1]}${d[2]} ${fmtNum(r[d[0]]||0)}</span>`).join('')
  +`<span title="fuego">🔥fue ${Math.round(S.fire)}%</span><span title="conocimiento">🧠sab ${S.knowledge.toFixed(1)}</span>`}
function costText(cost){const ab={madera:'🪵mad',piedra:'🪨pie',arcilla:'🏺arc',carbon:'⚫C',bronce:'🟠Br',comida:'🍖com',agua:'💧agu'};
 const e=Object.entries(cost||{});return e.length?e.map(([k,v])=>(ab[k]||k)+' '+v).join(' · '):'sin coste'}
function canAfford(cost){return Object.entries(cost||{}).every(([k,v])=>(S.res[k]||0)>=v)}
const ATTRS=[['fuerza','💪 Fuerza','daño cuerpo a cuerpo'],['agilidad','🦶 Agilidad','velocidad y bloqueo'],['resistencia','❤ Resistencia','salud máxima'],['percepcion','👁 Percepción','exploración y recolección'],['carisma','🗣 Carisma','cuidados y clan']];
const EQUIP={
 arma:{label:'Arma',items:{punos:{icon:'👊',name:'Puños',atk:0,cost:{}},hacha_piedra:{icon:'🪓',name:'Hacha de piedra',atk:6,req:'hacha',craft:true,cost:{piedra:5,madera:2}},lanza:{icon:'🔱',name:'Lanza',atk:9,req:'trampas',cost:{madera:12,piedra:6}},espada_bronce:{icon:'🗡',name:'Espada de bronce',atk:16,req:'bronce',cost:{bronce:15,madera:5}}}},
 armadura:{label:'Armadura',items:{ninguna:{icon:'🧥',name:'Sin armadura',def:0,cost:{}},pieles:{icon:'🦌',name:'Armadura de pieles',def:3,cost:{comida:10,madera:5}},cuero:{icon:'🥋',name:'Cuero reforzado',def:6,req:'ceramica',cost:{madera:15,comida:15}},bronce:{icon:'🛡',name:'Coraza de bronce',def:11,req:'bronce',cost:{bronce:20}}}},
 escudo:{label:'Escudo',items:{ninguno:{icon:'✋',name:'Sin escudo',def:0,block:0,cost:{}},madera:{icon:'🪵',name:'Escudo de madera',def:4,block:.15,cost:{madera:18}},bronce:{icon:'🛡',name:'Escudo de bronce',def:8,block:.25,req:'bronce',cost:{bronce:15,madera:8}}}},
 arco:{label:'Arco',items:{ninguno:{icon:'—',name:'Sin arco',atk:0,range:0,cost:{}},simple:{icon:'🏹',name:'Arco simple',atk:8,range:26,req:'arco',cost:{madera:15}},compuesto:{icon:'🏹',name:'Arco compuesto',atk:13,range:34,req:'bronce',cost:{madera:25,bronce:5}}}},
 baston:{label:'Bastón',items:{ninguno:{icon:'—',name:'Sin bastón',atk:0,range:0,cost:{}},chaman:{icon:'🪄',name:'Bastón de chamán',atk:5,range:20,cost:{madera:12,piedra:3}},anciano:{icon:'🦯',name:'Bastón del anciano',atk:8,range:24,req:'ceramica',cost:{madera:20,arcilla:10}}}}
};
const SKILL_BY_JOB={'recolector/a':'Recolección','leñador/a':'Tala','cantero/a':'Cantería','cazador/a':'Caza','pescador/a':'Pesca','aguador/a':'Aguada','cuidador/a':'Cuidados','explorador/a':'Exploración','defensor/a':'Defensa','artesano/a':'Artesanía','sin rol':'Supervivencia'};
let S=null,raf=0,last=0,drag=null,cardMemberId=null,cardRenderAt=0;
let keysDown=new Set(),edgePointer=null,spaceDown=false,activePointers=new Set(); // cámara: bordes/teclado/arrastre
function rng(seed){let a=seed;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function member(name,role,sex,age,x,y){const job=role==='bebé'?'sin rol':role.startsWith('ancian')?'cuidador/a':role==='hombre adulto'?'cazador/a':role==='mujer'?'recolector/a':'sin rol';
 const seed=[...name].reduce((a,c)=>a+c.charCodeAt(0),0),adult=age>=16&&age<60;
 const attrs={fuerza:adult?5+(seed%3):age<13?2:3,agilidad:adult?5+(seed%4):age<13?6:3,resistencia:adult?5+((seed>>2)%3):3,percepcion:4+(seed%4),carisma:4+((seed>>3)%4)};
 return{id:Math.random().toString(36).slice(2),name,role,job,sex,age,x,y,tx:x,ty:y,hp:100,maxhp:role==='bebé'?40:100,order:'descansar',target:null,work:0,state:'idle',sick:0,path:[],face:1,buildPoint:null,bag:{},satiety:100,thirst:100,returning:null,resumeOrder:null,needWarn:0,deadLogged:false,inside:false,sheltering:false,preRefugeOrder:null,attrs,attrPoints:role==='bebé'?0:5,xp:0,level:1,equip:{arma:'punos',armadura:'ninguna',escudo:'ninguno',arco:'ninguno',baston:'ninguno'},combatCd:0,atkAnim:0,swim:false,drownWarn:0,escapingWater:false,model:Math.floor(Math.random()*10)}}
const BAG_CAP=100; // unidades por bolsa
function bagLoad(m){return Object.values(m.bag||{}).reduce((a,b)=>a+b,0)}
function bagText(m){const e=Object.entries(m.bag||{}).filter(([,v])=>v>0);return e.length?e.map(([k,v])=>k+' '+Math.round(v)).join(', '):'vacía'}
function addToBag(m,res,amt){const room=Math.max(0,BAG_CAP-bagLoad(m));const put=Math.min(room,amt);
 if(put>0)m.bag[res]=(m.bag[res]||0)+put;return put}
function newState(biome){
 const R=rng(biome.length*7919+8000),info=BIOME_INFO[biome]||BIOME_INFO.bosque;
 const members=[
  member('Aia','mujer','F',26,-9,16),member('Mara','mujer','F',31,-5,19),member('Nia','mujer','F',22,5,19),member('Sela','mujer','F',19,9,16),
  member('Orun','anciano','M',68,-11,12),member('Ima','anciana','F',64,5,17),
  member('Karg','hombre adulto','M',30,-3,22),member('Dun','hombre adulto','M',27,3,22),
  member('Bebé','bebé','F',1,8,19),member('Tilo','niño','M',9,-2,14),member('Luma','niña','F',8,2,14)];
 try{const saved=JSON.parse(localStorage.getItem('clan8000-members')||'[]');members.forEach((m,i)=>{if(saved[i]){if(saved[i].name)m.name=saved[i].name;if(saved[i].job)m.job=saved[i].job;if(saved[i].attrs)m.attrs={...m.attrs,...saved[i].attrs};if(saved[i].equip)m.equip={...m.equip,...saved[i].equip};if(Number.isFinite(saved[i].attrPoints))m.attrPoints=saved[i].attrPoints;if(Number.isFinite(saved[i].xp))m.xp=saved[i].xp;if(Number.isFinite(saved[i].level))m.level=saved[i].level;if(saved[i].swim)m.swim=true;if(Number.isInteger(saved[i].model))m.model=Math.max(0,Math.min(9,saved[i].model))}})}catch(e){}
 const nodes=[];
 // Bosques densos: manchas de masa arbórea, no árboles sueltos del tamaño del muñeco
 const clusters=26;
 for(let c=0;c<clusters;c++){const cx=(R()-.5)*520,cy=(R()-.5)*520;if(Math.hypot(cx,cy)<42)continue;
  const n=Math.round((14+R()*26)*info.tree);
  for(let i=0;i<n;i++){const x=cx+(R()-.5)*90,y=cy+(R()-.5)*90;if(Math.hypot(x,y)<30)continue;
   const h=8+R()*14;const wood=h<12?100:h<17?150:200;nodes.push({kind:'arbol',x,y,h,copa:5+R()*9,hp:wood,maxhp:wood,yield:wood,wood,respawn:0,built:false});}}
 for(let i=0;i<70;i++){const x=(R()-.5)*560,y=(R()-.5)*560;if(Math.hypot(x,y)<24)continue;
  const copa=2+R()*3,stone=Math.round(copa*22);nodes.push({kind:'roca',x,y,h:1+R()*2.5,copa,hp:stone,maxhp:stone,yield:stone,respawn:0});}
 for(let i=0;i<90;i++){const x=(R()-.5)*560,y=(R()-.5)*560;if(Math.hypot(x,y)<20)continue;
  nodes.push({kind:'arbusto',x,y,h:1,copa:2+R()*2,hp:50,maxhp:50,yield:50,wood:50,respawn:0});}
 // Cordilleras impracticables con puertos: no se atraviesan, se rodean o se abre camino
 const mountains=[];
 const range=(x0,y0,x1,y1,n,gapAt)=>{for(let i=0;i<n;i++){if(i===gapAt)continue;const t=n===1?0:i/(n-1);
  mountains.push({x:x0+(x1-x0)*t+(R()-.5)*14,y:y0+(y1-y0)*t+(R()-.5)*14,r:24+R()*15,h:55+R()*70})}};
 range(-165,-250,-135,250,11,7);       // cordillera oeste con puerto
 range(-60,-235,230,-205,8,3);          // sierra norte con puerto
 range(235,60,265,270,6,-1);            // macizo sureste
 range(-250,215,-40,245,6,4);           // sierra suroeste
 for(let i=nodes.length-1;i>=0;i--)if(mountains.some(mt=>Math.hypot(nodes[i].x-mt.x,nodes[i].y-mt.y)<mt.r*.9))nodes.splice(i,1);
 // río/lago fijo al este, fauna hostil
 for(let i=0;i<18;i++){const size=i%5===0?'grande':i%3===0?'pequeno':'mediano';
  nodes.push({kind:'animal',size,x:70+R()*240,y:(R()-.5)*440,h:size==='grande'?2.7:size==='pequeno'?.85:1.6,copa:size==='grande'?4.5:size==='pequeno'?1.6:3,hp:size==='grande'?110:size==='pequeno'?26:55,maxhp:size==='grande'?110:size==='pequeno'?26:55,yield:size==='grande'?30:size==='pequeno'?7:15,respawn:0,vx:0,vy:0});}
 for(let i=nodes.length-1;i>=0;i--)if(nodes[i].kind==='animal'&&mountains.some(mt=>Math.hypot(nodes[i].x-mt.x,nodes[i].y-mt.y)<mt.r+3))nodes.splice(i,1);
 // Sin árboles/nodos terrestres en el agua; rastros minerales, canteras, arcilla/arena y recursos del agua
 const inWater=(x,y)=>{const rx=(x-165)/42,ry=y/340;return rx*rx+ry*ry<1};
 for(let i=nodes.length-1;i>=0;i--)if(inWater(nodes[i].x,nodes[i].y))nodes.splice(i,1);
 const MINERALS=['oro','plata','hierro','carbon','bronce'];
 for(let i=0;i<42;i++){const x=(R()-.5)*560,y=(R()-.5)*560;if(Math.hypot(x,y)<28||inWater(x,y))continue;
  const mineral=MINERALS[i%MINERALS.length],amt=30+Math.round(R()*90);
  nodes.push({kind:'mineral',mineral,x,y,h:1,copa:2.4,hp:amt,maxhp:amt,yield:amt,respawn:0});}
 for(const mt of mountains){ // cantera en la falda: casi infinita, mineral según macizo
  const a=R()*6.283,x=mt.x+Math.cos(a)*mt.r*.95,y=mt.y+Math.sin(a)*mt.r*.95;
  if(inWater(x,y))continue;const mineral=MINERALS[Math.floor(R()*MINERALS.length)];
  nodes.push({kind:'cantera',mineral,x,y,h:4,copa:7,hp:99999,maxhp:99999,yield:99999,respawn:0});}
 for(let i=0;i<34;i++){const side=R()<.5?-1:1,y=(R()-.5)*560,x=165+side*(40+R()*14);
  nodes.push({kind:i%2?'arcilla':'arena',x,y,h:.7,copa:3,hp:160,maxhp:160,yield:160,respawn:0});}
 const WATERRES=['perlas','conchas','juncos','peces'];
 for(let i=0;i<38;i++){const y=(R()-.5)*600,x=165+(R()-.5)*52;
  nodes.push({kind:'agua_recurso',subtype:WATERRES[i%4],x,y,h:.5,copa:3,hp:90,maxhp:90,yield:90,respawn:0});}
 members[8].inside=true; // el bebé vive junto al fuego, dentro
 const groups=[];for(let i=0;i<10;i++){const g=makeGroup(R,0,groups,mountains,i);if(g)groups.push(g)} // otros grupos: Paleolítico o Neolítico (+1 máx.), donde cuadre
 return{biome,info,members,nodes,mountains,hostiles:[],pathsBuilt:[],clanName:(localStorage.getItem('clan8000-name')||'Clan de la Cueva'),cave:{hp:1200,maxhp:1200,resistance:35,capacity:30,type:'cueva'},horizon:0,caveCredits:0,population:members.length,sedentary:false,groups,birthTimer:0,refuge:false,raidTimer:210,weather:{kind:'normal',until:0,next:170,timer:0,x:0,y:0},selected:new Set([members[6].id]),res:{comida:60,agua:50,madera:40,piedra:10,oro:0,plata:0,hierro:0,carbon:0,bronce:0,arcilla:0,arena:0,perlas:0,conchas:0,juncos:0},fire:100,knowledge:2,tech:new Set(['fuego']),time:0,season:0,year:1,auto:false,speed:1,over:false,log:['El Gran Ancestro observa. Ordena al clan.'],cam:{x:0,y:24,scale:3.4},buildings:[],fireTimer:0,consumeTimer:0,explored:new Set(),mapZoom:'local',revealTimer:0,buildCat:null,ordersOpen:false,housing:30,buildPlacement:null};
}
function seasonName(){return['Primavera','Verano','Otoño','Invierno'][((S.season%4)+4)%4]}
const FOG_CELL=8; // m por celda explorada
function reveal(x,y,r){const c=FOG_CELL;for(let gx=Math.floor((x-r)/c);gx<=Math.floor((x+r)/c);gx++)for(let gy=Math.floor((y-r)/c);gy<=Math.floor((y+r)/c);gy++){const cx=gx*c+c/2,cy=gy*c+c/2;if(Math.hypot(cx-x,cy-y)<=r)S.explored.add(gx+','+gy)}}
function revealClan(){if(!S)return;reveal(0,0,62);for(const m of S.members)if(m.hp>0)reveal(m.x,m.y,m.age<13?30:42)}
function isExplored(x,y){return S.explored.has(Math.floor(x/FOG_CELL)+','+Math.floor(y/FOG_CELL))}
function isWater(x,y){const rx=(x-165)/42,ry=y/340;return rx*rx+ry*ry<1}
function terrainAlt(x,y){let alt={fluvial:38,bosque:120,arida:420,tundra:60}[S.biome]||80;
 for(const mt of S.mountains){const d=Math.hypot(x-mt.x,y-mt.y);if(d<mt.r*1.6)alt=Math.max(alt,alt+mt.h*9*(1-d/(mt.r*1.6)))}
 if(isWater(x,y))alt-=4;return Math.round(alt)}
function waterDepth(x,y){if(!isWater(x,y))return 0;const rx=(x-165)/42,ry=y/340;const edge=Math.max(0,1-rx*rx-ry*ry);return 2.5*Math.min(1,edge*1.35)} // metros; centro ≈2,5 m, orilla <0,50 m vadeable
function canSwim(m){return !!(m&&m.swim)}
function whoFor(m){return{kind:'humano',swim:canSwim(m)}}
function nearestShore(x,y){let best=null,bd=1e18;
 for(let r=2;r<180;r+=2)for(let a=0;a<36;a++){const nx=x+Math.cos(a/36*6.283)*r,ny=y+Math.sin(a/36*6.283)*r;
  if(waterDepth(nx,ny)<.5&&!isBlocked(nx,ny,{kind:'humano'})){const d=r;if(d<bd){bd=d;best={x:nx,y:ny}}}}
 return best||{x:0,y:16}}
function windInfo(){const base={normal:8,sequia:12,lluvia:22,inundacion:26,nieve:18,frio:24,viento:42,huracan:105,tornado:80,tsunami:35}[S.weather.kind]||8;
 const dirs=['N','NE','E','SE','S','SO','O','NO'];return{kmh:base+Math.round(Math.abs(Math.sin(S.time*.05))*7),dir:dirs[((Math.floor(S.time/47)%8)+8)%8]}}
function caregiver(){return alive().find(m=>m.job==='cuidador/a'&&m.age>=13&&((m.inside||m.sheltering)||(Math.hypot(m.x-8,m.y-19)<28&&m.order==='descansar'&&!m.returning)))}
function log(m){S.log.unshift(m);S.log=S.log.slice(0,6);renderHUD()}
function alive(){return S.members.filter(m=>m.hp>0)}
const CAVE_CAP=30; // la cueva solo puede tener 30 miembros dentro
function insideMembers(){return alive().filter(m=>m.inside)}
function shelteringMembers(){return alive().filter(m=>m.inside||m.sheltering)}
function caveDefenseDps(){const n=insideMembers().filter(m=>m.role!=='bebé').length;return 3*n} // daño x miembros dentro
function isSheltered(m){return !!(m.inside||m.sheltering)}
function checkEnd(){
 const a=alive();if(S.over)return;
 const adults=a.filter(m=>m.age>=16),adultMen=a.filter(m=>m.sex==='M'&&m.age>=16&&m.age<60);
 let why='';
 if(S.cave.hp<=0)why='La cueva ha sido destruida: el clan pierde su hogar y su fuego.';
 else if(!a.length)why='El clan ha muerto. La cueva queda en silencio.';
 else if(a.length===1)why='Solo queda un miembro del clan: no puede prosperar en solitario.';
 else if(!adults.length)why='Solo quedan niños vivos: sin adultos, el clan se apaga.';
 else if(!adultMen.length)why='Sin un hombre adulto vivo, el clan no puede prosperar ni defender el hogar (regla de esta fase).';
 if(why){S.over=true;log('☠ '+why);showEnd(why)}
}
function showEnd(why){const e=$('#clan-end');if(e){e.style.display='flex';$('#clan-end-msg').textContent=why}}
function nearestNode(kind,x,y){let best=null,bd=1e9;for(const n of S.nodes){if(n.kind!==kind||n.hp<=0||!isExplored(n.x,n.y))continue;const d=Math.hypot(n.x-x,n.y-y);if(d<bd){bd=d;best=n}}return best}
// Agua desde la orilla: el destino es tierra firme junto al río, sin pegarse ni meterse en el agua.
const WATER_WORK_R=5; // radio razonable (m) para empezar a coger agua/pescar/recoger en la orilla
function riverBankPoint(m,nearY){ // orilla seca descubierta más cercana a m, cerca de la altura pedida
 let best=null,bs=1e18;
 for(let yy=-320;yy<=320;yy+=8){
  const edge=42*Math.sqrt(Math.max(0,1-(yy/340)*(yy/340)));
  for(const side of[-1,1]){
   const wx=165+side*edge,x=165+side*(edge+4),y=yy;
   if(isWater(x,y)||isBlocked(x,y,{kind:'humano'}))continue;
   if(!isExplored(x,y)&&!isExplored(wx,y))continue; // nadie conoce la orilla dentro de la niebla
   const score=Math.hypot(x-m.x,y-m.y)+Math.abs(y-(nearY??m.y))*.35;
   if(score<bs){bs=score;best={x,y,wx,wy:y,kind:'rio',hp:999}}
  }
 }
 return best;
}
function bankPointNear(x,y,fromX,fromY){ // tierra firme junto a un recurso del agua, del lado de quien viene
 for(const exploredOnly of[true,false]){
  let best=null,bs=1e18;
  for(let r=3;r<=56;r+=1.5)for(let a=0;a<40;a++){
   const nx=x+Math.cos(a/40*6.283)*r,ny=y+Math.sin(a/40*6.283)*r;
   if(isWater(nx,ny)||isBlocked(nx,ny,{kind:'humano'}))continue;
   if(exploredOnly&&!isExplored(nx,ny))continue;
   const score=r*2+Math.hypot(nx-fromX,ny-fromY)*.35; // orilla seca más cercana al recurso, del lado de quien viene
   if(score<bs){bs=score;best={x:nx,y:ny}}
  }
  if(best)return best;
 }
 return null;
}
function orderTarget(order,m){
 if(order==='explorar'){ // rumbo a lo desconocido: borde de niebla más cercano en una dirección
  for(let r=70;r<=300;r+=35)for(let k=0;k<16;k++){const a=k/16*6.283+(m.id.charCodeAt(0)%7);
   const x=Math.max(-300,Math.min(300,m.x+Math.cos(a)*r)),y=Math.max(-300,Math.min(300,m.y+Math.sin(a)*r));
   if(!isExplored(x,y)&&!isBlocked(x,y))return{x,y,kind:'explorar',hp:999}}
  return{x:0,y:15,kind:'cueva',hp:999}}
 if(order==='madera')return (S.tech.has('hacha')&&hasAxe(m))?(nearestNode('arbol',m.x,m.y)||nearestNode('arbusto',m.x,m.y)):(nearestNode('arbusto',m.x,m.y)||nearestNode('arbol',m.x,m.y)); // sin hacha equipada: arbustos pequeños a mano, sin material
 if(order==='piedra'||order==='cobre')return nearestNode('roca',m.x,m.y)||nearestNode('cantera',m.x,m.y);
 if(order==='mineral')return nearestNode('mineral',m.x,m.y)||nearestNode('cantera',m.x,m.y);
 if(order==='arcilla')return nearestNode('arcilla',m.x,m.y);
 if(order==='arena')return nearestNode('arena',m.x,m.y);
 if(order==='orilla')return nearestNode('agua_recurso',m.x,m.y);
 if(order==='alimentos'||order==='cultivar')return nearestNode('arbusto',m.x,m.y);
 if(order==='cazar'||order==='trampas'||order==='domesticar')return nearestNode('animal',m.x,m.y);
 if(order==='atacar'){let best=null,bd=1e9;for(const f of S.hostiles){if(f.hp<=0)continue;const d=Math.hypot(f.x-m.x,f.y-m.y);if(d<bd){bd=d;best=f}}
  return best||nearestNode('animal',m.x,m.y)}
 if(order==='agua'||order==='pescar')return riverBankPoint(m,m.y); // orilla seca descubierta, sin meterse en el río
 if(order==='camino')return{x:m.x+30,y:m.y,kind:'camino',hp:999};
 return{x:0,y:15,kind:'cueva',hp:999};
}

// --- Colisiones y pathfinding A* (montañas/río/cueva impracticables) ---
const GRID=4,BOUND=320;
function onBuiltPath(x,y){return S.pathsBuilt.some(p=>Math.hypot(p.x-x,p.y-y)<5)}
function pathSpeedAt(x,y){ // camino +20%, empedrado/puente +30%
 let bonus=1;
 for(const p of S.pathsBuilt){if(Math.hypot(p.x-x,p.y-y)<5){
  if(p.kind==='camino_piedra'||p.kind==='puente')return 1.30;
  bonus=1.20}}
 return bonus}
// who: {kind:'humano'} | {kind:'animal',size:'pequeno'|'mediano'|'grande'} | {kind:'fiera',size:...}
// Agua: solo se vadea con profundidad <0,50 m; animales pequeños no entran nunca.
// Montañas: base visual completa impracticable (salvo camino/puente construido).
function isBlocked(x,y,who){
 if(Math.abs(x)>BOUND||Math.abs(y)>BOUND)return true;
 if(onBuiltPath(x,y))return false;
 for(const mt of S.mountains)if(Math.hypot(x-mt.x,y-mt.y)<mt.r+1.2)return true;
 if(isWater(x,y)){
  if(who&&(who.kind==='animal'||who.kind==='fiera')&&who.size==='pequeno')return true;
  if(waterDepth(x,y)>=.5&&!(who&&who.kind==='humano'&&who.swim))return true; // >50 cm: solo nadando
 }
 if(Math.hypot(x,y-2)<8.5&&y<10)return true; // roca de la cueva, entrada al sur
 return false;
}
function nearestFree(x,y,who){if(!isBlocked(x,y,who))return{x,y};
 for(let r=2;r<110;r+=2)for(let a=0;a<24;a++){const nx=x+Math.cos(a/24*6.283)*r,ny=y+Math.sin(a/24*6.283)*r;if(!isBlocked(nx,ny,who))return{x:nx,y:ny}}
 return{x:0,y:16};}
function lineFree(x0,y0,x1,y1,who){const d=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.ceil(d/1));
 for(let i=1;i<n;i++)if(isBlocked(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,who))return false;return true}
function findPath(sx,sy,tx,ty,who){
 const goal=nearestFree(tx,ty,who),start=nearestFree(sx,sy,who);
 if(lineFree(sx,sy,goal.x,goal.y,who))return[goal];
 const key=(x,y)=>x+','+y,open=new Map(),came=new Map(),gs=new Map();
 const gx=Math.round(goal.x/GRID),gy=Math.round(goal.y/GRID);
 const h=(x,y)=>Math.hypot(x-gx,y-gy);
 let cur={x:Math.round(start.x/GRID),y:Math.round(start.y/GRID)};
 gs.set(key(cur.x,cur.y),0);open.set(key(cur.x,cur.y),cur);
 let found=null,iter=0;
 while(open.size&&iter++<14000){
  let best=null,bf=1e18;
  for(const n of open.values()){const f=(gs.get(key(n.x,n.y))||0)+h(n.x,n.y);if(f<bf){bf=f;best=n}}
  cur=best;open.delete(key(cur.x,cur.y));
  if(Math.abs(cur.x-gx)<=1&&Math.abs(cur.y-gy)<=1){found=cur;break}
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const nx=cur.x+dx,ny=cur.y+dy;
   if(isBlocked(nx*GRID,ny*GRID,who))continue;
   if(dx&&dy&&(isBlocked((cur.x+dx)*GRID,cur.y*GRID,who)||isBlocked(cur.x*GRID,(cur.y+dy)*GRID,who)))continue;
   const ng=(gs.get(key(cur.x,cur.y))||0)+Math.hypot(dx,dy)/pathSpeedAt(nx*GRID,ny*GRID); // rutas por camino/empedrado
   if(ng<(gs.get(key(nx,ny))??1e18)){gs.set(key(nx,ny),ng);came.set(key(nx,ny),cur);open.set(key(nx,ny),{x:nx,y:ny})}
  }
 }
 if(!found)return null;
 const pts=[];let c=found;
 while(c){pts.unshift({x:c.x*GRID,y:c.y*GRID});c=came.get(key(c.x,c.y))}
 pts.push(goal);
 const smooth=[];let from={x:sx,y:sy};
 for(let i=0;i<pts.length;i++){if(i===pts.length-1||!lineFree(from.x,from.y,pts[i+1].x,pts[i+1].y,who)){smooth.push(pts[i]);from=pts[i]}}
 return smooth;
}
function setDestination(m,x,y){
 const who=whoFor(m);
 const goal=nearestFree(x,y,who);
 const path=findPath(m.x,m.y,goal.x,goal.y,who);
 m.tx=goal.x;m.ty=goal.y; // destino real alcanzable: nunca dentro de montaña ni agua profunda
 if(!path){m.path=[];m.state='idle';log('⛰ '+m.name+' no encuentra paso: la montaña no se atraviesa y el agua de más de 0,50 m exige saber nadar. Rodea por un puerto/vado (<0,50 m), aprende 🏊 Nadar o ordena 🛤 Camino.');return false}
 m.path=path;m.state='go';return true;
}
// --- Combate, habilidad, equipo y atributos ---
function hasAxe(m){return m.equip&&m.equip.arma==='hacha_piedra'} // talar árboles: hacha fabricada y equipada
function equipItem(m,slot){const cat=EQUIP[slot];return cat?cat.items[m.equip[slot]]||Object.values(cat.items)[0]:null}
function skillOf(m){return{name:SKILL_BY_JOB[m.job]||'Supervivencia',level:1+Math.floor((m.xp||0)/60)}}
function meleePower(m){return 4+(m.attrs.fuerza||0)*1.1+(equipItem(m,'arma')?.atk||0)+(m.age<13?-2:m.age>60?-1:0)}
function rangedPower(m){const a=equipItem(m,'arco'),b=equipItem(m,'baston');
 const best=(a&&a.atk>=(b?.atk||0))?a:b;return best&&best.atk?{atk:best.atk+(m.attrs.percepcion||0)*.5,range:best.range,icon:best.icon}:null}
function defenseOf(m){return (equipItem(m,'armadura')?.def||0)+(equipItem(m,'escudo')?.def||0)+Math.floor((m.attrs.resistencia||0)/3)}
function blockChance(m){return Math.min(.6,(equipItem(m,'escudo')?.block||0)+(m.attrs.agilidad||0)*.012)}
function gainXp(m,amt){if(!m||m.role==='bebé')return;m.xp=(m.xp||0)+amt;
 const nl=1+Math.floor(m.xp/100);if(nl>m.level){m.level=nl;m.attrPoints+=2;log('⭐ '+m.name+' sube a nivel '+nl+': +2 puntos de atributo (tarjeta del personaje).');renderCard()}}
function actionLabel(m){
 if(m.hp<=0)return'☠ muerto/a';
 if(m.inside)return'🔔 refugiado/a en la cueva';
 if(m.sheltering)return'🔔 corriendo al refugio';
 if(m.returning)return'↩ volviendo a la cueva a depositar/comer';
 if(waterDepth(m.x,m.y)>=.5)return canSwim(m)?'🏊 nadando (agua >0,50 m)':'🌊 ¡AHOGÁNDOSE! No sabe nadar';
 if(m.state==='fight')return'👊 luchando a puños/arma';
 if(m.state==='go')return'🚶 yendo a: '+m.order;
 if(m.state==='work')return'🛠 trabajando: '+m.order;
 return m.order==='descansar'?'🔥 descansando junto al fuego':'💤 en espera ('+m.order+')';
}
function giveOrder(ids,order,point,exact){
 ids.forEach(id=>{const m=S.members.find(v=>v.id===id);if(!m||m.hp<=0)return;
  if(m.role==='bebé'&&order!=='descansar'){log('👶 El bebé no puede salir: necesita cuidados en la cueva.');return}
  if(order!=='refugio'){m.inside=false;m.sheltering=false} // una orden nueva saca del refugio
  if(point&&order!=='explorar'&&order!=='descansar'&&!isExplored(point.x,point.y)){
   log('🌫 '+m.name+' no sabe qué hay en la niebla de guerra. Primero 🧭 Explorar hasta descubrirlo.');return}
  let t=(exact&&exact.hp>0)?exact:(point?nearestForOrder(order,point.x,point.y):orderTarget(order,m)); // exacto: el nodo tocado
  if(!t){log('🌫 Sin recursos descubiertos para «'+order+'»: nadie conoce lo que oculta la niebla. Ordena 🧭 Explorar.');return}
  if(order==='madera'&&t.kind==='arbol'&&!(S.tech.has('hacha')&&hasAxe(m))){
   log(S.tech.has('hacha')?'🪓 '+m.name+' no lleva hacha: fabrícala en su tarjeta por 5 piedra + 2 madera y equípala para talar árboles. A mano, arbustos pequeños (🪵50).':'🪓 Para talar árboles hace falta descubrir el Hacha de piedra (🌳 Conocimiento) y fabricarla en la tarjeta por 5 piedra + 2 madera. A mano solo arbustos pequeños: 50 madera.');return}
  if((order==='agua'||order==='pescar')&&t&&isWater(t.x,t.y)){ // tocar el río: se va a la orilla seca, no al agua
   const bp=riverBankPoint(m,t.y);
   if(!bp){log('🌫 Sin orilla descubierta para «'+order+'»: explora hasta ver el río.');return}
   t=bp;
  }
  m.order=order;m.work=0;m.buildPoint=null;m.returning=null;m.resumeOrder=null;
  m.target=t;
  const idx=ids.indexOf(id),ang=idx*2.4,off=ids.length>1?3.2:0;
  let dx=t?t.x+Math.cos(ang)*off:0,dy=t?t.y+Math.sin(ang)*off:15;
  if(order==='orilla'&&t){const bp=bankPointNear(t.x,t.y,m.x,m.y);if(bp){dx=bp.x+Math.cos(ang)*off;dy=bp.y+Math.sin(ang)*off}}
  if((order==='agua'||order==='pescar'||order==='orilla')&&isWater(dx,dy)){dx=t.x;dy=t.y; // el reparto entre varios no los mete en el agua
   if(order==='orilla'){const bp=bankPointNear(t.x,t.y,m.x,m.y);if(bp){dx=bp.x;dy=bp.y}}}
  if(order==='camino'&&point){m.buildPoint={x:point.x,y:point.y};const f=nearestFree(point.x,point.y);dx=f.x;dy=f.y}
  if(order==='atacar'&&t){dx=t.x;dy=t.y}
  if(t&&(t.kind==='arbol'||t.kind==='roca'||t.kind==='arbusto')){const d=Math.hypot(dx-m.x,dy-m.y)||1;dx-= (dx-m.x)/d*1.6;dy-=(dy-m.y)/d*1.6}
  setDestination(m,dx,dy);
  if((m.age<13)&&order!=='descansar')log('⚠ '+m.name+' sale solo/a: el bosque es hostil para un niño.');
 });
 renderHUD();
}
function nearestForOrder(order,x,y){
 if(order==='agua'||order==='pescar')return{x,y,kind:'rio',hp:999}; // giveOrder lo pasa a la orilla seca
 if(order==='madera')return S.tech.has('hacha')?(nearestNode('arbol',x,y)||nearestNode('arbusto',x,y)):(nearestNode('arbusto',x,y)||nearestNode('arbol',x,y));
 const kind={madera:'arbol',piedra:'roca',cobre:'cantera',mineral:'mineral',alimentos:'arbusto',arcilla:'arcilla',arena:'arena',orilla:'agua_recurso',cultivar:'arbusto',cazar:'animal',trampas:'animal',domesticar:'animal'}[order];
 if(!kind)return{x,y,kind:'punto',hp:999};
 return nearestNode(kind,x,y)||(order==='mineral'?nearestNode('cantera',x,y):null);
}
function consumeFromBag(m){
 // Bolsa compartida (100 entre agua, comida y material): puede comer/beber de lo que lleva,
 // y eso reduce su carga y lo que depositará en la cueva.
 let ate=0,drank=0;
 if(m.satiety<55&&(m.bag.comida||0)>=1){const want=Math.min(Math.ceil((100-m.satiety)/20),Math.floor(m.bag.comida));
  ate=want;m.bag.comida-=want;if(m.bag.comida<=0)delete m.bag.comida;m.satiety=Math.min(100,m.satiety+want*20)}
 if(m.thirst<55&&(m.bag.agua||0)>=1){const want=Math.min(Math.ceil((100-m.thirst)/20),Math.floor(m.bag.agua));
  drank=want;m.bag.agua-=want;if(m.bag.agua<=0)delete m.bag.agua;m.thirst=Math.min(100,m.thirst+want*20)}
 if(ate||drank)log('🎒 '+m.name+' consume de su bolsa: '+(ate?ate+' comida ':'')+(drank?drank+' agua':'')+'. Carga ahora '+Math.round(bagLoad(m))+'/'+BAG_CAP+' (depositará menos).');
 return ate+drank>0;
}
function goCave(m,why){
 if(m.returning||m.hp<=0)return;
 m.resumeOrder=(m.order&&m.order!=='descansar')?m.order:null;
 m.returning=why;m.work=0;
 const i=S.members.indexOf(m),ang=i/11*6.283;
 setDestination(m,Math.cos(ang)*7,15+Math.sin(ang)*4);
 log('🎒 '+m.name+' vuelve a la cueva '+(why==='bolsa'?'con la bolsa llena ('+Math.round(bagLoad(m))+'/'+BAG_CAP+') a depositar':why==='sed'?'a beber':why==='hambre'?'a comer':'a comer, beber y depositar')+'.');
}
function caveStop(m){
 consumeFromBag(m); // primero come/bebe de su bolsa: reduce carga y depósito
 // Depositar bolsa en el almacén de la cueva
 const load=bagLoad(m);let dep='';
 if(load>0){dep=bagText(m);for(const[k,v]of Object.entries(m.bag))S.res[k]=(S.res[k]||0)+v;m.bag={}}
 // Comer y beber del almacén: 1 unidad restaura 20 puntos
 let ate=0,drank=0;
 if(m.satiety<92){const want=Math.ceil((100-m.satiety)/20);ate=Math.min(want,Math.floor(S.res.comida));S.res.comida-=ate;m.satiety=Math.min(100,m.satiety+ate*20)}
 if(m.thirst<92){const want=Math.ceil((100-m.thirst)/20);drank=Math.min(want,Math.floor(S.res.agua));S.res.agua-=drank;m.thirst=Math.min(100,m.thirst+drank*20)}
 if(dep)log('📦 '+m.name+' deposita en la cueva: '+dep+'. Almacén 🍖'+Math.floor(S.res.comida)+' 💧'+Math.floor(S.res.agua)+' 🪵'+Math.floor(S.res.madera)+' 🪨'+Math.floor(S.res.piedra)+'.');
 if(ate||drank)log('🍖 '+m.name+' consume en la cueva: '+(ate?ate+' comida ':'')+(drank?drank+' agua':'')+'.');
 if(m.satiety<35&&S.res.comida<1)log('⚠ '+m.name+' sigue con hambre: no hay comida en la cueva. ¡A cazar/recolectar o morirá!');
 if(m.thirst<35&&S.res.agua<1)log('⚠ '+m.name+' sigue con sed: no hay agua en la cueva. ¡A por agua o morirá!');
 const resume=m.resumeOrder;m.returning=null;m.resumeOrder=null;
 if(S.refuge&&(m.inside||m.sheltering)){m.inside=true;m.sheltering=false;m.order='refugio';m.state='idle';m.path=[];renderHUD();return}
 if(resume&&m.hp>0&&(m.satiety>=25||resume==='alimentos'||resume==='cazar'||resume==='pescar')&&(m.thirst>=25||resume==='agua'))giveOrder([m.id],resume);
 else{m.order='descansar';m.state='idle';m.path=[]}
 renderHUD();
}
function enterCave(m){
 const inside=insideMembers().filter(x=>x.id!==m.id).length;
 if(inside>=CAVE_CAP){m.sheltering=false;m.inside=false;m.order='descansar';m.state='idle';
  log('🔔 La cueva está llena ('+CAVE_CAP+'/'+CAVE_CAP+'): '+m.name+' no cabe y queda fuera.');return false}
 m.inside=true;m.sheltering=false;m.order='refugio';m.state='idle';m.path=[];m.returning=null;
 const i=insideMembers().length-1;m.x=-6+(i%6)*2.4;m.y=13+Math.floor(i/6)*2.2;
 if(m.role==='bebé'){m.x=8;m.y=19}
 return true;
}
window.clanRefuge=()=>{
 if(!S||S.over)return;
 if(!S.refuge){
  S.refuge=true;
  const liv=alive().slice().sort((a,b)=>(a.role==='bebé'?-1:b.role==='bebé'?1:a.age-b.age));
  let sent=0,left=[];
  liv.forEach((m,i)=>{
   if(m.role==='bebé'){m.inside=true;m.sheltering=false;m.order='refugio';sent++;return}
   if(sent>=CAVE_CAP){left.push(m.name);return}
   sent++;m.preRefugeOrder=(m.order&&m.order!=='descansar'&&m.order!=='refugio')?m.order:m.preRefugeOrder;
   m.returning=null;m.resumeOrder=null;m.sheltering=true;m.inside=false;m.order='refugio';m.work=0;
   const ang=(i%10)/10*6.283;
   setDestination(m,Math.cos(ang)*6,15+Math.sin(ang)*3.5);
  });
  log('🔔 ¡Campana de refugio! El clan entra en la cueva ('+Math.min(sent,CAVE_CAP)+'/'+CAVE_CAP+'): dentro se mitiga el daño ambiental y los depredadores no devoran. Defensa desde dentro: 3 × miembros dentro.'+(left.length?' No caben y quedan fuera: '+left.join(', ')+'.':''));
 }else{
  S.refuge=false;
  alive().filter(m=>m.inside||m.sheltering).forEach((m,i)=>{
   if(m.role==='bebé'){m.inside=true;m.order='refugio';return}
   m.inside=false;m.sheltering=false;
   const ang=i/10*6.283;setDestination(m,Math.cos(ang)*14,22+Math.sin(ang)*6);
   const resume=m.preRefugeOrder;m.preRefugeOrder=null;
   if(resume)setTimeout(()=>{if(S&&!S.refuge&&m.hp>0)giveOrder([m.id],resume)},600);
   else m.order='descansar';
  });
  log('🔕 Fin del refugio: el clan sale de la cueva y retoma sus órdenes.');
 }
 renderHUD();
};
function risk(m,dt){
 if(isSheltered(m))return; // dentro de la cueva no devoran depredadores ni castiga el entorno
 const danger=(m.age<13?3:m.age>60?1.6:1)*(S.season===3?1.8:1);
 if(Math.random()<dt*0.0016*danger&&Math.hypot(m.x,m.y)>35){
  const dmg=8+Math.random()*22;m.hp-=dmg;
  log((Math.random()<.5?'🐺 Una fiera hiere a ':'🤒 Enfermedad/lesión: ')+m.name+' (-'+Math.round(dmg)+' salud)');
  if(m.hp<=0)log('☠ '+m.name+' ha muerto fuera de la cueva.');
 }
}
// --- Clima por estación + anomalías jugables ---
const WEATHER={
 normal:{icon:'🌤',label:'Tiempo normal'},
 sequia:{icon:'☀️',label:'Sequía',warn:'☀️ ¡Sequía! El agua escasea, los arbustos sufren y el fuego es un riesgo.'},
 lluvia:{icon:'🌧',label:'Lluvia extrema',warn:'🌧 ¡Lluvia extrema! Fuego débil, barro y marcha lenta; el río crece.'},
 inundacion:{icon:'🌊',label:'Inundación',warn:'🌊 ¡Inundación! Aléjate del río: arrastra, pudre comida y daña caminos.'},
 nieve:{icon:'❄️',label:'Nevada',warn:'❄️ ¡Nevada! Marcha lenta y frío fuera de la cueva.'},
 frio:{icon:'🥶',label:'Frío extremo',warn:'🥶 ¡Frío extremo! Sin fuego y lejos de la cueva, el clan pierde salud.'},
 viento:{icon:'💨',label:'Viento fuerte',warn:'💨 ¡Viento fuerte! Recolección y marcha más lentas, fuego inestable.'},
 huracan:{icon:'🌀',label:'Huracán',warn:'🌀 ¡Huracán! Refúgiate en la cueva: daña árboles, cueva y a quien esté fuera.'},
 tornado:{icon:'🌪',label:'Tornado',warn:'🌪 ¡Tornado! Una columna de viento cruza el territorio: apártate de su camino.'},
 tsunami:{icon:'🌊',label:'Maremoto / tsunami',warn:'🌊 ¡Maremoto! Una ola viene del río/mar hacia el interior: corre a terreno alto.'}};
function weatherLabel(){return WEATHER[S.weather.kind]||WEATHER.normal}
function temperature(){let t=[14,26,15,2][((S.season%4)+4)%4]+(S.biome==='arida'?8:S.biome==='tundra'?-12:S.biome==='fluvial'?4:0);
 t+={sequia:7,frio:-14,nieve:-6,lluvia:-3,huracan:-2}[S.weather.kind]||0;return Math.round(t)}
function setWeather(kind,dur){
 if(!WEATHER[kind])kind='normal';
 S.weather={kind,until:S.time+(dur||(kind==='normal'?0:60+Math.random()*70)),
  next:S.time+150+Math.random()*240,timer:0,
  x:kind==='tornado'?-220:kind==='tsunami'?260:0,y:kind==='tornado'?(Math.random()-.5)*160:0};
 const a=$('#clan-alert');
 if(kind!=='normal'){log(WEATHER[kind].warn);
  if(a){a.textContent=WEATHER[kind].warn;a.style.display='block';
   clearTimeout(setWeather._t);setWeather._t=setTimeout(()=>{a.style.display='none'},7000)}}
 renderHUD();
}
function rollWeather(){
 const pool=[];
 const add=(k,w)=>{for(let i=0;i<w;i++)pool.push(k)};
 if(S.season===1||S.biome==='arida')add('sequia',4);
 add('lluvia',3);if(S.biome==='fluvial')add('inundacion',3);else add('inundacion',1);
 if(S.season===3||S.biome==='tundra'){add('nieve',4);add('frio',3)}
 add('viento',3);
 if(S.season===1||S.season===2)add('huracan',S.biome==='fluvial'||S.biome==='arida'?2:1);
 if(S.season===0||S.season===1)add('tornado',2);
 add('tsunami',1); // raro
 setWeather(pool[Math.floor(Math.random()*pool.length)]||'viento');
}
function weatherSpeed(){return{lluvia:.72,inundacion:.6,nieve:.65,frio:.85,viento:.8,huracan:.5,tornado:.75,tsunami:.7}[S.weather.kind]||1}
function weatherWork(){return{lluvia:.75,nieve:.7,viento:.75,huracan:.45,sequia:.85}[S.weather.kind]||1}
function tickWeather(dt){
 const w=S.weather;if(!w)return;
 if(w.kind!=='normal'&&S.time>=w.until){log('🌤 Amaina: termina '+WEATHER[w.kind].label.toLowerCase()+'.');setWeather('normal');return}
 if(w.kind==='normal'&&S.time>=w.next){rollWeather();return}
 if(w.kind==='normal')return;
 w.timer+=dt;
 // fenómenos móviles
 if(w.kind==='tornado'){w.x+=dt*9;w.y+=Math.sin(S.time*.5)*dt*14;
  for(const m of alive())if(!m.inside&&Math.hypot(m.x-w.x,m.y-w.y)<16)m.hp-=dt*22;
  for(const n of S.nodes)if(n.hp>0&&Math.hypot(n.x-w.x,n.y-w.y)<14)n.hp-=dt*30;
  S.pathsBuilt=S.pathsBuilt.filter(p=>Math.hypot(p.x-w.x,p.y-w.y)>12);
  if(Math.hypot(w.x,w.y-4)<20)S.cave.hp-=dt*6*(1-S.cave.resistance/100);
  if(w.x>300)setWeather('normal');}
 if(w.kind==='tsunami'){w.x-=dt*16;
  for(const m of alive())if(!m.inside&&Math.abs(m.x-w.x)<12&&m.x>40)m.hp-=dt*26;
  if(w.x<40&&!w.hit){w.hit=1;S.res.comida=Math.max(0,S.res.comida-15);S.res.madera=Math.max(0,S.res.madera-10);
   S.cave.hp-=40*(1-S.cave.resistance/100);log('🌊 La ola golpea el campamento: -comida, -madera y daño a la cueva.')}
  if(w.x<-60)setWeather('normal');}
 if(w.timer<5)return;w.timer=0; // efectos cada 5 s de juego
 const outside=alive().filter(m=>!m.inside&&Math.hypot(m.x,m.y)>30);
 switch(w.kind){
  case 'sequia':S.res.agua=Math.max(0,S.res.agua-2.2);
   S.nodes.forEach(n=>{if(n.kind==='arbusto'&&n.hp>0)n.hp-=2});
   if(Math.random()<.25){S.fire=Math.max(0,S.fire-4);log('☀️ Sequía: el agua baja y el calor castiga los arbustos.')}break;
  case 'lluvia':S.res.agua+=3;S.fire=Math.max(0,S.fire-7);
   if(Math.random()<.3)log('🌧 Lluvia extrema: +agua, fuego débil y barro.');break;
  case 'inundacion':S.res.comida=Math.max(0,S.res.comida-2);
   alive().forEach(m=>{if(!m.inside&&m.x>95)m.hp-=11});
   S.pathsBuilt=S.pathsBuilt.filter(p=>p.x<110);
   log('🌊 Inundación: comida pudriéndose y peligro junto al río.');break;
  case 'nieve':outside.forEach(m=>m.hp-=1.6);S.fire=Math.max(0,S.fire-3);break;
  case 'frio':alive().forEach(m=>{if(!m.inside&&(Math.hypot(m.x,m.y)>24||S.fire<=0))m.hp-=3.2});
   if(S.fire>0&&S.res.madera>=1)S.res.madera-=1;break;
  case 'viento':S.fire=Math.max(0,S.fire-5);break;
  case 'huracan':outside.forEach(m=>m.hp-=9);
   S.cave.hp-=9*(1-S.cave.resistance/100);
   S.nodes.forEach(n=>{if(n.kind==='arbol'&&Math.random()<.04)n.hp-=40});
   S.fire=Math.max(0,S.fire-10);log('🌀 Huracán: daño fuera, árboles y cueva castigados.');break;
 }
 if(S.cave.hp<=0)checkEnd();
}
// --- Render 2.5D isométrico tipo Caesar III/Faraón ---
// La lógica sigue en metros (x,y); solo cambia la proyección: rombo 2:1,
// billboards verticales ordenados por profundidad (x+y) y sombras en el suelo.
const ISO_X=0.866, ISO_Y=0.5;
function isoProject(W,H,sc,x,y){const dx=x-S.cam.x,dy=y-S.cam.y;
 return [W/2+(dx-dy)*ISO_X*sc, H/2+(dx+dy)*ISO_Y*sc]}
// Cámara RTS: bordes de pantalla, flechas/WASD y arrastre (móvil, botón central,
// derecho arrastrando o Espacio+izquierdo). Direcciones en pantalla -> mundo iso.
function clampCam(){if(!S)return;S.cam.x=Math.max(-BOUND,Math.min(BOUND,S.cam.x));S.cam.y=Math.max(-BOUND,Math.min(BOUND,S.cam.y))}
function panCamScreen(sx,sy,dt){ // sx,sy: -1..1 derecha/abajo en pantalla
 if(!S||(!sx&&!sy))return false;
 const sp=Math.max(38,Math.min(170,190/S.cam.scale))*dt; // m/s, más lento con zoom
 const rx=.7071,ry=-.7071,dx=.7071,dy=.7071; // vectores mundo de pantalla derecha/abajo
 S.cam.x+=(rx*sx+dx*sy)*sp;S.cam.y+=(ry*sx+dy*sy)*sp;clampCam();return true}
function modalOpen(){return [...document.querySelectorAll('.clan-modal')].some(m=>m.style.display==='flex')}
function typingTarget(){const a=document.activeElement;return a&&(/INPUT|SELECT|TEXTAREA/.test(a.tagName)||a.isContentEditable)}
function updateCamera(dt){
 if(!S||S.over||modalOpen()||typingTarget())return;
 let sx=0,sy=0;
 if(keysDown.has('arrowleft')||keysDown.has('a'))sx-=1;
 if(keysDown.has('arrowright')||keysDown.has('d'))sx+=1;
 if(keysDown.has('arrowup')||keysDown.has('w'))sy-=1;
 if(keysDown.has('arrowdown')||keysDown.has('s'))sy+=1;
 if(edgePointer&&edgePointer.type==='mouse'){ // cursor en bordes/esquinas
  const M=18,W=innerWidth,H=innerHeight,x=edgePointer.x,y=edgePointer.y;
  if(x<M)sx-=1-x/M;else if(x>W-M)sx+=1-(W-x)/M;
  if(y<M)sy-=1-y/M;else if(y>H-M)sy+=1-(H-y)/M;}
 sx=Math.max(-1,Math.min(1,sx));sy=Math.max(-1,Math.min(1,sy));
 if(panCamScreen(sx,sy,dt))drawMinimap($('#clan-minimap'));
}
function dragPanBy(px,py){ // arrastrar el mapa con el dedo/ratón: el mundo sigue al puntero
 if(!S)return;const a=(px/S.cam.scale)/ISO_X,b=(py/S.cam.scale)/ISO_Y;
 S.cam.x-=(a+b)/2;S.cam.y-=(b-a)/2;clampCam();drawMinimap($('#clan-minimap'))}
function drawWeather(ctx,W,H,sc,P){
 const t=S.time,kind=S.weather.kind,dpr=devicePixelRatio;
 if(S.season===3||kind==='nieve'||kind==='frio'){ctx.fillStyle=kind==='frio'?'rgba(190,220,255,.20)':'rgba(235,245,255,.13)';ctx.fillRect(0,0,W,H)}
 if(S.season===1||kind==='sequia'){ctx.fillStyle=kind==='sequia'?'rgba(255,150,40,.16)':'rgba(255,190,80,.07)';ctx.fillRect(0,0,W,H)}
 if(kind==='inundacion'||kind==='lluvia'){ // río crecido, en rombo isométrico
  const cx=kind==='inundacion'?140:155,rx=kind==='inundacion'?75:55;
  ctx.fillStyle='rgba(47,97,132,.55)';ctx.beginPath();
  for(let i=0;i<=40;i++){const a=i/40*Math.PI*2;const[sx,sy]=P(cx+Math.cos(a)*rx,Math.sin(a)*340);i?ctx.lineTo(sx,sy):ctx.moveTo(sx,sy)}
  ctx.closePath();ctx.fill()}
 if(kind==='tsunami'){ // ola: frente diagonal que barre el rombo
  const wx=S.weather.x;const[a1,b1]=P(wx,-340),[a2,b2]=P(wx,340),[a3,b3]=P(wx+38,340),[a4,b4]=P(wx+38,-340);
  const grd=ctx.createLinearGradient(a1,0,a3,0);
  grd.addColorStop(0,'rgba(240,255,255,.95)');grd.addColorStop(.35,'rgba(80,180,230,.75)');grd.addColorStop(1,'rgba(80,180,230,0)');
  ctx.fillStyle=grd;ctx.beginPath();ctx.moveTo(a1,b1);ctx.lineTo(a2,b2);ctx.lineTo(a3,b3);ctx.lineTo(a4,b4);ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.9)';
  for(let i=0;i<40;i++){const yy=((i*97+t*160)%H);ctx.beginPath();ctx.arc(a1+(a2-a1)*((i*37%100)/100)+Math.sin(i+t*4)*10*dpr,yy,3*dpr,0,7);ctx.fill()}}
 if(kind==='tornado'){const[x,y]=P(S.weather.x,S.weather.y);
  for(let i=0;i<9;i++){const yy=y-i*16*dpr,ww=(8+i*7)*dpr*(1+.15*Math.sin(t*9+i));
   ctx.fillStyle='rgba(210,200,185,'+(.55-i*.045)+')';
   ctx.beginPath();ctx.ellipse(x+Math.sin(t*7+i)*8*dpr,yy,ww,9*dpr,0,0,7);ctx.fill()}
  ctx.fillStyle='rgba(120,95,70,.5)';ctx.beginPath();ctx.ellipse(x,y,34*dpr,17*dpr,0,0,7);ctx.fill()}
 const N=kind==='normal'?36:150;
 ctx.lineWidth=Math.max(1,dpr);
 for(let i=0;i<N;i++){
  const seed=i*73.7,sp=kind==='lluvia'||kind==='huracan'?520:kind==='nieve'||S.season===3?55:kind==='viento'?340:38;
  let x=((seed*13+t*(sp*.35+((i*29)%40)))%(W+80*dpr))-40*dpr;
  let y=((seed*7+t*sp)%(H+60*dpr))-30*dpr;
  if(kind==='lluvia'||kind==='huracan'||kind==='inundacion'){
   ctx.strokeStyle='rgba(170,215,255,.75)';ctx.beginPath();
   ctx.moveTo(x,y);ctx.lineTo(x-(kind==='huracan'?16:6)*dpr,y+18*dpr);ctx.stroke();
  }else if(kind==='nieve'||kind==='frio'||S.season===3){
   ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();
   ctx.arc(x+Math.sin(t*2+i)*8*dpr,y,(1.6+(i%3))*dpr,0,7);ctx.fill();
  }else if(kind==='viento'||kind==='tornado'){
   ctx.strokeStyle='rgba(240,230,200,.55)';ctx.beginPath();
   ctx.moveTo(x,y);ctx.lineTo(x+42*dpr,y+Math.sin(t*3+i)*4*dpr);ctx.stroke();
  }else if(kind==='sequia'){
   ctx.fillStyle='rgba(255,210,140,.5)';ctx.beginPath();ctx.arc(x,y,2*dpr,0,7);ctx.fill();
  }else{
   ctx.fillStyle=S.season===2?'rgba(220,130,50,.8)':S.season===0?'rgba(255,200,220,.8)':'rgba(255,240,180,.65)';
   ctx.save();ctx.translate(x,y);ctx.rotate(t+i);ctx.fillRect(-3*dpr,-1.5*dpr,6*dpr,3*dpr);ctx.restore();
  }
 }
}
function nodeLabel(ctx,x,y,n,dpr){ // cantidad que queda / total bajo el nodo, con barra que baja al recolectar
 const icons={arbol:'🪵',arbusto:'🪵',roca:'🪨',arcilla:'🏺',arena:'🏖',animal:'❤',
  oro:'🟡',plata:'⚪',hierro:'🔩',carbon:'⚫',bronce:'🟠',perlas:'🦪',conchas:'🐚',juncos:'🌾',peces:'🐟'};
 const icon=n.kind==='cantera'?'⛏':n.kind==='mineral'?icons[n.mineral]:n.kind==='agua_recurso'?icons[n.subtype]:icons[n.kind]||'◆';
 const left=Math.max(0,Math.ceil(n.hp)),total=n.maxhp,frac=n.kind==='cantera'?1:(total?left/total:0);
 const txt=n.kind==='cantera'?icon+n.mineral+' ∞':icon+left+'/'+total;
 ctx.font=`bold ${10.5*dpr}px sans-serif`;ctx.textAlign='center';
 const w=Math.max(46*dpr,ctx.measureText(txt).width+12*dpr),h=19*dpr,ly=y+4*dpr;
 ctx.fillStyle=left>0?'rgba(24,16,8,.78)':'rgba(24,16,8,.55)';
 ctx.beginPath();ctx.roundRect(x-w/2,ly,w,h,5*dpr);ctx.fill();
 ctx.strokeStyle=left>0?'rgba(232,180,119,.75)':'rgba(160,140,110,.5)';ctx.lineWidth=1*dpr;ctx.stroke();
 ctx.fillStyle=left>0?'#ffe9c4':'#b8a888';ctx.fillText(txt,x,ly+12.5*dpr);
 ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(x-w/2+4*dpr,ly+h-4.5*dpr,w-8*dpr,3*dpr);
 ctx.fillStyle=frac>.5?'#7ee787':frac>.25?'#ffd76a':'#ff7b72';
 if(frac>0)ctx.fillRect(x-w/2+4*dpr,ly+h-4.5*dpr,(w-8*dpr)*frac,3*dpr);
}
function draw(){
 const cv=$('#clan-canvas');if(!cv||!S)return;const ctx=cv.getContext('2d');
 const W=cv.width=cv.clientWidth*devicePixelRatio,H=cv.height=cv.clientHeight*devicePixelRatio;
 const sc=S.cam.scale*devicePixelRatio,dpr=devicePixelRatio;
 const P=(x,y)=>isoProject(W,H,sc,x,y);
 const diamond=(cx,cy,r,fill)=>{const pts=[P(cx,cy-r),P(cx+r,cy),P(cx,cy+r),P(cx-r,cy)];
  ctx.fillStyle=fill;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill();return pts};
 const shadow=(cx,cy,r,a)=>{const[x,y]=P(cx+r*.22,cy+r*.22);
  ctx.fillStyle='rgba(20,14,6,'+(a||.30)+')';ctx.beginPath();ctx.ellipse(x,y,r*ISO_X*sc,r*ISO_Y*sc,0,0,7);ctx.fill()};
 // fondo fuera del territorio + losa del mundo en rombo
 const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#141a10');bg.addColorStop(1,'#0a0d07');
 ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 diamond(0,0,BOUND,'#24301a');
 // baldosas isométricas de suelo pictórico (rombos 16 m)
 for(let gx=-BOUND;gx<BOUND;gx+=8)for(let gy=-BOUND;gy<BOUND;gy+=8){
  const[cx,cy]=P(gx+4,gy+4);if(cx<-90*dpr||cy<-70*dpr||cx>W+90*dpr||cy>H+70*dpr)continue;
  const hsh=Math.abs(Math.sin(gx*127.1+gy*311.7)*43758.5)%1;
  const pts=[P(gx,gy),P(gx+8,gy),P(gx+8,gy+8),P(gx,gy+8)];
  ctx.fillStyle=S.info.ground;
  ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill();
  ctx.fillStyle=hsh<.5?'rgba(255,240,190,'+(hsh*.10)+')':'rgba(10,30,10,'+((hsh-.5)*.16)+')';ctx.fill();
  ctx.strokeStyle='rgba(30,26,14,.07)';ctx.lineWidth=1;ctx.stroke();
  if(hsh<.30)drawSprite(ctx,'cesped-verde',cx,cy+2*sc,6*sc,4*sc,false,.4);
 }
 // río en rombo con brillo y orillas
 const river=(cx,rx,fill)=>{ctx.fillStyle=fill;ctx.beginPath();
  for(let i=0;i<=44;i++){const a=i/44*Math.PI*2;const[sx,sy]=P(cx+Math.cos(a)*rx,Math.sin(a)*340);i?ctx.lineTo(sx,sy):ctx.moveTo(sx,sy)}
  ctx.closePath();ctx.fill()};
 river(165,46,'rgba(146,118,74,.85)');       // orilla arenosa
 river(165,42,'#2f6184');                    // agua
 river(158,15,'rgba(150,210,240,.35)');      // brillo
 // reflexión animada en el agua: brillos y siluetas espejadas junto a la orilla
 ctx.save();ctx.beginPath();
 for(let i=0;i<=44;i++){const a=i/44*Math.PI*2;const[sx,sy]=P(165+Math.cos(a)*42,Math.sin(a)*340);i?ctx.lineTo(sx,sy):ctx.moveTo(sx,sy)}
 ctx.closePath();ctx.clip();
 for(let i=0;i<70;i++){const wy=-320+((i*47+S.time*9)%640),wx=132+((i*29)%66);
  const[rx2,ry2]=P(wx,wy);ctx.strokeStyle='rgba(210,240,255,'+(.18+.22*Math.abs(Math.sin(S.time*2+i)))+')';
  ctx.lineWidth=Math.max(1,dpr);ctx.beginPath();ctx.moveTo(rx2-9*dpr,ry2);ctx.lineTo(rx2+9*dpr,ry2);ctx.stroke()}
 for(const n of S.nodes){if(n.hp<=0||n.x<105||n.x>150)continue;const[rx2,ry2]=P(330-n.x,n.y);
  ctx.fillStyle='rgba(20,50,35,.28)';ctx.beginPath();ctx.ellipse(rx2,ry2+8*dpr,10*dpr,18*dpr,0,0,7);ctx.fill()}
 ctx.restore();
 {const[x,y]=P(150,-14);ctx.fillStyle='rgba(255,255,255,.85)';ctx.font=`${12*dpr}px sans-serif`;ctx.textAlign='center';
  ctx.fillText('💧 río/mar · vado <0,50 m · centro '+waterDepth(165,0).toFixed(1)+' m',x,y)}
 // caminos construidos: losas de tierra en rombo
 for(const p of S.pathsBuilt){
  if(p.kind==='camino_piedra'){diamond(p.x,p.y,4.6,'rgba(150,148,140,.95)');
   diamond(p.x,p.y,2.6,'rgba(120,118,110,.95)')} // empedrado
  else if(p.kind==='puente'){diamond(p.x,p.y,4.6,'rgba(122,84,48,.97)');
   diamond(p.x,p.y,2.4,'rgba(150,108,64,.97)')} // tablones
  else diamond(p.x,p.y,4.6,'rgba(178,140,90,.9)')} // sendero
 // entidades ordenadas por profundidad isométrica (x+y): lo de delante tapa lo de detrás
 const ents=[];
 for(const mt of S.mountains)ents.push({d:mt.x+mt.y,kind:'montana',o:mt});
 for(const n of S.nodes)ents.push({d:n.x+n.y,kind:n.kind,o:n});
 for(const b of S.buildings)ents.push({d:b.x+b.y,kind:'casa',o:b});
 for(const g of S.groups||[])if(g.discovered||g.status==='conquistado')ents.push({d:g.x+g.y,kind:'grupo',o:g});
 ents.push({d:14,kind:'cueva',o:S.cave});
 for(const f of S.hostiles)ents.push({d:f.x+f.y,kind:'fiera',o:f});
 for(const m of S.members)if(m.hp>0&&(!m.inside||m.role==='bebé'))ents.push({d:m.x+m.y,kind:'miembro',o:m});
 ents.sort((a,b)=>a.d-b.d);
 for(const e of ents){const o=e.o;const[x,y]=P(o.x||0,o.y||0);
  if(x<-300*dpr||y<-360*dpr||x>W+300*dpr||y>H+200*dpr)continue;
  if(e.kind==='montana'){
   // macizo con volumen: base en rombo, cara en sombra y cara al sol, nieve
   shadow(o.x,o.y,o.r*1.05,.34);
   const baseL=P(o.x-o.r,o.y),baseR=P(o.x+o.r,o.y),baseF=P(o.x,o.y+o.r),baseB=P(o.x,o.y-o.r);
   const peak=[x+o.r*.12*sc,y-o.h*1.05*sc];
   ctx.fillStyle='#574c40';ctx.beginPath();ctx.moveTo(...baseB);ctx.lineTo(...peak);ctx.lineTo(...baseL);ctx.closePath();ctx.fill();
   ctx.fillStyle='#6e6258';ctx.beginPath();ctx.moveTo(...baseL);ctx.lineTo(...peak);ctx.lineTo(...baseF);ctx.closePath();ctx.fill();
   ctx.fillStyle='#8a7a68';ctx.beginPath();ctx.moveTo(...peak);ctx.lineTo(...baseR);ctx.lineTo(...baseF);ctx.closePath();ctx.fill();
   ctx.fillStyle='#7d6f5e';ctx.beginPath();ctx.moveTo(...baseB);ctx.lineTo(...peak);ctx.lineTo(...baseR);ctx.closePath();ctx.fill();
   // aristas y estratos
   ctx.strokeStyle='rgba(40,32,24,.45)';ctx.lineWidth=Math.max(1,dpr);
   [.35,.55,.75].forEach(t=>{ctx.beginPath();
    ctx.moveTo(baseL[0]+(peak[0]-baseL[0])*t,baseL[1]+(peak[1]-baseL[1])*t);
    ctx.lineTo(baseF[0]+(peak[0]-baseF[0])*t,baseF[1]+(peak[1]-baseF[1])*t);
    ctx.lineTo(baseR[0]+(peak[0]-baseR[0])*t,baseR[1]+(peak[1]-baseR[1])*t);ctx.stroke()});
   // nieve en la cima
   const s1=[peak[0]+(baseL[0]-peak[0])*.22,peak[1]+(baseL[1]-peak[1])*.22];
   const s2=[peak[0]+(baseF[0]-peak[0])*.30,peak[1]+(baseF[1]-peak[1])*.30];
   const s3=[peak[0]+(baseR[0]-peak[0])*.22,peak[1]+(baseR[1]-peak[1])*.22];
   ctx.fillStyle='rgba(245,248,250,.92)';ctx.beginPath();ctx.moveTo(...peak);ctx.lineTo(...s1);
   ctx.lineTo((s1[0]+s2[0])/2,(s1[1]+s2[1])/2+3*sc);ctx.lineTo(...s2);
   ctx.lineTo((s2[0]+s3[0])/2,(s2[1]+s3[1])/2+3*sc);ctx.lineTo(...s3);ctx.closePath();ctx.fill();
  }else if(e.kind==='cueva'){
   // Cueva con relieve: plataforma, farallón con facetas y boca en profundidad
   diamond(0,13,21,'rgba(122,96,62,.95)');
   diamond(0,13,17,'rgba(150,118,76,.95)');
   shadow(0,6,20,.32);
   const B=P(0,15),u=sc; // origen en la base frontal
   const caveSprite=drawSprite(ctx,'entrada-cueva',B[0],B[1]+2*sc,54*sc,43*sc);
   if(!caveSprite){
   const rock=(pts,fill)=>{ctx.fillStyle=fill;ctx.beginPath();
    pts.forEach((p,i)=>{const sx=B[0]+p[0]*u,sy=B[1]+p[1]*u;i?ctx.lineTo(sx,sy):ctx.moveTo(sx,sy)});
    ctx.closePath();ctx.fill()};
   rock([[-30,3],[-26,-15],[-13,-29],[0,-36],[15,-30],[28,-16],[30,3],[14,6],[-14,6]],'#6b5741'); // masa
   rock([[-30,3],[-26,-15],[-13,-29],[-6,-11],[-6,5],[-14,6]],'#4e3d2c');                        // cara en sombra
   rock([[0,-36],[15,-30],[28,-16],[30,3],[14,6],[7,-13]],'#877153');                            // cara al sol
   rock([[-13,-29],[0,-36],[15,-30],[7,-13],[-6,-11]],'#756046');                                 // frente
   // estratos del farallón
   ctx.strokeStyle='rgba(35,26,18,.5)';ctx.lineWidth=Math.max(1,dpr);
   [[-24,-12,25,-13],[-19,-20,20,-21],[-12,-27,14,-28]].forEach(L=>{ctx.beginPath();
    ctx.moveTo(B[0]+L[0]*u,B[1]+L[1]*u);ctx.lineTo(B[0]+L[2]*u,B[1]+L[3]*u);ctx.stroke()});
   // boca en profundidad: arco exterior, túnel oscuro y resplandor del fuego
   const arch=(cx,base,w,h,fill)=>{ctx.fillStyle=fill;ctx.beginPath();
    ctx.moveTo(B[0]+(cx-w/2)*u,B[1]+base*u);
    ctx.lineTo(B[0]+(cx-w/2)*u,B[1]+(base-h*.55)*u);
    ctx.quadraticCurveTo(B[0]+cx*u,B[1]+(base-h)*u,B[0]+(cx+w/2)*u,B[1]+(base-h*.55)*u);
    ctx.lineTo(B[0]+(cx+w/2)*u,B[1]+base*u);ctx.closePath();ctx.fill()};
   arch(0,5,19,23,'#33271a');
   arch(0,5,15.5,20,'#120c07');
   const glow=ctx.createRadialGradient(B[0]+1*u,B[1]+1*u,1,B[0]+1*u,B[1]+1*u,9*u);
   glow.addColorStop(0,S.fire>0?'rgba(255,170,70,.85)':'rgba(90,70,50,.25)');
   glow.addColorStop(1,'rgba(255,140,40,0)');
   arch(0,5,13,17.5,glow);
   // estalactitas en la boca
   ctx.fillStyle='#3d2f21';
   [[-4.6,17],[-1.6,18.6],[1.6,19],[4.8,17.6]].forEach(s=>{ctx.beginPath();
    ctx.moveTo(B[0]+(s[0]-.9)*u,B[1]+(5-s[1])*u);
    ctx.lineTo(B[0]+(s[0]+.9)*u,B[1]+(5-s[1])*u);
    ctx.lineTo(B[0]+s[0]*u,B[1]+(5-s[1]+3)*u);ctx.closePath();ctx.fill()});
   // manos pintadas en ocre junto a la entrada
   ctx.fillStyle='rgba(196,90,40,.9)';
   [[-12,-7],[-10.5,-11],[12.5,-8],[11,-12.5]].forEach(h=>{ctx.beginPath();
    ctx.ellipse(B[0]+h[0]*u,B[1]+h[1]*u,1.1*u,1.5*u,.3,0,7);ctx.fill();
    for(let f=0;f<4;f++){ctx.beginPath();
     ctx.ellipse(B[0]+(h[0]-.9+f*.6)*u,B[1]+(h[1]-1.9)*u,.32*u,.8*u,0,0,7);ctx.fill()}});
   }
   // rocas y sendero de acceso en rombo delante de la boca
   diamond(0,20,7,'rgba(178,140,90,.55)');
   if(S.fire>0){const[fx,fy]=P(8,19);drawSprite(ctx,'hoguera',fx,fy,6*sc,6*sc)}
   // barra de vida de la cueva sobre la cima
   const bw=118*dpr,bx=B[0]-bw/2,by=B[1]-45*sc;
   ctx.fillStyle='rgba(0,0,0,.65)';ctx.fillRect(bx-2,by-16*dpr,bw+4,30*dpr);
   ctx.fillStyle='#ffe9c4';ctx.font=`bold ${11*dpr}px sans-serif`;ctx.textAlign='center';
   ctx.fillText((S.sedentary?'🏛 Ayuntamiento · ':'🕳 ')+S.clanName+' · 🔥'+Math.round(S.fire)+'%',B[0],by-4*dpr);
   ctx.fillStyle='#3a2a1c';ctx.fillRect(bx,by,bw,7*dpr);
   ctx.fillStyle=S.cave.hp>S.cave.maxhp*.5?'#e8a24a':S.cave.hp>S.cave.maxhp*.25?'#ffd76a':'#ff7b72';
   ctx.fillRect(bx,by,bw*Math.max(0,S.cave.hp/S.cave.maxhp),7*dpr);
   ctx.fillStyle='#fff';ctx.font=`${10*dpr}px sans-serif`;
   ctx.fillText('❤ '+Math.max(0,Math.round(S.cave.hp))+'/'+S.cave.maxhp+' · 🛡'+S.cave.resistance+'% · 🔔 dentro '+insideMembers().length+'/'+CAVE_CAP+' · 🏹'+caveDefenseDps()+'/s',B[0],by+18*dpr);
  }else if(e.kind==='grupo'){
   const g=o,rel=relationOf(g),col=relationColor(g);
   diamond(g.x,g.y,15,'rgba(122,96,62,.92)');shadow(g.x,g.y,13,.3);
   ctx.strokeStyle=col;ctx.lineWidth=2.6*dpr;ctx.beginPath();ctx.ellipse(x,y,10.5*sc,5.2*sc,0,0,7);ctx.stroke();
   if(!drawSprite(ctx,'entrada-cueva',x,y+2*sc,34*sc,27*sc)){
    ctx.fillStyle='#5d4932';ctx.beginPath();ctx.moveTo(x-11*sc,y+2*sc);ctx.lineTo(x-7*sc,y-13*sc);ctx.lineTo(x+7*sc,y-13*sc);ctx.lineTo(x+11*sc,y+2*sc);ctx.closePath();ctx.fill();
    ctx.fillStyle='#120c07';ctx.beginPath();ctx.ellipse(x,y-1*sc,4.4*sc,6*sc,0,0,7);ctx.fill()}
   {const nFig=Math.max(2,Math.min(6,Math.round(g.pop/5)));
    for(let i=0;i<nFig;i++){const a=i/nFig*6.283+S.time*.05,fx=x+Math.cos(a)*8.5*sc,fy=y+Math.sin(a)*3.6*sc+2*sc;
     ctx.strokeStyle='#4a3520';ctx.lineWidth=Math.max(1.6,.3*sc);ctx.beginPath();
     ctx.moveTo(fx,fy-2.6*sc);ctx.lineTo(fx,fy);ctx.moveTo(fx,fy);ctx.lineTo(fx-1*sc,fy+1.6*sc);ctx.moveTo(fx,fy);ctx.lineTo(fx+1*sc,fy+1.6*sc);ctx.stroke();
     ctx.fillStyle=col;ctx.beginPath();ctx.arc(fx,fy-3.3*sc,.85*sc,0,7);ctx.fill()}}
   if(g.type==='ayuntamiento'||S.sedentary&&(g.status==='conquistado'||rel.key==='socio')){ctx.font=`${17*dpr}px sans-serif`;ctx.textAlign='center';ctx.fillText('🏛',x,y-19*sc)}
   const label=(g.status==='conquistado'?'🏳 ':rel.icon+' ')+g.name+' · '+horizonName(g.horizon)+' · 👥'+g.pop+' · '+rel.label+' '+Math.round(g.friendship);
   ctx.font=`bold ${10.5*dpr}px sans-serif`;ctx.textAlign='center';
   const tw=ctx.measureText(label).width+14*dpr;
   ctx.fillStyle='rgba(0,0,0,.68)';ctx.fillRect(x-tw/2,y-31*sc,tw,16*dpr);
   ctx.fillStyle='#ffe9c4';ctx.fillText(label,x,y-31*sc+11.5*dpr);
   // barra de amistad -100..100 y vida de su cueva
   const bw=Math.max(86*dpr,tw-8*dpr);
   ctx.fillStyle='rgba(0,0,0,.65)';ctx.fillRect(x-bw/2,y+5*dpr,bw,13*dpr);
   ctx.fillStyle='#3a2a1c';ctx.fillRect(x-bw/2+3*dpr,y+7*dpr,bw-6*dpr,3.5*dpr);
   ctx.fillStyle=col;ctx.fillRect(x-bw/2+3*dpr,y+7*dpr,(bw-6*dpr)*Math.max(0,Math.min(1,(g.friendship+100)/200)),3.5*dpr);
   ctx.fillStyle='#e8a24a';ctx.fillRect(x-bw/2+3*dpr,y+12*dpr,(bw-6*dpr)*Math.max(0,g.caveHp/g.caveMaxhp),3*dpr);
  }else if(e.kind==='casa'){
   diamond(o.x,o.y,7,'rgba(150,118,76,.9)');shadow(o.x,o.y,5.5,.3);
   if(!drawSprite(ctx,'tienda',x,y+3*sc,13*sc,11*sc)){ctx.fillStyle='#8a6238';ctx.fillRect(x-4*sc,y-3*sc,8*sc,6*sc)}
   if(o.name){ctx.fillStyle='rgba(0,0,0,.62)';const tw=(o.name.length*6.4+22)*dpr;ctx.fillRect(x-tw/2,y-13.2*sc,tw,13*dpr);
    ctx.fillStyle='#ffe9c4';ctx.font=`bold ${10.5*dpr}px sans-serif`;ctx.textAlign='center';
    ctx.fillText((o.icon||'🏠')+' '+o.name,x,y-13.2*sc+10*dpr)}
  }else if(e.kind==='fiera'){
   shadow(o.x,o.y,3.4,.3);
   ctx.strokeStyle='rgba(255,60,40,.9)';ctx.lineWidth=2*dpr;
   ctx.beginPath();ctx.ellipse(x,y,4.6*sc,2.3*sc,0,0,7);ctx.stroke();
   if(!drawSprite(ctx,o.kind,x,y+1*sc,8*sc,6*sc,o.x>0))
    {ctx.fillStyle='#5a3a28';ctx.beginPath();ctx.ellipse(x,y-1*sc,2*sc,1.2*sc,0,0,7);ctx.fill()}
   ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(x-20*dpr,y-6.4*sc,40*dpr,5*dpr);
   ctx.fillStyle='#ff7b72';ctx.fillRect(x-20*dpr,y-6.4*sc,40*dpr*Math.max(0,o.hp/o.maxhp),5*dpr);
  }else if(e.kind==='miembro'){
   const m=o,sel=S.selected.has(m.id);
   shadow(m.x,m.y,1.7,.32);
   if(sel){ctx.strokeStyle='#ffd76a';ctx.lineWidth=2.4*dpr;
    ctx.beginPath();ctx.ellipse(x,y,2.7*sc,1.35*sc,0,0,7);ctx.stroke();
    if(m.path&&m.path.length){ctx.strokeStyle='rgba(255,215,106,.8)';ctx.setLineDash([5,5]);
     ctx.beginPath();ctx.moveTo(x,y);m.path.forEach(w=>{const[wx,wy]=P(w.x,w.y);ctx.lineTo(wx,wy)});ctx.stroke();ctx.setLineDash([])}}
   const spr=m.state==='go'?'jugador-camina':m.state==='work'?'jugador-recolecta':'jugador-idle';
   const mh=(m.role==='bebé'?4.6:m.age<13?8.2:11.5)*sc,bob=m.state==='go'?Math.abs(Math.sin(S.time*7+m.x))*0.35*sc:0;
   const phase=S.time*9+m.x*2+m.y,swing=m.state==='go'?Math.sin(phase)*1.05*sc:0;
   {const cat=modelCat(m),im=SPRITES['modelo-'+cat+'-'+(m.model||0)];
    const walking=m.state==='go',sway=walking?Math.sin(phase)*.07:Math.sin(S.time*2+m.x)*.015;
    const squash=walking?1+Math.sin(phase*2)*.025:1;
    if(walking&&m.role!=='bebé'){ctx.strokeStyle='#4a3520';ctx.lineWidth=Math.max(2,.36*sc);ctx.lineCap='round';
     ctx.beginPath();ctx.moveTo(x-.35*sc,y-1.0*sc);ctx.lineTo(x-.35*sc+swing,y+.55*sc);
     ctx.moveTo(x+.35*sc,y-1.0*sc);ctx.lineTo(x+.35*sc-swing,y+.55*sc);ctx.stroke()}
    if(im&&im.complete&&im.naturalWidth){
     const h=mh*(m.role==='bebé'?1.35:1),w=h*im.naturalWidth/im.naturalHeight;
     ctx.save();ctx.translate(x,y+.55*sc-bob);ctx.rotate(sway);if(m.face<0)ctx.scale(-1,1);
     ctx.drawImage(im,-w/2,-h*squash,w,h*squash);ctx.restore();
     if(m.role==='bebé'){ctx.fillStyle='#fff';ctx.font=`${11*dpr}px sans-serif`;ctx.textAlign='center';
      ctx.fillText(caregiver()?'👶':'👶⚠ sin cuidadora',x,y-3.4*sc)}
    }else if(m.role==='bebé'){
     ctx.fillStyle='#d9b48a';ctx.beginPath();ctx.ellipse(x,y-.7*sc,1.5*sc,.85*sc,-.25,0,7);ctx.fill();
     ctx.fillStyle='#f2c9a0';ctx.beginPath();ctx.arc(x+1.25*sc,y-1.25*sc,.78*sc,0,7);ctx.fill();
    }else{ctx.fillStyle=m.sex==='F'?'#c97b5a':'#7a9cc6';ctx.beginPath();ctx.arc(x,y-.85*sc,.55*sc,0,7);ctx.fill()}
   }
   if(m.role!=='bebé'){ // equipo visible + puño al luchar
    const eqIcons=['arma','escudo','arco','baston'].map(sl=>equipItem(m,sl)).filter(it=>it&&it.icon&&it.icon!=='—'&&it.icon!=='✋').map(it=>it.icon).join('');
    if(eqIcons){ctx.font=`${11*dpr}px sans-serif`;ctx.textAlign='center';ctx.fillText(eqIcons,x+2.6*sc,y-2.2*sc)}
    if(m.state==='fight'){const punch=Math.sin(S.time*14)*1.1*sc;
     ctx.strokeStyle='#e8b48a';ctx.lineWidth=Math.max(2.4,.42*sc);ctx.lineCap='round';
     ctx.beginPath();ctx.moveTo(x,y-3.4*sc);ctx.lineTo(x+m.face*(2.2*sc+punch),y-3.1*sc);ctx.stroke();
     ctx.fillStyle='#f2c9a0';ctx.beginPath();ctx.arc(x+m.face*(2.5*sc+punch),y-3.1*sc,.62*sc,0,7);ctx.fill();
     ctx.fillStyle='#ffd76a';ctx.font=`bold ${12*dpr}px sans-serif`;ctx.fillText('💥',x+m.face*3.4*sc,y-4.2*sc)}
   }
   ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(x-15*dpr,y-mh-8*dpr,30*dpr,4.5*dpr);
   ctx.fillStyle=m.hp>50?'#7ee787':m.hp>25?'#ffd76a':'#ff7b72';
   ctx.fillRect(x-15*dpr,y-mh-8*dpr,30*dpr*Math.max(0,m.hp/m.maxhp),4.5*dpr);
   if(sel){ctx.fillStyle='#fff';ctx.font=`bold ${11*dpr}px sans-serif`;ctx.textAlign='center';
    ctx.fillText(m.name+' · '+m.job+' · 🎒'+Math.round(bagLoad(m))+'/'+BAG_CAP,x,y-mh-12*dpr)}
  }else{ // nodos de naturaleza con volumen y sombra
   const n=o;
   if(n.hp<=0){diamond(n.x,n.y,1.8,'rgba(60,40,20,.9)');
    if(isExplored(n.x,n.y)){ // agotado: tocón/restos y cantidad a 0
     if(n.kind==='arbol'||n.kind==='arbusto'){ctx.fillStyle='#6b4a2f';ctx.fillRect(x-2.2*dpr,y-5*dpr,4.4*dpr,5*dpr)}
     nodeLabel(ctx,x,y,n,dpr)}continue}
   shadow(n.x,n.y,(n.copa||3)/2,.26);
   let ok=false;
   const frac=n.kind==='cantera'?1:Math.max(0,Math.min(1,n.hp/n.maxhp)); // el nodo encoge según lo que queda
   const beingFelled=S.members.some(m=>m.hp>0&&m.state==='work'&&m.target===n);
   const shake=beingFelled?Math.sin(S.time*18+n.x)*1.6*dpr:0;
   if(n.kind==='arbol'){ // tronco visible bajo la copa: árbol alto de verdad; encoge al talarlo
    ctx.strokeStyle='#4a3520';ctx.lineWidth=Math.max(2,.55*sc);ctx.beginPath();
    ctx.moveTo(x,y);ctx.lineTo(x+shake,y-n.h*.34*sc*(0.6+0.4*frac));ctx.stroke();
    ok=drawSprite(ctx,n.h>15?'pino':'roble',x+shake,y+1*sc,n.copa*1.5*sc*(0.7+0.3*frac),n.h*1.25*sc*(0.6+0.4*frac));}
   else if(n.kind==='roca')ok=drawSprite(ctx,'roca',x+shake,y+1*sc,n.copa*2.2*sc*(0.55+0.45*frac),n.copa*1.7*sc*(0.55+0.45*frac));
   else if(n.kind==='arbusto')ok=drawSprite(ctx,'arbusto-bayas',x+shake,y+1*sc,n.copa*2*sc*(0.65+0.35*frac),n.copa*1.6*sc*(0.6+0.4*frac));
   else if(n.kind==='animal'){const big=n.size==='grande',small=n.size==='pequeno';ok=drawSprite(ctx,big?'mamut':'ciervo',x,y+1*sc,(big?11:small?4.6:8.5)*sc,(big?9:small?3.8:7)*sc,Math.sin(S.time*.13+n.y)<0)}
   else if(['mineral','cantera','arcilla','arena','agua_recurso'].includes(n.kind)){
    const icons={oro:'🟡',plata:'⚪',hierro:'🔩',carbon:'⚫',bronce:'🟠',arcilla:'🏺',arena:'🏖',perlas:'🦪',conchas:'🐚',juncos:'🌾',peces:'🐟'};
    const label=n.kind==='cantera'?'⛏ cantera '+n.mineral:n.kind==='mineral'?icons[n.mineral]+' '+n.mineral:n.kind==='agua_recurso'?icons[n.subtype]+' '+n.subtype:icons[n.kind]+' '+n.kind;
    diamond(n.x,n.y,(n.kind==='cantera'?6:3.2)*(0.55+0.45*frac),n.kind==='cantera'?'rgba(105,92,80,.95)':n.kind==='arcilla'?'rgba(160,90,55,.9)':n.kind==='arena'?'rgba(220,190,130,.9)':'rgba(90,90,90,.85)');
    ctx.font=`${Math.max(13,2.2*sc)}px sans-serif`;ctx.textAlign='center';ctx.fillText(label.split(' ')[0],x,y-1*sc);
    if(S.cam.scale>2.2){ctx.fillStyle='rgba(0,0,0,.55)';const tw=ctx.measureText(label).width+8*dpr;
     ctx.fillRect(x-tw/2,y-4.6*sc,tw,15*dpr);ctx.fillStyle='#fff';ctx.font=`${10*dpr}px sans-serif`;ctx.fillText(label,x,y-4.6*sc+11*dpr)}
    ok=true;}
   if(!ok){ctx.fillStyle=n.kind==='arbol'?'#2f662f':n.kind==='roca'?'#7d7a72':n.kind==='arbusto'?'#4d7a35':'#6b4a2f';
    ctx.beginPath();ctx.ellipse(x+shake,y-(n.h||2)*sc*.5*frac,(n.copa||3)/2*sc*frac,(n.h||2)*sc*.55*frac,0,0,7);ctx.fill()}
   if(isExplored(n.x,n.y)){
    if(S.members.some(m=>m.hp>0&&m.target===n)){ // objetivo marcado
     ctx.strokeStyle=beingFelled?'#ffd76a':'rgba(255,215,106,.65)';ctx.lineWidth=2*dpr;
     ctx.beginPath();ctx.ellipse(x,y,(n.copa||3)*.62*sc,(n.copa||3)*.31*sc,0,0,7);ctx.stroke()}
    nodeLabel(ctx,x,y,n,dpr)} // cantidad abajo, bajando al recolectar/talar/picar
  }
 }
 // NIEBLA DE GUERRA en rombos: solo se ve lo explorado
 {const c=FOG_CELL;
  for(let gx=-BOUND/c;gx<BOUND/c;gx++)for(let gy=-BOUND/c;gy<BOUND/c;gy++){
   if(S.explored.has(gx+','+gy))continue;
   const[cx,cy]=P(gx*c+c/2,gy*c+c/2);if(cx<-70*dpr||cy<-50*dpr||cx>W+70*dpr||cy>H+50*dpr)continue;
   const edge=S.explored.has((gx-1)+','+gy)||S.explored.has((gx+1)+','+gy)||S.explored.has(gx+','+(gy-1))||S.explored.has(gx+','+(gy+1));
   const pts=[P(gx*c,gy*c),P(gx*c+c,gy*c),P(gx*c+c,gy*c+c),P(gx*c,gy*c+c)];
   ctx.fillStyle=edge?'rgba(6,10,16,.60)':'rgba(4,7,12,.93)';
   ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill();}}
 // FANTASMA DE CONSTRUCCIÓN sobre la niebla: verde válido / rojo inválido
 if(S.buildPlacement){const pl=S.buildPlacement,b=BUILDINGS.find(v=>v.id===pl.id);
  if(b){const r=buildRadius(b),col=pl.valid?'46,220,110':'255,80,60';
   if(b.cat==='caminos'){const pts=pathSegmentPoints(b,pl.x,pl.y,pl.rot||0);
    ctx.strokeStyle='rgba('+col+',.95)';ctx.lineWidth=Math.max(3,4.6*sc);ctx.lineCap='round';
    ctx.beginPath();pts.forEach((pt,i)=>{const[sx,sy]=P(pt.x,pt.y);i?ctx.lineTo(sx,sy):ctx.moveTo(sx,sy)});ctx.stroke();
    pts.forEach(pt=>diamond(pt.x,pt.y,4.6,'rgba('+col+',.35)'));
   }else{diamond(pl.x,pl.y,r,'rgba('+col+',.32)');
    const pts=[P(pl.x,pl.y-r),P(pl.x+r,pl.y),P(pl.x,pl.y+r),P(pl.x-r,pl.y)];
    ctx.strokeStyle='rgba('+col+',.98)';ctx.lineWidth=Math.max(2,2.4*dpr);ctx.setLineDash([8*dpr,5*dpr]);
    ctx.beginPath();pts.forEach((pt,i)=>i?ctx.lineTo(pt[0],pt[1]):ctx.moveTo(pt[0],pt[1]));ctx.closePath();ctx.stroke();ctx.setLineDash([])}
   const[gx,gy]=P(pl.x,pl.y);
   ctx.font=`${Math.max(20,7*sc)}px sans-serif`;ctx.textAlign='center';
   ctx.globalAlpha=.9;ctx.fillText(b.icon,gx,gy-2*sc);ctx.globalAlpha=1;
   const label=(pl.valid?'✅ ':'⛔ ')+b.name+(b.cat==='caminos'?' · '+rotLabel(pl.rot||0)+' · '+(b.id==='sendero'?'+20% velocidad':'+30% velocidad')+' · R gira':'')+(pl.valid?(pl.confirm?' · confirma abajo':' · clic para construir'):' · '+pl.reason);
   ctx.font=`bold ${12*dpr}px sans-serif`;
   const tw=ctx.measureText(label).width+16*dpr;
   ctx.fillStyle=pl.valid?'rgba(12,60,28,.88)':'rgba(80,16,10,.9)';
   ctx.fillRect(gx-tw/2,gy-r*sc*.62-30*dpr,tw,21*dpr);
   ctx.fillStyle='#fff';ctx.fillText(label,gx,gy-r*sc*.62-15*dpr);
  }}
 drawWeather(ctx,W,H,sc,P);
 // escala + vista
 ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(10*dpr,10*dpr,218*dpr,24*dpr);
 ctx.fillStyle='#fff';ctx.fillRect(16*dpr,26*dpr,10*sc,3*dpr);
 ctx.font=`${11*dpr}px sans-serif`;ctx.textAlign='left';
 ctx.fillText('10 m · 2.5D isométrico · ⛰ impracticable · 🛤 camino',16*dpr,20*dpr);
 if(drag&&drag.box){ctx.strokeStyle='#ffd76a';ctx.setLineDash([6,4]);ctx.strokeRect(drag.x0,drag.y0,drag.x1-drag.x0,drag.y1-drag.y0);ctx.setLineDash([])}
}
function memberSpeed(m){ // m/s: base por edad, agilidad, agua, clima y camino (+20%) / empedrado (+30%)
 return (m.age<13?3.2:m.age>60?2.2:4.2)*(1+(m.attrs.agilidad||0)*.015)
  *(waterDepth(m.x,m.y)>=.5?.45:isWater(m.x,m.y)?.55:1)*weatherSpeed()*pathSpeedAt(m.x,m.y)}
function tick(dt){
 if(!S||S.over)return;dt*=S.speed;S.time+=dt;
 const seasonLen=900; // 15 min por estación, 1 h por año
 const ns=Math.floor(S.time/seasonLen)%4;
 if(ns!==S.season){S.season=ns;if(ns===0)S.year++;log('🍂 Llega '+seasonName()+' · Año '+S.year);if(S.weather.kind==='normal')S.weather.next=Math.min(S.weather.next,S.time+90+Math.random()*180)}
 // fuego consume madera
 S.fireTimer+=dt;
 if(S.fireTimer>=30){S.fireTimer=0;if(S.res.madera>=1&&S.fire>0){S.res.madera--;S.fire=Math.min(100,S.fire+18)}else{S.fire=Math.max(0,S.fire-25);if(S.fire===0)log('🔥 El fuego se ha apagado. Trae madera y reaviva.')}}
 // consumo individual: cada miembro come y bebe en la cueva; sin comida/agua, muere
 for(const m of alive()){
  const workMul=m.state==='work'?1.35:m.state==='go'?1.15:.8;
  m.satiety=Math.max(0,m.satiety-dt*.5*workMul);   // ~3 min sin comer
  m.thirst=Math.max(0,m.thirst-dt*.75*workMul);    // ~2 min sin beber
  if((m.satiety<40||m.thirst<40)&&(m.bag.comida||m.bag.agua))consumeFromBag(m);
  const atCave=Math.hypot(m.x,m.y-15)<11;
  m.caveCd=Math.max(0,(m.caveCd||0)-dt);
  if(atCave&&!m.returning&&m.caveCd<=0&&(bagLoad(m)>=BAG_CAP||(m.state!=='go'&&(m.satiety<55||m.thirst<55)))){m.caveCd=6;caveStop(m)}
  else if(!atCave&&!m.returning&&m.role!=='bebé'){
   if(bagLoad(m)>=BAG_CAP)goCave(m,'bolsa');
   else if(m.thirst<32)goCave(m,'sed');
   else if(m.satiety<32)goCave(m,'hambre');
  }
  if(m.satiety<=0){m.hp-=dt*.9;m.needWarn-=dt;
   if(m.needWarn<=0){m.needWarn=20;log('🍖 '+m.name+' se muere de hambre: necesita comer en la cueva.')}}
  if(m.thirst<=0){m.hp-=dt*1.3;m.needWarn-=dt;
   if(m.needWarn<=0){m.needWarn=20;log('💧 '+m.name+' se muere de sed: necesita beber en la cueva.')}}
  if(m.hp<=0&&!m.deadLogged){m.deadLogged=true;
   log('☠ '+m.name+' ha muerto '+(m.thirst<=0?'de sed':m.satiety<=0?'de hambre':'')+'. Su bolsa se pierde con él/ella.')}
 }
 S.consumeTimer+=dt;
 if(S.consumeTimer>=45){S.consumeTimer=0;
  if(S.season===3&&S.fire<=0){alive().forEach(m=>m.hp-=m.inside?1.5:6);log('🥶 Frío invernal sin fuego: daño fuera; dentro de la cueva se mitiga.')}
 }
 // Bebé junto al fuego: siempre con cuidadora cerca o muere
 {const baby=S.members.find(m=>m.role==='bebé');
  if(baby&&baby.hp>0){baby.x=8;baby.y=19;baby.tx=8;baby.ty=19;baby.path=[];baby.state='idle';baby.order='descansar';
   const cg=caregiver();
   if(cg){baby.hp=Math.min(baby.maxhp,baby.hp+dt*.4);baby.satiety=Math.min(100,baby.satiety+dt*.8);baby.thirst=Math.min(100,baby.thirst+dt*.8);baby.careWarn=0}
   else{baby.hp-=dt*2.2;baby.careWarn=(baby.careWarn||0)-dt;
    if(baby.careWarn<=0){baby.careWarn=12;log('👶 ¡El bebé está solo junto al fuego! Asigna una cuidadora en la cueva o morirá.')}
    if(baby.hp<=0&&!baby.deadLogged){baby.deadLogged=true;log('☠ El bebé ha muerto sin cuidadora junto al fuego.')}}}}
 // respawn naturaleza
 for(const n of S.nodes){if(n.hp<=0&&n.respawn>0&&!n.built){n.respawn-=dt;if(n.respawn<=0){n.hp=n.maxhp}}}
 // miembros
 for(const m of S.members){if(m.hp<=0)continue;
  if(m.inside){m.state='idle';if(S.fire>0)m.hp=Math.min(m.maxhp,m.hp+dt*.35);continue}
  // Agua >50 cm: sin habilidad de nadar se ahoga muy rápido; intenta salir a la orilla.
  if(waterDepth(m.x,m.y)>=.5&&!canSwim(m)&&m.role!=='bebé'){
   const dmg=(m.age<13?14:m.age>60?11:9)*dt; // vida baja muy rápido ahogándose
   m.hp-=dmg;m.drownWarn=(m.drownWarn||0)-dt;
   if(m.drownWarn<=0){m.drownWarn=4;log('🌊 ¡'+m.name+' se está AHOGANDO en agua de '+waterDepth(m.x,m.y).toFixed(1)+' m! No sabe nadar (🏊 Conocimiento → Nadar, luego aprender en su tarjeta). Vida '+Math.max(0,Math.round(m.hp))+' y bajando muy rápido.')}
   if(!m.escapingWater){m.escapingWater=true;const sh=nearestShore(m.x,m.y);
    m.order='descansar';m.returning=null;m.target=null;
    // escape directo a orilla somera/tierra, aunque el pathfinding normal bloquee el agua profunda
    m.path=[sh];m.tx=sh.x;m.ty=sh.y;m.state='go';
    log('🛟 '+m.name+' intenta salir a la orilla ('+Math.round(Math.hypot(sh.x-m.x,sh.y-m.y))+' m) antes de ahogarse.')}
   if(m.hp<=0&&!m.deadLogged){m.deadLogged=true;log('☠ '+m.name+' se ha ahogado en agua de más de 0,50 m por no saber nadar.')}
  }else if(waterDepth(m.x,m.y)<.5&&m.escapingWater){m.escapingWater=false;m.drownWarn=0;
   if(m.hp>0)log('🛟 '+m.name+' llega a la orilla somera (<0,50 m) y deja de ahogarse. Vida '+Math.round(m.hp)+'.')}
  if(m.sick>0){m.sick-=dt;m.hp-=dt*.15}
  m.combatCd=Math.max(0,(m.combatCd||0)-dt);m.atkAnim=Math.max(0,(m.atkAnim||0)-dt*3);
  // Atacar y defenderse: puños por defecto, arma/arco/bastón si equipados.
  {let foe=null,fd=1e9;
   for(const f of S.hostiles){if(f.hp<=0)continue;const d=Math.hypot(f.x-m.x,f.y-m.y);if(d<fd){fd=d;foe=f}}
   const ordered=m.order==='atacar'&&m.target&&m.target.hp>0;
   if(ordered&&S.hostiles.includes(m.target)){foe=m.target;fd=Math.hypot(foe.x-m.x,foe.y-m.y)}
   const aggro=m.job==='defensor/a'?30:m.age<13?9:16;
   if(foe&&m.role!=='bebé'&&(ordered||fd<aggro)&&!m.returning&&!m.sheltering){
    const rp=rangedPower(m),range=rp&&fd>3.2?rp.range:2.6;
    m.face=foe.x<m.x?-1:1;
    if(fd<=range){m.state='fight';m.path=[];
     const dps=rp&&fd>3.2?rp.atk:meleePower(m);
     foe.hp-=dps*dt;m.atkAnim=1;
     if(foe.hp<=0&&!foe.deadLogged){foe.deadLogged=true;gainXp(m,22);
      log((rp&&fd>3.2?rp.icon+' ':'👊 ')+m.name+' abate a la fiera '+(rp&&fd>3.2?'a distancia':'a puños/arma')+'.')}
     continue}
    if(m.combatCd<=0){m.combatCd=.8;setDestination(m,foe.x,foe.y)}
    // sigue al movimiento normal hacia la fiera
   }else if(m.state==='fight')m.state='idle';
  }
  if(m.path&&m.path.length){const w=m.path[0];if(Math.hypot(w.x-m.x,w.y-m.y)<1.4)m.path.shift()}
  const dest=(m.path&&m.path[0])||{x:m.tx,y:m.ty};
  const dx=dest.x-m.x,dy=dest.y-m.y,d=Math.hypot(dx,dy);
  const speed=memberSpeed(m);
  // Agua/pesca/orilla: basta llegar al radio de la orilla seca, no pegarse al río ni al punto exacto
  const atWaterWork=(m.order==='agua'||m.order==='pescar'||m.order==='orilla')&&!m.returning&&!m.sheltering
   &&waterDepth(m.x,m.y)<.5&&Math.hypot(m.tx-m.x,m.ty-m.y)<=WATER_WORK_R;
  if(atWaterWork&&m.state==='go'){m.path=[];m.state='work';if(m.target)m.face=(m.target.wx??m.target.x)<m.x?-1:1}
  if(d>1.0&&m.state==='go'){m.face=dx<0?-1:1;
   let nx=m.x+dx/d*speed*dt,ny=m.y+dy/d*speed*dt;
   const who=whoFor(m);
   if(m.escapingWater&&isWater(nx,ny)&&waterDepth(m.x,m.y)>=.5){/* nadando a la desesperada hacia la orilla: se mueve aunque se ahogue */}
   else if(isBlocked(nx,ny,who)){if(!isBlocked(nx,m.y,who))ny=m.y;else if(!isBlocked(m.x,ny,who))nx=m.x;else{nx=m.x;ny=m.y;
     const rp=findPath(m.x,m.y,m.tx,m.ty,who);if(rp)m.path=rp}}
   m.x=nx;m.y=ny;risk(m,dt);if(m.sheltering&&Math.hypot(m.x,m.y-15)<9)enterCave(m)}
  else if(m.sheltering){enterCave(m)}
  else if(m.returning&&Math.hypot(m.x,m.y-15)<12){caveStop(m)}
  else if(m.order!=='descansar'&&!m.returning){
   if(m.order==='explorar'){m.state='idle';const t=orderTarget('explorar',m);
    if(t&&t.kind==='explorar')setDestination(m,t.x,t.y);else{m.order='descansar';log('🧭 '+m.name+' ha explorado todo lo alcanzable.')}
    continue}
   m.state='work';m.work+=dt*weatherWork();risk(m,dt*.6);
   const need=m.order==='camino'?12:m.order==='madera'?7:(m.order==='cazar'||m.order==='atacar')?3:6;
   if(m.work>=need){m.work=0;harvest(m)}
  }else if(m.returning){if(Math.hypot(m.x,m.y-15)<12)caveStop(m);else setDestination(m,0,15)}
  else{m.state='idle';if(S.fire>0&&m.satiety>20&&m.thirst>20)m.hp=Math.min(m.maxhp,m.hp+dt*.25)}
 }
 // animales vagan
 for(const n of S.nodes)if(n.kind==='animal'&&n.hp>0){
  let vx=Math.sin(S.time*.13+n.y)*.7,vy=Math.cos(S.time*.11+n.x)*.7;
  const hunter=alive().find(m=>!m.inside&&(m.order==='cazar'||m.order==='atacar')&&Math.hypot(m.x-n.x,m.y-n.y)<13);
  if(hunter){const d=Math.hypot(n.x-hunter.x,n.y-hunter.y)||1;vx=(n.x-hunter.x)/d*2.4;vy=(n.y-hunter.y)/d*2.4}
  const who={kind:'animal',size:n.size||'mediano'};
  const nx=n.x+vx*dt,ny=n.y+vy*dt;
  if(!isBlocked(nx,ny,who)){n.x=nx;n.y=ny}
  else if(!isBlocked(nx,n.y,who))n.x=nx;
  else if(!isBlocked(n.x,ny,who))n.y=ny;
  // si un respawn lo dejó en agua profunda/montaña, sale al punto libre más cercano
  if(isBlocked(n.x,n.y,who)){const f=nearestFree(n.x,n.y,who);n.x=f.x;n.y=f.y}
 }
 // separación: los muñecos no se solapan/colisionan entre sí
 const liv=alive();
 for(let i=0;i<liv.length;i++)for(let j=i+1;j<liv.length;j++){const a=liv[i],b=liv[j];
  let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
  if(d<1.5){if(d<.01){dx=Math.random()-.5;dy=Math.random()-.5;d=Math.hypot(dx,dy)}
   const push=(1.5-d)/2;const ax=a.x-dx/d*push,ay=a.y-dy/d*push,bx=b.x+dx/d*push,by=b.y+dy/d*push;
   if(!isBlocked(ax,ay,whoFor(a))){a.x=ax;a.y=ay}if(!isBlocked(bx,by,whoFor(b))){b.x=bx;b.y=by}}}
 // fieras que atacan la cueva: vida y resistencia de la cueva
 S.raidTimer-=dt;
 if(S.raidTimer<=0){S.raidTimer=240+Math.random()*180;const a=Math.random()*6.283;
  {const kind=Math.random()<.5?'lobo':'oso';const sp=nearestFree(Math.cos(a)*150,Math.sin(a)*150,{kind:'fiera',size:kind==='oso'?'grande':'pequeno'});
   S.hostiles.push({x:sp.x,y:sp.y,hp:70,maxhp:70,kind,size:kind==='oso'?'grande':'pequeno',atk:0,path:[],repath:0});}
  log('🐺 ¡Una fiera se acerca a la cueva! Los defensores la frenan; la cueva resiste.')}
 for(const f of S.hostiles){if(f.hp<=0)continue;
  const who={kind:'fiera',size:f.size||(f.kind==='oso'?'grande':'pequeno')};
  // Desde dentro de la cueva infligen daño multiplicado por el nº de miembros dentro
  const insideN=insideMembers().filter(m=>m.role!=='bebé').length;
  if(insideN>0&&Math.hypot(f.x,f.y-4)<58){const dps=caveDefenseDps();f.hp-=dps*dt;
   f.defLog=(f.defLog||0)-dt;
   if(f.defLog<=0){f.defLog=6;log('🏹 Defensa desde la cueva: '+insideN+' dentro × 3 = '+dps+' daño/s contra la fiera.')}}
  if(f.hp<=0){if(!f.deadLogged){f.deadLogged=true;S.res.comida+=10;log('🏹 Fiera abatida: +10 comida.')}continue}
  // La fiera caza al miembro de fuera más cercano; si no, va a la cueva.
  // Respeta montaña y agua: lobo (pequeño) no entra al agua, oso vadea <0,50 m.
  let prey=null,pd=1e9;
  for(const m of alive()){if(m.inside||m.role==='bebé')continue;const d=Math.hypot(m.x-f.x,m.y-f.y);if(d<pd){pd=d;prey=m}}
  const huntPrey=prey&&pd<42;
  const tx=huntPrey?prey.x:0,ty=huntPrey?prey.y:4,td=huntPrey?pd:Math.hypot(f.x,f.y-4);
  const reach=huntPrey?2.3:17;
  if(td>reach){
   f.repath=(f.repath||0)-dt;
   if(!f.path||!f.path.length||f.repath<=0){f.repath=1.2;f.path=findPath(f.x,f.y,tx,ty,who)||[]}
   const w=f.path[0]||{x:tx,y:ty};
   if(Math.hypot(w.x-f.x,w.y-f.y)<1.6)f.path.shift();
   const dx=w.x-f.x,dy=w.y-f.y,d=Math.hypot(dx,dy)||1;
   const nx=f.x+dx/d*3.4*dt,ny=f.y+dy/d*3.4*dt;
   if(!isBlocked(nx,ny,who)){f.x=nx;f.y=ny}
   else if(!isBlocked(nx,f.y,who))f.x=nx;
   else if(!isBlocked(f.x,ny,who))f.y=ny;
   else f.path=[];
  }else{
   f.atk+=dt;
   if(f.atk>=1){f.atk=0;
    if(huntPrey&&prey.hp>0){
     if(Math.random()<blockChance(prey))log('🛡 '+prey.name+' bloquea el ataque de la fiera con su escudo/agilidad.');
     else{const dmg=Math.max(1,Math.round((f.kind==='oso'?13:9)-defenseOf(prey)));
      prey.hp-=dmg;log('🐺 La fiera hiere a '+prey.name+': -'+dmg+' salud (defensa '+defenseOf(prey)+'). '+(prey.hp<=0?'☠ Ha muerto.':'Se defiende a '+(equipItem(prey,'arma')?.icon||'👊')+'.'))}
    }else{
     const dmg=Math.max(1,Math.round(7*(1-S.cave.resistance/100)));
     S.cave.hp-=dmg;log('🕳 La fiera golpea la cueva: -'+dmg+' vida (resistencia '+S.cave.resistance+'%). Vida cueva '+Math.max(0,Math.round(S.cave.hp))+'/'+S.cave.maxhp);
     if(S.cave.hp<=0)checkEnd();
    }
   }
  }
 }
 S.hostiles=S.hostiles.filter(f=>f.hp>0);
 tickGroups(dt);
 tickWeather(dt);
 S.revealTimer+=dt;if(S.revealTimer>.4){S.revealTimer=0;revealClan()}
 if(S.auto)autoOrders();
 checkEnd();
}
function tickGroups(dt){
 for(const g of S.groups||[]){
  g.tradeCd=Math.max(0,(g.tradeCd||0)-dt);g.attackCd=Math.max(0,(g.attackCd||0)-dt);g.warnCd=Math.max(0,(g.warnCd||0)-dt);
  if(!g.discovered&&isExplored(g.x,g.y)){g.discovered=true;
   log('👥 Grupo humano descubierto: '+g.name+' · horizonte '+horizonName(g.horizon)+' (tú: '+currentHorizon()+', nunca más de +1) · 👥'+g.pop+' · '+relationOf(g).icon+' '+relationOf(g).label+' ('+Math.round(g.friendship)+'). Comercia, haz misiones o conquista su cueva en 👥 Grupos.')}
  if(g.status==='conquistado')continue;
  const rel=relationOf(g).key;
  if(g.discovered&&(rel==='enemigo'||rel==='hostil')){
   for(const m of alive()){if(m.inside||m.role==='bebé')continue;
    if(Math.hypot(m.x-g.x,m.y-g.y)<34){m.hp-=dt*(rel==='enemigo'?2.4:1.2);
     if(g.warnCd<=0){g.warnCd=14;log('⚔ '+g.name+' ('+rel+') ataca a '+m.name+' cerca de su cueva. Aléjalo, hazlo amigo con misiones/comercio o conquista la cueva.')}
     if(m.hp<=0&&!m.deadLogged){m.deadLogged=true;log('☠ '+m.name+' ha muerto a manos de '+g.name+'.')}}}
   g.raidCd-=dt;
   if(g.discovered&&rel==='enemigo'&&g.raidCd<=0){g.raidCd=260+Math.random()*220;
    const dmg=Math.max(2,Math.round((6+g.horizon*3)*(1-S.cave.resistance/100)));
    S.cave.hp-=dmg;log('⚔ Incursión de '+g.name+' (enemigo, '+horizonName(g.horizon)+'): golpea vuestra cueva -'+dmg+' vida. Refugio 🔔 y defensores.');
    if(S.cave.hp<=0)checkEnd()}
  }
 }
 // población: nacimientos/llegadas si hay comida, agua y plazas en cuevas
 S.birthTimer+=dt;
 if(S.birthTimer>=60){S.birthTimer=0;
  const cap=S.housing;
  if(S.population<cap&&S.res.comida>35&&S.res.agua>25&&alive().some(m=>m.age>=16&&m.age<60)){
   const born=Math.max(1,Math.min(4,Math.round(S.population*.04)));
   S.res.comida-=born*2;S.res.agua-=born;
   addPopulation(born,'nacimientos y llegadas al clan (+'+born+'). Plazas '+Math.floor(S.population)+'/'+cap+'.');
  }else if(S.population<150&&S.population>=cap){
   // sin plazas no crece: hacen falta más cuevas conquistadas/socias o viviendas tras el sedentarismo
  }
 }
 if(S.population<alive().length)S.population=alive().length;
 checkSedentary();
}
window.clanGroups=()=>{const el=$('#clan-groups');if(el)el.style.display='flex';renderGroups();renderHUD()};
function renderGroups(){const el=$('#clan-groups-body');if(!el||!S)return;
 const known=discoveredGroups(),unknown=(S.groups||[]).length-known.length;
 el.innerHTML=`<p>🌅 Tu horizonte: <b>${currentHorizon()}</b> · 🕳 <b>${S.caveCredits}/5</b> cuevas conquistadas o socias para el próximo horizonte · 👥 población <b>${Math.floor(S.population)}/150</b>${S.sedentary?' · 🏛 <b>SEDENTARIO</b>: cuevas = ayuntamientos, viviendas desbloqueadas':' para sedentarismo'}.</p>
 <p>Los otros grupos van a tu horizonte o <b>uno más, nunca más</b>. Amistad: ⚔ enemigo → 😠 hostil → 😐 neutral → 🙂 amigo → ⚖ comerciante → 🤝 socio. Sube comerciando y cumpliendo misiones; si son enemigos puedes <b>ocupar su cueva</b> conquistándola.</p>
 ${known.length?known.map(g=>{const rel=relationOf(g),m=g.mission,dist=Math.round(Math.hypot(g.x,g.y));
  const pct=Math.max(0,Math.min(100,(g.friendship+100)/2));
  return `<div class="clan-group">
   <div class="clan-group-head"><b>${g.type==='ayuntamiento'?'🏛':g.status==='conquistado'?'🏳':'🕳'} ${esc(g.name)}</b><span>${horizonName(g.horizon)} · 👥${g.pop} · ${dist} m</span></div>
   <div>${rel.icon} <b>${rel.label}</b> · amistad ${Math.round(g.friendship)}/100 · cueva ❤${Math.max(0,Math.round(g.caveHp))}/${g.caveMaxhp}${g.credited?' · ✅ cuenta para el horizonte':''}</div>
   <div class="clan-friend"><div style="width:${pct}%;background:${relationColor(g)}"></div></div>
   <div class="clan-friend-scale"><span>⚔ enemigo</span><span>😠 hostil</span><span>😐 neutral</span><span>🙂 amigo</span><span>⚖ comerciante</span><span>🤝 socio</span></div>
   ${g.status==='conquistado'?'<p>🏳 Cueva ocupada por tu clan'+(S.sedentary?' y convertida en ayuntamiento':'')+'.</p>':`
   <p>📜 Misión: entrega <b>${m.amount} ${m.res}</b> → amistad +22 y recompensa ${m.rewardRes==='conocimiento'?Math.max(3,Math.ceil(m.reward/4)):m.reward} ${m.rewardRes}.</p>
   <div class="clan-orders">
    <button ${g.friendship<=-60||g.tradeCd>0||S.res.comida<20?'disabled':''} onclick="clanGroupAction('${g.id}','trade')" title="Comerciar: das 20 comida">⚖ Comerciar (20🍖)</button>
    <button ${(S.res[m.res]||0)<m.amount?'disabled':''} onclick="clanGroupAction('${g.id}','mission')">📜 Cumplir misión</button>
    <button ${rel.key==='socio'||g.attackCd>0?'disabled':''} onclick="clanGroupAction('${g.id}','attack')">⚔ Atacar y ocupar cueva</button>
    <button onclick="clanGroupAction('${g.id}','go')">🗺 Ir a su cueva</button>
   </div>${g.tradeCd>0?'<small>Comercio en espera '+Math.ceil(g.tradeCd)+' s.</small>':''}${g.attackCd>0?'<small> Ataque en espera '+Math.ceil(g.attackCd)+' s.</small>':''}`}
  </div>`}).join(''):'<p>🧭 Aún no has descubierto ningún grupo: explora fuera de la niebla de guerra.</p>'}
 ${unknown?'<p>🌫 Quedan '+unknown+' grupos sin descubrir en la niebla.</p>':''}`;}
window.renderGroups=renderGroups;
window.clanGroupAction=(id,action)=>{const g=(S.groups||[]).find(v=>v.id===id);if(!g)return;
 if(action==='go'){S.cam.x=g.x;S.cam.y=g.y;S.cam.scale=Math.max(S.cam.scale,2.6);clanClose('clan-groups');log('🗺 Cámara en la cueva de '+g.name+' ('+horizonName(g.horizon)+', '+relationOf(g).label+').');renderHUD();return}
 if(g.status==='conquistado'){log('🏳 La cueva de '+g.name+' ya está ocupada por tu clan.');return}
 if(action==='trade'){
  if(g.friendship<=-60){log('⚔ '+g.name+' es enemigo: no comercia. Cumple una misión como tributo o conquista su cueva.');return}
  if(g.tradeCd>0){log('⚖ '+g.name+' aún no quiere comerciar ('+Math.ceil(g.tradeCd)+' s).');return}
  if(S.res.comida<20){log('⚖ Comerciar cuesta 20 comida del almacén.');return}
  S.res.comida-=20;g.tradeCd=45;
  const gainRes=g.horizon>=2?'bronce':g.horizon>=1?'piedra':'madera',gainAmt=g.horizon>=2?8:24;
  S.res[gainRes]=(S.res[gainRes]||0)+gainAmt;S.knowledge+=1;
  changeFriendship(g,12,'comercio: -20🍖, +'+gainAmt+' '+gainRes+', +1🧠.');
 }else if(action==='mission'){
  const m=g.mission;
  if((S.res[m.res]||0)<m.amount){log('📜 Misión de '+g.name+': faltan '+m.amount+' '+m.res+' en el almacén.');return}
  S.res[m.res]-=m.amount;
  const rewardAmt=m.rewardRes==='conocimiento'?Math.max(3,Math.ceil(m.reward/4)):m.reward;
  if(m.rewardRes==='conocimiento')S.knowledge+=rewardAmt;else S.res[m.rewardRes]=(S.res[m.rewardRes]||0)+rewardAmt;
  g.mission=makeMission(Math.random);
  changeFriendship(g,22,'misión cumplida: -'+m.amount+' '+m.res+', +'+rewardAmt+' '+m.rewardRes+'. Nueva misión en 👥 Grupos.');
 }else if(action==='attack'){
  if(relationOf(g).key==='socio'){log('🤝 '+g.name+' es socio: no se ataca a un socio. Su cueva ya cuenta para el horizonte.');return}
  if(g.attackCd>0){log('⚔ Tu clan se reagrupa ('+Math.ceil(g.attackCd)+' s).');return}
  g.attackCd=18;
  const fighters=alive().filter(m=>m.age>=13&&m.role!=='bebé');
  const strength=fighters.reduce((a,m)=>a+meleePower(m)+(rangedPower(m)?.atk||0),0);
  const defense=g.pop*(2.2+g.horizon*1.4)+g.caveHp/28;
  const dmg=Math.max(18,Math.round(strength*2.6-defense*.5));
  const clanDmg=Math.max(0,Math.round(defense*.75-strength*.35));
  g.caveHp-=dmg;g.pop=Math.max(4,g.pop-Math.round(dmg/95));
  if(clanDmg>0&&fighters.length){const each=Math.ceil(clanDmg/fighters.length);
   fighters.forEach(m=>{m.hp-=Math.max(0,each-defenseOf(m));if(m.hp<=0&&!m.deadLogged){m.deadLogged=true;log('☠ '+m.name+' ha muerto atacando la cueva de '+g.name+'.')}})}
  changeFriendship(g,-35,'ataque a su cueva: -'+dmg+' vida de cueva'+(clanDmg?', tu clan sufre -'+clanDmg+' salud repartida':'')+'.');
  if(g.caveHp<=0){g.caveHp=0;g.status='conquistado';g.friendship=-100;g.type=S.sedentary?'ayuntamiento':'cueva';
   reveal(g.x,g.y,70);
   log('🏳 ¡CUEVA OCUPADA! '+g.name+' cae y su cueva pasa a tu clan'+(S.sedentary?' como ayuntamiento':'')+'.');
   gainCaveCredit(g,'conquista');
  }else log('⚔ La cueva de '+g.name+' resiste: ❤'+Math.round(g.caveHp)+'/'+g.caveMaxhp+'. Ataca de nuevo o hazlos amigos con misiones/comercio.');
 }
 renderGroups();renderHUD();checkEnd()};
function harvest(m){
 const mult=(S.tech.has('talla')?1.5:1);
 const gain=(res,amt)=>{const put=addToBag(m,res,amt);S.knowledge+=.35;gainXp(m,4);
  if(put<amt)log('🎒 Bolsa de '+m.name+' llena ('+BAG_CAP+'/'+BAG_CAP+'): vuelve a depositar a la cueva.');
  if(bagLoad(m)>=BAG_CAP&&!m.returning)goCave(m,'bolsa');};
 switch(m.order){
  case 'madera':{let t=m.target;
    if(!t||t.hp<=0)t=m.target=((S.tech.has('hacha')&&hasAxe(m))?nearestNode('arbol',m.x,m.y):null)||nearestNode('arbusto',m.x,m.y);
    if(t&&(t.kind==='arbol'||t.kind==='arbusto')){
    if(t.kind==='arbol'&&!(S.tech.has('hacha')&&hasAxe(m))){ // sin hacha equipada: a arbustos pequeños, a mano y sin material
     const bush=nearestNode('arbusto',m.x,m.y);
     if(bush){log('🌿 '+m.name+' sin hacha equipada tala arbustos pequeños a mano (🪵'+Math.ceil(bush.hp)+'/'+bush.maxhp+'). Árboles: fabrica el hacha en su tarjeta (5 piedra + 2 madera).');
      m.target=bush;if(!m.returning)setDestination(m,bush.x,bush.y)}
     else{log('🪓 Sin hacha descubierta no se tala el árbol y no hay arbustos descubiertos.');m.order='descansar'}break}
    const room=BAG_CAP-bagLoad(m);
    if(room<=0){goCave(m,'bolsa');break} // no se pierde madera del árbol por bolsa llena
    const chunk=Math.min(t.hp,Math.round(12*mult),room);t.hp-=chunk;gain('madera',chunk);
    if(t.hp<=0){t.respawn=t.built?0:240;log((t.kind==='arbusto'?'🌿 Arbusto pequeño talado a mano':'🌲 Árbol de '+t.h.toFixed(0)+' m talado')+': dio '+t.wood+' madera en total, queda 🪵0/'+t.maxhp+'. Rebrota en 4 min si no construyes encima.');
     m.target=((S.tech.has('hacha')&&hasAxe(m))?nearestNode('arbol',m.x,m.y):null)||nearestNode('arbusto',m.x,m.y);if(m.target&&!m.returning)setDestination(m,m.target.x,m.target.y)}}break}
  case 'piedra':case 'cobre':{let t=m.target;if(!t||t.hp<=0)t=m.target=nearestNode('roca',m.x,m.y)||nearestNode('cantera',m.x,m.y);
    if(t){const room=BAG_CAP-bagLoad(m);if(room<=0){goCave(m,'bolsa');break}
    const chunk=Math.min(t.kind==='cantera'?Math.round(14*mult):Math.min(t.hp,Math.round(14*mult)),room);t.hp-=chunk;gain('piedra',chunk);
    if(t.kind!=='cantera'&&t.hp<=0){log('🪨 Roca agotada: dio '+t.yield+' piedra según su tamaño.');t.respawn=300;m.target=nearestNode('roca',m.x,m.y)||nearestNode('cantera',m.x,m.y);if(m.target&&!m.returning)setDestination(m,m.target.x,m.target.y)}}break}
  case 'mineral':{let t=m.target;if(!t||t.hp<=0)t=m.target=nearestNode('mineral',m.x,m.y)||nearestNode('cantera',m.x,m.y);
    if(t){const room=BAG_CAP-bagLoad(m);if(room<=0){goCave(m,'bolsa');break}
    const chunk=Math.min(t.kind==='cantera'?10:Math.min(t.hp,10),room);t.hp-=chunk;gain(t.mineral,chunk);
    if(t.kind==='cantera'&&Math.random()<.2)log('⛏ Cantera de '+t.mineral+' en la montaña: recurso casi infinito.');
    if(t.kind!=='cantera'&&t.hp<=0){log('💎 Rastro de '+t.mineral+' agotado ('+t.yield+' en total).');t.respawn=600;m.target=nearestNode('mineral',m.x,m.y)||nearestNode('cantera',m.x,m.y);if(m.target&&!m.returning)setDestination(m,m.target.x,m.target.y)}}break}
  case 'arcilla':case 'arena':{let t=m.target;if(!t||t.hp<=0)t=m.target=nearestNode(m.order,m.x,m.y);
    if(t){const room=BAG_CAP-bagLoad(m);if(room<=0){goCave(m,'bolsa');break}
    const chunk=Math.min(t.hp,9,room);t.hp-=chunk;gain(m.order,chunk);
    if(t.hp<=0){t.respawn=420;m.target=nearestNode(m.order,m.x,m.y);if(m.target&&!m.returning)setDestination(m,m.target.x,m.target.y)}}break}
  case 'orilla':{let t=m.target;if(!t||t.hp<=0)t=m.target=nearestNode('agua_recurso',m.x,m.y);
    if(t){const room=BAG_CAP-bagLoad(m);if(room<=0){goCave(m,'bolsa');break}
    const chunk=Math.min(t.hp,7,room);t.hp-=chunk;
    gain(t.subtype==='peces'?'comida':t.subtype,chunk);
    if(t.hp<=0){t.respawn=360;m.target=nearestNode('agua_recurso',m.x,m.y);
     if(m.target&&!m.returning){const bp=bankPointNear(m.target.x,m.target.y,m.x,m.y);setDestination(m,bp?bp.x:m.target.x,bp?bp.y:m.target.y)}}}break}
  case 'agua':gain('agua',8);break;
  case 'pescar':gain('comida',S.tech.has('anzuelo')?9:4);break;
  case 'alimentos':case 'cultivar':{const t=m.target;const amt=m.order==='cultivar'?10:6;if(t)t.hp-=amt;gain('comida',amt);if(t&&t.hp<=0){t.respawn=150;m.target=nearestNode('arbusto',m.x,m.y);if(m.target&&!m.returning)setDestination(m,m.target.x,m.target.y)}break}
  case 'cazar':case 'atacar':case 'trampas':case 'domesticar':{const t=m.target;if(t&&S.hostiles.includes(t)){t.hp-=meleePower(m)*2;if(t.hp<=0&&!t.deadLogged){t.deadLogged=true;gainXp(m,22);log('👊 '+m.name+' abate a la fiera a puños/arma.')}break}
    if(t){const rp=rangedPower(m);t.hp-=Math.round((rp?rp.atk+18:meleePower(m)*2)*(m.order==='trampas'?1.3:1));gainXp(m,6);
    if(Math.random()<.12&&m.order==='cazar'){m.hp-=12;log('🦌 '+m.name+' resulta herido cazando.')}
    if(t.hp<=0){gain('comida',t.yield);t.respawn=300;log('🏹 Presa cobrada: +'+t.yield+' comida a la bolsa de '+m.name+'.');m.target=nearestNode('animal',m.x,m.y);if(m.target&&!m.returning)setDestination(m,m.target.x,m.target.y)}}break}
  case 'construir':{if(!S.sedentary){log('🏠 Viviendas bloqueadas hasta el sedentarismo: población '+Math.floor(S.population)+'/150. Conquista o haz socias cuevas y crece.');m.order='descansar';break}if(S.res.madera>=20&&S.res.piedra>=10){S.res.madera-=20;S.res.piedra-=10;const b={x:m.x+8,y:m.y};S.buildings.push(b);
    S.nodes.forEach(n=>{if(Math.hypot(n.x-b.x,n.y-b.y)<10){n.built=true;n.respawn=0}});log('🏠 Cabaña construida: el terreno ocupado ya no rebrota.')}else log('🏠 Faltan 20 madera y 10 piedra en el almacén de la cueva (deposita tu bolsa primero).');m.order='descansar';break}
  case 'camino':{const bp=m.buildPoint||{x:m.x,y:m.y};
    const dx=bp.x-m.x,dy=bp.y-m.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
    for(let i=0;i<10;i++){const px=m.x+ux*i*6,py=m.y+uy*i*6;if(waterDepth(px,py)<.5)S.pathsBuilt.push({x:px,y:py,kind:'sendero'})} // camino no crea vado en agua profunda: para eso, puente
    S.knowledge+=1;log('🛤 Camino abierto por '+m.name+': ya se puede cruzar por este paso.');
    m.order='descansar';m.buildPoint=null;break}
  default:gain('comida',2);
 }
 renderHUD();
}
let autoT=0;
function autoOrders(){autoT+=1;if(autoT<50)return;autoT=0;
 const needs=[];if(S.res.comida<45)needs.push('alimentos','cazar','pescar');if(S.res.agua<40)needs.push('agua');if(S.res.madera<35)needs.push('madera');needs.push('piedra','alimentos');
 // siempre una cuidadora con el bebé junto al fuego
 if(!caregiver()){const cg=alive().find(m=>m.age>=13&&(m.job==='cuidador/a'||m.sex==='F'||m.age>60));
  if(cg){cg.job='cuidador/a';cg.order='descansar';cg.returning=null;setDestination(cg,5,17);log('👶 '+cg.name+' se queda de cuidadora junto al fuego con el bebé.')}}
 if(S.refuge)return;
 alive().filter(m=>m.state==='idle'&&!m.returning&&!m.inside&&!m.sheltering&&m.role!=='bebé'&&m.satiety>=30&&m.thirst>=30&&!(m.job==='cuidador/a'&&Math.hypot(m.x-8,m.y-19)<28)).forEach((m,i)=>{
  const safe=m.age<13||m.age>60;const pref=ROLE_ORDER[m.job];
  const ord=safe?(i%2?'alimentos':'agua'):(pref&&pref!=='descansar'?pref:needs[i%needs.length]);
  if(orderTarget(ord,m))giveOrder([m.id],ord);else giveOrder([m.id],'explorar');});
}
function drawSprite(ctx,name,x,y,w,h,flip,alpha){
 const im=SPRITES[name];if(!im||!im.complete||!im.naturalWidth)return false;
 ctx.save();if(alpha!==undefined)ctx.globalAlpha=alpha;
 if(flip){ctx.translate(x,y);ctx.scale(-1,1);ctx.drawImage(im,-w/2,-h,w,h)}
 else ctx.drawImage(im,x-w/2,y-h,w,h);
 ctx.restore();return true;
}
function ordersAvailable(){const o=[...ORDERS];TECH.forEach(t=>{if(t.order&&S.tech.has(t.id))o.push(t.order)});return o}
function renderHUD(){
 if(!S)return;
 const el=$('#clan-hud-main');if(!el)return;
 const sel=[...S.selected].map(id=>S.members.find(m=>m.id===id)).filter(Boolean);
 const resEl=$('#clan-resources');
 if(resEl)resEl.innerHTML=`<div class="clan-res" title="Solo recursos desbloqueados">${visibleResources()}</div>
 <div class="clan-top-btns"><button id="clan-auto-btn" onclick="clanAuto()" title="Automático">${S.auto?'⏸ Auto':'▶ Auto'}</button>
 <button id="clan-refuge-btn" onclick="clanRefuge()" title="Campana de refugio">${S.refuge?'🔕 Salir':'🔔 Refugio'} ${insideMembers().length}/${CAVE_CAP}</button>
 <button onclick="clanOrder('explorar')" title="Explorar">🧭 Explorar</button>
 <button onclick="clanOrders()" title="Órdenes del seleccionado">${S.ordersOpen?'✖ Órdenes':'📜 Órdenes'}</button>
 <button onclick="clanGroups()" title="Otros grupos humanos, amistad, comercio, misiones y conquista">👥 Grupos ${discoveredGroups().length}/${(S.groups||[]).length}</button>
 <button onclick="clanTech()" title="Árbol de conocimiento">🌳 Saber</button>
 <button onclick="clanSound()" title="Mar y gaviotas">${soundOn?'🔊':'🔇'}</button>
 <button onclick="clanSpeed()" title="Velocidad">⏩x${S.speed}</button>
 <button onclick="clanFire()" title="Reavivar fuego">🔥</button></div>
 ${S.ordersOpen?`<div class="clan-sel">${sel.length?sel.map(m=>`<button class="clan-chip" onclick="clanSelect('${m.id}')">${m.name} · ❤${Math.round(m.hp)} · 🎒${Math.round(bagLoad(m))}/${BAG_CAP} · 🍖${Math.round(m.satiety)} 💧${Math.round(m.thirst)} · ${m.inside?'🔔 dentro':m.returning?'↩ cueva':m.order}</button>`).join(''):'Selecciona un miembro (clic izquierdo)'}</div>
 <div class="clan-orders clan-orders-wrap">${ordersAvailable().map(([id,label])=>`<button onclick="clanOrder('${id}')">${label}</button>`).join('')}</div>`:''}`;
 const catBtns=BUILD_CATS.map(([id,label])=>`<button class="${S.buildCat===id?'clan-cat-on':''}" onclick="clanBuildCat('${id}')">${label}</button>`).join('');
 let sub='';
 if(S.buildCat){const items=BUILDINGS.filter(b=>b.cat===S.buildCat);
  sub=`<div class="clan-build-sub">${items.map(b=>{const lock=buildLockedReason(b),locked=!!lock,afford=canAfford(b.cost);
   return `<button ${locked||!afford?'disabled':''} onclick="clanBuild('${b.id}')" title="${esc(b.desc)}">${locked?'🔒':b.icon} ${b.name}<small>${locked?b.era+' · '+lock:costText(b.cost)+' · '+b.desc}</small></button>`}).join('')}
  ${S.buildCat==='vivienda'?`<span class="clan-housing">🏠 plazas ${Math.floor(S.population)}/${S.housing} · horizonte: ${currentHorizon()} · ${S.sedentary?'🏛 sedentario: viviendas desbloqueadas':'👥 sedentarismo a 150 pob.'}</span>`:''}</div>`}
 const pl=S.buildPlacement,plB=pl?BUILDINGS.find(v=>v.id===pl.id):null;
 const plHtml=pl&&plB?`<div class="clan-placement ${pl.valid?'ok':'bad'}"><span>${plB.icon} <b>${plB.name}</b>${plB.cat==='caminos'?' · orientación <b>'+rotLabel(pl.rot||0)+'</b> · '+(plB.id==='sendero'?'+20% velocidad':'+30% velocidad'):''} · ${pl.valid?'✅ solar válido':'⛔ '+esc(pl.reason)} · ${pl.confirm?'toca el mapa para mover el fantasma y confirma':'clic para construir · Mayús+clic para varios · clic derecho/Esc cancela'}</span>${plB.cat==='caminos'?`<button onclick="clanRotateBuild()" title="Girar el tramo 45° (tecla R)">🔄 Girar (R)</button>`:''}${pl.confirm?`<button ${pl.valid?'':'disabled'} onclick="clanConfirmBuild()">✅ Construir aquí</button>`:''}<button onclick="clanCancelBuild()">✖ Cancelar</button></div>`:'';
 el.innerHTML=`${plHtml}<div class="clan-bottom-row"><button class="clan-cave-btn" onclick="clanCave()" title="Interior de la cueva y habitantes">${S.sedentary?'🏛 Ayuntamiento':'🕳 Cueva'} ${insideMembers().length}/${CAVE_CAP}</button>${catBtns}</div>
 ${sub||`<div class="clan-log">🏗 Construcción por horizontes culturales (${currentHorizon()} · 🕳${S.caveCredits}/5 · 👥${Math.floor(S.population)}/150): elige Vivienda, Caminos, Talleres, Servicios o Militares · clic izq. selecciona, der. ordena · cámara: bordes, flechas/WASD o arrastrar · construye eligiendo solar sin niebla · ${S.log[0]||''}</div>`}`;
 const clock=$('#clan-clock');
 if(clock){const icons=['🌸','☀️','🍂','❄️'],ll=worldToLonLat(S.cam.x,S.cam.y),wind=windInfo();
  const alt=terrainAlt(S.cam.x,S.cam.y),dep=waterDepth(S.cam.x,S.cam.y);
  clock.innerHTML=`<div class="clan-clock-main">${icons[((S.season%4)+4)%4]} <b>${seasonName()}</b> · Año ${S.year} <span class="clan-temp">${temperature()}°C</span></div>
  <div class="clan-clock-sub">${weatherLabel().icon} ${weatherLabel().label} · 💨 viento ${wind.dir} ${wind.kmh} km/h · ⛰ altitud ${alt} m${dep?' · 💧 profundidad '+dep.toFixed(2).replace('.',',')+' m':''} · 📍 lat ${ll.lat.toFixed(3)}°</div>
  <div class="clan-clock-sub">${esc(S.clanName)} · ${S.info.short} · 🌅 ${currentHorizon()} · 👥 ${Math.floor(S.population)}/150 · 🕳 ${S.caveCredits}/5</div>`}
 if($('#clan-cave')&&$('#clan-cave').style.display==='flex'&&document.activeElement.tagName!=='INPUT')renderCave();
 renderCard(false);
}
const MAP_ZOOMS={local:{label:'Local',span:0.0045,desc:'≈450 m · tu territorio explorado'},regional:{label:'Regional',span:1.4,desc:'≈150 km · la región de la cuna'},continental:{label:'Continental',span:48,desc:'≈5.000 km · el continente'},global:{label:'Global',span:360,desc:'Planeta completo fijo · 40.075 km'}};
function worldToLonLat(x,y){const c=Math.max(.2,Math.cos(S.info.lat*Math.PI/180));return{lon:S.info.lon+x/(111320*c),lat:S.info.lat-y/110570}}
function drawMinimap(cv){
 // El minimapa refleja lo que se ve en pantalla: misma proyección isométrica,
 // mismo encuadre de cámara, niebla incluida. Clic abre el mapa grande por zooms.
 if(!cv||!S)return;const ctx=cv.getContext('2d');
 const W=cv.width=cv.clientWidth*devicePixelRatio,H=cv.height=cv.clientHeight*devicePixelRatio;
 if(!W||!H)return;
 const main=$('#clan-canvas');
 const mw=main?main.clientWidth:1280,mh=main?main.clientHeight:800;
 const k=Math.min(W/mw,H/mh); // escala pantalla -> minimapa
 const P=(x,y)=>{const dx=x-S.cam.x,dy=y-S.cam.y;
  return [W/2+(dx-dy)*ISO_X*S.cam.scale*k,H/2+(dx+dy)*ISO_Y*S.cam.scale*k]};
 ctx.fillStyle='#141a10';ctx.fillRect(0,0,W,H);
 // suelo visible (baldosas 16 m dentro del encuadre)
 const corners=[[-mw/2,-mh/2],[mw/2,-mh/2],[mw/2,mh/2],[-mw/2,mh/2]].map(([sx,sy])=>{
  const a=(sx/S.cam.scale)/ISO_X,b=(sy/S.cam.scale)/ISO_Y;
  return{x:S.cam.x+(a+b)/2,y:S.cam.y+(b-a)/2}});
 const minX=Math.min(...corners.map(c=>c.x))-16,maxX=Math.max(...corners.map(c=>c.x))+16;
 const minY=Math.min(...corners.map(c=>c.y))-16,maxY=Math.max(...corners.map(c=>c.y))+16;
 for(let gx=Math.floor(minX/16)*16;gx<maxX;gx+=16)for(let gy=Math.floor(minY/16)*16;gy<maxY;gy+=16){
  const pts=[P(gx,gy),P(gx+16,gy),P(gx+16,gy+16),P(gx,gy+16)];
  ctx.fillStyle=isWater(gx+8,gy+8)?'#2f6184':S.info.ground;
  ctx.beginPath();pts.forEach((pt,i)=>i?ctx.lineTo(pt[0],pt[1]):ctx.moveTo(pt[0],pt[1]));ctx.closePath();ctx.fill();
 }
 // montañas, nodos explorados, edificios, cueva, fieras y clan: como en pantalla
 for(const mt of S.mountains){const[x,y]=P(mt.x,mt.y);if(x<-30||y<-30||x>W+30||y>H+30)continue;
  ctx.fillStyle='#8a7a68';ctx.beginPath();ctx.moveTo(x,y-mt.h*.5*S.cam.scale*k);
  ctx.lineTo(x-mt.r*ISO_X*S.cam.scale*k,y);ctx.lineTo(x+mt.r*ISO_X*S.cam.scale*k,y);ctx.closePath();ctx.fill()}
 for(const n of S.nodes){if(n.hp<=0||!isExplored(n.x,n.y))continue;const[x,y]=P(n.x,n.y);
  if(x<0||y<0||x>W||y>H)continue;
  ctx.fillStyle=n.kind==='arbol'?'#1e4620':n.kind==='roca'?'#9a968c':n.kind==='animal'?'#c98a5a':n.kind==='arbusto'?'#7fae4c':'#ffd76a';
  ctx.beginPath();ctx.arc(x,y,Math.max(1.2*devicePixelRatio,(n.copa||2)*S.cam.scale*k*.7),0,7);ctx.fill()}
 for(const b of S.buildings){const[x,y]=P(b.x,b.y);ctx.fillStyle='#e8b477';ctx.fillRect(x-2.5*devicePixelRatio,y-2.5*devicePixelRatio,5*devicePixelRatio,5*devicePixelRatio)}
 for(const g of S.groups||[]){if(!g.discovered&&g.status!=='conquistado')continue;const[x,y]=P(g.x,g.y);if(x<0||y<0||x>W||y>H)continue;
  ctx.fillStyle=relationColor(g);ctx.strokeStyle='#000';ctx.lineWidth=devicePixelRatio;
  ctx.beginPath();ctx.arc(x,y,4*devicePixelRatio,0,7);ctx.fill();ctx.stroke()}
 {const[x,y]=P(0,10);ctx.fillStyle='#ffd76a';ctx.strokeStyle='#5a3a1a';ctx.lineWidth=devicePixelRatio;
  ctx.beginPath();ctx.arc(x,y,4*devicePixelRatio,0,7);ctx.fill();ctx.stroke()}
 // niebla de guerra sobre el minimapa, igual que en pantalla
 for(let gx=Math.floor(minX/FOG_CELL)*FOG_CELL;gx<maxX;gx+=FOG_CELL)for(let gy=Math.floor(minY/FOG_CELL)*FOG_CELL;gy<maxY;gy+=FOG_CELL){
  if(isExplored(gx+FOG_CELL/2,gy+FOG_CELL/2))continue;
  const pts=[P(gx,gy),P(gx+FOG_CELL,gy),P(gx+FOG_CELL,gy+FOG_CELL),P(gx,gy+FOG_CELL)];
  ctx.fillStyle='rgba(4,7,12,.88)';ctx.beginPath();
  pts.forEach((pt,i)=>i?ctx.lineTo(pt[0],pt[1]):ctx.moveTo(pt[0],pt[1]));ctx.closePath();ctx.fill()}
 for(const f of S.hostiles){if(f.hp<=0||!isExplored(f.x,f.y))continue;const[x,y]=P(f.x,f.y);
  ctx.fillStyle='#ff5040';ctx.beginPath();ctx.arc(x,y,3*devicePixelRatio,0,7);ctx.fill()}
 for(const m of alive()){const[x,y]=P(m.x,m.y);if(x<0||y<0||x>W||y>H)continue;
  ctx.fillStyle=S.selected.has(m.id)?'#ffd76a':'#ffffff';
  ctx.strokeStyle='rgba(0,0,0,.7)';ctx.lineWidth=devicePixelRatio;
  ctx.beginPath();ctx.arc(x,y,(S.selected.has(m.id)?3.4:2.6)*devicePixelRatio,0,7);ctx.fill();ctx.stroke()}
 // marco de la vista actual
 ctx.strokeStyle='rgba(255,215,106,.95)';ctx.lineWidth=1.6*devicePixelRatio;
 ctx.strokeRect(devicePixelRatio,devicePixelRatio,W-2*devicePixelRatio,H-2*devicePixelRatio);
}
function drawPlanet(cv,zoomKey,mini){
 if(!cv||!S)return;const ctx=cv.getContext('2d');
 const W=cv.width=cv.clientWidth*devicePixelRatio,H=cv.height=cv.clientHeight*devicePixelRatio;
 const z=MAP_ZOOMS[zoomKey]||MAP_ZOOMS.local;
 let cx=S.info.lon,cy=S.info.lat;
 if(zoomKey==='global'){cx=12;cy=22}
 const spanLon=z.span,spanLat=spanLon*H/W*Math.max(.35,Math.cos(cy*Math.PI/180));
 const px=lon=>W/2+(lon-cx)/spanLon*W, py=lat=>H/2-(lat-cy)/spanLat*H;
 ctx.fillStyle='#0d2c44';ctx.fillRect(0,0,W,H);
 const E=window.EARTH;
 if(E){
  const poly=(pts,fill)=>{ctx.fillStyle=fill;ctx.beginPath();pts.forEach((pt,i)=>{let lon=pt[0];if(zoomKey!=='global'){while(lon-cx>180)lon-=360;while(lon-cx<-180)lon+=360}const X=px(lon),Y=py(pt[1]);i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)});ctx.closePath();ctx.fill()};
  E.LAND.forEach(p=>poly(p,'#6b7248'));E.BRIDGES.forEach(p=>poly(p,'#7d8455'));
  E.SEAS.forEach(p=>poly(p,'#0d2c44'));
  ctx.fillStyle='#6b7248';E.ISLETS.forEach(e=>{ctx.beginPath();ctx.ellipse(px(e[0]),py(e[1]),Math.max(1,e[2]/spanLon*W),Math.max(1,e[3]/spanLat*H),0,0,7);ctx.fill()});
  ctx.fillStyle='#2a6a94';E.LAKES.forEach(L=>{ctx.beginPath();ctx.ellipse(px(L[1]),py(L[2]),Math.max(1,L[3]/spanLon*W),Math.max(1,L[4]/spanLat*H),0,0,7);ctx.fill()});
  if(zoomKey!=='local'){ctx.strokeStyle='rgba(240,220,180,.5)';ctx.lineWidth=Math.max(1,devicePixelRatio);
   E.RANGES.forEach(r=>{ctx.beginPath();r[3].forEach((pt,i)=>{const X=px(pt[0]),Y=py(pt[1]);i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)});ctx.stroke()});}
 }
 // Niebla: todo oscuro salvo celdas exploradas
 const fog=document.createElement('canvas');fog.width=W;fog.height=H;const f=fog.getContext('2d');
 f.fillStyle='rgba(4,7,12,.94)';f.fillRect(0,0,W,H);f.globalCompositeOperation='destination-out';
 const cellDegLat=FOG_CELL/110570,cellPx=Math.max(2.2,cellDegLat/spanLat*H*1.15);
 for(const key of S.explored){const[gx,gy]=key.split(',').map(Number);
  const ll=worldToLonLat(gx*FOG_CELL+FOG_CELL/2,gy*FOG_CELL+FOG_CELL/2);
  const X=px(ll.lon),Y=py(ll.lat);if(X<-20||Y<-20||X>W+20||Y>H+20)continue;
  f.beginPath();f.arc(X,Y,cellPx,0,7);f.fill();}
 ctx.drawImage(fog,0,0);
 if(zoomKey==='local'||zoomKey==='regional'){for(const n of S.nodes){if(n.hp<=0||!isExplored(n.x,n.y))continue;const ll=worldToLonLat(n.x,n.y);const X=px(ll.lon),Y=py(ll.lat);if(X<0||Y<0||X>W||Y>H)continue;
  ctx.fillStyle=n.kind==='arbol'?'#234d24':n.kind==='roca'?'#8a877e':n.kind==='animal'?'#a9744f':'#7fae4c';
  ctx.beginPath();ctx.arc(X,Y,Math.max(1.6,(n.copa||2)/2/(z.span*111320)*W),0,7);ctx.fill();}}
 if(zoomKey==='local'||zoomKey==='regional')for(const g of S.groups||[]){if(!g.discovered&&g.status!=='conquistado')continue;
  const ll=worldToLonLat(g.x,g.y),X=px(ll.lon),Y=py(ll.lat);if(X<0||Y<0||X>W||Y>H)continue;
  ctx.fillStyle=relationColor(g);ctx.strokeStyle='#000';ctx.beginPath();ctx.arc(X,Y,4*devicePixelRatio,0,7);ctx.fill();ctx.stroke()}
 // Cuna marcada sobre la niebla + clan
 const X0=px(S.info.lon),Y0=py(S.info.lat);
 ctx.strokeStyle='#ffd76a';ctx.lineWidth=2*devicePixelRatio;ctx.beginPath();ctx.arc(X0,Y0,(mini?5:9)*devicePixelRatio,0,7);ctx.stroke();
 ctx.fillStyle='#ffd76a';ctx.beginPath();ctx.arc(X0,Y0,3*devicePixelRatio,0,7);ctx.fill();
 if(!mini){ctx.font=`bold ${13*devicePixelRatio}px sans-serif`;ctx.textAlign='left';ctx.fillStyle='#ffe9c4';
  ctx.fillText('🕳 Cuna · '+S.info.short,X0+12*devicePixelRatio,Y0-8*devicePixelRatio);
  ctx.font=`${11*devicePixelRatio}px sans-serif`;ctx.fillStyle='rgba(255,255,255,.9)';
  ctx.fillText(E?E.fmtLatLon(S.info.lon,S.info.lat):'',X0+12*devicePixelRatio,Y0+8*devicePixelRatio);
  for(const m of alive()){const ll=worldToLonLat(m.x,m.y);ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(px(ll.lon),py(ll.lat),2.4*devicePixelRatio,0,7);ctx.fill()}
  ctx.fillStyle='rgba(0,0,0,.65)';ctx.fillRect(8*devicePixelRatio,8*devicePixelRatio,Math.min(W-16*devicePixelRatio,340*devicePixelRatio),24*devicePixelRatio);
  ctx.fillStyle='#fff';ctx.font=`${12*devicePixelRatio}px sans-serif`;
  ctx.fillText(z.label+' · '+z.desc+' · explorado: '+S.explored.size+' celdas',14*devicePixelRatio,24*devicePixelRatio);}
}
window.clanMap=(zoom)=>{if(zoom)S.mapZoom=zoom;const m=$('#clan-map');if(m)m.style.display='flex';
 document.querySelectorAll('.clan-zoom-btn').forEach(b=>b.classList.toggle('active',b.dataset.zoom===S.mapZoom));
 const info=$('#clan-map-info');if(info)info.textContent='Niebla de guerra: solo se ve lo explorado por tu clan. La cuna queda marcada. Mapa fijo semejante al planeta, igual para todos.';
 requestAnimationFrame(()=>drawPlanet($('#clan-map-canvas'),S.mapZoom,false))};
let soundOn=false,audioCtx=null,seaGain=null,gullTimer=null;
window.clanSound=()=>{soundOn=!soundOn;
 if(soundOn&&!audioCtx){try{audioCtx=new(window.AudioContext||window.webkitAudioContext)();
  const len=audioCtx.sampleRate*3,buf=audioCtx.createBuffer(1,len,audioCtx.sampleRate),d=buf.getChannelData(0);
  let last=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;last=(last+.02*w)/1.02;d[i]=last*3.2}
  const src=audioCtx.createBufferSource();src.buffer=buf;src.loop=true;
  const filt=audioCtx.createBiquadFilter();filt.type='lowpass';filt.frequency.value=520;
  seaGain=audioCtx.createGain();seaGain.gain.value=0;
  const lfo=audioCtx.createOscillator(),lfoG=audioCtx.createGain();
  lfo.frequency.value=.09;lfoG.gain.value=.035;lfo.connect(lfoG);lfoG.connect(seaGain.gain);
  src.connect(filt);filt.connect(seaGain);seaGain.connect(audioCtx.destination);src.start();lfo.start();
  gullTimer=setInterval(()=>{if(!soundOn||!S||S.cam.x<45)return; // gaviotas solo donde hay mar/río
   const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime;
   o.type='sine';o.frequency.setValueAtTime(1450,t);o.frequency.exponentialRampToValueAtTime(950,t+.28);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.045,t+.05);g.gain.exponentialRampToValueAtTime(.0001,t+.34);
   o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+.36)},4200);
 }catch(e){}}
 if(audioCtx&&audioCtx.resume)audioCtx.resume();
 log(soundOn?'🔊 Sonido de mar y gaviotas cerca del agua.':'🔇 Sonido de mar apagado.');renderHUD()};
function tickSeaSound(){if(!seaGain||!S)return;
 const near=soundOn?Math.max(0,Math.min(1,(S.cam.x-20)/130)):0; // solo donde hay mar/río al este
 seaGain.gain.setTargetAtTime(near*.14,audioCtx.currentTime,.4)}
window.clanSelect=id=>{S.selected=new Set([id]);openCard(id);renderHUD()};
window.clanCard=id=>openCard(id);
function openCard(id){cardMemberId=id;renderCard(true)}
window.clanCloseCard=()=>{cardMemberId=null;const el=$('#clan-card');if(el)el.style.display='none'};
window.clanAttr=(id,attr)=>{const m=S.members.find(x=>x.id===id);if(!m||m.attrPoints<=0)return;
 m.attrPoints--;m.attrs[attr]=(m.attrs[attr]||0)+1;
 if(attr==='resistencia'){m.maxhp+=6;m.hp=Math.min(m.maxhp,m.hp+6)}
 log('⭐ '+m.name+': '+attr+' '+m.attrs[attr]+' (quedan '+m.attrPoints+' puntos).');
 saveIdentity();renderCard(true);renderHUD()};
window.clanLearnSwim=id=>{const m=S.members.find(x=>x.id===id);if(!m||m.swim)return;
 if(!S.tech.has('nadar')){log('🔒 Para aprender a nadar primero descubre 🏊 Nadar en Conocimiento.');return}
 if(m.role==='bebé'){log('👶 El bebé no puede aprender a nadar: junto al fuego con cuidadora.');return}
 if(m.attrPoints<=0){log('🏊 '+m.name+' necesita 1 punto de atributo para aprender a nadar.');return}
 m.attrPoints--;m.swim=true;gainXp(m,15);
 log('🏊 '+m.name+' aprende a NADAR: ya puede cruzar agua de más de 0,50 m sin ahogarse (más lento).');
 saveIdentity();renderCard(true);renderHUD()};
window.clanEquip=(id,slot,itemId)=>{const m=S.members.find(x=>x.id===id);if(!m)return;
 const item=EQUIP[slot]&&EQUIP[slot].items[itemId];if(!item)return;
 if(m.equip[slot]===itemId)return;
 if(item.req&&!S.tech.has(item.req)){log('🔒 '+item.name+' requiere descubrir '+((TECH.find(t=>t.id===item.req)||{}).name||item.req)+'.');return}
 if(!canAfford(item.cost)){log('🎒 Faltan recursos en la cueva para '+item.name+': '+costText(item.cost)+'.');return}
 Object.entries(item.cost||{}).forEach(([k,v])=>S.res[k]-=v);
 m.equip[slot]=itemId;
 log(item.icon+' '+m.name+(item.craft?' fabrica con '+costText(item.cost)+' y equipa ':' equipa ')+item.name+' ('+EQUIP[slot].label+').'+(itemId==='hacha_piedra'?' Ya puede talar árboles.':'')+' Ataque 👊'+Math.round(meleePower(m))+' · Defensa 🛡'+defenseOf(m)+'.');
 saveIdentity();renderCard(true);renderHUD()};
function renderCard(force){
 const el=$('#clan-card');if(!el||!S)return;
 const m=S.members.find(x=>x.id===cardMemberId);
 if(!m){el.style.display='none';return}
 const now=performance.now();
 if(!force&&now-cardRenderAt<900)return;
 if(!force&&el.contains(document.activeElement))return;
 cardRenderAt=now;el.style.display='block';
 const sk=skillOf(m),rp=rangedPower(m);
 const slotHtml=Object.keys(EQUIP).map(slot=>{
  const cur=equipItem(m,slot);
  const opts=Object.entries(EQUIP[slot].items).map(([iid,it])=>{
   const locked=it.req&&!S.tech.has(it.req),afford=canAfford(it.cost),isCur=m.equip[slot]===iid;
   return `<button ${isCur||locked||!afford?'disabled':''} class="${isCur?'clan-eq-on':''}" onclick="clanEquip('${m.id}','${slot}','${iid}')" title="${esc(it.name)}${locked?' · requiere descubrir Hacha de piedra en Conocimiento':it.craft?' · fabricar y equipar':''}">${locked?'🔒':it.icon} ${it.craft&&!isCur?'Fabricar y equipar: ':''}${it.name}${Object.keys(it.cost||{}).length?'<small>'+costText(it.cost)+'</small>':''}</button>`}).join('');
  return `<div class="clan-eq-slot"><b>${EQUIP[slot].label}: ${cur.icon} ${cur.name}</b><div class="clan-eq-opts">${opts}</div></div>`}).join('');
 el.innerHTML=`<button class="clan-card-x" onclick="clanCloseCard()" aria-label="Cerrar tarjeta">✖</button>
 <div class="clan-card-head"><span class="clan-card-face"><img src="./public/assets/personajes/${modelCat(m)}-${m.model||0}.webp" onerror="this.onerror=null;this.src='./public/assets/personajes/${modelCat(m)}-${m.model||0}.svg'" alt="Modelo ${modelCat(m)} ${(m.model||0)+1} de 10" style="width:54px;height:72px;object-fit:contain"></span>
 <div><b>${esc(m.name)}</b> · ${m.role}, ${m.age} años · Nv ${m.level}<br>
 <span>Modelo ${modelCat(m)} ${(m.model||0)+1}/10 · ${m.job} · habilidad: <b>${sk.name} ${sk.level}</b> · XP ${Math.floor(m.xp||0)}</span><br>
 <span class="clan-card-action">${actionLabel(m)}</span></div></div>
 <div class="clan-card-bars">
  <span>❤ ${Math.max(0,Math.round(m.hp))}/${m.maxhp}</span><span>🍖 ${Math.round(m.satiety)}</span><span>💧 ${Math.round(m.thirst)}</span>
  <span>🎒 ${Math.round(bagLoad(m))}/${BAG_CAP} ${esc(bagText(m))}</span></div>
 <div class="clan-card-combat">🏊 Nadar: <b>${m.swim?'sí, cruza agua >0,50 m':S.tech.has('nadar')?'no sabe · puede aprender (1 punto)':'no sabe · descubre Nadar en Conocimiento'}</b>
 ${!m.swim?`<button ${S.tech.has('nadar')&&m.attrPoints>0&&m.role!=='bebé'?'':'disabled'} onclick="clanLearnSwim('${m.id}')">🏊 Aprender a nadar</button>`:''}
 ${waterDepth(m.x,m.y)>=.5&&!m.swim?' · <b style="color:#ff9a8a">🌊 AHOGÁNDOSE</b>':''}</div>
 <div class="clan-card-combat">👊 Ataque ${Math.round(meleePower(m))}${rp?' · '+rp.icon+' distancia '+Math.round(rp.atk)+' ('+rp.range+' m)':''} · 🛡 Defensa ${defenseOf(m)} · bloqueo ${Math.round(blockChance(m)*100)}%</div>
 <div class="clan-attrs"><b>Atributos</b> <span class="clan-points">${m.attrPoints} puntos por repartir</span>
 ${ATTRS.map(([k,label,desc])=>`<div class="clan-attr"><span title="${desc}">${label} <b>${m.attrs[k]||0}</b></span><button ${m.attrPoints>0?'':'disabled'} onclick="clanAttr('${m.id}','${k}')" aria-label="Subir ${label}">＋</button></div>`).join('')}</div>
 <div class="clan-eq">${slotHtml}</div>
 <div class="clan-orders"><button onclick="clanOrder('atacar')">👊 Atacar/defender</button><button onclick="clanOrder('explorar')">🧭 Explorar</button><button onclick="clanOrder('descansar')">🔥 Descansar</button></div>`;
}
window.clanOrder=o=>giveOrder([...S.selected],o);
window.clanAuto=()=>{S.auto=!S.auto;log(S.auto?'▶ Modo automático: el clan se organiza intentando sobrevivir.':'⏸ Automático apagado: mandas tú, Ancestro.');renderHUD()};
window.clanSpeed=()=>{S.speed=S.speed===1?5:S.speed===5?20:1;renderHUD()};
window.clanFire=()=>{if(S.res.madera>=3){S.res.madera-=3;S.fire=100;log('🔥 Fuego reavivado (-3 madera).')}else log('🔥 Sin madera para reavivar.');renderHUD()};
window.clanOrders=()=>{S.ordersOpen=!S.ordersOpen;renderHUD()};
window.clanBuildCat=cat=>{if(S.buildPlacement)window.clanCancelBuild(true);S.buildCat=S.buildCat===cat?null:cat;renderHUD()};
function buildRadius(b){return b.id==='centro_urbano'?12:['cuartel','mercado','granero'].includes(b.id)?9:7}
const ROT_LABELS=['E–O 0°','SE–NO 45°','S–N 90°','SO–NE 135°'];
function rotLabel(rot){return ROT_LABELS[((Math.round((rot||0)/45)%4)+4)%4]}
function pathSegmentPoints(b,x,y,rot){
 const a=(rot||0)*Math.PI/180,ux=Math.cos(a),uy=Math.sin(a);
 if(b.id==='puente'){const pts=[];for(let i=-8;i<=8;i++)pts.push({x:x+ux*i*6,y:y+uy*i*6,kind:b.id,rot:rot||0});return pts} // cruza el río, girable
 const pts=[];for(let i=-3;i<=3;i++)pts.push({x:x+ux*i*5,y:y+uy*i*5,kind:b.id,rot:rot||0});return pts} // tramo de 30 m girable
function buildLockedReason(b){
 if(b.cat==='vivienda'&&!S.sedentary)return 'viviendas bloqueadas: sedentarismo con población 150 (ahora '+Math.floor(S.population)+')';
 if((b.hor||0)>S.horizon)return 'horizonte '+b.era+': conquista o haz socias 5 cuevas para avanzar desde '+currentHorizon();
 if(b.req&&!S.tech.has(b.req))return 'requiere '+((TECH.find(t=>t.id===b.req)||{}).name||b.req);
 return ''}
function buildCheck(b,x,y,rot){
 const fail=reason=>({valid:false,reason});
 const lock=buildLockedReason(b);if(lock)return fail('bloqueado: '+lock);
 if(!canAfford(b.cost))return fail('faltan recursos: '+costText(b.cost));
 const r=buildRadius(b);
 if(Math.abs(x)>BOUND-r||Math.abs(y)>BOUND-r)return fail('fuera del territorio');
 const samples=[[x,y]];for(let i=0;i<8;i++)samples.push([x+Math.cos(i/8*6.283)*r,y+Math.sin(i/8*6.283)*r]);
 if(b.cat==='caminos'){
  const pts=pathSegmentPoints(b,x,y,rot||0);
  if(pts.some(pt=>!isExplored(pt.x,pt.y)))return fail('hay niebla de guerra: explora primero');
  if(b.id==='puente'){
   if(!isWater(x,y))return fail('el puente va sobre el río');
   if(isWater(pts[0].x,pts[0].y)||isWater(pts[pts.length-1].x,pts[pts.length-1].y))return fail('las orillas no llegan a tierra firme');
  }else if(pts.some(pt=>waterDepth(pt.x,pt.y)>=.5))return fail('agua profunda: hace falta un puente');
  if(pts.some(pt=>Math.hypot(pt.x,pt.y-4)<15))return fail('demasiado cerca de la cueva');
  if(pts.some(pt=>S.buildings.some(o=>Math.hypot(o.x-pt.x,o.y-pt.y)<8)))return fail('hay un edificio en el trazado');
  return{valid:true,reason:''};
 }
 if(samples.some(([sx,sy])=>!isExplored(sx,sy)))return fail('hay niebla de guerra: explora primero');
 if(isWater(x,y)||samples.some(([sx,sy])=>isWater(sx,sy)))return fail('en el agua no se construye');
 if(S.mountains.some(mt=>Math.hypot(x-mt.x,y-mt.y)<mt.r+r))return fail('en la montaña no: busca un llano');
 if(Math.hypot(x,y-4)<r+16)return fail('demasiado cerca de la cueva');
 const blocker=S.nodes.find(n=>n.hp>0&&n.kind!=='animal'&&Math.hypot(n.x-x,n.y-y)<r+(n.copa||3)/2);
 if(blocker)return fail('solar no despejado: hay '+({arbol:'un árbol',roca:'una roca',arbusto:'un arbusto',mineral:'un mineral',cantera:'una cantera',arcilla:'arcilla',arena:'arena',agua_recurso:'un recurso del agua'}[blocker.kind]||blocker.kind));
 if((S.groups||[]).some(g=>Math.hypot(g.x-x,g.y-y)<r+16))return fail('hay una cueva de otro grupo ahí');
 if(S.buildings.some(o=>Math.hypot(o.x-x,o.y-y)<r+buildRadius(BUILDINGS.find(v=>v.id===o.type)||b)))return fail('ya hay un edificio ahí');
 if(S.pathsBuilt.some(pt=>Math.hypot(pt.x-x,pt.y-y)<r))return fail('hay un camino en el solar');
 return{valid:true,reason:''};
}
function updatePlacement(x,y){
 const pl=S.buildPlacement;if(!pl)return;
 pl.x=Math.round(x/2)*2;pl.y=Math.round(y/2)*2; // solar a rejilla de 2 m
 const b=BUILDINGS.find(v=>v.id===pl.id),chk=buildCheck(b,pl.x,pl.y,pl.rot||0);
 const changed=chk.valid!==pl.valid||chk.reason!==pl.reason;
 pl.valid=chk.valid;pl.reason=chk.reason;
 if(changed)renderHUD();
}
function placeBuilding(b,x,y,rot){
 Object.entries(b.cost||{}).forEach(([k,v])=>S.res[k]-=v);
 if(b.cat==='caminos'){
  pathSegmentPoints(b,x,y,rot||0).forEach(pt=>S.pathsBuilt.push(pt));
  S.knowledge+=1;log(b.icon+' '+b.name+' construido '+rotLabel(rot||0)+' donde elegiste: '+(b.id==='sendero'?'+20%':' +30%')+' velocidad al pisarlo.');
 }else{
  S.buildings.push({x,y,type:b.id,icon:b.icon,name:b.name});
  S.nodes.forEach(n=>{if(Math.hypot(n.x-x,n.y-y)<10){n.built=true;n.respawn=0}});
  if(b.housing)S.housing+=b.housing;
  if(b.cat==='talleres'||b.id==='centro_urbano'||b.id==='mercado')S.knowledge+=3;
  if(b.id==='pozo')S.res.agua+=20;
  if(b.id==='empalizada')S.cave.resistance=Math.min(80,S.cave.resistance+5);
  if(b.id==='cuartel')S.cave.resistance=Math.min(80,S.cave.resistance+10);
  if(b.id==='atalaya')reveal(x,y,95);
  log(b.icon+' '+b.name+' construido ('+b.era+') en el solar elegido. '+b.desc+'.');
 }
}
window.clanRotateBuild=()=>{const pl=S&&S.buildPlacement;if(!pl)return;
 const b=BUILDINGS.find(v=>v.id===pl.id);if(!b||b.cat!=='caminos')return;
 pl.rot=((pl.rot||0)+45)%180; // 0 E-O, 45 SE-NO, 90 S-N, 135 SO-NE
 updatePlacement(pl.x,pl.y);
 log('🔄 '+b.name+' girado: orientación '+rotLabel(pl.rot)+(pl.valid?' · solar válido':' · ⛔ '+pl.reason)+'.');
 renderHUD()};
window.clanCancelBuild=silent=>{if(!S.buildPlacement)return;S.buildPlacement=null;
 if(!silent)log('🏗 Construcción cancelada.');renderHUD()};
window.clanConfirmBuild=()=>{const pl=S.buildPlacement;if(!pl)return;
 const b=BUILDINGS.find(v=>v.id===pl.id),chk=buildCheck(b,pl.x,pl.y,pl.rot||0);
 if(!chk.valid){pl.valid=false;pl.reason=chk.reason;log('⛔ No se puede construir ahí: '+chk.reason+'.');renderHUD();return}
 placeBuilding(b,pl.x,pl.y,pl.rot||0);S.buildPlacement=null;renderHUD()};
window.clanBuild=id=>{const b=BUILDINGS.find(x=>x.id===id);if(!b)return;
 const lock=buildLockedReason(b);if(lock){log('🔒 '+b.name+' ('+b.era+'): '+lock+'.');renderHUD();return}
 if(!canAfford(b.cost)){log('🏗 Faltan recursos para '+b.name+': '+costText(b.cost)+' (en el almacén de la cueva).');renderHUD();return}
 const coarse=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);
 S.buildPlacement={id,x:S.cam.x,y:S.cam.y,rot:0,valid:false,reason:'',confirm:coarse};
 updatePlacement(S.cam.x,S.cam.y);
 log('🏗 Elige solar para '+b.icon+' '+b.name+': zona despejada y sin niebla de guerra. '+(b.cat==='caminos'?'Gira el tramo con la tecla R o el botón 🔄 Girar. ':'')+(coarse?'Toca el mapa y confirma.':'Clic para construir, Mayús+clic para varios, Esc cancela.'));
 renderHUD()};
window.clanGoCave=()=>{S.cam.x=0;S.cam.y=24;S.cam.scale=Math.max(S.cam.scale,3.4);log('🕳 Cámara en tu cueva, '+S.clanName+'. Toca la cueva para ver a sus habitantes.');renderHUD()};
window.clanCave=()=>{$('#clan-cave').style.display='flex';renderCave();renderHUD()};
function saveIdentity(){localStorage.setItem('clan8000-name',S.clanName);
 localStorage.setItem('clan8000-members',JSON.stringify(S.members.map(m=>({name:m.name,job:m.job,attrs:m.attrs,equip:m.equip,attrPoints:m.attrPoints,xp:m.xp,level:m.level,swim:!!m.swim,model:m.model,modelCat:modelCat(m)}))))}
window.clanRenameClan=v=>{v=(v||'').trim().slice(0,40);if(v){S.clanName=v;saveIdentity();log('🏕 El clan se llama ahora '+v+'.');renderCave();renderHUD()}};
window.clanRename=(id,v)=>{const m=S.members.find(x=>x.id===id);v=(v||'').trim().slice(0,24);
 if(m&&v){m.name=v;saveIdentity();log('✏ Nombre cambiado: '+v+' ('+m.role+').');renderHUD()}};
window.clanRole=(id,v)=>{const m=S.members.find(x=>x.id===id);
 if(m&&CLAN_ROLES.includes(v)){m.job=v;saveIdentity();log('🎭 '+m.name+' es ahora '+v+' del clan.');
  if(S.auto&&ROLE_ORDER[v])giveOrder([m.id],ROLE_ORDER[v]);renderHUD()}};
window.clanRepair=()=>{if(S.res.madera>=15&&S.res.piedra>=10&&S.cave.hp<S.cave.maxhp){
  S.res.madera-=15;S.res.piedra-=10;S.cave.hp=Math.min(S.cave.maxhp,S.cave.hp+300);
  log('🛠 Cueva reparada: ❤'+Math.round(S.cave.hp)+'/'+S.cave.maxhp)}else log('🛠 Reparar cuesta 15 madera y 10 piedra (y que esté dañada).');
 renderCave();renderHUD()};
window.clanReinforce=()=>{if(S.res.piedra>=25&&S.cave.resistance<80){
  S.res.piedra-=25;S.cave.resistance+=10;log('🛡 Cueva reforzada con piedra: resistencia '+S.cave.resistance+'%.')}
 else log('🛡 Reforzar cuesta 25 piedra (máx. 80% de resistencia).');renderCave();renderHUD()};
function renderCave(){const el=$('#clan-cave-body');if(!el||!S)return;const h=document.querySelector('#clan-cave h2');if(h)h.textContent=S.sedentary?'🏛 Ayuntamiento · habitantes':'🕳 Interior de la cueva · habitantes';
 el.innerHTML=`<label class="clan-field">Nombre del clan
  <input id="clan-name-input" value="${esc(S.clanName)}" maxlength="40" onchange="clanRenameClan(this.value)"></label>
 <div class="clan-cave-hp"><div style="width:${Math.max(0,S.cave.hp/S.cave.maxhp*100)}%"></div></div>
 <p>🌅 Horizonte cultural <b>${currentHorizon()}</b> · 🕳 cuevas conquistadas/socias <b>${S.caveCredits}/5</b> para el próximo horizonte · 👥 población <b>${Math.floor(S.population)}/150</b> ${S.sedentary?'· 🏛 <b>SEDENTARIO</b>: cuevas = ayuntamientos, viviendas desbloqueadas':'para sedentarismo (cuevas → ayuntamientos y viviendas)'} · cuevas vuestras/socias: ${ownedCaveCount()}</p>
 <div class="clan-orders"><button onclick="clanGroups()">👥 Otros grupos humanos</button></div>
 <p>${S.sedentary?'🏛 Ayuntamiento':'🕳 Vida de la cueva'} <b>${Math.max(0,Math.round(S.cave.hp))}/${S.cave.maxhp}</b> · 🛡 Resistencia <b>${S.cave.resistance}%</b> (reduce el daño de fieras y ataques) · 🔥 Fuego ${Math.round(S.fire)}%</p>
 <p>🔔 <b>Refugio: ${insideMembers().length}/${CAVE_CAP} dentro</b> (máximo 30). Dentro se mitiga el daño ambiental y los depredadores no devoran; desde dentro infligen <b>3 × miembros dentro = ${caveDefenseDps()} daño/s</b> a las fieras cercanas. Pulsa Esc para cerrar menús.</p>
 <div class="clan-orders"><button onclick="clanRepair()">🛠 Reparar (15🪵 10🪨)</button>
 <button onclick="clanReinforce()">🛡 Reforzar (25🪨)</button>
 <button onclick="clanRefuge()">${S.refuge?'🔕 Salir del refugio':'🔔 Campana: refugiarse'}</button>
 <button onclick="clanGoCave();clanClose('clan-cave')">🕳 Ir a la cueva</button></div>
 <p>🎒 Cada miembro lleva una bolsa compartida de <b>100 unidades</b> entre agua, comida y material: al llenarse vuelve a la cueva a depositar, y puede comer/beber de lo que lleva, reduciendo su carga y su depósito. Comen y beben en la cueva del almacén; sin comida o agua pierden salud y mueren de hambre/sed.</p><p>4 mujeres · 2 ancianos · 2 hombres adultos · 3 niños (bebé, niño y niña). Cambia nombres y da un rol a cada habitante: el rol manda en modo automático y los defensores protegen la cueva. Regla visible: sin hombre adulto vivo, o solo niños, o un solo miembro, la partida termina.</p>
 <div id="clan-members">${S.members.map(m=>`<div class="clan-member ${S.selected.has(m.id)?'sel':''}">
  <button onclick="clanSelect('${m.id}');renderCave()">${m.hp<=0?'☠':m.sex==='F'?'♀':'♂'} Seleccionar</button>
  <input value="${esc(m.name)}" maxlength="24" aria-label="Nombre" onchange="clanRename('${m.id}',this.value)">
  <span>${m.role}, ${m.age} años · ❤ ${Math.max(0,Math.round(m.hp))}/${m.maxhp} · 🎒 ${Math.round(bagLoad(m))}/${BAG_CAP} (${bagText(m)}) · 🍖${Math.round(m.satiety)} 💧${Math.round(m.thirst)} · ${m.inside?'🔔 dentro de la cueva':m.sheltering?'🔔 yendo al refugio':m.returning?'volviendo a la cueva':m.order}</span>
  <select aria-label="Rol en el clan" onchange="clanRole('${m.id}',this.value)">
   ${CLAN_ROLES.map(r=>`<option ${r===m.job?'selected':''}>${r}</option>`).join('')}</select></div>`).join('')}</div>`;}
window.renderCave=renderCave;window.__clanState=()=>S;window.__bagLoad=bagLoad;window.__caveStop=caveStop;window.__goCave=goCave;window.__consumeFromBag=consumeFromBag;
window.clanTech=()=>{const t=$('#clan-tech');t.style.display='flex';
 $('#clan-tech-list').innerHTML=TECH.map(x=>{const has=S.tech.has(x.id),horOk=(x.hor||0)<=S.horizon,can=!has&&horOk&&S.knowledge>=x.cost&&(!x.req||S.tech.has(x.req));
  return`<button ${can?'':'disabled'} onclick="clanUnlock('${x.id}')">${has?'✅':can?'🔓':'🔒'} <b>${x.name}</b> · ${x.era} · 🧠${x.cost}<br><small>${x.desc}${x.req?' · requiere '+((TECH.find(v=>v.id===x.req)||{}).name||x.req):''}${horOk?'':' · 🔒 horizonte '+x.era+' (5 cuevas conquistadas/socias)'}</small></button>`}).join('')};
window.clanUnlock=id=>{const t=TECH.find(x=>x.id===id);if(!t||S.tech.has(id))return;
 if((t.hor||0)>S.horizon){log('🔒 '+t.name+' es del horizonte '+t.era+': conquista o haz socias 5 cuevas para salir de '+currentHorizon()+'.');return}
 if(t.req&&!S.tech.has(t.req)){log('🔒 '+t.name+' requiere '+((TECH.find(v=>v.id===t.req)||{}).name||t.req)+'.');return}
 if(S.knowledge<t.cost){log('🧠 Faltan conocimientos para '+t.name+' ('+t.cost+').');return}
 S.knowledge-=t.cost;S.tech.add(id);log('🌳 Conocimiento: '+t.name+' ('+t.era+')');clanTech();renderHUD()};
window.clanClose=id=>{document.getElementById(id).style.display='none'};
window.clanCloseMenus=()=>{let closed=0;
 document.querySelectorAll('.clan-modal').forEach(m=>{if(m.id!=='clan-end'&&m.style.display==='flex'){m.style.display='none';closed++}});
 const a=$('#clan-alert');if(a&&a.style.display==='block'){a.style.display='none';closed++}
 if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
 if(S&&S.buildPlacement){window.clanCancelBuild(true);closed++}
 if(cardMemberId){window.clanCloseCard();closed++}
 if(S&&(S.buildCat||S.ordersOpen)){S.buildCat=null;S.ordersOpen=false;closed++}
 if(!closed&&S&&S.selected.size){S.selected.clear();closed++}
 if(S)renderHUD();return closed};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'||e.key==='Esc'){e.preventDefault();window.clanCloseMenus();return}
 if(typingTarget()||modalOpen())return;
 const k=e.key.toLowerCase();
 if(k==='r'&&S&&S.buildPlacement){e.preventDefault();window.clanRotateBuild();return} // R gira el camino al construir
 if(['arrowleft','arrowright','arrowup','arrowdown','w','a','s','d'].includes(k)){keysDown.add(k);e.preventDefault()}
 if(k===' '){spaceDown=true;const cv=$('#clan-canvas');if(cv)cv.style.cursor='grab'}
});
document.addEventListener('keyup',e=>{const k=e.key.toLowerCase();keysDown.delete(k);
 if(k===' '){spaceDown=false;const cv=$('#clan-canvas');if(cv)cv.style.cursor=S&&S.buildPlacement?'copy':'crosshair'}});
window.addEventListener('blur',()=>{keysDown.clear();spaceDown=false;edgePointer=null});
document.addEventListener('pointermove',e=>{edgePointer={x:e.clientX,y:e.clientY,type:e.pointerType}},{passive:true});
document.addEventListener('pointerleave',()=>{edgePointer=null});
function screenToWorld(cv,clientX,clientY){const r=cv.getBoundingClientRect();
 const sx=(clientX-r.left-r.width/2)/S.cam.scale,sy=(clientY-r.top-r.height/2)/S.cam.scale;
 const a=sx/ISO_X,b=sy/ISO_Y; // a=dx-dy, b=dx+dy
 return{x:S.cam.x+(a+b)/2,y:S.cam.y+(b-a)/2}}
function worldToClient(cv,x,y){const r=cv.getBoundingClientRect();
 const dx=x-S.cam.x,dy=y-S.cam.y;
 return{x:r.left+r.width/2+(dx-dy)*ISO_X*S.cam.scale,y:r.top+r.height/2+(dx+dy)*ISO_Y*S.cam.scale}}
function pickMember(p){let best=null,bd=6;for(const m of alive()){const d=Math.hypot(m.x-p.x,m.y-p.y);if(d<bd){bd=d;best=m}}return best}
function bindCanvas(){
 const cv=$('#clan-canvas');if(!cv||cv.dataset.bound)return;cv.dataset.bound=1;
 cv.addEventListener('contextmenu',e=>e.preventDefault());
 cv.addEventListener('wheel',e=>{e.preventDefault();S.cam.scale=Math.max(.7,Math.min(6,S.cam.scale*(e.deltaY<0?1.12:.89)))},{passive:false});
 let down=null;
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);activePointers.add(e.pointerId);
  if(activePointers.size>1){down=null;drag=null;return} // segundo dedo: no saltar
  down={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,button:e.button,t:Date.now(),type:e.pointerType,panning:false,
   panBtn:e.button===1||(e.button===0&&spaceDown)};
  drag={x0:e.offsetX*devicePixelRatio,y0:e.offsetY*devicePixelRatio,x1:e.offsetX*devicePixelRatio,y1:e.offsetY*devicePixelRatio,box:false};});
 cv.addEventListener('pointermove',e=>{
  if(S&&S.buildPlacement&&e.pointerType==='mouse'){const p=screenToWorld(cv,e.clientX,e.clientY);updatePlacement(p.x,p.y)}
  if(!down)return;
  const moved=Math.hypot(e.clientX-down.x,e.clientY-down.y);
  // Arrastrar el mapa: dedo en móvil, botón central, derecho arrastrando, Espacio+izquierdo
  if(moved>9&&(down.type==='touch'||down.panBtn||down.button===2)){
   down.panning=true;drag.box=false;cv.style.cursor='grabbing';
   dragPanBy(e.clientX-down.lx,e.clientY-down.ly);
  }else if(moved>8&&down.button===0&&down.type==='mouse'&&!S.buildPlacement)drag.box=true;
  down.lx=e.clientX;down.ly=e.clientY;
  drag.x1=e.offsetX*devicePixelRatio;drag.y1=e.offsetY*devicePixelRatio;});
 cv.addEventListener('pointercancel',e=>{activePointers.delete(e.pointerId);down=null;drag=null;cv.style.cursor='crosshair'});
 cv.addEventListener('pointerup',e=>{
  activePointers.delete(e.pointerId);
  const wasPanning=down&&down.panning;
  cv.style.cursor=S&&S.buildPlacement?'copy':'crosshair';
  if(wasPanning){down=null;drag=null;renderHUD();drawMinimap($('#clan-minimap'));return}
  const p=screenToWorld(cv,e.clientX,e.clientY),moved=down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>8;
  if(S&&S.buildPlacement){ // construir libremente en el solar elegido
   if(e.button===2){window.clanCancelBuild()}
   else if(e.button===0){
    updatePlacement(p.x,p.y);
    const pl=S.buildPlacement;
    if(pl.confirm){renderHUD()} // móvil: el toque mueve el fantasma, confirma el botón
    else if(pl.valid){const b=BUILDINGS.find(v=>v.id===pl.id);placeBuilding(b,pl.x,pl.y,pl.rot||0);
     if(e.shiftKey&&canAfford(b.cost)){updatePlacement(p.x,p.y)}else S.buildPlacement=null;
     renderHUD()}
    else{log('⛔ No se puede construir ahí: '+pl.reason+'.');renderHUD()}
   }
   down=null;drag=null;return;
  }
  if(e.button===2){ // clic derecho: orden contextual al punto
   const near=nearestForOrder('madera',p.x,p.y);
   let order='descansar';
   // orden según lo tocado: árbol/roca/arbusto/animal/río/cueva
   let best=null,bd=14;for(const n of S.nodes){if(n.hp<=0||!isExplored(n.x,n.y))continue;const d=Math.hypot(n.x-p.x,n.y-p.y);if(d<bd){bd=d;best=n}}
   const grp=(S.groups||[]).find(g=>g.discovered&&Math.hypot(g.x-p.x,g.y-p.y)<17);
   if(grp){clanGroups();log('👥 '+grp.name+' · '+horizonName(grp.horizon)+' · '+relationOf(grp).label+' ('+Math.round(grp.friendship)+'): comercia, cumple misiones o conquista su cueva.')}
   const foe=S.hostiles.find(f=>f.hp>0&&Math.hypot(f.x-p.x,f.y-p.y)<14);
   if(foe){[...S.selected].forEach(id=>{const mm=S.members.find(v=>v.id===id);if(mm){mm.order='atacar';mm.target=foe;mm.inside=false;mm.sheltering=false}});log('👊 ¡A atacar a la fiera! Puños y equipo en mano.')}
   else if(S.mountains.some(mt=>Math.hypot(p.x-mt.x,p.y-mt.y)<mt.r+1.2))order='camino';
   else if(best)order={arbol:'madera',roca:'piedra',arbusto:'alimentos',animal:'cazar',mineral:'mineral',cantera:'mineral',arcilla:'arcilla',arena:'arena',agua_recurso:'orilla'}[best.kind]||'descansar';
   else if(p.x>120)order='agua';else if(Math.hypot(p.x,p.y-4)<17)order='descansar';
   else order=[...S.selected].map(id=>S.members.find(m=>m.id===id)).find(Boolean)?.order||'alimentos';
   if(!grp){giveOrder([...S.selected],order,p,best);log('👉 Orden: '+order+(best&&best.kind==='arbol'?' · 🌲 árbol de '+best.h.toFixed(0)+' m, 🪵'+Math.ceil(best.hp)+'/'+best.maxhp+' madera':best&&best.kind==='arbusto'?' · 🌿 arbusto pequeño, 🪵'+Math.ceil(best.hp)+'/'+best.maxhp+' madera a mano':'')+' en el punto marcado.')}
  }else if(drag&&drag.box){ // selección múltiple por arrastre
   const x0=Math.min(down.x,e.clientX),x1=Math.max(down.x,e.clientX),y0=Math.min(down.y,e.clientY),y1=Math.max(down.y,e.clientY);
   const sel=alive().filter(m=>{const s=worldToClient(cv,m.x,m.y);return s.x>=x0&&s.x<=x1&&s.y>=y0&&s.y<=y1});
   if(sel.length){S.selected=new Set(sel.map(m=>m.id));if(sel.length===1)openCard(sel[0].id);else window.clanCloseCard();log('👥 '+sel.length+' miembros seleccionados. Clic derecho / toque destino para ordenar.')}
  }else{
   const m=pickMember(p);
   const grp=(S.groups||[]).find(g=>g.discovered&&Math.hypot(g.x-p.x,g.y-p.y)<17);
   if(grp&&!m){clanGroups();log('👥 '+grp.name+' · '+horizonName(grp.horizon)+' · '+relationOf(grp).label+' ('+Math.round(grp.friendship)+').')}
   else if(Math.hypot(p.x,p.y-4)<16&&!m){clanCave();log('🕳 Habitantes de la cueva de '+S.clanName+'.')}
   else if(m){S.selected=new Set([m.id]);openCard(m.id);log('👤 '+m.name+' · '+m.role+' · '+m.job+' · ❤'+Math.round(m.hp)+' · '+actionLabel(m))}
   else if(S.selected.size){ // móvil: toque destino = orden; PC izquierdo en vacío también mueve/ordena suave
    let best=null,bd=14;for(const n of S.nodes){if(n.hp<=0||!isExplored(n.x,n.y))continue;const d=Math.hypot(n.x-p.x,n.y-p.y);if(d<bd){bd=d;best=n}}
    const order=S.mountains.some(mt=>Math.hypot(p.x-mt.x,p.y-mt.y)<mt.r+1.2)?'camino':
     best?({arbol:'madera',roca:'piedra',arbusto:'alimentos',animal:'cazar',mineral:'mineral',cantera:'mineral',arcilla:'arcilla',arena:'arena',agua_recurso:'orilla'}[best.kind]):(p.x>120&&isExplored(p.x,p.y)?'agua':'explorar');
    giveOrder([...S.selected],order,p,best);
   }
  }
  down=null;drag=null;renderHUD();
 });
}
function loop(ts){const dt=Math.min(.05,(ts-last)/1000||0);last=ts;updateCamera(dt);tick(dt);draw();
 tickSeaSound();
 if(Math.floor(ts/500)!==Math.floor((ts-dt*1000)/500)){renderHUD();drawMinimap($('#clan-minimap'))}
 raf=requestAnimationFrame(loop)}
function startClan(biome){
 S=newState(biome);
 document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
 let scr=$('#screen-clan');
 if(!scr){scr=document.createElement('div');scr.id='screen-clan';scr.className='screen';document.body.appendChild(scr)}
 scr.innerHTML=`<canvas id="clan-canvas" aria-label="Mapa del clan"></canvas>
 <div id="clan-resources" aria-label="Recursos del clan"></div>
 <div id="clan-clock" aria-label="Estación y tiempo"></div>
 <div id="clan-alert" role="alert"></div>
 <div id="clan-card" aria-label="Tarjeta del personaje"></div>
 <div id="clan-hud">
  <button id="clan-map-btn" onclick="clanMap()" aria-label="Abrir mapa"><canvas id="clan-minimap"></canvas><span>🗺 Mapa · vista</span></button>
  <div id="clan-hud-main"></div>
 </div>
 <div id="clan-map" class="clan-modal"><div class="clan-panel clan-map-panel"><h2>🗺 Mapa · Tierra, 8000 a.C.</h2>
 <div class="clan-zoom-row">${Object.keys(MAP_ZOOMS).map(k=>`<button class="clan-zoom-btn" data-zoom="${k}" onclick="clanMap('${k}')">${MAP_ZOOMS[k].label}</button>`).join('')}</div>
 <canvas id="clan-map-canvas"></canvas><p id="clan-map-info"></p><button onclick="clanClose('clan-map')">Cerrar</button></div></div>
 <div id="clan-cave" class="clan-modal"><div class="clan-panel"><h2>🕳 Interior de la cueva · habitantes</h2><div id="clan-cave-body"></div><button onclick="clanClose('clan-cave')">Cerrar</button></div></div>
 <div id="clan-groups" class="clan-modal"><div class="clan-panel"><h2>👥 Otros grupos humanos</h2><div id="clan-groups-body"></div><button onclick="clanClose('clan-groups')">Cerrar</button></div></div>
 <div id="clan-tech" class="clan-modal"><div class="clan-panel"><h2>🌳 Árbol de conocimiento</h2><p>Horizontes culturales: Paleolítico → Neolítico → Calcolítico → Cobre → Bronce → Hierro → Urbano. Cambias de horizonte con <b>5 cuevas conquistadas o socias</b>. Ganas 🧠 trabajando.</p><div id="clan-tech-list"></div><button onclick="clanClose('clan-tech')">Cerrar</button></div></div>
 <div id="clan-end" class="clan-modal"><div class="clan-panel"><h2>☠ Fin del clan</h2><p id="clan-end-msg"></p><button onclick="location.reload()">Nueva partida</button></div></div>`;
 scr.classList.add('active');revealClan();bindCanvas();renderHUD();requestAnimationFrame(()=>drawMinimap($('#clan-minimap')));
 cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop);
 log('🏕 Cuna: '+S.info.name+' · horizonte '+currentHorizon()+'. Explora: hay otros grupos humanos, como mucho un horizonte por delante. 5 cuevas conquistadas/socias = nuevo horizonte; población 150 = sedentarismo.');
}
// CSS
const css=document.createElement('style');css.textContent=`
#screen-clan{position:fixed;inset:0;background:#1c2415;overflow:hidden}
#clan-canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair}
#clan-resources{position:absolute;top:calc(8px + env(safe-area-inset-top));left:8px;z-index:7;max-width:min(46vw,340px);
 color:#fff3df;font-family:system-ui;background:linear-gradient(180deg,rgba(46,29,16,.92),rgba(24,15,8,.88));
 border:1px solid #e8b477;border-radius:16px;padding:8px 10px;box-shadow:0 6px 22px rgba(0,0,0,.45)}
#clan-resources button{min-height:42px;margin:6px 5px 0 0;padding:8px 11px;border-radius:12px;border:1px solid #e8b477;
 background:linear-gradient(180deg,#4a2c17,#33200f);color:#fff3df;font-size:13.5px;cursor:pointer}
#clan-auto-btn{outline:2px solid #ffd76a;font-weight:bold}
#clan-clock{position:absolute;top:calc(8px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:7;
 min-width:min(92vw,430px);text-align:center;color:#fff3df;font-family:Georgia,serif;
 background:linear-gradient(180deg,rgba(46,29,16,.92),rgba(24,15,8,.88));border:1px solid #e8b477;
 border-radius:16px;padding:7px 14px 9px;box-shadow:0 6px 22px rgba(0,0,0,.45);backdrop-filter:blur(4px)}
.clan-clock-main{font-size:17px;letter-spacing:.02em}.clan-temp{color:#ffd76a;font-weight:bold}
.clan-clock-sub{font-size:12px;opacity:.92;margin-top:1px}
.clan-season-bar{height:5px;background:rgba(255,243,223,.18);border-radius:4px;margin-top:6px;overflow:hidden}
.clan-season-bar>div{height:100%;background:linear-gradient(90deg,#7fae4c,#ffd76a,#e8873a)}
#clan-alert{position:absolute;top:calc(86px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:8;
 display:none;max-width:min(94vw,620px);text-align:center;color:#fff;background:rgba(140,35,20,.93);
 border:1px solid #ffb199;border-radius:14px;padding:9px 14px;font:600 14px system-ui;box-shadow:0 6px 22px rgba(0,0,0,.5)}
#clan-hud{position:absolute;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:5;
 display:grid;grid-template-columns:118px 1fr;gap:9px;align-items:stretch;
 background:linear-gradient(180deg,rgba(38,24,13,.93),rgba(18,11,6,.94));color:#fff3df;
 border:1px solid #e8b477;border-radius:18px;padding:8px;font-family:system-ui;
 box-shadow:0 8px 26px rgba(0,0,0,.5);backdrop-filter:blur(4px)}
#clan-hud-main{min-width:0}
.clan-res{display:flex;flex-wrap:wrap;gap:5px;font-size:14px}
.clan-res span{background:rgba(255,243,223,.09);border:1px solid rgba(232,180,119,.45);border-radius:999px;padding:3px 9px}
.clan-help{font-size:11px;opacity:.82;margin:5px 2px 0}
.clan-orders,.clan-sel{display:flex;flex-wrap:nowrap;overflow-x:auto;gap:6px;margin:5px 0 0;padding-bottom:2px;scrollbar-width:thin}
#clan-hud button,.clan-panel button{min-height:40px;padding:8px 11px;border-radius:12px;border:1px solid #e8b477;
 background:linear-gradient(180deg,#4a2c17,#33200f);color:#fff3df;font-size:13.5px;cursor:pointer;white-space:nowrap;flex:0 0 auto}
#clan-hud button:active{transform:translateY(1px)}
.clan-chip{background:#6b3a1e!important;min-height:34px!important;padding:5px 10px!important}
.clan-log{font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.95;margin-top:4px}
#clan-map-btn{width:118px;padding:5px;border:1px solid #e8b477;border-radius:14px;
 background:rgba(20,14,8,.92);color:#fff3df;cursor:pointer;font-size:13px;align-self:start}
#clan-map-btn canvas{display:block;width:100%;height:74px;min-height:64px;border-radius:9px;background:#0d2c44}
#clan-map-btn span{display:block;padding:3px 0 1px;font-weight:bold}
.clan-modal{position:absolute;inset:0;z-index:9;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.65);padding:14px}
.clan-panel{background:#24180f;color:#fff3df;border:1px solid #e8b477;border-radius:18px;max-width:760px;width:100%;max-height:88dvh;overflow:auto;padding:16px}
#clan-members,#clan-tech-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;margin:10px 0}
.clan-member{text-align:left;display:grid;gap:6px;background:rgba(255,243,223,.06);border:1px solid rgba(232,180,119,.5);border-radius:14px;padding:10px}
.clan-member.sel{outline:3px solid #ffd76a}
.clan-member input,.clan-member select,.clan-field input{min-height:44px;border-radius:10px;border:1px solid #e8b477;background:#17100a;color:#fff3df;padding:8px 10px;font-size:15px;width:100%}
.clan-field{display:grid;gap:6px;font-weight:bold;margin:8px 0}
.clan-cave-hp{height:14px;background:#3a2a1c;border-radius:8px;overflow:hidden}
.clan-cave-hp>div{height:100%;background:linear-gradient(90deg,#b3541e,#e8a24a)}
.clan-group{background:rgba(255,243,223,.06);border:1px solid rgba(232,180,119,.5);border-radius:14px;padding:11px;margin:9px 0}
.clan-group-head{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}
.clan-friend{height:12px;background:#3a2a1c;border-radius:8px;overflow:hidden;margin:7px 0 3px}
.clan-friend>div{height:100%;transition:width .3s}
.clan-friend-scale{display:flex;justify-content:space-between;gap:4px;font-size:10px;opacity:.85;flex-wrap:wrap}
.clan-group .clan-orders{flex-wrap:wrap;overflow:visible}
.clan-group button:disabled{opacity:.45;cursor:not-allowed}
.clan-map-panel{max-width:920px}.clan-zoom-row{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.clan-zoom-btn.active{background:#8a5a24!important;outline:2px solid #ffd76a}
#clan-map-canvas{display:block;width:100%;height:min(58dvh,520px);border-radius:12px;background:#0d2c44}
.clan-top-btns{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}
#clan-resources .clan-top-btns button{min-height:38px;margin:0;padding:6px 9px;font-size:12.5px}
.clan-orders-wrap{flex-wrap:wrap;overflow:visible;max-height:34dvh;overflow-y:auto}
#clan-resources .clan-orders button,#clan-resources .clan-chip{min-height:40px;margin:0;font-size:12.5px}
.clan-bottom-row{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;scrollbar-width:thin}
.clan-cave-btn{outline:2px solid #ffd76a;font-weight:bold}
.clan-cat-on{background:#8a5a24!important;outline:2px solid #ffd76a}
.clan-build-sub{display:flex;gap:6px;overflow-x:auto;margin-top:6px;padding-bottom:2px;scrollbar-width:thin;align-items:stretch}
.clan-build-sub button{display:grid;gap:1px;text-align:left;min-width:148px;white-space:normal!important}
.clan-build-sub button small{font-size:10.5px;opacity:.88;font-weight:normal}
.clan-build-sub button:disabled{opacity:.48;cursor:not-allowed}
.clan-placement{display:flex;flex-wrap:wrap;gap:7px;align-items:center;justify-content:space-between;margin-bottom:6px;padding:7px 9px;border-radius:12px;font-size:13px;border:1px solid #7ee787;background:rgba(20,70,35,.85)}
.clan-placement.bad{border-color:#ff7b72;background:rgba(90,25,18,.88)}
.clan-placement button:disabled{opacity:.45;cursor:not-allowed}
.clan-housing{align-self:center;white-space:nowrap;font-size:12.5px;background:rgba(255,243,223,.09);border:1px solid rgba(232,180,119,.45);border-radius:999px;padding:5px 10px}
#clan-card{position:absolute;right:8px;top:calc(96px + env(safe-area-inset-top));z-index:8;display:none;
 width:min(330px,92vw);max-height:calc(100dvh - 210px);overflow:auto;color:#fff3df;font-family:system-ui;
 background:linear-gradient(180deg,rgba(46,29,16,.96),rgba(24,15,8,.94));border:1px solid #ffd76a;
 border-radius:16px;padding:12px;box-shadow:0 8px 26px rgba(0,0,0,.55)}
.clan-card-x{float:right;min-height:38px;min-width:38px;border-radius:10px;border:1px solid #e8b477;background:#33200f;color:#fff3df;cursor:pointer}
.clan-card-head{display:flex;gap:10px;align-items:center;font-size:13.5px}
.clan-card-face{font-size:38px;line-height:1}
.clan-card-action{color:#ffd76a;font-weight:600}
.clan-card-bars{display:flex;flex-wrap:wrap;gap:5px;margin:9px 0;font-size:12.5px}
.clan-card-bars span{background:rgba(255,243,223,.09);border:1px solid rgba(232,180,119,.45);border-radius:999px;padding:3px 8px}
.clan-card-combat{font-size:13px;background:rgba(255,215,106,.12);border-radius:10px;padding:7px 9px}
.clan-attrs{margin-top:10px}.clan-points{color:#ffd76a;font-size:12.5px}
.clan-attr{display:flex;justify-content:space-between;align-items:center;padding:3px 0;font-size:13.5px}
.clan-attr button{min-height:38px;min-width:44px;border-radius:10px;border:1px solid #e8b477;background:#4a2c17;color:#fff3df;font-size:16px;cursor:pointer}
.clan-attr button:disabled{opacity:.4}
.clan-eq{margin-top:10px;display:grid;gap:8px}
.clan-eq-slot{font-size:13px}.clan-eq-opts{display:flex;flex-wrap:wrap;gap:5px;margin-top:4px}
.clan-eq-opts button{min-height:40px;padding:6px 8px;border-radius:10px;border:1px solid #e8b477;background:#33200f;color:#fff3df;font-size:12px;cursor:pointer;text-align:left}
.clan-eq-opts button small{display:block;font-size:10px;opacity:.85}
.clan-eq-opts button:disabled{opacity:.45;cursor:not-allowed}
.clan-eq-opts .clan-eq-on{outline:2px solid #ffd76a;opacity:1!important;background:#8a5a24}
#clan-card .clan-orders button{min-height:42px}
@media(max-width:820px){#clan-card{left:8px;right:8px;width:auto;top:auto;bottom:calc(118px + env(safe-area-inset-bottom));max-height:46dvh}#clan-resources{width:52vw;box-sizing:border-box;max-width:52vw;padding:6px 7px;max-height:38dvh;overflow:auto}#clan-resources .clan-res{font-size:10.5px}#clan-resources button{min-height:38px;padding:6px 8px;font-size:12px}#clan-clock{left:auto!important;right:8px;transform:none!important;min-width:0!important;width:46vw!important;box-sizing:border-box;padding:6px 7px}.clan-clock-main{font-size:13px}.clan-clock-sub{font-size:10.5px}#clan-hud{grid-template-columns:82px 1fr;gap:7px;padding:7px}#clan-map-btn{width:82px}#clan-map-btn canvas{min-height:56px}#clan-map-canvas{height:52dvh}.clan-res{font-size:12.5px;gap:4px}.clan-res span{padding:2px 7px}.clan-res-wide{display:none}.clan-help{display:none}#clan-hud button{min-height:46px}.clan-clock-main{font-size:15px}#clan-clock{min-width:min(94vw,360px);padding:6px 10px 8px}#clan-alert{top:calc(80px + env(safe-area-inset-top));font-size:13px}}`;
document.head.appendChild(css);
// Sustituye el flujo tras elegir cuna: nueva dinámica clan/construcción
window.selectBiome=function(id){startClan(id)};
window.startClan=startClan;window.clanState=()=>S;window.clanDebug={HORIZONS,currentHorizon,relationOf,discoveredGroups,ownedCaveCount,checkSedentary,addPopulation,advanceHorizon,gainCaveCredit,changeFriendship,buildLockedReason,renderGroups,tickGroups,harvest,bagLoad,reveal,nearestNode,pathSpeedAt,memberSpeed,rotLabel,findPath,isBlocked,nearestFree,setDestination,giveOrder,setWeather,isExplored,orderTarget,caregiver,terrainAlt,waterDepth,windInfo,isWater,insideMembers,caveDefenseDps,enterCave,CAVE_CAP,drawMinimap,meleePower,rangedPower,defenseOf,blockChance,skillOf,actionLabel,equipItem,EQUIP,canSwim,whoFor,nearestShore,riverBankPoint,bankPointNear,WATER_WORK_R,buildCheck,buildRadius,pathSegmentPoints,placeBuilding,updatePlacement,panCamScreen,updateCamera,clampCam,BUILDINGS};window.clanWeather=setWeather;
const q=new URLSearchParams(location.search);if(q.get('clan'))setTimeout(()=>{startClan(q.get('clan'));if(q.get('map'))setTimeout(()=>clanMap(q.get('map')),350);if(q.get('cave'))setTimeout(()=>clanCave(),400);if(q.get('groups'))setTimeout(()=>{(S.groups||[]).slice(0,3).forEach(g=>{g.discovered=true;reveal(g.x,g.y,55)});clanGroups()},450);if(q.get('raid'))setTimeout(()=>{S.raidTimer=0.01},500);if(q.get('weather'))setTimeout(()=>setWeather(q.get('weather'),120),450);if(q.get('refuge'))setTimeout(()=>clanRefuge(),600);if(q.get('build'))setTimeout(()=>clanBuildCat(q.get('build')),500);if(q.get('place'))setTimeout(()=>{S.res.madera+=300;S.res.piedra+=300;clanBuild(q.get('place'));const at=(q.get('placeAt')||'').split(',').map(Number);if(at.length===2&&at.every(Number.isFinite)){S.cam.x=at[0];S.cam.y=at[1];updatePlacement(at[0],at[1]);renderHUD()}},550);if(q.get('orders'))setTimeout(()=>clanOrders(),500);if(q.get('card'))setTimeout(()=>{const mm=S.members[Number(q.get('card'))||6]||S.members[6];clanSelect(mm.id)},500);if(q.get('tech'))setTimeout(()=>{q.get('tech').split(',').forEach(t=>S.tech.add(t));S.res.arcilla=30;S.res.oro=12;renderHUD()},450)},300);
})();
