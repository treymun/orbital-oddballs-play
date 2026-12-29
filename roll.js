// The page's one idea: four lanes run down it like a course, and Blip rolls along them as you scroll.
const GAMES=[
 {id:'tilt',mode:6,name:'Tilt Trials',hue:'#ec4b2c',say:'You don’t steer the ball. You tilt the whole world and hope.',tip:'50 stages, plus runs of several floors in a row. Let go early when you need to stop.'},
 {id:'race',mode:0,name:'Race',hue:'#fbab18',say:'Eight balls, sixteen tracks, and a tidal wave that also wants to win.',tip:'Brake before the bend, steer out of it, and save something nasty for the last corner.'},
 {id:'fight',mode:1,name:'Fight',hue:'#0f9f94',on:'#f6e8c8',say:'Boxing gloves the size of cars. Knock everyone off the stage.',tip:'Hold the punch for a bigger one. A guard at the right moment stops anything.'},
 {id:'fly',mode:2,name:'Planetfall',hue:'#6b3fa3',on:'#f6e8c8',say:'Down the ramp, off the edge, open the sails, land on something small.',tip:'Every launch starts with a gamble. The last one counts double.'},
 {id:'bowl',mode:3,name:'Bowling',hue:'#ec4b2c',say:'The ball has a face and it is looking at the pins.',tip:'Aim between the head pin and its neighbour, then add a little hook.'},
 {id:'golf',mode:4,name:'Golf',hue:'#fbab18',say:'36 holes with windmills, wormholes and one very smug snowman.',tip:'Check the slope first. A safe bank often beats the straight line over water.'},
 {id:'pool',mode:5,name:'Billiards',hue:'#0f9f94',on:'#f6e8c8',say:'A proper table, proper angles, and an audience with opinions.',tip:'Watch where the cue ball ends up. The next shot starts there.'},
 {id:'soccer',mode:7,name:'Soccer',hue:'#6b3fa3',on:'#f6e8c8',say:'Three a side and a keeper each. Nobody has feet that matter.',tip:'A quick tap passes. Aim for the side the keeper isn’t.'},
 {id:'ice',mode:9,name:'Ice Breakers',hue:'#ec4b2c',say:'Every tile you touch cracks. So does everybody’s plan.',tip:'Keep a way out before the last crack. Springs throw you back up a floor.'},
 {id:'lava',mode:12,name:'Lava Climb',hue:'#fbab18',say:'The floor is lava, and it’s coming up.',tip:'Start the next jump at the lip and land on the arrows.'}];
const ALIENS=[['Blip','The optimist','#91d749'],['Gloop','The daydream','#32c2ec'],['Zorb','The rival','#ae57de'],['Squig','The trickster','#ff77ab'],
 ['Bolt','The engineer','#ffce3f'],['Ember','The firecracker','#ff8642'],['Cosmo','The nap champ','#a7c4ff'],['Void','The mystery','#4b519c']];
const $=s=>document.querySelector(s), el=(tag,more={},...kids)=>{const e=Object.assign(document.createElement(tag),more);e.append(...kids);return e};
const calm=matchMedia('(prefers-reduced-motion:reduce)');

/* Clips. They play while they are on screen, without sound until somebody asks for it. */
let loud=false, front=null;
const button=v=>v.closest('.stage,.frame').querySelector('.sound');
const videos=[...document.querySelectorAll('video')];
const near=new IntersectionObserver(list=>{for(const e of list){const v=e.target;v.seen=e.isIntersecting;v.seen?start(v):v.pause()}},{threshold:.25});
function start(v){
  if(!v.getAttribute('src')&&v.dataset.src)v.src=v.dataset.src;
  if(!v.getAttribute('src')||calm.matches&&!loud)return;
  v.play().catch(()=>{});
}
function sound(v,on){
  loud=on; front=on?v:null;
  for(const w of videos){
    w.muted=!(on&&w===v);
    const b=button(w);
    b.setAttribute('aria-pressed',String(on&&w===v)); b.textContent=on&&w===v?'Sound off':'Sound on';
  }
  if(on){start(v);v.play().catch(()=>{})}
}
for(const v of videos){near.observe(v);button(v).onclick=()=>sound(v,front!==v)}

/* The ten games. On a phone the picture opens under the chosen name. */
const list=$('#list'), stage=$('#stage'), film=stage.querySelector('video'), narrow=matchMedia('(max-width:760px)');
let chosen=-1;
function choose(i){
  if(i===chosen)return;
  chosen=i; const g=GAMES[i];
  [...list.querySelectorAll('button')].forEach((b,k)=>k===i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
  stage.querySelector('.say').textContent=g.say; stage.querySelector('.tip').textContent=g.tip;
  film.poster=`media/${g.id}.jpg`; film.dataset.src=`media/${g.id}.mp4`; film.setAttribute('aria-label',g.name);
  film.removeAttribute('src'); film.load(); place();
  if(film.seen)start(film);
}
function place(){
  const home=$('.games');
  if(narrow.matches)list.children[chosen].append(stage); else if(stage.parentElement!==home)home.append(stage);
  layout();
}
GAMES.forEach((g,i)=>{const b=el('button',{type:'button',textContent:g.name});b.style.setProperty('--hue',g.hue);if(g.on)b.style.setProperty('--on',g.on);b.onclick=()=>choose(i);list.append(el('li',{},b))});

/* The places. */
const sheet=$('#sheet'), label=$('#place'), title=m=>GAMES.find(g=>g.mode===m).name;
let open=null;
fetch('places.json').then(r=>r.json()).then(rows=>{
  for(const [key,name] of rows){
    const what=`${title(+key.split('_')[0])}, ${name}`;
    const b=el('button',{type:'button',title:what},el('img',{src:`media/places/${key}.webp`,alt:what,loading:'lazy',width:320,height:180}));
    b.onmouseenter=b.onfocus=()=>label.textContent=what;
    b.onclick=()=>{
      const same=open&&open.key===key; open?.remove(); open=null; if(same){layout();return}
      open=el('div',{className:'open'},el('img',{src:`media/maps/${key}.webp`,alt:what}),el('p',{},name,el('small',{textContent:title(+key.split('_')[0])})));
      open.firstChild.onerror=e=>{e.target.onerror=null;e.target.src=`media/places/${key}.webp`};
      open.key=key; open.onclick=()=>{open.remove();open=null;layout()};
      const across=getComputedStyle(sheet).gridTemplateColumns.split(' ').length, tiles=[...sheet.querySelectorAll('button')], last=Math.min(tiles.length-1,Math.floor(tiles.indexOf(b)/across)*across+across-1);
      tiles[last].after(open); layout();
      open.scrollIntoView({block:'nearest',behavior:calm.matches?'auto':'smooth'});
    };
    sheet.append(b);
  }
  layout();
});

/* The aliens wait on a starting grid. */
const grid=$('#grid');
ALIENS.forEach(([name,line,hue],i)=>{const li=el('li',{},el('b',{textContent:name}),el('span',{textContent:line}),el('img',{src:`media/alien${i}.png`,alt:'',width:160,height:160}));li.style.setProperty('--hue',hue);li.style.setProperty('--far',[74,61,69,54,80,64,58,71][i]+'%');if(i===7)li.className='light';grid.append(li)});
if(!calm.matches){grid.classList.add('wait');new IntersectionObserver((l,o)=>{if(l[0].isIntersecting){grid.classList.remove('wait');o.disconnect()}},{threshold:.35}).observe(grid)}

/* The course. */
const svg=$('#course'), ball=$('#ball'), COLOURS=['#6b3fa3','#0f9f94','#fbab18','#ec4b2c'];
let legs=[], road=null, size=0, at=-1, turn=0;
function layout(){
  ball.style.display='block';
  const W=document.documentElement.clientWidth, probe=el('i');
  probe.style.cssText='position:absolute;width:var(--lane)'; document.body.append(probe); const t=probe.getBoundingClientRect().width; probe.style.width='var(--round)'; const R=probe.getBoundingClientRect().width; probe.remove();
  const y=e=>e.getBoundingClientRect().top+scrollY, frame=$('.frame').getBoundingClientRect(), half=2*t, edge=Math.max(half,ball.offsetWidth/2)+3, left=edge, right=W-edge;
  const between=(a,b)=>{const p=$(b).querySelector('h2');return ($(a).getBoundingClientRect().bottom+scrollY+y(p))/2};
  const H=y($('footer')), end=(document.querySelector('.big').getBoundingClientRect().bottom+scrollY+y($('footer p')))/2;
  const x0=frame.left-half, y0=frame.bottom+scrollY+half;
  const points=[[x0,-80],[x0,y0],[right,y0],[right,between('#games','#places')],[left,between('#games','#places')],[left,between('#places','#aliens')],
    [right,between('#places','#aliens')],[right,between('#aliens','#controls')],[left,between('#aliens','#controls')],[left,between('#controls','#before')],[right,between('#controls','#before')],[right,end],[-60,end]];
  // Every lane follows the middle at its own distance, so that bends stay round.
  function trace(d){
    let s='';
    points.forEach((p,i)=>{
      const a=points[i-1], b=points[i+1], u=a&&[Math.sign(p[0]-a[0]),Math.sign(p[1]-a[1])], v=b&&[Math.sign(b[0]-p[0]),Math.sign(b[1]-p[1])];
      const side=w=>[-w[1]*d,w[0]*d];
      if(!u||!v){const o=side(u||v);s+=(i?'L':'M')+(p[0]+o[0])+' '+(p[1]+o[1]);return}
      const bend=u[0]*v[1]-u[1]*v[0], room=Math.min(R,Math.hypot(p[0]-a[0],p[1]-a[1])/2,Math.hypot(b[0]-p[0],b[1]-p[1])/2), r=Math.max(room+half,half*1.5), q=r-bend*d;
      const f=[p[0]-u[0]*r+side(u)[0],p[1]-u[1]*r+side(u)[1]], g=[p[0]+v[0]*r+side(v)[0],p[1]+v[1]*r+side(v)[1]];
      s+=`L${f[0]} ${f[1]}A${q} ${q} 0 0 ${bend>0?1:0} ${g[0]} ${g[1]}`;
    });
    return s;
  }
  const page=document.body.scrollHeight;
  svg.setAttribute('height',page); svg.innerHTML=COLOURS.map((c,i)=>`<path d="${trace((1.5-i)*t)}" stroke="${c}" stroke-width="${t+.6}"/>`).join('');
  road=document.createElementNS('http://www.w3.org/2000/svg','path'); road.setAttribute('d',trace(0)); size=road.getTotalLength();
  // Going down the ball keeps pace with the page, going across it uses the time its row is in view.
  legs=[]; const n=Math.ceil(size/24), w=innerHeight*.22; let low=0, run=[];
  for(let i=0;i<=n;i++){const s=size*i/n,p=road.getPointAtLength(s);run.push([s,p.y])}
  let k=0; while(k<run.length){let j=k; while(j+1<run.length&&Math.abs(run[j+1][1]-run[k][1])<1.5)j++;
    if(j-k>4){for(let m=k;m<=j;m++)legs.push([run[m][1]-w+2*w*(m-k)/(j-k),run[m][0]]);k=j+1}else{legs.push([run[k][1],run[k][0]]);k++}}
  for(const l of legs){l[0]=low=Math.max(low,l[0])}
  at=-1; roll();
}
function goal(){
  const max=Math.max(1,document.body.scrollHeight-innerHeight), f=scrollY/max, eye=scrollY+innerHeight*(.3+.62*f);
  let a=0,b=legs.length-1; while(b-a>1){const m=a+b>>1;legs[m][0]<=eye?a=m:b=m}
  const [y1,s1]=legs[a],[y2,s2]=legs[b]; return y2>y1?s1+(s2-s1)*Math.min(1,Math.max(0,(eye-y1)/(y2-y1))):s2;
}
let moving=false;
function roll(){
  if(!road||moving)return; moving=true;
  const step=()=>{
    const want=goal(); if(at<0||calm.matches)at=want; const d=want-at; at+=Math.abs(d)<.5?d:d*.14; turn+=calm.matches?0:(Math.abs(d)<.5?d:d*.14);
    const p=road.getPointAtLength(at), r=ball.offsetWidth/2;
    ball.style.transform=`translate(${p.x-r}px,${p.y-r}px)`; ball.firstElementChild.style.transform=`rotate(${turn/r}rad)`;
    if(Math.abs(want-at)>.5)requestAnimationFrame(step); else moving=false;
  };
  requestAnimationFrame(step);
}
addEventListener('scroll',roll,{passive:true});
let wait; const again=()=>{clearTimeout(wait);wait=setTimeout(()=>narrow.matches!==(stage.parentElement!==$('.games'))?place():layout(),120)};
addEventListener('resize',again); new ResizeObserver(again).observe($('main'));
document.fonts?.ready.then(layout);
choose(0);
