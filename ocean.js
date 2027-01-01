// The sea floor behind the pages: drawn here, looks in ocean.css.
// How deep it lies follows today's score, from the surface down to the trench. The time of day and the season
// change the light, the plants and who is around, and living things react when tapped.
// The rest of the app never needs it: if this file fails to load, the plain background stays.
(()=>{
'use strict';
const KEY='trackrill-sea',root=document.documentElement;
const get=()=>{try{const v=localStorage.getItem(KEY);return v==='still'||v==='off'?v:'move'}catch(_){return 'move'}};
const calm=matchMedia('(prefers-reduced-motion: reduce)');
let sea=null,W=0,H=0,nav=0,now={},level=1,lite=false,rich=false,slow=false,things=[],force={},run=0;
const moving=()=>get()==='move'&&!calm.matches&&!slow;
// how much there is to see: 0 low, 1 medium, 2 high. Left on auto, the app finds the level this device runs smoothly.
const DKEY='trackrill-sea-detail',AKEY='trackrill-sea-auto',NAMES=['low','medium','high'];
const read=k=>{try{return localStorage.getItem(k)}catch(_){return null}},write=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
const chosen=()=>NAMES.indexOf(read(DKEY)); // -1 is auto
// what auto found: level, the highest one worth trying today, and the day. Every new day it may climb again from there,
// so one slow moment does not hold it down. The 2 in front is the drawing version: results of an older one do not count.
const today=()=>Math.floor(Date.now()/864e5);
let auto=(()=>{const m=/^2:([0-2]),([0-2]),(\d+)$/.exec(read(AKEY)||'');return m?{l:+m[1],top:+m[3]===today()?+m[2]:2,day:today()}:{l:(navigator.hardwareConcurrency||8)<=2||(navigator.deviceMemory||8)<=2?0:1,top:2,day:today()}})();
const setLevel=()=>{level=chosen()<0?auto.l:chosen();lite=level===0;rich=level===2};

/* ---------- when: season, time of day, holidays ---------- */
// South of the equator the seasons are the other way round. The time zone name is all there is to go by.
const SOUTH=/^(Australia\/|Antarctica\/|Pacific\/(Auckland|Chatham|Fiji|Tongatapu|Noumea)|America\/(Sao_Paulo|Argentina|Buenos_Aires|Santiago|Punta_Arenas|Montevideo|Asuncion|La_Paz|Campo_Grande|Cuiaba|Lima)|Africa\/(Johannesburg|Maputo|Harare|Windhoek|Gaborone|Lusaka|Maseru|Mbabane)|Indian\/(Mauritius|Reunion|Antananarivo))/;
function when(d=new Date()){
  let tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(_){}
  const south=SOUTH.test(tz),m=d.getMonth(),y=d.getFullYear();
  const s=['winter','spring','summer','autumn'][(Math.floor(((m+1)%12)/3)+(south?2:0))%4];
  // rough daylight for the middle latitudes: about 8 hours around 21 December, 16 around 21 June
  const day=Math.round((Date.UTC(y,m,d.getDate())-Date.UTC(y,0,1))/864e5),len=12-4*Math.cos((day+10)/365*2*Math.PI)*(south?-1:1);
  const std=Math.max(new Date(y,0,1).getTimezoneOffset(),new Date(y,6,1).getTimezoneOffset()),noon=12+(std-d.getTimezoneOffset())/60;
  const h=d.getHours()+d.getMinutes()/60,up=noon-len/2,down=noon+len/2;
  const t=h<up-.75||h>=down+.75?'night':h<up+1.25?'dawn':h<down-1.25?'day':'dusk';
  const md=(m+1)*100+d.getDate(),hol=md===1231||md===101?'ny':md>=1220||md<=106?'xmas':md>=1025&&md<=1031?'pumpkin':'';
  return {s,t,hol,sun:Math.max(0,Math.min(1,(h-up)/len)),south};
}
// the real phase of the moon: days since the new moon of 6 January 2000, 18:14 UTC
const moonAge=(d=new Date())=>{const m=29.530588853,a=((d-Date.UTC(2000,0,6,18,14))/864e5)%m;return (a+m)%m/m};
const MOON=['New moon','Waxing crescent','First quarter','Waxing gibbous','Full moon','Waning gibbous','Last quarter','Waning crescent'];

/* ---------- how deep: today's score ---------- */
// 0 is the surface: every new game day starts there until its dive is saved. 1 to 5 are the game's own bands.
const BAND=['Surface','Plankton','Schooler','Rare','Deep cut','One in a krillion'],PTS={10:1,30:2,60:3,85:4,100:5},COL=['','#8fa6bd','#27c3e6','#ef4f5a','#9877ff','#f4bf26'];
const band=n=>n<=150?1:n<=250?2:n<=350?3:n<450?4:5;
function depth(want){ // want: a level to show instead (preview), with the latest dive that reached it
  let all=[],day=null,demo=false;try{all=sorted();day=todayNum();demo=DEMO}catch(_){}
  let d=want===0?null:want?all.filter(x=>band(x.total)===want).at(-1):demo?all.at(-1):all.find(x=>x.day===day);
  const z=want??(d?band(d.total):0),hauls=(d&&d.rounds||[]).filter(x=>PTS[x.p]).map(x=>({z:PTS[x.p],a:x.un?'':String(x.a||''),p:x.p}));
  // a dive saved as a score only has no answers: one creature for each level passed on the way down
  if(z&&!hauls.length)for(let i=1;i<=z;i++)hauls.push({z:i,a:'',p:0});
  // the level's own creature is always there, even when the score came without such an answer
  else if(z&&!hauls.some(x=>x.z===z))hauls.push({z,a:'',p:0});
  return {z,score:d?d.total:null,day:d?d.day:null,own:want==null&&!demo,hauls,key:[z,d&&d.day,d&&d.total,hauls.map(x=>x.p+x.a).join('|')].join()};
}
const look=()=>{const {z,...f}=force,dp=depth(z);const w=when();if(f.t)w.sun={dawn:.07,day:.7,dusk:.93}[f.t]??.7;return {...w,...f,z:dp.z,dp,key:dp.key}};

const {ART,svg,eye,rnd,seed,pick,coral,tubes,rock,hill,reef,bigkelp,brain,fan,table,fingers,urchin,clamshell,bones,DEFS}=window.trackrillArt;

/* ---------- building the scene ---------- */
// a move left running on something already removed would keep the browser redrawing for nothing
function clear(){run++;things.forEach(stop);things=[]}
const F=n=>n.toFixed(0);
const add=(p,cls,html,css)=>{const e=document.createElement('div');e.className=cls;if(css)e.style.cssText=css;if(html)e.innerHTML=html;p.appendChild(e);return e};
function kelp(p,x,b,n,s,i){let e=null,par=add(p,'c res','',`left:${x}px;bottom:${b}px;width:${30*s}px;height:0`);const box=par;
  for(let k=0;k<n;k++){e=add(par,'k',svg(30*s,64*s,'<path d="M15 64C10 44 20 22 15 0" stroke="var(--k2)" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M14 52C4 50 0 40 1 30c8 3 13 11 13 22zM16 36c10-2 14-12 13-22-8 3-13 11-13 22zM15 18C7 16 4 8 5 0c7 3 10 9 10 18z" fill="var(--k1)"/>','0 0 30 64'),`width:${30*s}px;height:${64*s}px;--a:${(3.2+k*1.5).toFixed(1)}deg;--d:${(4.2+i%3*.7).toFixed(1)}s;--o:${(-i*1.3-(n-k)*.55).toFixed(2)}s`);par=e}
  things.push({el:box,kind:'kelp',box:()=>{const r=box.getBoundingClientRect(),h=64*s*n;return {left:r.left,right:r.right,top:r.top-h,bottom:r.top}}})}
// who swims: width, height, speed, and how it moves
const WHO={parrot:[104,48,26,{low:.75}],butter:[68,52,20,{low:.7}],angel:[78,64,19,{low:.6}],squirrel:[82,40,17,{low:.8}],gari:[84,46,17,{low:.5}],tang:[58,52,28],clown:[62,40,34,{low:.7}],leopard:[210,52,26,{bob:4,low:.8}],
  seal:[166,62,62,{bob:3.4}],barra:[170,36,34,{bob:4}],hammer:[210,70,28,{bob:4}],shark:[170,66,30,{bob:4}],manta:[170,96,32,{bob:3.4}],narwhal:[230,66,30,{bob:4}],viper:[134,54,20,{bob:3}],gulper:[190,70,13,{bob:4}],siphon:[300,74,8,{bob:5}],
  dumbo:[84,84,13,{bob:2.4,rise:1}],squid:[230,80,36,{bob:3.4}],snork:[210,70,22,{bob:2.8,high:1}],turtle:[104,58,26,{bob:3.4}],dolphin:[120,60,70,{bob:3}],puffer:[56,48,18,{low:.6}],horse:[38,74,9,{low:1,bob:2}],jelly:[62,92,12,{rise:1}],
  sub:[136,84,17,{bob:3.6}],ghost:[64,76,22,{bob:2.2}],bait:[220,220,9,{bob:5}]};
function build(){
  clear();setLevel();sea.dataset.l=level;sea.innerHTML=DEFS;seed(7);W=innerWidth;H=innerHeight;const wide=W>700,navEl=document.getElementById('nav');
  nav=!wide&&navEl?Math.min(90,Math.round(navEl.getBoundingClientRect().height)||60):0;
  now=look();sea.dataset.t=now.t;sea.dataset.z=now.z;sea.dataset.s=now.s;sea.dataset.h=now.hol;sea.classList.toggle('go',moving());
  const {z,t:T,s:S}=now,night=T==='night',low=T==='dawn'||T==='dusk',boo=now.hol==='pumpkin',tree=now.hol==='xmas'||now.hol==='ny',dark=night||z>3,L=wide?250:0,R=W-L,g=nav+(wide?66:58),fh=g+70; // g: where things stand
  sea.style.setProperty('--jg',dark?.8:0);if(dark&&!night)sea.style.setProperty('--glow','rgba(110,230,255,.5)');else sea.style.removeProperty('--glow');
  caption();if(!z)return surface(wide,L,R,night);
  const box=(cls='at',css='inset:0',html='')=>add(sea,cls,html,css);
  const beam=(x,q,h,o)=>[1.7,1].map(k=>`<path d="M${F(x+W*(.13-q*k/2))} 0h${F(W*q*k)}L${F(x+W*q*k*.8)} ${F(h)}h${F(-W*q*k*1.4)}z" fill="url(#oB)" fill-opacity="${(k>1?.4:.7)*o}"/>`).join(''),RAY='<linearGradient id="oB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--ray)"/><stop offset="1" stop-color="var(--ray)" stop-opacity="0"/></linearGradient>';
  // light from above: all beams stand still in the water's own picture, two small ones on top of it come and go
  const rays=!night&&z<4;box('water','',rays?svg(W,H,RAY+[[.02,.05],[.3,.08],[.56,.035],[.8,.055]].map(([u,q])=>beam(W*u,q,H*.75,z===3?.35:.7)).join('')):'');
  const y=60,top=x=>y+Math.sin(x/130)*7+Math.sin(x/47)*2.5,X=u=>L+R*u;let f='',tips=[];

  /* the background: what this place looks like from afar */
  const bh=Math.round(H*.5),hills=(a,b)=>`<path d="${hill(W,bh,bh*a,1,150)}" fill="var(--far)" opacity=".55"/><path d="${hill(W,bh,bh*b,4,95)}" transform="translate(0 ${bh*.34})" fill="var(--far2)" opacity=".7"/>`;
  if(z===1){let q='';for(let i=0,n=wide?9:5;i<n;i++){const x=W*(i+.5)/n,h=bh*rnd(.35,.72),k=i%3;q+=k===0?`<path d="M${x-14} ${bh}l-8 ${-h*.7}h-60q80-34 164 0h-60l-8 ${h*.7}z"/>`:k===1?`<path d="M${x-90} ${bh}q0 ${-h} 90 ${-h}t90 ${h}z"/>`:`<path d="M${x} ${bh}v${-h}M${x} ${bh-h*.35}l-46 ${-h*.4}M${x} ${bh-h*.5}l44 ${-h*.42}M${x-24} ${bh-h*.55}v${-h*.3}" stroke="var(--far)" stroke-width="22" stroke-linecap="round" fill="none"/>`}
    box('back','',svg(W,bh,hills(.3,.24)+`<g fill="var(--far)" opacity=".5">${q}</g>`))}
  else if(z<4)box('back','',svg(W,bh,hills(z===2?.2:.42,z===2?.2:.3)));
  if(z===5){const p=[0,.2,.38,.55,.7,.84,1].map((u,i)=>[(wide?.17:.13)*W*(.45+u*.75)+(i%2?16:-14),H*(u*1.02)]),side=(m,k,c)=>`<path d="M${m?W:0} 0L${p.map(([a,b])=>`${(m?W-a*.9*k:a*k+(wide?240:0)).toFixed(0)} ${b.toFixed(0)}`).join('L')}L${m?W:0} ${H}z" fill="${c}"/>`;box('at wall','inset:0',svg(W,H,side(0,1.5,'var(--cl2)')+side(1,1.6,'var(--cl2)')+side(0,1,'var(--cl)')+side(1,1,'var(--cl)')));for(const u of wide?[.24,.66]:[.3])box('at warm tw1',`left:${Math.round(X(u)+65-(wide?260:170))}px;bottom:${g-120}px;width:${wide?520:340}px;height:${wide?460:320}px`)}
  const back=box();
  // the kelp forest: tall plants all the way up, in rows, the far ones paler
  const plants=(p,n,s,o,dk,off)=>{for(let i=0;i<n;i++){const x=W*(i+.5+off)/n+rnd(-26,26),h=Math.round((H-g)*rnd(.92,1.12)/s),e=add(p,'lean',bigkelp(h,i,dk),`left:${(x-40*s).toFixed(0)}px;bottom:${g-22}px;width:${80*s}px;height:${h*s}px;opacity:${o};--d:${rnd(5,8).toFixed(1)}s;--o:${(-rnd(6)).toFixed(1)}s`),v=e.firstChild;v.setAttribute('viewBox',`0 0 80 ${h}`);v.setAttribute('width',80*s);v.setAttribute('height',h*s);
    if(o===1)things.push({el:e,kind:'kelp'})}};
  if(z===2){let q='';for(let i=0,n=wide?11:5;i<n;i++){const k=.7,h=Math.round((H-g)*rnd(.92,1.12)/k);q+=`<g transform="translate(${F(W*(i+.5)/n+rnd(-26,26)-28)} ${F(H-g+22-h*k)}) scale(${k})">${bigkelp(h,i,1).replace(/<\/?svg[^>]*>/g,'')}</g>`}let q2='';for(let i=0,n=wide?4:1;i<n;i++){const h=Math.round((H-g)*rnd(.92,1.1));q2+=`<g transform="translate(${F(W*(i+.85)/n+rnd(-20,20)-40)} ${F(H-g+22-h)})">${bigkelp(h,i+3,0).replace(/<\/?svg[^>]*>/g,'')}</g>`}box('at','inset:0',svg(W,H,`<g class="pale">${q}</g>${q2}`))}
  if(rays&&!lite&&z<3)for(const [u,q] of wide?[[.42,.04],[.68,.05]]:[[.5,.07]])box('rays',`left:${F(W*u)}px;width:${F(W*.2)}px`,svg(W*.2,H*.6,beam(W*.02,q,H*.6,1)));
  const far=box(),mid2=box();
  if(z===2)plants(mid2,wide?(lite?2:4):2,1,1,0,-.1);

  /* the ground: sand, rocks and what grows on them, one still picture */
  const C=['var(--c1)','var(--c2)','var(--c3)','var(--c4)','var(--c5)'],mound=(u,w,h,m)=>{const x=X(u)-w/2,q=reef(x,top(X(u))+16,w,h,C,m);f+=q.o;tips.push(...q.tips)};
  const stone=(u,w,h)=>{f+=rock(X(u),top(X(u))+10,w,h)};
  const one=(k,u,a,b)=>{const x=X(u),yy=top(x)+8;if(k==='urchin')f+=urchin(x,yy+a,b);else if(k==='tubes')f+=tubes(x,yy,a,b);else{const q=({coral,fan,brain,fingers})[k](x,yy,a,b);f+=q.o;tips.push(...q.tips||[])}};
  if(z===1){if(wide){mound(.1,430,190,1.1);mound(.9,520,260,1.15);mound(.5,300,84,.9);mound(-.12,220,120,1)}else{mound(.08,210,120,1);mound(.95,230,170,1);mound(.52,120,42,.8)}
    f+=clamshell(X(wide?.32:.3),top(X(.3))+18,wide?84:60);if(night)for(const u of wide?[.27,.36,.62,.66,.73]:[.38,.62,.7])one('urchin',u,10,wide?11:9)}
  if(z===2){for(const [u,w,h] of wide?[[.05,190,96],[.33,130,58],[.64,210,110],[.95,170,84]]:[[.06,120,70],[.88,130,84]])stone(u,w,h);for(const u of wide?[.13,.16,.27,.4,.57,.74,.78,.86]:[.24,.34,.72])one('urchin',u,8,wide?11:9);one('fingers',wide?.7:.78,wide?44:32,'var(--c3)');if(wide)one('fingers',.1,40,'var(--c3)')}
  if(z===3){const k=wide?1.7:.86;stone(wide?.02:.02,wide?170:90,wide?80:48);stone(.95,wide?220:110,wide?110:60);f+=`<g transform="translate(${X(wide?.2:.2)} ${top(X(.4))-(wide?142:72)}) rotate(-6 110 60) scale(${k})">${ART.wreck().replace(/<\/?svg[^>]*>/g,'')}</g>`;
    one('fan',wide?.62:.86,wide?100:70,'var(--c3)');one('tubes',wide?.68:.78,wide?1.2:.8,'var(--c2)');if(wide){one('fan',.9,130,'var(--c1)');one('fan',.14,84,'var(--c5)');one('brain',.74,30,'var(--c4)');f+=`<g transform="translate(${X(.78)} ${top(X(.78))-6}) rotate(24)"><path d="M0-70V20M-30-54h60M-34 0q4 26 34 26t34-26" stroke="#6f5a4b" stroke-width="10" fill="none" stroke-linecap="round"/><circle cy="-80" r="10" fill="none" stroke="#6f5a4b" stroke-width="7"/></g>`}}
  if(z===4){stone(.03,wide?150:80,wide?60:40);f+=bones(X(wide?.3:.2),top(X(.4))+14,wide?1.15:.62);stone(.97,wide?170:90,wide?70:44)}
  if(z===5){for(const [u,w,h] of wide?[[.08,210,120],[.52,160,60],[.93,240,150]]:[[.05,110,70],[.96,120,90]])stone(u,w,h)}
  if(tree)f+=(q=>{tips.push(...q.tips);return q.o})(coral(X(wide?.58:.42),top(X(.58))+6,wide?150:104,'var(--k1)',true));
  let q=`<path d="M0 ${fh+60}`;for(let x=0;x<=W+20;x+=20)q+=`L${x} ${top(x).toFixed(1)}`;q+=`L${W+20} ${fh+60}z" fill="var(--sand)"/>`;q=f+q;
  for(let i=0;i<W/38;i++){const x=rnd(W),yy=rnd(84,fh);q+=rnd()<.6?`<path d="M${x} ${yy}q14-5 28 0" stroke="var(--sand2)" stroke-width="2.500" fill="none" stroke-linecap="round"/>`:`<ellipse cx="${x}" cy="${yy}" rx="${rnd(3,7)}" ry="${rnd(2,4)}" fill="var(--sand2)"/>`}
  if(z===1)for(let i=0;i<W/70;i++){const x=rnd(W),yy=rnd(86,fh-8),c=C[i%5];q+=i%3?`<path d="M${x} ${yy}l5-9 5 9-5 3z" fill="${c}"/>`:`<path d="M${x} ${yy}q8-14 16 0q-8 5-16 0zM${x+8} ${yy-6}v7M${x+5} ${yy-4}l1 5M${x+11} ${yy-4}l-1 5" fill="#fff" stroke="var(--sand2)"/>`}
  // z4: the ooze of the deep plain is dotted with sea lilies
  const weeds=box();
  if(z===1)for(let i=0,n=wide?(lite?4:8):3;i<n;i++)kelp(weeds,X(rnd(.02,.96)),g-12,1+i%2,.7,i); // sea grass
  if(z===3)for(let i=0,n=wide?4:2;i<n;i++)kelp(weeds,X(wide?[.6,.66,.86,.97][i]:[.7,.94][i]),g-12,2+i%2,.8,i);
  box('floor',`height:${fh}px`,svg(W,fh,q));
  if(rich&&!night&&z<3)for(const k of [1]){const w=Math.round(W*1.24),hh=fh-68,m=k===1?1:1.4;box('net n'+k,`bottom:0;height:${hh}px`,svg(w,hh,`<defs><pattern id="oN${k}" width="180" height="70" patternUnits="userSpaceOnUse" patternTransform="scale(${m})"><path d="M0 18q24-14 46 2t44 0 46-4 44 2M0 52q30 12 52-2t50 2 40 4 38-4M46 20q-6 18 6 30M90 20q14 14 12 32M136 16q-4 20 6 40M0 18q10 16 0 34M180 18q10 16 0 34" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/></pattern><linearGradient id="oM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".4" stop-color="#fff"/></linearGradient><mask id="oK${k}"><rect width="${w}" height="${hh}" fill="url(#oM)"/></mask></defs><rect width="${w}" height="${hh}" fill="url(#oN${k})" mask="url(#oK${k})"/>`))};
  if(boo)box('dim','');
  // little lights on the corals: Christmas lamps, or at night the open polyps
  if(tips.length&&(tree||night&&z<4)){const col=tree?['#ff5a5f','#ffd34d','#58d68d','#5ab0ff']:['#7dffd9','#ff9be8','#fff29b','#8fd0ff'];if(!tree)tips=tips.filter((_,i)=>i%2===0);for(const k of [0,1])box('floor tw'+(k+1),`height:${fh}px`,svg(W,fh,tips.filter((_,i)=>i%2===k).map(([a,b],i)=>`<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${tree?7:6}" fill="${col[(i*2+k)%4]}" fill-opacity=".3"/><circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${tree?3.4:2.2}" fill="${col[(i*2+k)%4]}"/>`).join('')))}
  const life=box();

  /* who stands on the ground */
  const stand=(k,u,dy,w,o,sc=1)=>{const e=add(life,'c res',ART[k](o),`left:${Math.round(X(u))}px;bottom:${g+dy}px;width:${w}px${sc!==1?`;transform:scale(${sc});transform-origin:50% 100%`:''}`);const t={el:e,kind:k};things.push(t);return t};
  const an=wide?.7:.24;
  if(z===5){stand('vents',wide?.24:.3,-10,130,0,wide?1.25:.8);if(wide)stand('vents',.66,-10,130,0,.95);stand('worms',wide?.36:.02,-14,134,0,wide?1:.7);if(wide)stand('worms',.76,-16,134,0,.85)}
  if(rich&&z<4)for(let i=0,n=wide?7:4;i<n;i++){const x=X((i+.5)/n)+rnd(-24,24),m=rnd(.8,1.25);add(life,'k tuft',svg(44*m,34*m,[-16,-9,-3,4,11,17].map((d,j)=>`<path d="M22 34q${d*.2} -14 ${d} ${-20-(j%3)*5}" stroke="var(--${j%2?'k1':'k2'})" stroke-width="3.600" fill="none" stroke-linecap="round"/>`).join(''),'0 0 44 34'),`left:${x.toFixed(0)}px;bottom:${g-rnd(4,30)}px;--a:5deg;--d:${rnd(2.4,3.6).toFixed(1)}s;--o:${(-rnd(3)).toFixed(1)}s`)}
  if(z!==1||night)stand('octo',wide?(z===1?.4:.11):z===1?.42:.06,wide?30:22,92,0,wide?1:.8);
  if(z!==2)stand('chest',wide?(z===1?.62:z===5?.5:.5):.66,-30,72);
  if(z<3)stand('anem',an,-26,70);if(z===1&&wide)stand('anem',.24,-34,70);
  if(z===4){stand('glow',.8,-6,90);if(wide){stand('glow',.12,-8,90);stand('glow',.62,-14,90,0,.7)}}
  if(z===3){const m=wide?1.7:.86,e=add(life,'c res eelbox',ART.eel(),`left:${Math.round(X(.2)+(wide?178:86))}px;bottom:${g+(wide?56:22)}px;width:74px;height:28px;transform:scale(${wide?1.1:.7});transform-origin:0 100%`);things.push({el:e,kind:'eel'})}
  if(z===1&&night){stand('cocoon',wide?.8:.55,-20,120,0,wide?1:.7);if(wide)stand('cocoon',.17,-26,120,0,.8)}
  if(z<4){stand('star',wide?.2:.5,-44,38);if(z===2)for(const u of wide?[.36,.53,.82]:[.3])stand('star',u,-38,38)}
  if(boo)for(const [u,m] of wide?[[.3,1.25],[.355,.85],[.58,1],[.85,1.3]]:[[.3,.9],[.48,1.15]])stand('pump',u,-24,56,0,m);

  /* who swims */
  const swim=(k,o={})=>{const [w,h,speed,m]=WHO[k]||[];o={w,h,speed,...m,...o};const sm=!wide&&!o.far?.76:1;o.w=Math.round(o.w*sm);o.h=Math.round(o.h*sm);const e=add(o.far?far:life,'c',`<div class="f"${sm<1?` style="zoom:${sm}"`:''}>${o.html||`<div class="bob" style="--d:${o.bob||2.6}s;--o:${(-rnd(3)).toFixed(1)}s">${ART[k](o.o)}</div>`}</div>`,`width:${o.w}px;height:${o.h}px`);const t={el:e,flip:e.firstChild,kind:k,x:0,y:0,...o};turners(t);things.push(t);t.x=o.x??pick(L,W-o.w);t.y=yFor(t);place(t);return t};
  // a school: every fish bobs and turns for itself
  const school=(k,n,o={})=>{const cols=o.cols||3,gx=o.gx||34,gy=o.gy||24;n=Math.max(3,Math.round(n*(lite?.5:rich?1.3:1)*(wide?1:.65)));const html=Array.from({length:n},(_,i)=>`<div class="one" style="position:absolute;left:${(i%cols)*gx+(Math.floor(i/cols)%2)*gx*.4}px;top:${Math.floor(i/cols)*gy+(i%cols)*7}px"><div class="sc"><div class="turn">${ART[k]()}</div></div></div>`).join('');
    return swim(k,{w:cols*gx+20,h:Math.ceil(n/cols)*gy+16,speed:o.speed||34,html:`<div class="bob" style="--d:1.9s">${html}</div>`,low:o.low??.45})};
  const X2=(...a)=>rich&&(wide?a:a.slice(0,1)).forEach(k=>swim(k)),M=(...a)=>!lite&&a.forEach(k=>swim(k)),A=(...a)=>a.forEach(k=>swim(k)),big=(k,o)=>!lite&&swim(k,{far:1,high:1,...o});
  const whale=(m=1)=>big('whale',{w:330*(wide?m:.62*m),h:130*(wide?m:.62*m),speed:16,bob:6,o:wide?m:.62*m});
  swim('crab',{w:64,h:44,speed:22,walk:1,o:tree,x:X(wide?.54:.47)});if(night&&!lite&&z<4)swim('crab',{w:64,h:44,speed:18,walk:1,o:tree,x:X(.8)});
  // the dive's own answers: one creature each, in the colour of its level
  const TS=[,[46,46,14],[68,38,40],[84,68,26],[108,72,20],[92,56,30]];
  now.dp.hauls.forEach((q,i)=>{const [w,h,v]=TS[q.z];swim('t'+q.z,{w,h,speed:v,low:.35,say:q,html:`<div class="bob" style="--d:${2.2+i%3*.5}s;--o:${-i*.4}s"><div class="halo tier" style="left:-24px;top:-24px;width:${w+48}px;height:${h+48}px;--glow:${COL[q.z]}"></div>${ART['t'+q.z]()}</div>`})});
  const clown=()=>swim('clown',{home:[X(an),g]});
  if(z===1){ // the coral reef changes shifts at dusk
    if(T==='day'){A('parrot','butter','angel');clown();M('parrot','tang','butter');school('gold',9,{speed:38,low:.6});if(!lite)school('small',8,{speed:46});M('turtle');X2('angel','tang','puffer');if(rich&&wide){clown();swim('parrot');school('gold',7,{speed:32,low:.8})}}
    if(low){A('parrot','barra');M('shark','squirrel','manta');school('small',9,{speed:50,low:.8});X2('barra','butter');clown()}
    if(night){A('squirrel');M('squirrel','manta','jelly');school('flash',10,{speed:22,cols:4,gx:44,gy:30,plain:1});if(!lite)school('krill',8,{speed:24,low:.3});X2('squirrel','jelly');if(rich)school('flash',7,{speed:18,cols:3,gx:46,gy:32,plain:1,low:.8})}
    if(S==='summer'){if(T==='day')M('snork');M('jelly');if(rich)A('horse')}
    if(S==='winter')whale();if(S==='autumn'){M('barra');if(!night)M('puffer')}if(S==='spring'&&!night){M('dolphin');A('horse')}
    if(S==='summer'&&night)spawn(box(),wide)}
  if(z===2){ // the kelp forest
    if(!night){A('gari');M('gari');if(!lite)swim('bait',{far:0,w:220,h:220,x:X(wide?.55:.3)});school('small',9,{speed:42});X2('gari');if(T==='day')A('seal');else{M('seal','shark');A('leopard')}M('leopard')}
    else{A('leopard','jelly');M('jelly','squid');school('krill',10,{speed:22});X2('leopard','jelly');if(rich)school('krill',8,{speed:26})}
    if(S==='spring'){whale(.9);whale(.45)}if(S==='summer'){M('jelly','jelly','turtle')}if(S==='autumn'){M('dolphin','dolphin')}if(S==='winter'){whale();M('seal')}}
  if(z===3){ // the wreck
    if(!night){A('barra');M('barra','manta','hammer');school('squirrel',5,{speed:18,gx:78,gy:44,cols:2,low:.8});school('small',9,{speed:36});X2('manta','puffer','barra')}
    else{A('squirrel','hammer');M('squirrel','jelly','squid');school('krill',9,{speed:24});if(!lite)school('flash',8,{speed:20,cols:4,gx:44,gy:30,plain:1});X2('jelly','hammer')}
    if(low)M('shark');if(S==='winter'){M('narwhal');X2('narwhal')}if(S==='summer')M('turtle','jelly');if(S==='autumn')M('hammer');if(S==='spring')whale()}
  if(z===4){ // the deep sea: at night the lanternfish have gone up to feed and the hunters are about
    A('jelly','viper','dumbo');if(!night)school('lantern',14,{speed:24,cols:5,gx:40,gy:24,plain:1});else{M('viper','squid');school('lantern',4,{speed:24,plain:1})}
    M('siphon','gulper');if(!night)M('sub');X2('dumbo','jelly');if(rich&&wide)A('siphon');whale();
    if(S==='winter')M('narwhal');if(S==='summer')M('jelly','jelly');if(S==='spring'&&!lite)school('krill',10,{speed:22});if(S==='autumn')M('squid')}
  if(z===5){A('dumbo','jelly');M('viper');school('krill',8,{speed:20,low:.8});if(night)M('siphon','squid');else M('sub','gulper');X2('dumbo','siphon');
    if(!lite){const m=wide?1:.62;swim('levi',{w:560*m,h:130*m,speed:20,far:1,bob:7,high:1,o:m})}if(S==='summer')M('jelly');if(S==='winter')M('dumbo')}
  if(boo){A('ghost');M('ghost');X2('ghost');school('bonefish',7,{speed:30,gx:50,gy:28,plain:1})}
  if(rich&&z!==2&&z<4)for(let k=0;k<3;k++){let q='';for(let i=0;i<16;i++)q+=`<path transform="translate(${rnd(110).toFixed(0)} ${rnd(50).toFixed(0)})" d="M0 0l4 2.500-4 2.500 1-2.500zM3 2.500q5-4 10 0-5 4-10 0z"/>`;swim('far',{w:130,h:60,speed:12+k*3,far:1,bob:4,high:k<2,html:`<svg width="130" height="60" fill="var(--wh)" aria-hidden="true">${q}</svg>`})}
  // the nearest kelp frames the view
  if(z===2&&!lite){const p=box();for(const [x,m] of (wide?[[W-70,1.9],[L-30,1.7]]:[[W-34,1.4],[-46,1.3]]).slice(0,1)){const h=Math.round(H/m)+40,e=add(p,'lean',bigkelp(h,x>200?2:5,1),`left:${x}px;bottom:-20px;width:${80*m}px;height:${h*m}px;--d:7s`),v=e.firstChild;v.setAttribute('viewBox',`0 0 80 ${h}`);v.setAttribute('width',80*m);v.setAttribute('height',h*m)}}
  // what drifts down: marine snow in the deep and in winter, plankton in spring and summer, leaves in autumn
  const nf=lite?6:Math.round((rich?1.4:1)*Math.min(26,(z>3?18:S==='winter'?14:S==='autumn'?8:9)*(wide?1.7:1))),dr=box();
  for(let i=0;i<nf;i++){const leaf=S==='autumn'&&z<3&&i%2===0,m=leaf?rnd(9,14):S==='winter'?rnd(3,7):rnd(2,4.5),d=rnd(16,34);add(dr,'fall'+(leaf?' speck leaf':' speck'),'',`left:${rnd(100).toFixed(1)}%;top:${moving()?0:rnd(5,80).toFixed(0)+'%'};width:${m.toFixed(1)}px;height:${m.toFixed(1)}px;--d:${d.toFixed(1)}s;--o:${(-rnd(d)).toFixed(1)}s`)}
  if(rich&&moving())vent(run,X(.62),H-g+10);
  if(moving()){idle(run);things.forEach(t=>{if(t.speed)leg(t)})}
  if(chosen()<0)later(2500);
}
// summer nights on the reef: the corals let go of their eggs, which float up (in reality on a few nights after a full moon)
function spawn(p,wide){for(let i=0,n=(lite?10:rich?44:24)*(wide?1:.6);i<n;i++){const m=rnd(4,8),d=rnd(12,22);add(p,'egg','',`left:${rnd(100).toFixed(1)}%;top:${moving()?0:rnd(10,90).toFixed(0)+'%'};width:${m.toFixed(1)}px;height:${m.toFixed(1)}px;--d:${d.toFixed(1)}s;--o:${(-rnd(d)).toFixed(1)}s`)}}

// the surface: sky over the page, and the boat floating in the free strip at its end
function surface(wide,L,R,night){
  const wl=nav+(wide?128:112);sea.style.setProperty('--wl',wl+'px');add(sea,'sky');
  if(night){let q='';for(let i=0;i<(wide?70:34);i++)q+=`<circle cx="${rnd(W).toFixed(0)}" cy="${rnd(H*.7).toFixed(0)}" r="${rnd(.7,1.9).toFixed(1)}" fill="#fff" opacity="${rnd(.35,.95).toFixed(2)}"/>`;add(sea,'at',svg(W,H,q),'inset:0')}
  const low=now.t==='dawn'||now.t==='dusk',far=add(sea,'at','','inset:0');
  if(night&&now.s==='winter')add(sea,'aurora',svg(W*1.1,H*.62,'<defs>'+['90,255,190','120,220,255','170,120,255'].map((c,i)=>`<linearGradient id="oA${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgb(${c})" stop-opacity="0"/><stop offset=".45" stop-color="rgb(${c})" stop-opacity=".5"/><stop offset="1" stop-color="rgb(${c})" stop-opacity="0"/></linearGradient>`).join('')+'</defs><g transform="translate('+F(H*.05)+' 0) skewX(-9)">'+[0,1,2].map(i=>[0,1,2,3,4].map(j=>{const x=W*(.12+i*.3+j*.035),y=H*.05*Math.sin(j*1.3+i);return `<path d="M${F(x)} ${F(y)}l${F(W*.05)} ${F(H*.02)}v${F(H*.5)}l${F(-W*.05)} ${F(H*.03)}z" fill="url(#oA${i})" fill-opacity="${(.45+.14*(j%3)).toFixed(2)}"/>`}).join('')).join('')+'</g>'));
  // the sun stands where the hour puts it; the moon has its real phase
  const f=now.sun,ox=Math.round(L+R*(night?.76:.08+.8*f)),oy=night?(wide?70:120):Math.round((wide?60:118)+(H-wl-(wide?230:300))*(1-Math.sin(Math.PI*f))),m=moonAge(),c=Math.cos(2*Math.PI*m),full=m<.5;
  const orb=add(far,'orb'+(night?' moon':''),night?`<svg width="74" height="74"${now.south?' style="transform:scaleX(-1)"':''}><circle cx="37" cy="37" r="35" fill="#8fa3c4" opacity=".28"/><path d="M37 2A35 35 0 0 ${full?1:0} 37 72A${Math.abs(35*c).toFixed(1)} 35 0 0 ${full?(c>0?0:1):(c>0?1:0)} 37 2z" fill="var(--orb)"/><g fill="#000" opacity=".07"><circle cx="28" cy="28" r="7"/><circle cx="46" cy="44" r="9"/><circle cx="43" cy="22" r="4"/></g></svg>`:'<div class="sunrays"></div><div class="disc"></div>',`left:${ox}px;${low?`bottom:${wl-30}px`:`top:${oy}px`}`);things.push({el:orb,kind:'orb'});
  for(let i=0,n=lite?2:wide?5:3;i<n;i++){const w=rnd(110,210)*(wide?1:.8),e=add(far,'cloud',svg(w,w*.4,'<path d="M22 40C4 40 2 24 18 22 18 8 38 4 46 14 54 2 78 6 78 20c18-2 20 20 4 20z" fill="#fff"/>','0 0 100 40'),`left:${Math.round(L+R*(i+.1)/n+rnd(-30,30))}px;top:${Math.round(H*rnd(.1,.55))}px;--d:${rnd(40,70).toFixed(0)}s;--o:${(-rnd(40)).toFixed(0)}s`);things.push({el:e,kind:'cloud'})}
  const wave=(k,h,a)=>add(sea,'wave w'+k,svg(W+400,h,`<path d="M0 ${a}${Array.from({length:Math.ceil((W+400)/50)},(_,i)=>`q25 ${i%2?a:-a} 50 0`).join('')}V${h}H0z"/>`),`height:${h}px`);
  const isle=add(sea,'at','','inset:0'),ie=add(isle,'c res isle',ART.isle({s:now.s,lit:now.t!=='day'}),`left:${Math.round(L+R*(wide?.1:.02))}px;bottom:${wl+2}px;width:120px;${wide?'':'transform:scale(.62);transform-origin:0 100%'}`);things.push({el:ie,kind:'isle'});
  wave(1,wl+14,8);add(sea,'at leapbox','','inset:0');wave(2,wl+4,9);
  const life=add(sea,'at','','inset:0'),bx=L+R*(wide?.5:.42)-95,b=add(life,'c res',ART.boat(),`left:${Math.round(bx)}px;bottom:${wl-(wide?34:32)}px;width:190px;${wide?'':'transform:scale(.86);transform-origin:50% 80%'}`);things.push({el:b,kind:'boat'});
  if(now.hol==='xmas'||now.hol==='ny')b.firstChild.insertAdjacentHTML('beforeend',[0,1].map(k=>`<div class="at tw${k+1}" style="left:0;top:0">${svg(190,150,Array.from({length:11},(_,i)=>i%2===k?`<circle cx="${22+i*14.500}" cy="${(97+Math.sin(i/10*Math.PI)*9).toFixed(0)}" r="3.500" fill="${['#ff5a5f','#ffd34d','#58d68d','#5ab0ff'][i%4]}"/>`:'').join(''))}</div>`).join(''));
  for(const k of [0,1,2])b.firstChild.insertAdjacentHTML('beforeend',`<div class="puffs" style="animation-delay:${-k*1.3}s"></div>`);
  const [fk,fw,words]=now.hol==='pumpkin'?['gship',200,'Who dares wake us?']:{winter:['floe',120,'Arf arf!'],summer:['ball',44,'Boing!'],spring:['otter',150,'Sea otter and pup'],autumn:['bottle',80,'It says: dive deeper']}[now.s],fe=add(life,'c res float',`<div class="rock" style="--d:2.8s">${ART[fk]()}</div>`,`left:${Math.round(wide?L+R*.76:W-fw*(fk==='gship'?.6:.8)-8)}px;bottom:${wl-(fk==='floe'?22:fk==='gship'?30:fk==='ball'?16:14)}px;width:${fw}px;${wide?'':`transform:scale(${fk==='gship'?.6:.8});transform-origin:0 100%`}`);if(fk==='gship')fe.querySelector('[data-g]').innerHTML=ART.ghost();things.push({el:fe,kind:'float',words});
  wave(3,wl-10,7);
  const deep=add(sea,'at','','inset:0'),go=(k,o)=>{const e=add(o.sky?far:deep,'c',`<div class="f"><div class="bob" style="--d:2.4s">${o.html||ART[k]()}</div></div>`,`width:${o.w}px;height:${o.h}px`),t={el:e,flip:e.firstChild,kind:k,...o};turners(t);t.x=pick(L,W-o.w);t.y=yFor(t);things.push(t);place(t);return t};
  const few=n=>Array.from({length:n},(_,i)=>`<div class="one" style="position:absolute;left:${(i%3)*32+(i%2)*9}px;top:${Math.floor(i/3)*18+(i%3)*5}px"><div class="sc"><div class="turn">${ART.small()}</div></div></div>`).join('');
  go('small',{w:110,h:50,speed:34,html:few(6)});if(!lite){go('clown',{w:62,h:40,speed:28});go('small',{w:110,h:36,speed:26,html:few(4)})}
  if(!night&&now.hol!=='pumpkin')for(let i=0;i<(lite?1:rich?4:2);i++)go('gull',{w:66,h:44,speed:44+i*7,sky:1}).el.style.setProperty('--o',-i*1.7+'s');
  if(now.hol==='pumpkin'){for(let i=0;i<(lite?2:wide?6:4);i++)go('bat',{w:66,h:44,speed:58+i*8,sky:1}).el.style.setProperty('--o',-i*.13+'s');go('ghost',{w:64,h:76,speed:20,sky:1});for(const [u,m] of wide?[[.3,1],[.36,.8]]:[[.24,.8]]){const e=add(life,'c res',`<div class="rock" style="--d:3s">${ART.pump()}</div>`,`left:${Math.round(L+R*u)}px;bottom:${wl-12}px;width:56px;transform:scale(${m})`);things.push({el:e,kind:'pump'})}}
  if(now.s==='winter'||now.s==='autumn'){const dr=add(sea,'at','','inset:0 0 '+(wl-6)+'px 0;overflow:hidden');for(let i=0,n=(lite?8:rich?34:18);i<n;i++){const leaf=now.s==='autumn',q=leaf?rnd(8,12):rnd(3,7);if(leaf&&i%3)continue;add(dr,'fall speck'+(leaf?' leaf':''),'',`left:${rnd(100).toFixed(1)}%;top:${moving()?0:rnd(90).toFixed(0)+'%'};width:${q.toFixed(1)}px;height:${q.toFixed(1)}px;--d:${rnd(11,20).toFixed(1)}s;--o:${(-rnd(20)).toFixed(1)}s`)}}
  if(moving()){things.forEach(t=>{if(t.speed)leg(t)});idle(run)}if(chosen()<0)later(2500);
}

/* ---------- swimming: one long move at a time, the browser does the rest ---------- */
const place=t=>{t.el.style.transform=`translate(${t.x}px,${t.y}px)`};
const yFor=t=>{const floor=H-nav-(W>700?66:58);if(t.walk)return floor-6;if(!now.z){const wl=parseFloat(sea.style.getPropertyValue('--wl'));return t.sky?pick(H*.08,H*.45):pick(H-wl+22,Math.max(H-wl+23,H-nav-t.h-4))}const lo=floor-t.h-(t.rise?70:26);return t.high?pick(H*.12,H*.4):Math.random()<(t.low||.35)*.8?pick(Math.max(20,lo-120),lo):pick(H*.06+40,Math.max(60,lo))};
// Several moves are planned as one animation. Starting an animation costs the page a few redraws, so there should be few starts.
function next(t,x0){
  const L=W>700?64:0,y=yFor(t);
  if(t.home&&Math.random()<.7)return [t.home[0]+pick(-70,70),H-t.home[1]-pick(20,90)]; // a clownfish stays near its anemone
  if(t.rise)return [Math.min(W-t.w,Math.max(L,x0+pick(-90,90))),y];
  if(t.walk)return [Math.min(W-t.w-8,Math.max(L+8,x0+pick(60,190)*(Math.random()<.5?-1:1))),y];
  const right=x0>W*.72?false:x0<L+(W-L)*.28?true:Math.random()<.5,x=right?pick(x0+W*.2,W-t.w*.4):pick(L-t.w*.4,x0-W*.2);
  return [Math.min(W-t.w*.4,Math.max(L-t.w*.4,x)),y]}
// What turns: the animal itself, or in a school every fish with its own small delay.
function turners(t){const q=[...t.el.querySelectorAll('.turn')];t.turn=q.length?q:[t.flip];t.lag=t.turn.map((_,i)=>q.length?i%3*-70+Math.floor(i/3)*55+pick(140,300):0)}
// A turn is a swing round towards the viewer, as wide as the cosine of the angle, starting before the animal has quite stopped.
const SLOW={hammer:1.6,leopard:1.6,narwhal:1.7,seal:1.2,squid:1.6,gulper:2,siphon:2.6,viper:1.3,snork:1.6,barra:1.4,bait:2,whale:2.2,levi:2.6,shark:1.5,manta:1.5,turtle:1.6,sub:1.7,t4:1.2,t3:1.1};
function leg(t,fast){
  let pause=0;const id=run,fr=[],keys=[],N=6,k=SLOW[t.kind]||1;let at=0,x=t.x,y=t.y,dir=t.dir||1;const dir0=dir;
  while(fast?!at:at<32000&&fr.length<60){
    const [nx,ny]=fast?[fast.x,fast.y]:next(t,x),dx=nx-x,dy=ny-y,far=Math.hypot(dx,dy),ms=Math.max(fast?350:2500,far/(t.speed*(fast?fast.boost:1))*1000);
    let from=at;
    if(!t.walk&&!t.rise&&Math.abs(dx)>4){const d=dx<0?-1:1;if(d!==dir){const a=fast||!at?at:at-Math.min(330*k,pause*.9),z=at+(fast?240:560*k);
      for(let i=0;i<=8;i++){const c=Math.cos(Math.PI*i/8);keys.push([a+(z-a)*i/8,(Math.abs(c)<.16?.16*(i<4?1:-1):c)*dir,Math.sin(Math.PI*i/8)*(dy>0?7:-7)])}dir=d;from=z}}
    // nose up or down along the way; a jellyfish leans instead
    const tilt=t.walk?0:t.rise?Math.max(-13,Math.min(13,dx*.16)):Math.max(-20,Math.min(20,Math.atan2(dy,Math.max(30,Math.abs(dx)))*180/Math.PI*.6)),end=at+ms;
    if(!fast&&!t.walk&&end-from>900)keys.push([from+(end-from)*.3,dir,tilt],[from+(end-from)*.68,dir,tilt],[end-60,dir,0]);
    const wob=fast||t.walk?0:Math.min(16,far*.06);
    for(let i=0;i<=N;i++){const u=i/N,e=fast?1-(1-u)**2:u*u*(3-2*u);fr.push([at+ms*u,x+dx*e,y+dy*e+Math.sin(u*Math.PI*2)*wob])}
    pause=fast?0:t.walk?pick(1200,5000):pick(200,900);at=end+pause;x=nx;y=ny}
  stop(t);const o={duration:at,easing:'linear'},form=(d,a)=>`scaleX(${d.toFixed(3)}) rotate(${a.toFixed(1)}deg)`;
  const a=t.an=t.el.animate(fr.map(([m,a,b])=>({offset:Math.min(1,m/at),transform:`translate(${a.toFixed(1)}px,${b.toFixed(1)}px)`})).concat({offset:1,transform:`translate(${x}px,${y}px)`}),o);
  t.tn=keys.length?t.turn.map((e,i)=>e.animate([{offset:0,transform:form(dir0,0)},...keys.map(([m,d,a])=>({offset:Math.min(1,(m+t.lag[i]*(fast?.5:1))/at),transform:form(d,a)})),{offset:1,transform:form(dir,0)}],o)):[];
  t.el.style.transform=`translate(${x}px,${y}px)`;for(const e of t.turn)e.style.transform=form(dir,0);
  a.onfinish=()=>{if(id!==run)return;t.x=x;t.y=y;t.dir=dir;t.an=null;t.tn=[];if(moving())leg(t)};
}
function stop(t){for(const a of [t.an,...t.tn||[]])if(a){a.onfinish=null;a.cancel()}t.an=null;t.tn=[]}
// where it is right now, in the middle of a move
const here=t=>{const m=new DOMMatrixReadOnly(getComputedStyle(t.el).transform);t.x=m.m41;t.y=m.m42;t.dir=new DOMMatrixReadOnly(getComputedStyle(t.turn[0]).transform).m11<0?-1:1};

/* ---------- what happens on a tap ---------- */
let live=0;
function bubbles(x,y,n,spread=14){const line=now.z?-1e4:H-parseFloat(sea.style.getPropertyValue('--wl'))+8;if(!moving()||y<line+4)return;for(let i=0;i<n&&live<40;i++){live++;const z=pick(5,13),b=add(sea,'bub','',`left:${x+pick(-spread,spread)-z/2}px;top:${y-z/2}px;width:${z}px;height:${z}px`);
  const up=Math.min(pick(90,230),y-line),w=pick(-16,16);b.animate([{transform:'translate(0,0) scale(.4)',opacity:0},{transform:`translate(${w}px,${-up*.3}px) scale(1)`,opacity:.95,offset:.25},{transform:`translate(${-w}px,${-up*.7}px)`,opacity:.8,offset:.7},{transform:`translate(${w/2}px,${-up}px) scale(1.15)`,opacity:0}],{duration:pick(1300,2600),delay:i*70,fill:'both',easing:'ease-out'}).onfinish=()=>{b.remove();live--}}}
// a crack in the sand that lets out a few bubbles now and then
function vent(id,x,y){setTimeout(()=>{if(id!==run||!moving())return;if(!away())bubbles(x,y,6,5);vent(id,x,y)},pick(5000,9000))}
// now and then something does its trick without being asked
function idle(id){if(lite&&now.z)return;setTimeout(()=>{if(id!==run||!moving())return;if(!away()){
    if(!now.z)skyshow();else{const q=things.filter(t=>/^(octo|crab|anem|chest|eel|puffer|worms)$/.test(t.kind)),t=q[Math.floor(Math.random()*q.length)];
      if(t)if(t.kind==='octo'){t.el.classList.add('bl');setTimeout(()=>t.el.classList.remove('bl'),190);if(Math.random()<.4)setTimeout(()=>{t.el.classList.add('bl');setTimeout(()=>t.el.classList.remove('bl'),170)},420)}
      else{once(t,t.kind==='eel'?2600:1300);if(t.kind==='chest'){const r=boxOf(t);bubbles((r.left+r.right)/2,r.top+18,3)}}}}
  idle(id)},now.z?pick(8000,16000):now.hol==='ny'&&now.t==='night'?pick(900,2200):pick(6000,12000))}
const gone=(e,fr,o)=>{const a=e.animate(fr,{fill:'both',...o});a.onfinish=()=>e.remove();return a};
function splash(x){const y=H-parseFloat(sea.style.getPropertyValue('--wl'));for(let i=0;i<7;i++){const z=pick(4,9),e=add(sea,'drop','',`left:${x}px;top:${y}px;width:${z}px;height:${z}px`),d=pick(-34,34),h=pick(22,58);gone(e,[{transform:'none',opacity:1,easing:'ease-out'},{transform:`translate(${d*.6}px,${-h}px)`,offset:.45,easing:'ease-in'},{transform:`translate(${d}px,8px)`,opacity:.6}],{duration:pick(600,900)})}}
let leaping=0;
function leap(x){if(leaping||!moving()||now.z)return;const box=sea.querySelector('.leapbox');if(!box)return;leaping=1;const d=Math.random()<.5?1:-1,w=pick(200,260),y=H-parseFloat(sea.style.getPropertyValue('--wl')),x0=(x??pick(W>700?320:40,W-60))-d*w/2,e=add(box,'c',ART.dolphin(),'width:120px;height:60px'),fr=[];
  for(let i=0;i<=10;i++){const u=i/10,h=4*u*(1-u);fr.push({transform:`translate(${(x0+d*w*u-60).toFixed(0)}px,${(y+34-h*118).toFixed(0)}px) scaleX(${d}) rotate(${(-46+92*u).toFixed(0)}deg)`})}
  splash(x0);gone(e,fr,{duration:1500,easing:'linear'}).finished.then(()=>{leaping=0;if(sea&&!now.z)splash(x0+d*w)},()=>{leaping=0})}
function burst(x,y){const c=['#ff5a7a','#ffd34d','#6fe0ff','#b79bff','#7dffae'][Math.floor(Math.random()*5)];let q='';for(let i=0;i<16;i++){const a=i*Math.PI/8;q+=`<path d="M${70+Math.cos(a)*22} ${70+Math.sin(a)*22}L${70+Math.cos(a)*(i%2?52:64)} ${70+Math.sin(a)*(i%2?52:64)}"/>`}
  const up=add(sea,'drop','',`left:${x}px;top:${H*.8}px;width:4px;height:12px;background:${c}`);gone(up,[{transform:'none',opacity:.9},{transform:`translateY(${y-H*.8}px)`,opacity:.7}],{duration:650,easing:'ease-out'}).finished.then(()=>{if(!sea||now.z)return;const e=add(sea,'at',`<svg width="140" height="140" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 9">${q}</svg>`,`left:${x-70}px;top:${y-70}px`);gone(e,[{transform:'scale(.1)',opacity:1},{transform:'scale(1.1)',opacity:1,offset:.45},{transform:'translateY(16px) scale(1.3)',opacity:0}],{duration:1500,easing:'ease-out'})},()=>{})}
// what the sky and the water do by themselves
function skyshow(){const L=W>700?260:0,night=now.t==='night';if(night&&now.hol==='ny'){burst(pick(L+60,W-60),pick(H*.12,H*.45));return}
  if(night&&Math.random()<.5){const e=add(sea,'meteor','',`left:${pick(L+W*.2,W)}px;top:${pick(20,H*.3)}px`);gone(e,[{transform:'rotate(-24deg) translateX(0) scaleX(.2)',opacity:0},{opacity:1,offset:.3},{transform:'rotate(-24deg) translateX(-320px) scaleX(1)',opacity:0}],{duration:900,easing:'ease-in'})}
  else leap()}
// a small glass label over whoever was tapped: it drifts after them, a little behind
let tag=null,who=null;
function label(e,ms){if(tag)tag.remove();tag=e;const t=who,L=W>700?document.getElementById('side').getBoundingClientRect().right+8:8,w=e.offsetWidth,h=e.offsetHeight,t0=performance.now();let px=null,py=0,last=t0;
  const aim=n=>{const [cx,,r]=mid(t),q=now.z?Math.sin(n/520)*3:Math.sin(n/520)*2;let y=r.top-h-12;if(y<64)y=Math.min(r.bottom+12,H-nav-h-8);return [Math.max(L,Math.min(W-w-8,cx-w/2)),Math.max(64,y)+q]},put=()=>{e.style.transform=`translate(${px.toFixed(1)}px,${py.toFixed(1)}px)`};
  [px,py]=aim(0);put();if(!moving()){setTimeout(()=>{e.remove();if(tag===e)tag=null},ms);return}
  const a=e.animate([{opacity:0,scale:.8},{opacity:1,scale:1,offset:.08,easing:'linear'},{opacity:1,scale:1,offset:.88},{opacity:0,scale:.94}],{duration:ms,easing:'ease-out',fill:'both'});a.onfinish=()=>{e.remove();if(tag===e)tag=null};
  const f=n=>{if(tag!==e||!e.isConnected)return;if(t.el.isConnected){const k=1-Math.exp(-Math.min(60,n-last)/420),[x,y]=aim(n);px+=(x-px)*k;py+=(y-py)*k;put()}last=n;requestAnimationFrame(f)};requestAnimationFrame(f)}
function toot(x,y,s){const e=add(sea,'say');e.textContent=s;label(e,s.length>24?3600:2400)}
function once(t,ms){const e=t.el;if(e.classList.contains('do'))return false;e.classList.add('do');setTimeout(()=>e.classList.remove('do'),ms);return true}
// names the level and, when it was saved, the answer behind a creature
function say(t){const e=add(sea,'say'),b=document.createElement('b');b.textContent=BAND[t.say.z];b.style.setProperty('--c',COL[t.say.z]);e.append(b,t.say.p?` ${t.say.p} points${t.say.a?': '+(t.say.a.length>40?t.say.a.slice(0,39)+'…':t.say.a):''}`:t.say.z===now.z?' level, as deep as this dive went':' level, passed on the way down');label(e,3600)}
const mid=t=>{const r=boxOf(t);return [(r.left+r.right)/2,(r.top+r.bottom)/2,r]};
const boxOf=t=>t.box?t.box():t.el.getBoundingClientRect();
const OCT=[['#7d6bd6','#6152b3'],['#e0a13c','#bd8128'],['#3fa58f','#2f8573'],['#d9604f','#b8473a']];
function flee(t,px,boost){here(t);const [cx]=mid(t),d=(px<cx?1:-1),L=W>700?64:0;let x=t.x+d*pick(130,240);if(x>W-t.w*.6||x<L-t.w*.4)x=t.x-d*pick(130,240);
  leg(t,{x:Math.min(W-t.w*.6,Math.max(L-t.w*.4,x)),y:now.z?Math.max(30,Math.min(H-nav-70-t.h,t.y+pick(-70,30))):yFor(t),boost})}
// who is who; the habits are real ones
const ABOUT={parrot:'Parrotfish: scrapes algae off the coral all day',cocoon:'Parrotfish, asleep in its own bubble of slime',butter:'Butterflyfish: picks small prey out of the coral',angel:'Angelfish',squirrel:'Squirrelfish: hides by day, hunts by night',flash:'Flashlight fish: it blinks to keep the school together',gari:'Garibaldi',leopard:'Leopard shark',seal:'Harbor seal',barra:'Barracuda',hammer:'Hammerhead shark',shark:'Reef shark',manta:'Manta ray: funnels plankton with its head fins',narwhal:'Narwhal: the tusk is a tooth',viper:'Viperfish',gulper:'Gulper eel',siphon:'Siphonophore: a colony that lives as one animal',dumbo:'Dumbo octopus: its “ears” are fins, and it flaps them to swim',lantern:'Lanternfish: swims up every night to feed',squid:'Giant squid',snork:'Mmmph! (Hello!)',bait:'Sardines',ghost:'Boo!',worms:'Giant tube worms: no mouth, bacteria feed them',eel:'Moray eel',dolphin:'Dolphin',turtle:'Sea turtle'};
function poke(t,px,py){
  const [cx,cy,r]=mid(t),on=moving(),k=t.kind;
  who=t;if(t.say)say(t);
  if(ABOUT[k]&&!t.say)toot(cx,r.top,ABOUT[k]);
  if(k==='cocoon'||k==='worms'){once(t,1600);if(k==='cocoon')bubbles(cx,r.top+10,3);return}
  if(k==='ghost'){if(on&&once(t,1500))t.flip.animate([{opacity:1},{opacity:0,offset:.25},{opacity:0,offset:.7},{opacity:1}],{duration:2200});return}
  if(k==='flash'){once(t,900);if(on)flee(t,px,6);return}
  if(k==='bait'){if(on&&once(t,1700))t.flip.animate([{scale:1},{scale:1.5,offset:.25,easing:'ease-in-out'},{scale:1}],{duration:1900,easing:'ease-out'});return}
  if(k==='bat'){if(on)flee(t,px,5);return}
  if(k==='boat'){if(once(t,2300)){toot(cx,r.top+10,'Toot! Something is on the line');if(on)splash(r.right-14)}return}
  if(k==='eel'){once(t,2600);return}
  if(k==='glow'){once(t,1500);sparks(cx,r.top+20);return}
  if(k==='orb'){if(now.t==='night')toot(cx,r.bottom+60,MOON[Math.round(moonAge()*8)%8]);once(t,1300);return}
  if(k==='isle'){t.el.classList.toggle('dark');return}
  if(k==='cloud'){if(on&&once(t,2600)){const snow=now.s==='winter';for(let i=0;i<16;i++){const e=add(sea,snow?'speck':'rain','',`left:${pick(r.left+16,r.right-16)}px;top:${r.bottom-12}px;${snow?'width:6px;height:6px':''}`);gone(e,[{transform:'none',opacity:0},{opacity:.9,offset:.1},{transform:`translate(${snow?pick(-20,20):0}px,${H-parseFloat(sea.style.getPropertyValue('--wl'))-r.bottom+10}px)`,opacity:.8}],{duration:snow?pick(2200,3400):pick(700,1000),delay:pick(0,1500),easing:snow?'linear':'ease-in'})}}return}
  if(k==='float'){if(once(t,1100)){toot(cx,r.top,t.words);if(on)splash(cx)}return}
  if(k==='gull'){if(!on)return;toot(cx,r.top+6,'Skraaa!');for(let i=0;i<3;i++){const e=add(sea,'feather','',`left:${cx+pick(-14,14)}px;top:${cy}px`),d=pick(-30,30);gone(e,[{transform:'rotate(0deg)',opacity:1},{transform:`translate(${d}px,40px) rotate(70deg)`,offset:.35},{transform:`translate(${-d*.4}px,84px) rotate(-30deg)`,offset:.7},{transform:`translate(${d*.8}px,130px) rotate(50deg)`,opacity:0}],{duration:pick(2200,3200),easing:'ease-in-out'})}
    here(t);const d=px<cx?1:-1;let x=t.x+d*pick(160,280);if(x>W-60||x<(W>700?200:-20))x=t.x-d*pick(160,280);leg(t,{x,y:Math.max(20,t.y-pick(40,110)),boost:6});return}
  if(k==='vents'){once(t,1600);bubbles(cx,r.top+20,12,26);return}
  if(k==='chest'){if(once(t,2600))bubbles(cx,r.top+18,9,20);return}
  if(k==='anem'){once(t,1800);bubbles(cx,r.top+10,3);return}
  if(k==='octo'){t.n=(t.n||0)+1;const c=OCT[(t.n-1)%4];t.el.style.setProperty('--o1',c[0]);t.el.style.setProperty('--o2',c[1]);
    if(on&&!t.el.getAnimations().length){t.el.animate([{transform:'none'},{transform:'translateY(-46px) scale(.94,1.1)',offset:.4,easing:'ease-in-out'},{transform:'none'}],{duration:1500,easing:'ease-out'});
      for(let i=0;i<6;i++){const z=pick(16,34),b=add(sea,'ink','',`left:${cx+pick(-26,26)-z/2}px;top:${r.bottom-26-z/2}px;width:${z}px;height:${z}px`);b.animate([{transform:'scale(.2)',opacity:0},{opacity:.5,offset:.2},{transform:`translate(${pick(-46,46)}px,${pick(-34,10)}px) scale(2)`,opacity:0}],{duration:pick(1300,2100),delay:i*40,fill:'both',easing:'ease-out'}).onfinish=()=>b.remove()}}return}
  if(k==='crab'){once(t,900);if(on){here(t);const d=px<cx?1:-1,L=W>700?64:0;let x=t.x+d*pick(70,140);if(x>W-t.w-8||x<L+8)x=t.x-d*pick(70,140);leg(t,{x,y:t.y,boost:7})}bubbles(cx,r.top,2);return}
  if(!on)return;
  if(k==='star'){t.r=(t.r||0)+144;t.el.style.transition='transform .9s cubic-bezier(.3,1.300,.5,1)';t.el.style.transform=`rotate(${t.r}deg)`;return}
  if(k==='kelp'){if(!t.el.getAnimations().length)t.el.animate([0,-9,7,-4,2,0].map(d=>({transform:`rotate(${d}deg)`})),{duration:1500,easing:'ease-in-out'});bubbles(px,py,2);return}
  if(k==='pump'){t.el.animate([0,-14,12,-7,0].map(d=>({transform:`rotate(${d}deg)`})),{duration:800});bubbles(cx,r.top,3);return}
  if(k==='puffer'){if(once(t,2400))bubbles(cx,cy,3,20);return}
  if(k==='squid'&&!t.el.classList.contains('do')){once(t,1500);for(let i=0;i<5;i++){const m=pick(18,40),b=add(sea,'ink','',`left:${cx-m/2}px;top:${cy-m/2}px;width:${m}px;height:${m}px`);gone(b,[{transform:'scale(.2)',opacity:0},{opacity:.6,offset:.2},{transform:`translate(${pick(-60,60)}px,${pick(-40,40)}px) scale(2.200)`,opacity:0}],{duration:pick(1400,2300),delay:i*40,easing:'ease-out'})}}
  if(/^(small|krill|gold|lantern|bonefish)$/.test(k)||k==='squirrel'&&t.turn.length>1){if(t.scat)return;t.scat=1;here(t);t.el.querySelectorAll('.one').forEach(o=>{const q=o.getBoundingClientRect(),dx=(q.left+q.right)/2-px,dy=(q.top+q.bottom)/2-py,m=Math.max(12,Math.hypot(dx,dy)),p=pick(60,110),s=o.firstElementChild;
      const out=(dx<0?-1:1)*t.dir,X=dx/m*p,Y=dy/m*p,f=(k,d)=>`translate(${X*k}px,${Y*k}px) scaleX(${d})`;
      s.animate([{transform:f(0,1)},{transform:f(.25,out),offset:.05},{transform:f(1,out),offset:.3,easing:'ease-in-out'},{transform:f(.97,-out),offset:.42,easing:'ease-in-out'},{transform:f(.06,-out),offset:.92},{transform:f(0,1)}],{duration:3000,delay:pick(0,90)})});setTimeout(()=>{t.scat=0},3100);return}
  if(k==='jelly'){once(t,1800);here(t);leg(t,{x:t.x+pick(-30,30),y:Math.max(30,t.y-pick(110,190)),boost:9});bubbles(cx,r.bottom-30,3);return}
  if((k==='turtle'||k==='manta'||k==='whale')&&t.flip.getAnimations().some(a=>!t.tn.includes(a)))return;
  if(k==='turtle'||k==='manta'){t.flip.firstChild.firstElementChild&&t.flip.animate([{rotate:'0deg'},{rotate:'-360deg'}],{duration:1300,easing:'ease-in-out'});bubbles(cx,cy,5,30);return}
  if(k==='whale'){here(t);t.flip.animate([{rotate:'0deg'},{rotate:'-7deg'},{rotate:'4deg'},{rotate:'0deg'}],{duration:3200,easing:'ease-in-out'});bubbles(t.dir<0?r.left+80:r.right-80,r.top+16,12,16);return}
  if(k==='sub'){once(t,1200);toot(cx,r.top,'Ping!');for(let i=0;i<3;i++){const e=add(sea,'ring','',`left:${cx}px;top:${cy}px`);gone(e,[{transform:'scale(.4)',opacity:.9},{transform:'scale(4.500)',opacity:0}],{duration:1700,delay:i*350,easing:'ease-out'})}return}
  if(k==='levi'){here(t);t.flip.animate([{opacity:1},{opacity:.25,offset:.3},{opacity:1}],{duration:2600});for(let i=0;i<5;i++)sparks(pick(Math.max(20,r.left),Math.min(W-20,r.right)),pick(r.top,r.bottom));return}
  if(k==='t5')sparks(cx,cy,1);
  bubbles(cx,cy,4);flee(t,px,k==='horse'?10:k==='far'?6:8);
}
// deep down, touched water lights up
function sparks(x,y,gold){if(!moving())return;for(let i=0;i<12;i++){const a=i*Math.PI/6+pick(-.2,.2),d=pick(24,74),z=pick(3,7),e=add(sea,'spark','',`${gold?'background:#ffe9a0;box-shadow:0 0 8px 2px rgba(255,205,80,.8);':''}left:${x-z/2}px;top:${y-z/2}px;width:${z}px;height:${z}px`);gone(e,[{transform:'scale(.3)',opacity:0},{transform:`translate(${Math.cos(a)*d*.7}px,${Math.sin(a)*d*.7}px) scale(1)`,opacity:1,offset:.35},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d+14}px) scale(.4)`,opacity:0}],{duration:pick(1000,1800),easing:'ease-out'})}}
function wind(x,y){const e=add(sea,'at','<svg width="120" height="50" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M4 18h70c16 0 16-16 4-16-7 0-9 7-4 10M16 30h84c14 0 14 16 3 16-7 0-8-6-4-9M0 40h50"/></svg>',`left:${x-60}px;top:${y-25}px`);gone(e,[{transform:'translateX(-40px) scaleX(.4)',opacity:0},{opacity:.85,offset:.35},{transform:'translateX(70px)',opacity:0}],{duration:950,easing:'ease-out'})}
function touch(x,y){
  if(!now.z){const line=H-parseFloat(sea.style.getPropertyValue('--wl'));if(y<line-6)return wind(x,y);if(y<line+34){splash(x);return leap(x)}}
  else if(now.z>3)return sparks(x,y);
  gone(add(sea,'ring','',`left:${x}px;top:${y}px`),[{transform:'scale(.1)',opacity:.9},{transform:'scale(1)',opacity:0}],{duration:700,easing:'ease-out'});bubbles(x,y,4,8)}
// Only bare water counts: anything with its own surface, and every control, keeps the tap for itself.
const SOLID='header,.modal,.card,.banner,.toast,.sheet,.tour,button,a,input,select,textarea,label,summary,canvas,table,[role],[tabindex]';
function water(e){const t=e.target;if(!sea||!(t instanceof Element)||t.closest(SOLID))return false;
  for(let k=t;k&&k!==document.body&&k!==root;k=k.parentElement){const s=getComputedStyle(k);if(s.backgroundImage!=='none'||!/, 0\)$|transparent/.test(s.backgroundColor))return false}
  return !document.querySelector('.modal:not(.hidden)')}
function hit(x,y,pad){let best=null,bd=1e9;for(const t of things){const r=boxOf(t);if(x<r.left-pad||x>r.right+pad||y<r.top-pad||y>r.bottom+pad)continue;const d=Math.hypot(x-(r.left+r.right)/2,y-(r.top+r.bottom)/2)+(t.kind==='kelp'||t.kind==='cloud'?200:t.far?(t.kind==='far'?250:300):0);if(d<bd){bd=d;best=t}}return best}
let down=null;
addEventListener('pointerdown',e=>{down=e.isPrimary&&e.button===0?{x:e.clientX,y:e.clientY,t:e.timeStamp}:null},{passive:true});
addEventListener('pointercancel',()=>{down=null},{passive:true});
addEventListener('pointerup',e=>{const d=down;down=null;if(!d||!sea||get()==='off'||Math.hypot(e.clientX-d.x,e.clientY-d.y)>9||e.timeStamp-d.t>600||!water(e))return;
  const x=e.clientX,y=e.clientY,t=hit(x,y,e.pointerType==='mouse'?4:12);if(t)poke(t,x,y);
  else if(moving())touch(x,y)},{passive:true});
let lastMove=0,hand=false;
if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{if(!sea||e.timeStamp-lastMove<90)return;lastMove=e.timeStamp;const h=water(e)&&!!hit(e.clientX,e.clientY,4);if(h!==hand){hand=h;root.style.cursor=h?'pointer':''}},{passive:true});

/* ---------- looking at the sea without the page ---------- */
const WAVE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12.500C5.500 8 9 6.500 12 6.500c3.500 0 6 2 8 5.500-2 3.500-4.500 5.500-8 5.500-3 0-6.500-1.500-9-5zM3 12.500L1.500 8.500m1.500 4L1.500 16"/><path d="M15.800 10.800v.1"/></svg>';
function peek(on){document.body.classList.toggle('seapeek',on);const b=document.getElementById(on?'seaBack':'seaLook');if(b)b.focus({preventScroll:true})}
function furniture(){
  if(document.getElementById('seaEnd'))return;
  const end=document.createElement('div');end.id='seaEnd';end.innerHTML=`<button class="seabtn" id="seaLook">${WAVE}Look around the sea</button>`;document.querySelector('main').appendChild(end);
  const back=document.createElement('button');back.id='seaBack';back.className='seabtn';back.textContent='Back to the page';document.body.appendChild(back);
  const cap=document.createElement('p');cap.id='seaCap';document.body.appendChild(cap);
  document.getElementById('seaLook').onclick=()=>peek(true);back.onclick=()=>peek(false);
  addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('seapeek'))peek(false)});
  document.getElementById('side').addEventListener('click',e=>{if(e.target.closest('[data-v],[data-sub]'))document.body.classList.remove('seapeek')});
}

function caption(){const c=document.getElementById('seaCap');if(!c)return;const {z,score,day,own}=now.dp,m=score==null?'':`${(score*10).toLocaleString('en-US')} m`;
  c.textContent='';const b=document.createElement('b');b.textContent=z?BAND[z]+' level':'At the surface';c.append(b,z?` ${m}${m?', ':''}${own?'today’s dive':day?`dive #${day}`:''}`:' Save today’s dive to go down')}

/* ---------- start, stop, keep up ---------- */
function start(){
  if(!document.querySelector('main'))return; // inside another site the app clears its own page
  const off=get()==='off';document.body.classList.toggle('sea-off',off);
  if(off){clear();if(sea)sea.remove();sea=null;root.style.cursor='';document.body.classList.remove('seapeek');return}
  furniture();if(!sea){sea=document.createElement('div');sea.id='sea';sea.className='swap';sea.setAttribute('aria-hidden','true');document.body.prepend(sea);build();requestAnimationFrame(()=>requestAnimationFrame(()=>sea&&sea.classList.remove('swap')))}else build();
}
function change(){if(!sea)return start();const was=now.z;let to=was;try{to=look().z}catch(_){}
  const by=moving()?Math.sign(to-was)*22:0; // going deeper, the water rushes up past you
  sea.classList.add('swap');if(by)sea.animate([{transform:'none'},{transform:`translateY(${-by}vh)`}],{duration:500,easing:'ease-in'});
  setTimeout(()=>{if(!sea)return;build();sea.classList.remove('swap');if(by)sea.animate([{transform:`translateY(${by}vh)`},{transform:'none'}],{duration:560,easing:"ease-out"})},moving()?480:0)}
// A window over the page: the sea behind it holds still, so the window opens and closes smoothly.
const MODAL='.modal:not(.hidden)';let held=[],covered=false;
const away=()=>document.hidden||covered;
function cover(){const on=!!document.querySelector(MODAL);if(on===covered)return;covered=on;
  if(on&&sea){held=sea.getAnimations({subtree:true}).filter(a=>a.playState==='running'&&a.effect.target!==sea);for(const a of held)a.pause()}
  else{for(const a of held)if(a.playState==='paused')a.play();held=[]}}
{const mo=new MutationObserver(cover);for(const m of document.querySelectorAll('.modal'))mo.observe(m,{attributes:true,attributeFilter:['class']})}
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(!sea)return;if(innerWidth!==W||Math.abs(innerHeight-H)>140)build()},250)});
calm.addEventListener('change',()=>{if(sea)build();mark()});
const tick=()=>{if(!sea||document.hidden)return;const n=look();if(n.t!==now.t||n.s!==now.s||n.hol!==now.hol||n.key!==now.key)change()};
setInterval(tick,60000);
// the header is written again whenever saved dives change
let hd=0;const hdr=document.getElementById('hdr');if(hdr)new MutationObserver(()=>{clearTimeout(hd);hd=setTimeout(tick,350)}).observe(hdr,{childList:true,characterData:true,subtree:true});document.addEventListener('visibilitychange',tick);
// Auto: time 80 frames now and then. Smooth twice, one level up; slow twice, one level down for good.
// Slow on low, too, and the picture stands still until the next visit.
let good=0,badly=0,pt=0;
const later=ms=>{clearTimeout(pt);pt=setTimeout(probe,ms)};
function judge(f){f.sort((a,b)=>a-b);const m=f[f.length>>1],hi=f[Math.floor(f.length*.9)];
  if(m>22||hi>45){good=0;if(++badly<2)return 2000;badly=0;
    if(auto.l>0){auto={l:auto.l-1,top:auto.l-1,day:today()};save();change()}else if(m>45){slow=true;change();mark();return 0}else return 60000;return 6000}
  badly=0;if(m<20&&hi<26&&auto.l<auto.top){if(++good<2)return 2000;good=0;auto={l:auto.l+1,top:auto.top,day:today()};save();change();return 6000}
  return 60000}
const save=()=>{write(AKEY,'2:'+[auto.l,auto.top,auto.day].join());mark()};
function probe(){if(!sea||!moving()||chosen()>=0)return;if(away())return later(5000);
  const f=[];let p=0;const s=t=>{if(away())return later(5000);if(p)f.push(t-p);p=t;if(f.length<80)requestAnimationFrame(s);else{const w=chosen()<0&&moving()?judge(f):0;if(w)later(w)}};requestAnimationFrame(s)}
const seg=document.getElementById('seaSeg'),dseg=document.getElementById('seaDetail'),paint=(e,v)=>e&&e.querySelectorAll('button').forEach(b=>{const on=b.dataset.o===v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
function mark(){paint(seg,get());paint(dseg,chosen()<0?'auto':NAMES[chosen()]);const row=document.getElementById('seaDetailRow');if(row)row.classList.toggle('hidden',get()!=='move');
  const n=document.getElementById('seaAuto');if(n)n.textContent=chosen()>=0?'More detail means more animals, plants and movement, and more work for the device.':slow?'Auto: this device was too slow for the moving sea, so it stands still for now.':calm.matches?'Your device asks for less motion, so the sea stands still.':`Auto: now on ${NAMES[auto.l]}. It goes up or down with how smoothly the app runs here.`}
let gpu=null;
const gline=document.getElementById('seaGpu');
if(gline)new IntersectionObserver((q,o)=>{if(!q.some(x=>x.isIntersecting))return;o.disconnect();try{const c=document.createElement('canvas'),any=c.getContext('webgl');
    if(any){const x=any.getExtension('WEBGL_debug_renderer_info'),n=String(any.getParameter(x?x.UNMASKED_RENDERER_WEBGL:any.RENDERER)||'');gpu=!/swiftshader|llvmpipe|software|basic render/i.test(n);any.getExtension('WEBGL_lose_context')?.loseContext()}else gpu=false}catch(_){}
  gline.textContent=gpu===null?'':gpu?'Graphics acceleration: on.':'Graphics acceleration: off, so the processor draws everything. You can turn it on in your browser’s settings, usually under System.'}).observe(gline);
const press=(e,f)=>{const b=e.target.closest('button');if(!b)return;f(b.dataset.o);slow=false;good=badly=0;mark();start();later(3000)};
if(seg)seg.onclick=e=>press(e,v=>write(KEY,v));
if(dseg)dseg.onclick=e=>press(e,v=>{write(DKEY,v);if(v==="auto"){auto.top=2;save()}});
mark();
window.trackrillSea={set(o){force={...force,...o};for(const k in force)if(force[k]===null)delete force[k];change()},get now(){return now},get level(){return level},get auto(){return auto},judge,things:()=>things,when};
(window.requestIdleCallback||(f=>setTimeout(f,200)))(()=>{start();later(4000)},{timeout:1500});
})();
