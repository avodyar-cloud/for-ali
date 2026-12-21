'use strict';
const $=id=>document.getElementById(id);
const media=/*MEDIA*/[];
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const rand=Math.random;
let still=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{let state=localStorage.getItem('ali-reduce');if(state!==null)still=state==='true'}catch{}
let width,height,dpr,frame,last=0,elapsed=0,lastSky=0,hadFx=false;
const sky=$('lights').getContext('2d'),fx=$('fx').getContext('2d');
const lightDevice=innerWidth<850||matchMedia('(pointer:coarse)').matches||(navigator.hardwareConcurrency||6)<=4;
const glow=document.createElement('canvas');glow.width=glow.height=52;
const brush=glow.getContext('2d'),gradient=brush.createRadialGradient(26,26,0,26,26,26);
for(let [a,col] of [[0,'#fff9ac'],[.15,'#ffdd6f'],[.43,'#ffca4d45'],[1,'#ffca4d00']])gradient.addColorStop(a,col);
brush.fillStyle=gradient;brush.fillRect(0,0,52,52);
const stars=Array.from({length:lightDevice?47:98},()=>({x:rand(),y:rand()*.71,s:rand()*1.5+.3,f:rand()*3+.7,a:rand()*7}));
const flies=Array.from({length:lightDevice?12:26},()=>({x:rand(),y:rand(),r:rand()*1.8+.65,s:.25+rand()*.4,a:rand()*6}));
const particles=[];
function resize(){
width=window.innerWidth;height=window.innerHeight;dpr=Math.min(lightDevice?1.16:1.42,devicePixelRatio||1,Math.sqrt(2800000/(width*height)));
for(let c of [sky,fx]){c.canvas.width=width*dpr;c.canvas.height=height*dpr;c.setTransform(dpr,0,0,dpr,0,0)}
paintSky(elapsed);if(!still)resume()
}
function paintSky(t){
let c=sky;c.clearRect(0,0,width,height);
for(let p of stars){
let x=p.x*width,y=p.y*height,a=.5+.4*Math.sin(p.a+t*p.f);
c.globalAlpha=a;c.fillStyle='#fff7d7';c.beginPath();c.arc(x,y,p.s*.76,0,6.29);c.fill();
if(p.s>1.6){c.fillRect(x-.45,y-4,1,8);c.fillRect(x-3,y-.45,6,1)}
}
for(let p of flies){
let x=p.x*width+Math.sin(t*p.s+p.a)*40,y=(.32+.71*p.y)*height+Math.cos(t*p.s*.76+p.a)*36;
c.globalAlpha=.36+.34*Math.sin(t*1.4+p.a);let r=p.r*9;
c.drawImage(glow,x-r,y-r,r*2,r*2)
}
let phase=still?3:(t+2.5)%9;
if(phase<1.8){let x=width*(.85-phase*.38),y=height*(.03+phase*.16);c.globalAlpha=Math.sin(phase*1.745);let g=c.createLinearGradient(x,y,x+100,y-45);g.addColorStop(0,'#fff9d4');g.addColorStop(1,'#ffeeaa00');c.strokeStyle=g;c.lineWidth=1.6;c.beginPath();c.moveTo(x,y);c.lineTo(x+100,y-45);c.stroke()}
c.globalAlpha=1;
}
function burst(x,y,n=36,size=1,type='star'){
if(still)return;
const colors=['#fff6cf','#ffce72','#baf7dc','#ff9c89','#aee7ff'];
for(let i=0;i<n&&particles.length<(lightDevice?84:175);i++){
let a=rand()*6.283,v=(45+rand()*195)*size,life=.6+rand()*.95;
particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-44*size,r:1+rand()*3,a,life,age:0,type,color:colors[i%5]})
}}
function present(el,n,size=1,top=.5){let box=el.getBoundingClientRect();burst(box.left+box.width/2,box.top+box.height*top,n,size)}
function paintFx(dt){
fx.clearRect(0,0,width,height);
for(let i=particles.length-1;i>=0;i--){let p=particles[i];p.age+=dt;if(p.age>=p.life){particles.splice(i,1);continue}
p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=132*dt;p.vx*=.985;p.a+=dt*4;
fx.save();fx.translate(p.x,p.y);fx.rotate(p.a);fx.fillStyle=p.color;fx.globalAlpha=Math.pow(1-p.age/p.life,.65);
if(p.type==='petal'){fx.scale(Math.cos(p.a),1);fx.beginPath();fx.ellipse(0,0,p.r,p.r*2.65,0,0,Math.PI*2);fx.fill()}
else{fx.shadowBlur=lightDevice?0:3;fx.shadowColor=p.color;fx.beginPath();for(let j=0;j<=8;j++){let d=j%2?p.r*.35:p.r*1.7;fx.lineTo(Math.cos(j*.7854)*d,Math.sin(j*.7854)*d)}fx.fill()}
fx.restore()
}}
function loop(now){if(still||document.hidden){frame=null;return}frame=requestAnimationFrame(loop);if(now-last<(lightDevice?31:22))return;let dt=Math.min(.06,(now-last)/1000);last=now;elapsed+=dt;if(now-lastSky>(lightDevice?53:31)){paintSky(elapsed);lastSky=now}
if(particles.length||hadFx){paintFx(dt);hadFx=particles.length>0}}
function resume(){if(!still&&!frame&&!document.hidden)frame=requestAnimationFrame(loop)}
document.addEventListener('visibilitychange',resume);
function syncMotion(){
document.body.classList.toggle('still',still);$('motion').setAttribute('aria-pressed',String(still));$('motion').title=still?'تشغيل الحركة':'إيقاف الحركة';$('motion').setAttribute('aria-label',$('motion').title);
if(still){particles.length=0;fx.clearRect(0,0,width,height);document.body.style.removeProperty('--dx');document.body.style.removeProperty('--dy');document.getAnimations?.().forEach(a=>a.cancel())}else resume()
}
$('motion').onclick=()=>{still=!still;try{localStorage.setItem('ali-reduce',String(still))}catch{}syncMotion()};
let sizeTimer;window.addEventListener('resize',()=>{clearTimeout(sizeTimer);sizeTimer=setTimeout(resize,150)});resize();syncMotion();
let trail=0;
window.addEventListener('pointermove',e=>{if(lightDevice||still||e.pointerType!=='mouse')return;
document.body.style.setProperty('--dx',(e.clientX/width-.5)*-13+'px');document.body.style.setProperty('--dy',(e.clientY/height-.5)*-12+'px');
if($('book').hidden&&performance.now()-trail>68){trail=performance.now();burst(e.clientX,e.clientY,2,.12)}},{passive:true});
$('flora').innerHTML='<path d="M0 0Q-4 -76 2 -165" fill="none" stroke="#36543b" stroke-width="2"/>'+many(10,i=>'<use href="#lp" transform="translate(0 -'+(31+i*12)+') rotate('+(i%2?52:-44)+') scale('+(1-i*.048)+')"/>');
$('daisy').innerHTML=many(13,i=>'<ellipse transform="rotate('+(i*360/13)+')" cy="-22" rx="6.8" ry="20" fill="url(#petal)" stroke="#efd6a7" stroke-width=".45"/>')+'<circle r="12" fill="url(#pollen)"/>'+many(23,i=>'<circle r="1.15" cx="'+Math.sin(i*2.4)*Math.sqrt(i)*2+'" cy="'+Math.cos(i*2.4)*Math.sqrt(i)*2+'" fill="#995a1699"/>');
let opening=false,openingTimer;
$('open').onclick=()=>{
if(opening)return;opening=true;startBackground();$('cover').classList.add('opening');
present($('lift'),55,.95);
if(!still)setTimeout(()=>{if(opening){let b=$('lift').getBoundingClientRect();for(const x of [b.left,b.right])burst(x,b.top,22,.74,'petal')}},890);
openingTimer=setTimeout(()=>show(0),still?0:2530)
};


// Native playback keeps decoding and seeking off the animation thread.
const song=new Audio(), carol=new Audio();
song.preload='none';carol.preload='none';
song.src='./assets/birds.mp3';carol.src='./assets/birthday.mp3';song.loop=true;
let wantsSong=false,decided=false,inShow=false,partyMuted=false,songFade=0,playToken=0;
const soundButton=$('sound');
function labelSound(){
 const playing=inShow?!partyMuted:wantsSong&&!song.paused;
 soundButton.lastChild.textContent=inShow?(partyMuted?'شغّل الصوت':'كتم الصوت'):(playing?'وقّف الأغنية':'شغّل الأغنية');
 soundButton.setAttribute('aria-pressed',String(playing));
 updatePlayer();soundButton.title=inShow?'Happy Birthday · Piano & bells':'Billie Eilish · BIRDS OF A FEATHER';
}
function stopFade(){cancelAnimationFrame(songFade);songFade=0}
function fadeTo(v,ms,done){
 stopFade();let start=performance.now(),from=song.volume;
 if(song.paused||document.hidden){song.volume=v;done?.();return}
 function part(now){
 let p=Math.min(1,(now-start)/ms);song.volume=from+(v-from)*p;
 if(p<1)songFade=requestAnimationFrame(part);else{songFade=0;done?.()}
 }songFade=requestAnimationFrame(part)
}
function songOn(){
 const key=++playToken;wantsSong=true;stopFade();song.volume=.04;
 document.querySelectorAll('#page video,#page audio').forEach(el=>el.pause());
 const ok=song.play();
 labelSound();
 Promise.resolve(ok).then(()=>{if(key===playToken&&wantsSong&&!inShow){fadeTo(.61,1000);labelSound()}}).catch(()=>{
 if(key!==playToken)return;wantsSong=false;labelSound();soundButton.lastChild.textContent='جرّب تشغيل الأغنية'
 })
}
function quiet(){decided=true;wantsSong=false;++playToken;stopFade();song.pause();labelSound()}
function startBackground(){if(!decided){decided=true;songOn()}}
soundButton.onclick=()=>{
 if(inShow){partyMuted=!partyMuted;carol.muted=partyMuted;labelSound();return}
 decided=true;if(wantsSong&&!song.paused)quiet();else songOn()
};
song.addEventListener('pause',labelSound);song.addEventListener('playing',labelSound);
labelSound();
let stage='idle',stageId=0,stageFrame=0,stageTimer=0,partyTimers=[],lastBeat=-1,lastLine=-1,startAt=0;
const beat=60/94;
function later(fn,ms){let ref=stageId;partyTimers.push(setTimeout(()=>{if(ref===stageId)fn()},ms))}
function stageReset(){
 ++stageId;cancelAnimationFrame(stageFrame);clearTimeout(stageTimer);partyTimers.forEach(clearTimeout);partyTimers=[];lastBeat=-1;lastLine=-1;
 carol.onended=carol.onerror=carol.onplaying=null;carol.pause();carol.muted=false
}
function restoreSong(){
 if(!inShow)return;inShow=false;stopFade();
 if(wantsSong&&!partyMuted)songOn();else quiet();
 labelSound()
}
function leaveCake(){
 stageReset();restoreSong();document.body.classList.remove('in-party','curtain-call');stage='idle'
}
function initCake(){
 stage='ready';carol.preload='metadata';blown=false;cake();
 $('cake').setAttribute('aria-label','ابدأ احتفال عيد الميلاد');$('wish').textContent='اضغط عالكيكة، وخبّي أمنية بقلبك';
 $('again').hidden=true;$('skip').hidden=true;
 $('cake').className='fresh';
 if(!still)[0,1].forEach(i=>later(()=>sparkWick(i,10),710+i*480))
}
function sparkWick(i,n){
 let b=$('cake').getBoundingClientRect();
 burst(b.left+b.width*(i?207:157)/360,b.top+b.height*.214,n,.29)
}
function playParty(){
 if(inShow||!$('cake')||leaving)return;
 stageReset();stage='preparing';inShow=true;partyMuted=false;blown=false;
 const token=stageId;
 const bounds=$('concert').getBoundingClientRect();
 if(bounds.bottom>innerHeight-50||bounds.top<0)$('concert').scrollIntoView({behavior:still?'instant':'smooth',block:'center'});
 ++playToken;
 if(!song.paused){if(song.volume===1)song.pause();else fadeTo(0,490,()=>song.pause())}
 document.body.classList.remove('curtain-call');document.body.classList.add('in-party');
 const cakeEl=$('cake');
 cakeEl.className='performing';cakeEl.setAttribute('aria-disabled','true');cakeEl.setAttribute('aria-label','احتفال عيد ميلاد علي');
 $('again').hidden=true;$('skip').hidden=false;$('wish').textContent='هاللحظة إلك يا علّوش…';
 $('cakeTitle').textContent='غمّض عيونك وتمنّى';
 $('verse').textContent='Make a wish';$('meter').style.transform='scaleX(0)';
 $('partyStatus').textContent='';labelSound();
 carol.muted=false;carol.volume=.88;
 try{carol.currentTime=0}catch{}
 carol.onended=()=>{if(stageId===token)finishParty()};
 carol.onplaying=()=>{if(token===stageId&&stage==='preparing'){clearTimeout(stageTimer);stage='playing';runBeat()}};
 function fallback(){
 if(token!==stageId||!['preparing','playing'].includes(stage))return;
 carol.onplaying=null;carol.onerror=null;carol.pause();clearTimeout(stageTimer);
 cancelAnimationFrame(stageFrame);stage='silent';startAt=performance.now();$('partyStatus').textContent='تعذّر تشغيل الصوت. فيك تعيد الاحتفال بعد ما يخلص.';runBeat()
 }
 carol.onerror=fallback;
 stageTimer=setTimeout(fallback,6500);
 try{Promise.resolve(carol.play()).catch(fallback)}catch{fallback()}
}
function runBeat(){
 if(!inShow||!$('cake'))return;
 const t=stage==='silent'?(performance.now()-startAt)/1000:carol.currentTime;
 const progress=Math.min(1,t/18.65);
 $('meter').style.transform='scaleX('+progress+')';
 const j=Math.floor((t-.62)/beat);
 if(j!==lastBeat&&j>=0){
 lastBeat=j;
 let k=j<6?0:j<12?1:j<18?2:j<22?3:4;
 if(k!==lastLine){
 lastLine=k;
 $('verse').textContent=['Happy birthday to you','Happy birthday to you','Happy birthday, dear Ali','Happy birthday to you','With love, Aboudi'][k];
 $('cakeTitle').textContent=['كل عام وإنت بخير','يا بيلي، يا نور عيني','كل عام وإنت بخير يا علي','يا رب هالسنة تفرحك','تمنّيت؟ ♡'][k];
 enter($('verse'));enter($('cakeTitle'),'bloom');
 }
 if(j<=21&&!still){let accent=[0,6,12,18].includes(j);
 if(accent||j%3===1){sparkWick((j%2),accent?11:5);
 $('cakeArt').animate([{transform:'translateY(0)'},{transform:'translateY(-6px)'},{transform:'translateY(0)'}],{duration:560,easing:'ease-in-out'})}}
 if(j===22&&!still){sparkWick(0,13);sparkWick(1,13)}
 }
 if(t>=18.6){finishParty();return}
 stageFrame=requestAnimationFrame(runBeat)
}
function celebrate(){if(!inShow)playParty()}
function finishParty(){
 if(!inShow||!$('cake'))return;
 stageReset();stage='finale';blown=true;
 $('skip').hidden=true;$('meter').style.transform='scaleX(1)';
 $('cake').className='extinguished';$('cake').setAttribute('aria-label','أعد الاحتفال');
 $('cake').removeAttribute('aria-disabled');
 document.body.classList.remove('in-party');document.body.classList.add('curtain-call');
 $('verse').textContent='Nineteen wishes for you';$('cakeTitle').textContent='كل عام وإنت بخير يا علّوش';
 $('wish').textContent='يا رب تتحقّق أمنيتك يا نور عيني ♡';enter($('wish'),'bloom');enter($('cakeTitle'));
 $('again').textContent='نعيد الاحتفال';$('again').hidden=false;
 restoreSong();
 if(still)return;
 for(let i=0;i<2;i++)sparkWick(i,14);
 later(()=>{present($('cake'),lightDevice?36:65,1.2,.3)},620);
 for(let i=0;i<6;i++)later(()=>{
 let x=width*((i%2?.7:.1)+rand()*.19),y=height*(.14+rand()*.36);
 burst(x,y,lightDevice?23:48,1.2);burst(x,0,lightDevice?7:17,1.3,'petal')
 },740+345*i);
 later(()=>document.body.classList.remove('curtain-call'),3650)
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&inShow&&songFade){stopFade();song.pause()}
 if(!document.hidden&&stage==='playing'&&carol.paused&&!carol.ended)carol.play().catch(()=>finishParty())
});


// Outgoing and incoming scenes have separate timing. Latest tap wins.
let navigation=0,leaving=null,chapterTarget=null,memId=0;
function tween(el,frames,ms,delay=0,easing='cubic-bezier(.2,.72,.22,1)'){
 if(!el||still||!el.animate)return;
 return el.animate(frames,{duration:ms,delay,fill:'backwards',easing})
}
function enter(el,kind='fade'){
 let a=kind==='paper'?'perspective(810px) rotateY(-32deg) rotate(-2deg) translateX(25px)':kind==='bloom'?'translateY(9px) scale(.91)':'translateY(18px)';
 tween(el,[{opacity:0,transform:a},{opacity:1,transform:'none'}],kind==='paper'?610:460)
}
function curtain(n,dir){
 const scene=$('scene');
 const incoming=tween(scene,[{opacity:.05,transform:'translate3d('+dir*32+'px,8px,0) scale(.98)'},{opacity:1,transform:'none'}],480);
 if(incoming)incoming.onfinish=()=>{scene.style.zIndex='2'};
 const title=$('page').querySelector('h2');
 tween(title,[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],490,57);
 tween(document.querySelector('.steps'),[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],365,185);
 const groups=['#memory','#garden','.post','.album .track','#quiz','#cake','#clock','#last'];
 let items=document.querySelectorAll(groups[n]);
 items.forEach((item,i)=>{
 const flip=n===2?'perspective(600px) rotateX(-35deg) translateY(20px)':n===3?'translateX(-19px)':n===5?'translateY(45px) scale(.8)':n===7?'perspective(840px) rotateX(12deg) translateY(30px)':'translateY(18px)';
 tween(item,[{opacity:0,transform:flip},{opacity:1,transform:'none'}],n===5?710:530,90+i*44)
 });
}
async function show(n){
 let key=++navigation;chapterTarget=n;
 if(leaving){leaving.cancel();leaving=null}
 const wasCover=$('book').hidden,dir=n>=ch?1:-1;
 if(ch===5&&!wasCover)leaveCake();
 if(!wasCover&&!still){
 const selected=$('nav').children[n];
 if(selected){$('nav').querySelector('.on')?.classList.remove('on');selected.classList.add('on')}
 leaving=tween($('scene'),[{opacity:1,transform:'none'},{opacity:0,transform:'translate3d('+(-dir*28)+'px,-3px,0) scale(.975)'}],215,0,'cubic-bezier(.48,0,.82,.6)');
 try{await leaving?.finished}catch{}
 if(key!==navigation)return;
 leaving=null;
 }
 if(key!==navigation)return;
 chapterTarget=null;memId++;
 if(n<0){goHome();$('open').focus({preventScroll:true});return}
 const oldScene=$('scene'),freshScene=oldScene.cloneNode(false);
 freshScene.style.removeProperty('z-index');
 freshScene.append(...oldScene.children);
 oldScene.replaceWith(freshScene);
 renderPage(n);curtain(n,dir)
}
function home(){if(opening||!$('book').hidden)show(-1)}
async function memory(i,first=false){
 const key=++memId;
 const paper=$('memory').firstElementChild;
 if(!first&&paper&&!still){
 let a=tween(paper,[{opacity:1,transform:'none'},{opacity:0,transform:'translateX('+(i>m?-35:35)+'px) rotate('+(i>m?-4:4)+'deg)'}],185);
 try{await a?.finished}catch{}
 if(key!==memId||!$('memory'))return
 }
 drawMemory(i)
}
let swipeStart=null;
$('book').addEventListener('touchstart',e=>{
 swipeStart=e.touches.length===1&&e.target.closest('#memory')?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null
},{passive:true});
$('book').addEventListener('touchend',e=>{
 if(!swipeStart||ch!==0)return;
 let x=e.changedTouches[0].clientX-swipeStart.x,y=e.changedTouches[0].clientY-swipeStart.y;
 swipeStart=null;
 if(Math.abs(x)>54&&Math.abs(x)>Math.abs(y)*1.7)memory(m+(x>0?1:-1))
},{passive:true});
window.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open]')||$('book').hidden||e.target.closest('video,audio,input,textarea'))return;
 let now=chapterTarget??ch;
 if(e.key==='ArrowLeft'&&now<7)show(now+1);
 if(e.key==='ArrowRight'&&now>0)show(now-1)
});


const memories=[
['٨ يونيو ٢٠٢٦ · ٦:٣٤ الصبح','تخيّل لو أحد قالي وقتها إن اللي جالس أكلمه بشات التيك توك وما كنت أطيقه، بقعد أفكّر كيف أفرّحه بعيد ميلاده. والله ما كنت بصدّق هههههههههه.'],
['٢٢ يونيو','يوم رجعت من المستشفى. للحين أتذكر فرحتي بإنك رجعت، واليوم بكل بساطة أبيك تظل بخير.'],
['٢٧ يونيو','يوم سالفة أمي، جلست تهدّيني وتطمنّي وسمعتني للآخر. يمكن أنت تشوف إنك كنت بس تسولف معي، بس أنا من ذاك اليوم عرفت قد إيش وجودك يفرق معي.'],
['أنا وإنت ويارا','يارا كانت تتكلم عن جدّة أبوها، وأنا وإنت خلاص ما عاد فينا نوقف ضحك هههههههههه. للحين ودي أرجع لذاك الكول خمس دقايق بس.'],
['١٨ نوفمبر','يوم تصالحنا. أبي أحفظ من هاليوم فرحتي بإننا رجعنا نسولف مع بعض.'],
['٢٢ ديسمبر','أول مرة أقولها لك بيوم ميلادك. كل عام وإنت بخير يا بيلي، وعقبال ما نرجع نقرأ هالكلام ونضحك على أول انطباع أخذته عنك.']
];
const reasons=['طيبة قلبك اللي عرفتها يوم احتجتك.','براءتك، حتى وإنت تحاول تكون جاد.','حركاتك الطفولية اللي تضحكني.','إنك تحب تلعب بالتراب. مدري ليه بس أحب هالتفصيلة فيك ههههههه.','حنّيتك عليّ يوم أكون مو عارف أشرح وش فيني.','إنك جلست تسمعني يوم ٢٧ يونيو. للحين ما نسيت.','ضحكتك اللي تخليني أضحك وأنسى أصلًا وش السالفة.','اهتمامك فيني، حتى بالأشياء اللي تشوفها بسيطة.','خجلك لما أحد يسوي لك مفاجأة. أتخيل شكلك الحين.','كرمك، وخصوصًا إنك تعطيني من وقتك.','إنك تحسّ بالأشياء من قلبك.','قوتك، حتى بالأيام اللي تتعب فيها.','طريقة كلامك معي لما تبي تطمّني.','حبك لبيلي إيليش لدرجة إني صرت أسمع WILDFLOWER وأفكر فيك.','إن أغنية BIRDS OF A FEATHER تذكّرك فيني.','إنك تناديني عبّودي.','إن السوالف والألعاب وحتى المتابعة معك لها طعم ثاني.','إنك ساعدتني أفهم مشاعري وأحس بقيمتي أكثر.','إنك علّوش. ولو قعدت أعدّد لبكرا بضل في أشياء أحبها فيك ما عرفت أوصفها.'];
const letters=[
['لما يكون يومك ثقيل','يا بيلي، لو ودك تسولف عن يومك من أوله لآخره أنا ودي أسمعك. ولو كل اللي بخاطرك نقعد بالكول ساكتين ونشوف شي سوا، حتى هذي أحبها معك. خذ راحتك يا علوشي.'],
['لما تحتاج تضحك','بس عندي سؤال واحد. يارا كانت بتقول وش عن جدّة أبوها أصلًا؟ هههههههههههههههه. وبالمناسبة، جمعة مباركة. حتى لو اليوم مو جمعة.'],
['لما تشتاق لي','شغّل BIRDS OF A FEATHER. أبيك تعرف إن فيه واحد بالأردن كل ما سمع WILDFLOWER راح باله لك. حلو إن كل واحد فينا له أغنية يمرّ فيها على بال الثاني.'],
['لما تتعب من كثر التفكير','تذكر الإيد اللي كنت تحكي عنها؟ ودي أمدّ لك إيدي من هالشاشة ونتمشّى شوي. احكي لي اللي تقدر عليه، والباقي خله لوقته. مو لازم ترتّب كلامك معي.'],
['لما تبي تعرف كيف أشوفك','مرّة قلت لي «أحبك يا طفلي، أشوفك طفل بريء». تدري إني أشوف فيك هالبراءة بعد؟ أشوفها بحركاتك وفرحتك وخجلك. وأنتبه لمشاعرك أكثر من ما تتخيل، حتى يوم ما أعرف وش أقول.'],
['لما يصير لك شي حلو','أبي أسمع التفاصيل المملّة كلها. وش صار؟ وش أول شي قلته؟ يخي حتى لو السالفة صغيرة بنظرك، يكفيني إنها فرّحتك عشان أفرح معك.']
];
const songs=['WILDFLOWER','bad guy','LUNCH','TV','CHIHIRO','BIRDS OF A FEATHER',"L’AMOUR DE MA VIE",'i love you','The 30th','THE GREATEST'];
const qs=[
['وين كانت أول سالفة بيننا؟',['فورت نايت','شات التيك توك','ديسكورد'],1,'الساعة ٦:٣٤ الصبح، بداية ما توقعتها أبد.'],
['وش الأغنية اللي تذكّرني فيك؟',['WILDFLOWER','TV','CHIHIRO'],0,'وإنت تتذكرني لما تسمع BIRDS OF A FEATHER.'],
['لو قلت لك اختار لون لهديّتك، وش أول لون بيجي ببالي؟',['أسود','سماوي','أخضر'],2,'وبعده الأسود والسماوي والأحمر. شايف إني حافظ؟'],
['لو خلص الكلام فجأة وش أقول لك؟',['نلعب؟','جمعة مباركة','نكمّل وينزداي؟'],1,'جمعة مباركة يا بيلي هههههههههه.']
];
const longLetter=`بيلي، علوشي، يا أمي يا دنيتي يا طفلي يا أبوي، كل عام وإنت بخير يا نور عيني. أحبك يا أحلى ملاك دخل حياتي.

تدري إني كل ما جيت أكتب لك وش كثر أحبك وقفت؟ عندي سوالف تكفّي ساعات معك، بس لما أوصل لهالشي بالذات مدري كيف أقوله.

أرجع بذاكرتي لذاك اليوم وأنا متضايق من سالفة أمي. أتذكر كيف جلست معي وهدّيتني وطمّنتني. علوش، أنا للحين أتذكر شعوري وقتها. ومن يوم عرفتك صرت أفهم عواطفي أكثر وأحس بقيمتي أكثر. ودي تعرف إن هالشي من أحلى الأشياء اللي صارت لي هالسنة.

وأحب الأيام العادية معك بعد. لما نفتح كول ونلعب أو نتابع شي، ولما نضحك لدرجة إننا ننسى وش اللي ضحّكنا. هذي بالذات ودي تكثر بسنتك الجديدة.

يا رب تنحل مشاكلك وحدة وحدة، وتلقى وقت للأشياء اللي تحبها، وتضحك من قلبك كثير. وإذا جاك يوم ودك فيه أحد يسمعك، ودي أسمعك مثل ما سمعتني.

شكرًا على وجودك بحياتي يا بيلي. أحبك، وكل عام وإنت بخير يا علوشي.

عبّودي ♡`;
const chapters=['حكايتنا','١٩ سبب','رسايلك','أغانينا','اختبارنا','الكيكة','٢:٤١','من عبّودي'];
let ch=0,r=0,q=0,score=0,read=new Set(),seen=new Set(),blown=false;
const heading=(a,b)=>'<div class="over">'+a+'</div><h2 tabindex="-1">'+b+'</h2>';
function popup(title,msg){$('inside').innerHTML='<h3 id="mailTitle">'+title+'</h3><p class="letter">'+msg+'</p>';$('popup').showModal()}
function closeLetter(){
 const p=$('popup');if(p.classList.contains('exiting'))return;
 p.classList.add('exiting');setTimeout(()=>{p.close();p.classList.remove('exiting')},still?0:225)
}
$('close').onclick=closeLetter;
$('popup').oncancel=e=>{e.preventDefault();closeLetter()};
$('popup').onclick=e=>{if(e.target===$('popup')){let b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeLetter()}};

function quiz(){enter($('quiz'));let a=qs[q];$('quiz').innerHTML='<div class="qDots" aria-label="السؤال '+(q+1)+' من ٤">'+many(4,i=>'<i class="'+(i<=q?'filled':'')+'"></i>')+'</div><h3>'+a[0]+'</h3><div style="display:grid;gap:9px;margin:20px auto">'+many(a[1].length,i=>'<button class="choice" onclick="answer('+i+')">'+a[1][i]+'</button>')+'</div>'}
function answer(i){let a=qs[q],ok=i===a[2];score+=+ok;enter($('quiz'),'bloom');if(ok)present($('quiz'),27,.65,.35);$('quiz').innerHTML='<h3>'+(ok?'صح يا بيلي!':'كنت أقصد «'+a[1][a[2]]+'»')+'</h3><p class="noteText">'+a[3]+'</p><br>'+(q<3?'<button class="choice" onclick="q++;quiz()">السؤال اللي بعده</button>':'<p>جبت '+score+' من ٤، وهديّتك بكل الحالات سهرة على ذوقك. فورت نايت، ريزدنت إيفل ولا نتابع وينزداي؟</p><button class="choice" onclick="q=score=0;quiz()">نعيدها</button>')}

function download(){let u=URL.createObjectURL(new Blob(['\uFEFF'+longLetter],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='For-Ali.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)}

let m=0;
function drawMemory(i){
m=(i+memories.length)%memories.length;

$('memory').innerHTML='<div class="paper">'+illustrate(m)+'<h3>'+memories[m][0]+'</h3><p class="letter">'+memories[m][1]+'</p></div>';
enter($('memory').firstChild,'paper');
$('rail').innerHTML=many(memories.length,j=>'<button aria-label="'+memories[j][0]+'" class="'+(m===j?'at':'')+'" onclick="memory('+j+')" aria-pressed="'+(j===m)+'">✦</button>');
$('prevMem').hidden=m===0;$('nextMem').textContent=m===memories.length-1?'نرجع لأول ذكرى':'الذكرى اللي بعدها';
}
function reason(i){
r=i;seen.add(i);saveGarden();
$('rc').textContent=seen.size===19?'قطفت كل الورد يا بيلي ♡':arabic(seen.size)+' من ١٩ وردة';$('reason').textContent=reasons[r];enter($('reason'),'bloom');
[...$('garden').children].forEach((b,j)=>{b.className=(seen.has(j)?'seen ':'')+(j===r?'current':'');b.setAttribute('aria-pressed',String(j===r))});
$('more').textContent=seen.size<19?'وردة ثانية':(i===18?'نرجع لأول وردة':'الوردة اللي بعدها');
}
function blossom(i){let complete=seen.size===18&&!seen.has(i);reason(i);if(complete){present($('garden'),65,1.1);[...$('garden').children].forEach((el,j)=>tween(el,[{transform:'translateY(0)'},{transform:'translateY(-10px) scale(1.18)'},{transform:'none'}],560,j*55))}present($('garden').children[i],19,.45);if(seen.size===19)$('rc').textContent='قطفت كل الورد يا بيلي ♡'}
function mail(i){read.add(i);saveGarden();$('env'+i).textContent='✓';popup(letters[i][0],letters[i][1])}
function cake(){
const cream=many(13,i=>'<g transform="translate('+(42+i*23)+' '+(174+22*Math.sin(i*Math.PI/12))+')"><path d="M-13 3Q-20 -10 -4 -16L1 -25Q3 -19 11 -15Q20 -7 12 3Q0 10 -13 3" fill="url(#icing)"/><path d="M-8 1Q-13 -8 1 -20Q-3 -8 1 2" fill="#fffde6"/></g>');
const candles=[157,207].map((x,i)=>'<g transform="translate('+x+' 0)"><g class="candleDigit" style="--delay:'+(i?.65:.47)+'s"><text y="161" text-anchor="middle" font-family="Georgia" font-weight="bold" font-size="86" stroke="#8d502d" stroke-width="6" fill="#f1b45b">'+(i?9:1)+'</text><text y="157" text-anchor="middle" font-family="Georgia" font-weight="bold" font-size="86" stroke="#fff2b3" stroke-width="2" fill="url(#candleWax)">'+(i?9:1)+'</text><path d="M0 102V84" stroke="#654327" stroke-width="3"/></g><path class="smoke" d="M0 84 C-14 74 17 57 0 48 S-7 33 7 17"/>'+(blown?'':'<g class="ignite" style="--delay:'+(i?1.06:.58)+'s"><circle class="halo" cy="67" r="78" fill="url(#halo)"/><g transform="translate(0 85)"><g class="flame" style="animation-delay:-'+i*.21+'s"><path d="M0 0Q-21 -5 1 -47Q-1 -31 9 -20Q19 -4 0 0" fill="#ff9f32"/><path d="M0 0Q-14 -4 0 -29Q15 -2 0 0" fill="#fffbe1"/></g></g></g>')+'</g>').join('');
$('cake').innerHTML='<svg viewBox="0 0 360 342" aria-hidden="true"><defs><linearGradient id="candleWax" x2=".3" y2="1"><stop stop-color="#fff5a1"/><stop offset=".34" stop-color="#ffc35b"/><stop offset=".67" stop-color="#f3a139"/><stop offset=".94" stop-color="#ffeeb9"/></linearGradient><linearGradient id="frost"><stop stop-color="#35695a"/><stop offset=".25" stop-color="#89b592"/><stop offset=".72" stop-color="#75a984"/><stop offset="1" stop-color="#2a5847"/></linearGradient><linearGradient id="icing" x2=".4" y2="1"><stop stop-color="#fffce1"/><stop offset="1" stop-color="#dbb876"/></linearGradient><radialGradient id="halo"><stop stop-color="#ffe26c" stop-opacity=".58"/><stop offset="1" stop-color="#ffb600" stop-opacity="0"/></radialGradient></defs><ellipse cx="180" cy="295" rx="176" ry="36" fill="url(#foil)"/><ellipse cx="180" cy="290" rx="176" ry="34" fill="#ebd49f"/><ellipse cx="180" cy="288" rx="156" ry="29" fill="#ae8653"/><path d="M30 169H330V285C330 326 30 326 30 285Z" fill="url(#frost)"/><path d="M30 265C30 306 330 306 330 265V276C330 317 30 317 30 276Z" fill="url(#icing)"/><ellipse cx="180" cy="170" rx="150" ry="32" fill="#fff1c6"/><path d="M30 168C42 187 304 213 330 168V205Q325 214 321 204V195Q313 183 307 204V216Q300 235 293 215L291 205Q285 195 280 206Q277 220 272 214Q259 195 253 213V222Q247 242 240 220Q237 209 225 215Q214 226 201 216Q191 210 187 218Q182 230 174 218Q171 211 164 216Q153 224 142 217Q136 212 129 215Q120 220 119 228Q111 241 105 223L104 212Q98 203 92 209Q84 224 80 207Q75 197 69 205V216Q60 234 56 214V201Q51 192 47 199Q36 210 30 191Z" fill="url(#icing)"/><path d="M30 169 C54 207 306 207 330 169" fill="none" stroke="#fff2c8" stroke-width="8"/>'+candles+cream+'<text direction="ltr" text-anchor="middle" x="180" y="278" fill="#284d3e" font-family="Allura,cursive" font-size="72">Ali</text><text direction="ltr" text-anchor="middle" x="180" y="276" fill="#fff7d5" font-family="Allura,cursive" font-size="72">Ali</text><use href="#spray" transform="translate(131 278) rotate(6) scale(.54)"/><use href="#spray" transform="translate(229 278) rotate(174) scale(.54 -.54)"/><use href="#daisy" transform="translate(77 165) scale(.32)"/><use href="#bluebell" transform="translate(98 162) scale(.8)"/><use href="#daisy" transform="translate(281 160) scale(.34)"/><use href="#bluebell" transform="translate(260 167)"/></svg>';
}
function renderPage(n){
clearTimeout(openingTimer);opening=false;ch=n;
$('book').hidden=false;$('cover').hidden=true;$('cover').classList.remove('opening');document.body.classList.add('reading');
$('nav').innerHTML=chapters.map((t,i)=>'<button '+(i===n?'class="on" aria-current="page"':'')+' onclick="show('+i+')">'+t+'</button>').join('');
let p=$('page');p.querySelectorAll('audio,video').forEach(mediaEl=>mediaEl.pause());
if(n===0){
p.innerHTML=heading('Our little story','تتذكّر كيف بدينا؟')+'<div id="memory" aria-live="polite"></div><div id="rail" aria-label="الذكريات"></div><div class="controls"><button id="prevMem" onclick="memory(m-1)">السابقة</button><button id="nextMem" onclick="memory(m+1)"></button></div>';memory(m,true)
}
if(n===1){p.innerHTML=heading('A flower for every year','١٩ شي أحبّه فيك')+'<p class="small">اختار وردة من هالحديقة، كل وحدة فيها شي أحبّه فيك.</p><div id="garden">'+many(19,i=>'<button style="--turn:'+((i*37)%60-30)+'deg" aria-label="وردة '+(i+1)+'" onclick="blossom('+i+')"><svg viewBox="-53 -53 106 106" style="animation-delay:'+i*.035+'s"><use href="#lp" transform="rotate(44) translate(0 -26) scale(.68 .67)"/><use href="#lp" transform="rotate(70) translate(0 -26) scale(.6 .57)"/><use href="#daisy" transform="rotate('+i*34+')"/></svg></button>')+'</div><div id="rc" dir="auto" class="small"></div><p id="reason" aria-live="polite"></p><button class="choice" id="more" onclick="blossom(nextFlower())"></button>';reason(r)}
if(n===2)p.innerHTML=heading('Open when…','خلي هالرسايل عندك')+'<p>كل ما حسّيت بشي من هذول، افتح ظرفك.</p><div class="grid">'+letters.map((a,i)=>'<button class="post" onclick="mail('+i+')"><svg viewBox="0 0 160 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0L80 61L160 0M0 5L80 66L160 5" fill="none" stroke="#ae874b" stroke-width=".8"/><use href="#spray" transform="translate(82 57) rotate(-6) scale(.402)"/><use href="#spray" transform="translate(78 57) rotate(174) scale(.402)"/></svg><b id="env'+i+'">'+(read.has(i)?'✓':'♡')+'</b><span>'+a[0]+'</span></button>').join('')+'</div>';
if(n===3)p.innerHTML=heading('Billie Eilish','منّي لبيلي')+'<div class="album"><div><button class="record" id="disc" title="BIRDS OF A FEATHER" onclick="soundButton.click()" aria-label="تشغيل الأغنية"><span>For Ali</span></button><div class="nowPlaying">BIRDS OF A FEATHER</div><div class="player" dir="ltr"><button id="discPlay" onclick="soundButton.click()"></button><input id="seek" type="range" min="0" max="1000" value="0" aria-label="موقع التشغيل"><output id="timecode">0:00</output></div><p class="small" dir="rtl">هذي أغانيك العشر. اضغط عالاسم عشان تلاقيها على يوتيوب.</p></div><div>'+songs.map((s,i)=>'<a class="track" onclick="quiet()" target="_blank" rel="noreferrer" href="https://www.youtube.com/results?search_query='+encodeURIComponent('Billie Eilish '+s+' official audio')+'"><i>'+String(i+1).padStart(2,'0')+'</i><span>'+s+(i===0?'<small>هذي أنا أتذكّرك فيها</small>':i===5?'<small>وهذي إنت تتذكّرني فيها</small>':'')+'</span></a>').join('')+'</div></div>';
if(n===4){p.innerHTML=heading('You & me','نشوف ذاكرتك يا علّوش')+'<div id="quiz" aria-live="polite"></div>';q=score=0;quiz()}
if(n===5){
 p.innerHTML='<div id="concert"><div class="over" id="verse">Make a wish</div><h2 id="cakeTitle" tabindex="-1">صرت ١٩ يا بيلي!</h2><div id="cakeZone"><div id="orbit" aria-hidden="true">'+many(16,j=>'<i style="--a:'+j*22.5+'deg;--d:-'+(j%5*.53)+'s"></i>')+'</div><div id="cakeArt"><button id="cake" onclick="celebrate()"></button></div></div><div id="meterTrack"><span id="meter"></span></div><p id="wish" aria-live="polite"></p><p class="small" id="partyStatus" role="status"></p><button id="skip" onclick="finishParty()" hidden>تخطّي للنهاية</button><button id="again" onclick="playParty()" hidden>نعيد الاحتفال</button></div>';
 initCake()
}
if(n===6)p.innerHTML=heading('December 22 · 2:41 AM','دقيقتك من هالليل')+'<button class="birth" onclick="revealStars()" aria-label="افتح تذكار الساعة ٢:٤١"><span id="clock"  aria-hidden="true"><i style="--h:26%;--angle:80.5deg"></i><i style="--h:39%;--angle:246deg"></i><b></b></span><span class="reveal">المس الساعة وشوف سرّها <span>✦</span></span></button><div class="moontext"><p>يا علّوش، في تفصيلة صغيرة عنك أحبها. إنك انولدت الساعة ٢:٤١ بالليل. من بين كل دقايق اليوم، هذي الدقيقة اللي جاء فيها للدنيا الشخص اللي بعد سنين صار يناديني عبّودي.</p><p>ولو بيدي أختار وش نسوي بهالدقيقة، أبي أسمع ضحكتك. حتى لو اضطرّيت أقول لك جمعة مباركة بنص الأسبوع هههههههههه.</p></div><p class="over">Happy birthday, my wildflower ♡</p>';
if(n===7)p.innerHTML=heading('With love, Aboudi','الكلام اللي ودي أقوله لك')+'<div id="voice"></div><article id="last" class="paper"><div class="letter">'+longLetter.split('\n\n').map((t,j)=>'<p style="animation-delay:'+j*.14+'s">'+t+'</p>').join('')+'</div></article><div class="souvenirs"><button class="choice" onclick="download()">احفظ رسالتي كنص</button><button class="choice" onclick="revealStars()">تذكار ٢:٤١ ✦</button></div>';
if(n===3)initPlayer();
if(n===0||n===7)media.forEach(a=>{if((a.kind==='audio')!==(n===7))return;let el=document.createElement(a.kind);el.src=a.src;el.controls=true;el.preload='metadata';el.playsInline=true;el.onplay=()=>{quiet();document.querySelectorAll('#page audio,#page video').forEach(other=>{if(el!==other)other.pause()})};$(n===7?'voice':'page').append(el)});
$('next').textContent=n===7?'نرجع للغلاف':'نكمل · '+chapters[n+1];$('back').textContent=n===0?'الغلاف':'السابق';
scrollTo(0,0);p.querySelector('h2').focus({preventScroll:true})}
function goHome(){
clearTimeout(openingTimer);opening=false;$('cover').classList.remove('opening');$('page').querySelectorAll('audio,video').forEach(mediaEl=>mediaEl.pause());$('page').innerHTML='';$('book').hidden=true;$('cover').hidden=false;document.body.classList.remove('reading');scrollTo(0,0)}
$('next').onclick=()=>ch===7?home():show(ch+1);
$('back').onclick=()=>ch===0?home():show(ch-1);
$('home').onclick=home;


// Little keepsakes stay on this device. No personal text is stored.
const arabic=n=>String(n).replace(/\d/g,v=>'٠١٢٣٤٥٦٧٨٩'[+v]);
function saveGarden(){
 try{localStorage.setItem('wildflower.19',JSON.stringify({r,seen:[...seen],read:[...read]}))}catch{}
}
try{
 const s=JSON.parse(localStorage.getItem('wildflower.19'));
 if(s){for(const [arr,set,size] of [[s.seen,seen,19],[s.read,read,6]]) for(const n of arr||[])if(Number.isInteger(n)&&n>=0&&n<size)set.add(n);
 if(seen.has(s.r))r=s.r}
}catch{}
function nextFlower(){for(let j=1;j<=19;j++)if(!seen.has((r+j)%19))return (r+j)%19;return(r+1)%19}
function illustrate(i){
 const lines=[
 'M8 7H31Q36 7 36 12V21Q36 26 31 26H17L9 32V26Q4 26 4 21V12Q4 7 8 7M16 13H26M12 19H27M39 15H42Q45 15 45 18V30Q45 33 41 33V39L32 33H24',
 'M25 37V18M25 26Q-1 28 4 9Q24 10 25 26M25 21Q25 3 45 5Q44 21 25 21M24 26L12 16M25 21L38 10M12 37H38',
 'M25 36C-14 10 14-2 25 13C36-2 64 10 25 36ZM4 21H17L21 17L25 26L29 21H46',
 'M7 12Q7 5 14 5H35Q42 5 42 12V23Q42 30 35 30H29L19 37V30H14Q7 30 7 23ZM13 16Q16 10 19 16M30 16Q33 10 36 16M19 21Q24 28 30 21',
 'M19 4Q19 21 3 21Q19 21 19 37Q19 21 35 21Q19 21 19 4ZM39 1Q39 10 31 10Q39 10 39 18Q39 10 47 10Q39 10 39 1ZM39 26V36M34 31H44',
 'M5 36H45M8 36V20Q8 16 12 16H38Q42 16 42 20V36M8 24Q13 31 19 24Q25 31 31 24Q37 31 42 24M25 16V11M25 10Q19 8 25 2Q31 8 25 10'
 ];
 return '<div class="stamp" aria-hidden="true"><svg viewBox="0 0 50 41" width="42" height="36"><path d="'+lines[i]+'" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></svg></div>';
}
function updatePlayer(){
 let disc=$('disc');if(!disc)return;
 const playing=!song.paused&&!inShow;
 for(const el of [disc,$('discPlay')]){
 el.setAttribute('aria-pressed',String(playing));el.setAttribute('aria-label',playing?'وقّف الأغنية':'شغّل الأغنية');
 }
 $('discPlay').innerHTML=playing?'<i class="pause"></i>':'<i class="play"></i>';
 syncPlayer();
}
function syncPlayer(){
 if(!$('seek'))return;
 const s=Math.floor(song.currentTime||0);
 $('timecode').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 $('seek').value=song.duration?song.currentTime/song.duration*1000:0;
 $('seek').disabled=!song.duration;
 $('seek').setAttribute('aria-valuetext',$('timecode').textContent);
}
function initPlayer(){
 song.preload='metadata';$('seek').oninput=e=>{if(song.duration)song.currentTime=song.duration*(+e.target.value/1000)};
 updatePlayer()
}
song.addEventListener('timeupdate',syncPlayer);
song.addEventListener('loadedmetadata',syncPlayer);

// Draw the same composition for playback and the full-resolution postcard.
const keepsake=$('souvenir'),portrait=$('art'),art=portrait.getContext('2d');
const paths=[
 [[107,948],[154,831],[201,714],[248,831],[295,948]],[[134,881],[268,881]],
 [[388,714],[388,827],[388,948],[481,948],[575,948]],
 [[684,714],[807,714],[930,714]],[[807,827],[807,948]],[[684,948],[930,948]]
];
const strokes=[[0,1,2,3,4],[5,6],[7,8,9,10,11],[12,13,14],[13,15,16],[17,16,18]];
const dots=paths.flat();
const bg=new Image(); let cardFrame=0,cardId=0,cardUrl='',plate;
function glimmer(c,x,y,r){
 c.save();c.translate(x,y);c.fillStyle='#fffadd';c.shadowBlur=r*2.7;c.shadowColor='#ffc258';
 c.beginPath();c.moveTo(0,-r*1.3);
 c.quadraticCurveTo(1,-1,r,0);c.quadraticCurveTo(1,1,0,r*1.3);c.quadraticCurveTo(-1,1,-r,0);c.quadraticCurveTo(-1,-1,0,-r*1.3);c.fill();c.restore()
}
function landscape(){
 plate=document.createElement('canvas');plate.width=1080;plate.height=1920;
 const c=plate.getContext('2d');
 c.fillStyle='#052629';c.fillRect(0,0,1080,1920);
 if(bg.naturalWidth){
  const w=bg.naturalWidth*1920/bg.naturalHeight;
  c.drawImage(bg,-.145*(w-1080),0,w,1920)
 }
 const fade=c.createLinearGradient(0,0,0,1920);
 for(const [y,a] of [[0,.05],[.14,.1],[.32,.48],[.5,.23],[.67,.54],[.84,.31],[1,.08]])fade.addColorStop(y,'rgba(0,20,23,'+a+')');
 c.fillStyle=fade;c.fillRect(0,0,1080,1920);
 c.lineWidth=2;c.strokeStyle='#f8d58ebe';c.strokeRect(40,40,1000,1840);
 c.lineWidth=1;c.strokeRect(51,51,978,1818);
 for(const x of [51,1029])for(const y of [51,1869])glimmer(c,x,y,16);
 let seed=241;
 const random=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 for(let i=0;i<212;i++){
 const x=70+random()*940,y=60+random()*1560;
 if(y>680&&y<1000)continue;
 c.globalAlpha=.28+random()*.62;glimmer(c,x,y,random()**5*7+1.9)
 }
 c.globalAlpha=1;
 c.textAlign='center';c.fillStyle='#fbe3a8';c.font='40px Georgia,serif';
 c.fillText('2 2    ·    1 2    ·    2 0 2 6',540,146);
 c.font='104px Allura, cursive';c.fillText('Happy 19th',540,541);
 c.font='38px Georgia,serif';c.fillText('2 : 4 1    A M',540,1100);
 c.fillRect(253,1087,116,2);c.fillRect(711,1087,116,2);
 c.direction='rtl';c.fillStyle='#fff8df';c.shadowColor='#06201e';c.shadowBlur=18;
 c.font='bold 96px Ruqaa,serif';c.fillText('كل عام وإنت بخير يا علّوش',540,1310,892);
 c.font='500 46px Tajawal, sans-serif';c.fillText('أول عيد ميلاد إلي معك، وهذي هديّتي لك',540,1444,878);
 c.font='68px Ruqaa,serif';c.fillStyle='#ffd68c';c.fillText('من عبّودي',540,1590);
}
function cardScene(p){
 art.drawImage(plate,0,0);
 art.save();art.translate(21,0);art.lineWidth=3;art.strokeStyle='#ffeab2';art.shadowColor='#f5ac4b';art.shadowBlur=12;
 let i=0;
 for(const row of strokes)for(let j=1;j<row.length;j++){
 const [x,y]=dots[row[j-1]],[u,v]=dots[row[j]],f=Math.max(0,Math.min(1,p*15-i++));
 if(f){art.beginPath();art.moveTo(x,y);art.lineTo(x+(u-x)*f,y+(v-y)*f);art.stroke()}
 }
 for(let j=0;j<dots.length;j++){
 const [x,y]=dots[j],t=Math.min(1,Math.max(0,(p*1.55-.029*j)*2.7));
 if(!t)continue;
 const rest=Math.pow(1-t,3);
 art.globalAlpha=t;
 glimmer(art,x+rest*210*Math.sin(2.1*j),y-420*rest,(j%3?12:18)*(1+.7*Math.sin(t*Math.PI)));
 }
 art.restore()
}
async function revealStars(){
 if(!keepsake.open)keepsake.showModal();
 const id=++cardId;cancelAnimationFrame(cardFrame);
 const save=$('saveCard');save.removeAttribute('href');save.setAttribute('aria-disabled','true');save.textContent='لحظة…';
 if(!bg.src)bg.src=getComputedStyle($('land')).backgroundImage.match(/url\(["']?([^"')]+)/)[1];
 await Promise.allSettled([bg.decode(),document.fonts.load('bold 96px Ruqaa'),document.fonts.load('68px Ruqaa'),document.fonts.load('500 46px Tajawal'),document.fonts.load('104px Allura')]);
 if(id!==cardId)return;
 if(!plate)landscape();const start=performance.now();let lastPaint=0;
 function tick(now){
 if(id!==cardId)return;
 const p=still?1:Math.min(1,(now-start)/2800);
 if(p===1||now-lastPaint>39){cardScene(p);lastPaint=now}
 if(p<1){cardFrame=requestAnimationFrame(tick);return}
 try{portrait.toBlob(blob=>{
 if(id!==cardId||!blob)return;
 if(cardUrl)URL.revokeObjectURL(cardUrl);
 cardUrl=URL.createObjectURL(blob);save.href=cardUrl;save.removeAttribute('aria-disabled');save.textContent='احفظ التذكار كصورة'
 },'image/png')}catch{save.textContent='خذ لقطة شاشة للتذكار'}
 }
 tick(start)
}
$('dismiss').onclick=()=>keepsake.close();$('replay').onclick=revealStars;
keepsake.onclick=e=>{if(e.target===keepsake){const rect=keepsake.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)keepsake.close()}};
keepsake.onclose=()=>{++cardId;cancelAnimationFrame(cardFrame);plate=null};

