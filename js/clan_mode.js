/* 8.000 A.C. — Modo Clan / construcción por edades
   Jugador = Ancestro que ordena. Mapa fijo tipo Tierra (cuna elegida), escala en metros:
   persona adulta 1,7 m · árbol 8–22 m de alto, copa 5–14 m · 1 año = 1 h (estación 15 min). */
(function(){
'use strict';
const $=s=>document.querySelector(s);
const BIOME_INFO={fluvial:{name:'Tierras Fluviales · Éufrates 36,6°N 38,8°E',short:'Éufrates',lon:38.8,lat:36.6,ground:'#5d6b35',tree:.7},bosque:{name:'Bosque Templado · Cantabria 43,45°N 3,9°O',short:'Cantabria',lon:-3.9,lat:43.45,ground:'#3f5a2e',tree:1.4},arida:{name:'Estepa Árida · Atlas 34°N 6,5°O',short:'Atlas',lon:-6.5,lat:34,ground:'#8a6f3c',tree:.35},tundra:{name:'Tundra Boreal · Beringia 65,6°N 166°O',short:'Beringia',lon:-166,lat:65.6,ground:'#6b7256',tree:.55}};
const ORDERS=[['piedra','⛏ Piedra'],['madera','🪓 Madera'],['agua','💧 Agua'],['alimentos','🧺 Alimentos'],['cazar','🏹 Cazar'],['pescar','🎣 Pescar'],['descansar','🔥 Descansar']];
const TECH=[
 {id:'fuego',era:'Piedra Nueva',name:'Fuego domesticado',cost:0,desc:'Hoguera permanente'},
 {id:'talla',era:'Piedra Nueva',name:'Talla lítica',cost:3,desc:'+50% piedra/madera'},
 {id:'anzuelo',era:'Piedra Nueva',name:'Anzuelo y red',cost:4,desc:'Pesca eficaz'},
 {id:'trampas',era:'Mesolítico',name:'Trampas',cost:8,req:'talla',desc:'Caza más segura',order:['trampas','🪤 Trampas']},
 {id:'arco',era:'Mesolítico',name:'Arco',cost:10,req:'talla',desc:'Caza +100%'},
 {id:'ceramica',era:'Neolítico',name:'Cerámica',cost:14,req:'fuego',desc:'Almacén agua/comida',order:['arcilla','🏺 Arcilla']},
 {id:'cultivo',era:'Neolítico',name:'Cultivo',cost:18,req:'ceramica',desc:'Sembrar cereales',order:['cultivar','🌾 Cultivar']},
 {id:'domesticacion',era:'Neolítico',name:'Domesticación',cost:20,req:'trampas',desc:'Animales del clan',order:['domesticar','🐐 Domesticar']},
 {id:'aldea',era:'Neolítico',name:'Aldea',cost:26,req:'cultivo',desc:'Cabañas y granero',order:['construir','🏠 Construir']},
 {id:'cobre',era:'Edad de los Metales',name:'Cobre',cost:40,req:'aldea',desc:'Metalurgia inicial',order:['cobre','⛏ Cobre']},
 {id:'bronce',era:'Edad de los Metales',name:'Bronce',cost:60,req:'cobre',desc:'Herramientas superiores'},
 {id:'rueda',era:'Edad de los Metales',name:'Rueda y carros',cost:55,req:'aldea',desc:'Transporte pesado'}];
let S=null,raf=0,last=0,drag=null;
function rng(seed){let a=seed;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function member(name,role,sex,age,x,y){return{id:Math.random().toString(36).slice(2),name,role,sex,age,x,y,tx:x,ty:y,hp:100,maxhp:role==='bebé'?40:100,order:'descansar',target:null,work:0,state:'idle',sick:0}}
function newState(biome){
 const R=rng(biome.length*7919+8000),info=BIOME_INFO[biome]||BIOME_INFO.bosque;
 const members=[
  member('Aia','mujer','F',26,-6,4),member('Mara','mujer','F',31,-3,7),member('Nia','mujer','F',22,2,7),member('Sela','mujer','F',19,6,4),
  member('Orun','anciano','M',68,-7,-2),member('Ima','anciana','F',64,7,-2),
  member('Karg','hombre adulto','M',30,-3,-6),member('Dun','hombre adulto','M',27,3,-6),
  member('Bebé','bebé','F',1,0,2),member('Tilo','niño','M',9,-2,0),member('Luma','niña','F',8,2,0)];
 const nodes=[];
 // Bosques densos: manchas de masa arbórea, no árboles sueltos del tamaño del muñeco
 const clusters=26;
 for(let c=0;c<clusters;c++){const cx=(R()-.5)*520,cy=(R()-.5)*520;if(Math.hypot(cx,cy)<42)continue;
  const n=Math.round((14+R()*26)*info.tree);
  for(let i=0;i<n;i++){const x=cx+(R()-.5)*90,y=cy+(R()-.5)*90;if(Math.hypot(x,y)<30)continue;
   const h=8+R()*14;nodes.push({kind:'arbol',x,y,h,copa:5+R()*9,hp:Math.round(h*6),maxhp:Math.round(h*6),yield:Math.round(h*1.4),respawn:0,built:false});}}
 for(let i=0;i<70;i++){const x=(R()-.5)*560,y=(R()-.5)*560;if(Math.hypot(x,y)<24)continue;
  nodes.push({kind:'roca',x,y,h:1+R()*2.5,copa:2+R()*3,hp:60,maxhp:60,yield:8,respawn:0});}
 for(let i=0;i<90;i++){const x=(R()-.5)*560,y=(R()-.5)*560;if(Math.hypot(x,y)<20)continue;
  nodes.push({kind:'arbusto',x,y,h:1,copa:2+R()*2,hp:25,maxhp:25,yield:6,respawn:0});}
 // río/lago fijo al este, fauna hostil
 for(let i=0;i<16;i++)nodes.push({kind:'animal',x:90+R()*220,y:(R()-.5)*420,h:1.6,copa:3,hp:50,maxhp:50,yield:14,respawn:0,vx:0,vy:0});
 return{biome,info,members,nodes,selected:new Set([members[6].id]),res:{comida:60,agua:50,madera:40,piedra:10},fire:100,knowledge:2,tech:new Set(['fuego']),time:0,season:0,year:1,auto:false,speed:1,over:false,log:['El Gran Ancestro observa. Ordena al clan.'],cam:{x:0,y:0,scale:3.4},buildings:[],fireTimer:0,consumeTimer:0,explored:new Set(),mapZoom:'local',revealTimer:0};
}
function seasonName(){return['Primavera','Verano','Otoño','Invierno'][((S.season%4)+4)%4]}
const FOG_CELL=8; // m por celda explorada
function reveal(x,y,r){const c=FOG_CELL;for(let gx=Math.floor((x-r)/c);gx<=Math.floor((x+r)/c);gx++)for(let gy=Math.floor((y-r)/c);gy<=Math.floor((y+r)/c);gy++){const cx=gx*c+c/2,cy=gy*c+c/2;if(Math.hypot(cx-x,cy-y)<=r)S.explored.add(gx+','+gy)}}
function revealClan(){if(!S)return;reveal(0,0,62);for(const m of S.members)if(m.hp>0)reveal(m.x,m.y,m.age<13?30:42)}
function isExplored(x,y){return S.explored.has(Math.floor(x/FOG_CELL)+','+Math.floor(y/FOG_CELL))}
function log(m){S.log.unshift(m);S.log=S.log.slice(0,6);renderHUD()}
function alive(){return S.members.filter(m=>m.hp>0)}
function checkEnd(){
 const a=alive();if(S.over)return;
 const adults=a.filter(m=>m.age>=16),adultMen=a.filter(m=>m.sex==='M'&&m.age>=16&&m.age<60);
 let why='';
 if(!a.length)why='El clan ha muerto. La cueva queda en silencio.';
 else if(a.length===1)why='Solo queda un miembro del clan: no puede prosperar en solitario.';
 else if(!adults.length)why='Solo quedan niños vivos: sin adultos, el clan se apaga.';
 else if(!adultMen.length)why='Sin un hombre adulto vivo, el clan no puede prosperar ni defender el hogar (regla de esta fase).';
 if(why){S.over=true;log('☠ '+why);showEnd(why)}
}
function showEnd(why){const e=$('#clan-end');if(e){e.style.display='flex';$('#clan-end-msg').textContent=why}}
function nearestNode(kind,x,y){let best=null,bd=1e9;for(const n of S.nodes){if(n.kind!==kind||n.hp<=0)continue;const d=Math.hypot(n.x-x,n.y-y);if(d<bd){bd=d;best=n}}return best}
function orderTarget(order,m){
 if(order==='madera')return nearestNode('arbol',m.x,m.y);
 if(order==='piedra'||order==='cobre')return nearestNode('roca',m.x,m.y);
 if(order==='alimentos'||order==='arcilla'||order==='cultivar')return nearestNode('arbusto',m.x,m.y);
 if(order==='cazar'||order==='trampas'||order==='domesticar')return nearestNode('animal',m.x,m.y);
 if(order==='agua'||order==='pescar')return{x:150,y:0,kind:'rio',hp:999};
 return{x:0,y:0,kind:'cueva',hp:999};
}
function giveOrder(ids,order,point){
 ids.forEach(id=>{const m=S.members.find(v=>v.id===id);if(!m||m.hp<=0)return;
  if(m.role==='bebé'&&order!=='descansar'){log('👶 El bebé no puede salir: necesita cuidados en la cueva.');return}
  m.order=order;m.work=0;
  const t=point?nearestForOrder(order,point.x,point.y):orderTarget(order,m);
  m.target=t;m.tx=t?t.x:0;m.ty=t?t.y:0;m.state='go';
  if((m.age<13)&&order!=='descansar')log('⚠ '+m.name+' sale solo/a: el bosque es hostil para un niño.');
 });
 renderHUD();
}
function nearestForOrder(order,x,y){
 const kind={madera:'arbol',piedra:'roca',cobre:'roca',alimentos:'arbusto',arcilla:'arbusto',cultivar:'arbusto',cazar:'animal',trampas:'animal',domesticar:'animal'}[order];
 if(!kind)return{x,y,kind:'punto',hp:999};
 return nearestNode(kind,x,y)||{x,y,kind:'punto',hp:999};
}
function risk(m,dt){
 const danger=(m.age<13?3:m.age>60?1.6:1)*(S.season===3?1.8:1);
 if(Math.random()<dt*0.0016*danger&&Math.hypot(m.x,m.y)>35){
  const dmg=8+Math.random()*22;m.hp-=dmg;
  log((Math.random()<.5?'🐺 Una fiera hiere a ':'🤒 Enfermedad/lesión: ')+m.name+' (-'+Math.round(dmg)+' salud)');
  if(m.hp<=0)log('☠ '+m.name+' ha muerto fuera de la cueva.');
 }
}
function tick(dt){
 if(!S||S.over)return;dt*=S.speed;S.time+=dt;
 const seasonLen=900; // 15 min por estación, 1 h por año
 const ns=Math.floor(S.time/seasonLen)%4;
 if(ns!==S.season){S.season=ns;if(ns===0)S.year++;log('🍂 Llega '+seasonName()+' · Año '+S.year)}
 // fuego consume madera
 S.fireTimer+=dt;
 if(S.fireTimer>=30){S.fireTimer=0;if(S.res.madera>=1&&S.fire>0){S.res.madera--;S.fire=Math.min(100,S.fire+18)}else{S.fire=Math.max(0,S.fire-25);if(S.fire===0)log('🔥 El fuego se ha apagado. Trae madera y reaviva.')}}
 // consumo clan
 S.consumeTimer+=dt;
 if(S.consumeTimer>=45){S.consumeTimer=0;const n=alive().length;
  S.res.comida-=n*.55;S.res.agua-=n*.7;
  if(S.res.comida<0){alive().forEach(m=>m.hp-=4);S.res.comida=0;log('🍖 Hambre: el clan pierde salud.')}
  if(S.res.agua<0){alive().forEach(m=>m.hp-=5);S.res.agua=0;log('💧 Sed: el clan pierde salud.')}
  if(S.season===3&&S.fire<=0){alive().forEach(m=>m.hp-=6);log('🥶 Frío invernal sin fuego: daño a todo el clan.')}
 }
 // respawn naturaleza
 for(const n of S.nodes){if(n.hp<=0&&n.respawn>0&&!n.built){n.respawn-=dt;if(n.respawn<=0){n.hp=n.maxhp}}}
 // miembros
 for(const m of S.members){if(m.hp<=0)continue;
  if(m.sick>0){m.sick-=dt;m.hp-=dt*.15}
  const dx=m.tx-m.x,dy=m.ty-m.y,d=Math.hypot(dx,dy);
  const speed=(m.age<13?3.2:m.age>60?2.2:4.2); // m/s
  if(d>1.2){m.x+=dx/d*speed*dt;m.y+=dy/d*speed*dt;m.state='go';risk(m,dt)}
  else if(m.order!=='descansar'){
   m.state='work';m.work+=dt;risk(m,dt*.6);
   const need=m.order==='madera'?7:m.order==='cazar'?10:6;
   if(m.work>=need){m.work=0;harvest(m)}
  }else{m.state='idle';if(S.fire>0)m.hp=Math.min(m.maxhp,m.hp+dt*.25)}
 }
 // animales vagan
 for(const n of S.nodes)if(n.kind==='animal'&&n.hp>0){n.x+=Math.sin(S.time*.13+n.y)*dt*.7;n.y+=Math.cos(S.time*.11+n.x)*dt*.7}
 S.revealTimer+=dt;if(S.revealTimer>.4){S.revealTimer=0;revealClan()}
 if(S.auto)autoOrders();
 checkEnd();
}
function harvest(m){
 const mult=(S.tech.has('talla')?1.5:1);
 const gain=(res,amt)=>{S.res[res]=(S.res[res]||0)+amt;S.knowledge+=.35};
 switch(m.order){
  case 'madera':{const t=m.target;if(t&&t.kind==='arbol'){t.hp-=18*mult;gain('madera',Math.max(1,Math.round(t.yield/6*mult)));
    if(t.hp<=0){t.respawn=t.built?0:240;log('🌲 Árbol de '+t.h.toFixed(0)+' m talado: +'+t.yield+' madera total. Rebrota en 4 min si no construyes encima.');gain('madera',t.yield);m.target=nearestNode('arbol',m.x,m.y);if(m.target){m.tx=m.target.x;m.ty=m.target.y}}}break}
  case 'piedra':case 'cobre':{const t=m.target;if(t)t.hp-=15;gain('piedra',3*mult);if(t&&t.hp<=0){t.respawn=300;m.target=nearestNode('roca',m.x,m.y);if(m.target){m.tx=m.target.x;m.ty=m.target.y}}break}
  case 'agua':gain('agua',8);break;
  case 'pescar':gain('comida',S.tech.has('anzuelo')?9:4);break;
  case 'alimentos':case 'cultivar':{const t=m.target;if(t)t.hp-=10;gain('comida',m.order==='cultivar'?10:6);if(t&&t.hp<=0){t.respawn=150;m.target=nearestNode('arbusto',m.x,m.y);if(m.target){m.tx=m.target.x;m.ty=m.target.y}}break}
  case 'cazar':case 'trampas':case 'domesticar':{const t=m.target;if(t){t.hp-=(S.tech.has('arco')?34:18);
    if(Math.random()<.12&&m.order==='cazar'){m.hp-=12;log('🦌 '+m.name+' resulta herido cazando.')}
    if(t.hp<=0){gain('comida',t.yield);t.respawn=300;log('🏹 Presa cobrada: +'+t.yield+' comida.');m.target=nearestNode('animal',m.x,m.y);if(m.target){m.tx=m.target.x;m.ty=m.target.y}}}break}
  case 'construir':{if(S.res.madera>=20&&S.res.piedra>=10){S.res.madera-=20;S.res.piedra-=10;const b={x:m.x+8,y:m.y};S.buildings.push(b);
    S.nodes.forEach(n=>{if(Math.hypot(n.x-b.x,n.y-b.y)<10){n.built=true;n.respawn=0}});log('🏠 Cabaña construida: el terreno ocupado ya no rebrota.')}else log('🏠 Faltan 20 madera y 10 piedra.');m.order='descansar';break}
  default:gain('comida',2);
 }
 renderHUD();
}
let autoT=0;
function autoOrders(){autoT+=1;if(autoT<50)return;autoT=0;
 const needs=[];if(S.res.comida<45)needs.push('alimentos','cazar','pescar');if(S.res.agua<40)needs.push('agua');if(S.res.madera<35)needs.push('madera');needs.push('piedra','alimentos');
 alive().filter(m=>m.state==='idle'&&m.role!=='bebé').forEach((m,i)=>{
  const safe=m.age<13||m.age>60;giveOrder([m.id],safe?(i%2?'alimentos':'agua'):needs[i%needs.length]);});
}
function draw(){
 const cv=$('#clan-canvas');if(!cv||!S)return;const ctx=cv.getContext('2d');
 const W=cv.width=cv.clientWidth*devicePixelRatio,H=cv.height=cv.clientHeight*devicePixelRatio;
 ctx.fillStyle=S.info.ground;ctx.fillRect(0,0,W,H);
 const sc=S.cam.scale*devicePixelRatio;
 const X=x=>W/2+(x-S.cam.x)*sc,Y=y=>H/2+(y-S.cam.y)*sc;
 // río
 ctx.fillStyle='#3d6f8e';ctx.beginPath();ctx.ellipse(X(165),Y(0),42*sc,340*sc,0,0,7);ctx.fill();
 ctx.fillStyle='rgba(255,255,255,.75)';ctx.font=`${12*devicePixelRatio}px sans-serif`;ctx.fillText('río',X(150),Y(-120));
 // nodos ordenados por y
 const nodes=[...S.nodes].sort((a,b)=>a.y-b.y);
 for(const n of nodes){const x=X(n.x),y=Y(n.y);if(x<-80||y<-80||x>W+80||y>H+80)continue;
  if(n.hp<=0){ctx.fillStyle='rgba(60,40,20,.8)';ctx.beginPath();ctx.ellipse(x,y,1.2*sc,.5*sc,0,0,7);ctx.fill();continue}
  if(n.kind==='arbol'){ // copa realista 5-14 m frente a persona 1,7 m
   ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(x+2*sc,y+1*sc,n.copa/2*sc,n.copa/3*sc,0,0,7);ctx.fill();
   ctx.fillStyle='#4a3220';ctx.fillRect(x-.25*sc,y-1.5*sc,.5*sc,1.5*sc);
   ctx.fillStyle=n.h>16?'#234d24':'#2f662f';ctx.beginPath();ctx.arc(x,y-n.h*.28*sc,n.copa/2*sc,0,7);ctx.fill();
   ctx.fillStyle='rgba(120,190,90,.55)';ctx.beginPath();ctx.arc(x-n.copa*.15*sc,y-n.h*.38*sc,n.copa/3.4*sc,0,7);ctx.fill();
  }else if(n.kind==='roca'){ctx.fillStyle='#7d7a72';ctx.beginPath();ctx.ellipse(x,y,n.copa/2*sc,n.copa/3*sc,0,0,7);ctx.fill()}
  else if(n.kind==='arbusto'){ctx.fillStyle='#4d7a35';ctx.beginPath();ctx.arc(x,y,n.copa/2*sc,0,7);ctx.fill();ctx.fillStyle='#b33';ctx.fillRect(x-2,y-2,4,4)}
  else if(n.kind==='animal'){ctx.fillStyle='#6b4a2f';ctx.beginPath();ctx.ellipse(x,y,1.4*sc,.8*sc,0,0,7);ctx.fill();ctx.fillStyle='#3a2818';ctx.beginPath();ctx.arc(x+1.3*sc,y-.4*sc,.45*sc,0,7);ctx.fill()}
 }
 // edificios y cueva
 for(const b of S.buildings){ctx.fillStyle='#8a6238';ctx.fillRect(X(b.x)-4*sc,Y(b.y)-3*sc,8*sc,6*sc);ctx.fillStyle='#5b3d22';ctx.beginPath();ctx.moveTo(X(b.x)-5*sc,Y(b.y)-3*sc);ctx.lineTo(X(b.x),Y(b.y)-7*sc);ctx.lineTo(X(b.x)+5*sc,Y(b.y)-3*sc);ctx.fill()}
 ctx.fillStyle='#2b2119';ctx.beginPath();ctx.ellipse(X(0),Y(0),11*sc,7*sc,0,Math.PI,0);ctx.fill();
 ctx.fillStyle='#0d0906';ctx.beginPath();ctx.ellipse(X(0),Y(1),5*sc,4.5*sc,0,Math.PI,0);ctx.fill();
 ctx.font=`bold ${13*devicePixelRatio}px sans-serif`;ctx.fillStyle='#ffe9c4';ctx.textAlign='center';ctx.fillText('🕳 CUEVA · 🔥'+Math.round(S.fire)+'%',X(0),Y(-10));
 // NIEBLA DE GUERRA: solo se ve lo explorado (celdas reveladas por cueva/clan)
 {const c=FOG_CELL,halfW=W/2/sc,halfH=H/2/sc;
  for(let gx=Math.floor((S.cam.x-halfW)/c);gx<=Math.floor((S.cam.x+halfW)/c);gx++)
   for(let gy=Math.floor((S.cam.y-halfH)/c);gy<=Math.floor((S.cam.y+halfH)/c);gy++){
    if(S.explored.has(gx+','+gy))continue;
    const edge=S.explored.has((gx-1)+','+gy)||S.explored.has((gx+1)+','+gy)||S.explored.has(gx+','+(gy-1))||S.explored.has(gx+','+(gy+1));
    ctx.fillStyle=edge?'rgba(6,10,16,.62)':'rgba(4,7,12,.93)';
    ctx.fillRect(X(gx*c),Y(gy*c),c*sc+1,c*sc+1);}}
 // miembros: 1,7 m
 for(const m of S.members){if(m.hp<=0)continue;const x=X(m.x),y=Y(m.y),sel=S.selected.has(m.id);
  if(sel){ctx.strokeStyle='#ffd76a';ctx.lineWidth=2*devicePixelRatio;ctx.beginPath();ctx.arc(x,y,2.2*sc,0,7);ctx.stroke()}
  ctx.fillStyle=m.sex==='F'?'#c97b5a':'#7a9cc6';ctx.beginPath();ctx.arc(x,y-.85*sc,.55*sc,0,7);ctx.fill();
  ctx.strokeStyle='#2b1c12';ctx.lineWidth=Math.max(2,.35*sc);ctx.beginPath();ctx.moveTo(x,y-.3*sc);ctx.lineTo(x,y+.85*sc);ctx.stroke();
  ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(x-14*devicePixelRatio,y-2.6*sc,28*devicePixelRatio,4*devicePixelRatio);
  ctx.fillStyle=m.hp>50?'#7ee787':m.hp>25?'#ffd76a':'#ff7b72';ctx.fillRect(x-14*devicePixelRatio,y-2.6*sc,28*devicePixelRatio*Math.max(0,m.hp/m.maxhp),4*devicePixelRatio);
  if(sel||sc>3){ctx.fillStyle='#fff';ctx.font=`${11*devicePixelRatio}px sans-serif`;ctx.fillText(m.name,x,y-3*sc)}
 }
 if(drag&&drag.box){ctx.strokeStyle='#ffd76a';ctx.setLineDash([6,4]);ctx.strokeRect(drag.x0,drag.y0,drag.x1-drag.x0,drag.y1-drag.y0);ctx.setLineDash([])}
 // escala
 ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(10*devicePixelRatio,10*devicePixelRatio,120*devicePixelRatio,24*devicePixelRatio);
 ctx.fillStyle='#fff';ctx.fillRect(16*devicePixelRatio,26*devicePixelRatio,10*sc,3*devicePixelRatio);
 ctx.font=`${11*devicePixelRatio}px sans-serif`;ctx.textAlign='left';ctx.fillText('10 m · persona 1,7 m · árbol 8–22 m',16*devicePixelRatio,20*devicePixelRatio);
}
function ordersAvailable(){const o=[...ORDERS];TECH.forEach(t=>{if(t.order&&S.tech.has(t.id))o.push(t.order)});return o}
function renderHUD(){
 if(!S)return;
 const el=$('#clan-hud');if(!el)return;
 const sel=[...S.selected].map(id=>S.members.find(m=>m.id===id)).filter(Boolean);
 el.innerHTML=`<div class="clan-res">🍖 ${Math.floor(S.res.comida)} · 💧 ${Math.floor(S.res.agua)} · 🪵 ${Math.floor(S.res.madera)} · 🪨 ${Math.floor(S.res.piedra)} · 🔥 ${Math.round(S.fire)}% · 🧠 ${S.knowledge.toFixed(1)}<br><b>${seasonName()}</b> · Año ${S.year} · Clan ${alive().length}/11 · ${S.info.name}</div>
 <div class="clan-help">🖱 Izquierdo: seleccionar (arrastra = varios) · Derecho: orden al punto · 📱 Toque: seleccionar · toque destino: orden · Rueda/pellizco: zoom</div>
 <div class="clan-sel">${sel.length?sel.map(m=>`<button class="clan-chip" onclick="clanSelect('${m.id}')">${m.name} · ${m.role} · ❤${Math.round(m.hp)} · ${m.order}</button>`).join(''):'Selecciona un miembro'}</div>
 <div class="clan-orders">${ordersAvailable().map(([id,label])=>`<button onclick="clanOrder('${id}')">${label}</button>`).join('')}
 <button onclick="clanCave()">🕳 Cueva</button><button onclick="clanTech()">🌳 Conocimiento</button>
 <button onclick="clanAuto()">${S.auto?'⏸ Automático ON':'▶ Automático'}</button>
 <button onclick="clanSpeed()">⏩ x${S.speed}</button><button onclick="clanFire()">🔥 Reavivar</button></div>
 <div class="clan-log">${S.log.map(l=>`<div>${l}</div>`).join('')}</div>`;
 const mb=$('#clan-map-btn');if(mb&&el)mb.style.bottom=(el.offsetHeight+16)+'px';
 const list=$('#clan-members');
 if(list)list.innerHTML=S.members.map(m=>`<button class="clan-member ${S.selected.has(m.id)?'sel':''}" onclick="clanSelect('${m.id}')">${m.hp<=0?'☠':m.sex==='F'?'♀':'♂'} <b>${m.name}</b> ${m.role}, ${m.age} años<br>❤ ${Math.max(0,Math.round(m.hp))}/${m.maxhp} · ${m.order} · ${m.state}</button>`).join('');
}
const MAP_ZOOMS={local:{label:'Local',span:0.0045,desc:'≈450 m · tu territorio explorado'},regional:{label:'Regional',span:1.4,desc:'≈150 km · la región de la cuna'},continental:{label:'Continental',span:48,desc:'≈5.000 km · el continente'},global:{label:'Global',span:360,desc:'Planeta completo fijo · 40.075 km'}};
function worldToLonLat(x,y){const c=Math.max(.2,Math.cos(S.info.lat*Math.PI/180));return{lon:S.info.lon+x/(111320*c),lat:S.info.lat-y/110570}}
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
window.clanSelect=id=>{S.selected=new Set([id]);renderHUD()};
window.clanOrder=o=>giveOrder([...S.selected],o);
window.clanAuto=()=>{S.auto=!S.auto;log(S.auto?'▶ Modo automático: el clan se organiza intentando sobrevivir.':'⏸ Automático apagado: mandas tú, Ancestro.');renderHUD()};
window.clanSpeed=()=>{S.speed=S.speed===1?5:S.speed===5?20:1;renderHUD()};
window.clanFire=()=>{if(S.res.madera>=3){S.res.madera-=3;S.fire=100;log('🔥 Fuego reavivado (-3 madera).')}else log('🔥 Sin madera para reavivar.');renderHUD()};
window.clanCave=()=>{$('#clan-cave').style.display='flex';renderHUD()};
window.clanTech=()=>{const t=$('#clan-tech');t.style.display='flex';
 $('#clan-tech-list').innerHTML=TECH.map(x=>{const has=S.tech.has(x.id),can=!has&&S.knowledge>=x.cost&&(!x.req||S.tech.has(x.req));
  return`<button ${can?'':'disabled'} onclick="clanUnlock('${x.id}')">${has?'✅':can?'🔓':'🔒'} <b>${x.name}</b> · ${x.era} · 🧠${x.cost}<br><small>${x.desc}${x.req?' · requiere '+x.req:''}</small></button>`}).join('')};
window.clanUnlock=id=>{const t=TECH.find(x=>x.id===id);if(t&&S.knowledge>=t.cost){S.knowledge-=t.cost;S.tech.add(id);log('🌳 Conocimiento: '+t.name+' ('+t.era+')');clanTech();renderHUD()}};
window.clanClose=id=>{document.getElementById(id).style.display='none'};
function screenToWorld(cv,clientX,clientY){const r=cv.getBoundingClientRect();return{x:S.cam.x+(clientX-r.left-r.width/2)/S.cam.scale,y:S.cam.y+(clientY-r.top-r.height/2)/S.cam.scale}}
function pickMember(p){let best=null,bd=6;for(const m of alive()){const d=Math.hypot(m.x-p.x,m.y-p.y);if(d<bd){bd=d;best=m}}return best}
function bindCanvas(){
 const cv=$('#clan-canvas');if(!cv||cv.dataset.bound)return;cv.dataset.bound=1;
 cv.addEventListener('contextmenu',e=>e.preventDefault());
 cv.addEventListener('wheel',e=>{e.preventDefault();S.cam.scale=Math.max(.7,Math.min(6,S.cam.scale*(e.deltaY<0?1.12:.89)))},{passive:false});
 let down=null;
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);down={x:e.clientX,y:e.clientY,button:e.button,t:Date.now()};
  drag={x0:e.offsetX*devicePixelRatio,y0:e.offsetY*devicePixelRatio,x1:e.offsetX*devicePixelRatio,y1:e.offsetY*devicePixelRatio,box:false};});
 cv.addEventListener('pointermove',e=>{if(!down)return;
  if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>8&&down.button===0)drag.box=true;
  drag.x1=e.offsetX*devicePixelRatio;drag.y1=e.offsetY*devicePixelRatio;});
 cv.addEventListener('pointerup',e=>{
  const p=screenToWorld(cv,e.clientX,e.clientY),moved=down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>8;
  if(e.button===2){ // clic derecho: orden contextual al punto
   const near=nearestForOrder('madera',p.x,p.y);
   let order='descansar';
   // orden según lo tocado: árbol/roca/arbusto/animal/río/cueva
   let best=null,bd=14;for(const n of S.nodes){if(n.hp<=0)continue;const d=Math.hypot(n.x-p.x,n.y-p.y);if(d<bd){bd=d;best=n}}
   if(best)order={arbol:'madera',roca:'piedra',arbusto:'alimentos',animal:'cazar'}[best.kind]||'descansar';
   else if(p.x>120)order='agua';else if(Math.hypot(p.x,p.y)<16)order='descansar';
   else order=[...S.selected].map(id=>S.members.find(m=>m.id===id)).find(Boolean)?.order||'alimentos';
   giveOrder([...S.selected],order,p);log('👉 Orden: '+order+' en el punto marcado.');
  }else if(drag&&drag.box){ // selección múltiple por arrastre
   const a=screenToWorld(cv,down.x,down.y),b=p;
   const x0=Math.min(a.x,b.x),x1=Math.max(a.x,b.x),y0=Math.min(a.y,b.y),y1=Math.max(a.y,b.y);
   const sel=alive().filter(m=>m.x>=x0&&m.x<=x1&&m.y>=y0&&m.y<=y1);
   if(sel.length){S.selected=new Set(sel.map(m=>m.id));log('👥 '+sel.length+' miembros seleccionados. Clic derecho / toque destino para ordenar.')}
  }else{
   const m=pickMember(p);
   if(m){S.selected=new Set([m.id]);log('👤 '+m.name+' · '+m.role+' · ❤'+Math.round(m.hp)+' · orden: '+m.order)}
   else if(S.selected.size){ // móvil: toque destino = orden; PC izquierdo en vacío también mueve/ordena suave
    let best=null,bd=14;for(const n of S.nodes){if(n.hp<=0)continue;const d=Math.hypot(n.x-p.x,n.y-p.y);if(d<bd){bd=d;best=n}}
    const order=best?({arbol:'madera',roca:'piedra',arbusto:'alimentos',animal:'cazar'}[best.kind]):(p.x>120?'agua':'descansar');
    giveOrder([...S.selected],order,p);
   }
  }
  down=null;drag=null;renderHUD();
 });
}
function loop(ts){const dt=Math.min(.05,(ts-last)/1000||0);last=ts;tick(dt);draw();
 if(Math.floor(ts/500)!==Math.floor((ts-dt*1000)/500)){renderHUD();drawPlanet($('#clan-minimap'),'continental',true)}
 raf=requestAnimationFrame(loop)}
function startClan(biome){
 S=newState(biome);
 document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
 let scr=$('#screen-clan');
 if(!scr){scr=document.createElement('div');scr.id='screen-clan';scr.className='screen';document.body.appendChild(scr)}
 scr.innerHTML=`<canvas id="clan-canvas" aria-label="Mapa del clan"></canvas>
 <button id="clan-map-btn" onclick="clanMap()" aria-label="Abrir mapa"><canvas id="clan-minimap"></canvas><span>🗺 Mapa</span></button>
 <div id="clan-hud"></div>
 <div id="clan-map" class="clan-modal"><div class="clan-panel clan-map-panel"><h2>🗺 Mapa · Tierra, 8000 a.C.</h2>
 <div class="clan-zoom-row">${Object.keys(MAP_ZOOMS).map(k=>`<button class="clan-zoom-btn" data-zoom="${k}" onclick="clanMap('${k}')">${MAP_ZOOMS[k].label}</button>`).join('')}</div>
 <canvas id="clan-map-canvas"></canvas><p id="clan-map-info"></p><button onclick="clanClose('clan-map')">Cerrar</button></div></div>
 <div id="clan-cave" class="clan-modal"><div class="clan-panel"><h2>🕳 Interior de la cueva</h2><p>4 mujeres · 2 ancianos · 2 hombres adultos · 3 niños (bebé, niño y niña). Toca un miembro y dale una orden. Regla visible: sin hombre adulto vivo, o solo niños, o un solo miembro, la partida termina.</p><div id="clan-members"></div><button onclick="clanClose('clan-cave')">Cerrar</button></div></div>
 <div id="clan-tech" class="clan-modal"><div class="clan-panel"><h2>🌳 Árbol de conocimiento</h2><p>Piedra Nueva → Mesolítico → Neolítico → Edad de los Metales. Ganas 🧠 trabajando.</p><div id="clan-tech-list"></div><button onclick="clanClose('clan-tech')">Cerrar</button></div></div>
 <div id="clan-end" class="clan-modal"><div class="clan-panel"><h2>☠ Fin del clan</h2><p id="clan-end-msg"></p><button onclick="location.reload()">Nueva partida</button></div></div>`;
 scr.classList.add('active');revealClan();bindCanvas();renderHUD();requestAnimationFrame(()=>drawPlanet($('#clan-minimap'),'continental',true));
 cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop);
 log('🏕 Cuna: '+S.info.name+'. Mapa fijo tipo Tierra, escala en metros.');
}
// CSS
const css=document.createElement('style');css.textContent=`
#screen-clan{position:fixed;inset:0;background:#1c2415;overflow:hidden}
#clan-canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair}
#clan-hud{position:absolute;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:5;background:rgba(20,14,8,.88);color:#fff3df;border:1px solid #e8b477;border-radius:16px;padding:10px;font-family:system-ui}
.clan-res{font-size:15px;line-height:1.45}.clan-help{font-size:12px;opacity:.9;margin:4px 0}
.clan-orders,.clan-sel{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
#clan-hud button,.clan-panel button{min-height:44px;padding:9px 12px;border-radius:12px;border:1px solid #e8b477;background:#3a2415;color:#fff3df;font-size:14px;cursor:pointer}
.clan-chip{background:#6b3a1e!important}.clan-log{font-size:12px;max-height:54px;overflow:hidden;opacity:.95}
.clan-modal{position:absolute;inset:0;z-index:9;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.65);padding:14px}
.clan-panel{background:#24180f;color:#fff3df;border:1px solid #e8b477;border-radius:18px;max-width:760px;width:100%;max-height:88dvh;overflow:auto;padding:16px}
#clan-members,#clan-tech-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;margin:10px 0}
.clan-member{text-align:left}.clan-member.sel{outline:3px solid #ffd76a}
#clan-map-btn{position:absolute;left:8px;bottom:220px;z-index:6;width:118px;padding:5px;border:1px solid #e8b477;border-radius:14px;background:rgba(20,14,8,.9);color:#fff3df;cursor:pointer;font-size:13px}
#clan-map-btn canvas{display:block;width:100%;height:72px;border-radius:9px;background:#0d2c44}
#clan-map-btn span{display:block;padding:3px 0 1px;font-weight:bold}
.clan-map-panel{max-width:920px}.clan-zoom-row{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.clan-zoom-btn.active{background:#8a5a24!important;outline:2px solid #ffd76a}
#clan-map-canvas{display:block;width:100%;height:min(58dvh,520px);border-radius:12px;background:#0d2c44}
@media(max-width:820px){#clan-map-btn{width:96px}#clan-map-btn canvas{height:58px}#clan-map-canvas{height:52dvh}.clan-res{font-size:13px}.clan-help{font-size:11px}#clan-hud button{flex:1 1 30%;min-height:48px}.clan-log{display:none}}`;
document.head.appendChild(css);
// Sustituye el flujo tras elegir cuna: nueva dinámica clan/construcción
window.selectBiome=function(id){startClan(id)};
window.startClan=startClan;
const q=new URLSearchParams(location.search);if(q.get('clan'))setTimeout(()=>{startClan(q.get('clan'));if(q.get('map'))setTimeout(()=>clanMap(q.get('map')),350)},300);
})();
