'use strict';

const CONFIG = {
  pin: '2026',
  recipientName: 'Aisyah Mudjahidah',

  diploma: {
    name: 'Aisyah Mudjahidah',
  },

  senderName: 'Seseorang yg bangga padamu',

  music: {
    file:   'semua-aku-dirayakan.mp3',
    title:  'Semua Aku Dirayakan — Nadin Amizah',
    volume: 45
  },

  letter: {
  ps: 'P.S. Boleh dibuka lagi kapan pun kaka butuh semangat.',
  paragraphs: [
    'Selamat atas kelulusan kaka!',
    'Hari ini bukan hanya tentang toga, ijazah, atau foto-foto yg akan disimpan bertahun-tahun. Hari ini adalah tentang semua hal yg sudah kaka lewati untuk sampai di titik ini.',
    'Tentang hari-hari ketika kaka lelah, tugas yg ga ada abisnya, kekhawatiran tentang masa depan, dan usaha-usaha kecil yg ga pernah diketahui orang lain.',
    'Terima kasih sudah bertahan sampai sejauh ini. Semoga kaka juga memberi diri kaka sendiri kesempatan untuk merasa bangga, karena perjalanan ini bukan sesuatu yg mudah.',
    'Setelah hari ini, mungkin akan ada banyak hal baru yg menunggu. Kaka mungkin belum tau semuanya akan berjalan seperti apa, dan itu gpp. Kaka ga harus punya jawabannya sekarang.',
    'Semoga langkah berikutnya membawa kaka bertemu dengan orang-orang baik, kesempatan yg tepat, pengalaman yg berharga, dan kebahagiaan yg belum pernah kaka bayangkan sebelumnya.',
    'Kalau suatu hari perjalanan terasa berat lagi, semoga kaka ingat bahwa kaka pernah melewati banyak hal dan berhasil sampai sejauh ini.',
    'Hari ini, rayakan diri kaka. Nikmati momen ini. Kaka pantas mendapatkan semua kebahagiaan hari ini.',
    'Selamat atas kelulusannya yaw, kak Ais. Semoga bab berikutnya menjadi cerita yg indah.'
  ]
  },
  wishes: [
    'Semoga keberanianmu selalu datang lebih cepat daripada ragumu.',
    'Semoga pintu-pintu baru terbuka di tempat yg tak pernah kaka duga.',
    'Semoga kaka selalu bertemu orang-orang yg membuatmu merasa dimengerti.',
    'Semoga hari-hari sulitmu pendek, dan kabar baikmu nyaring.',
    'Semoga rasa ingin tau yg membawamu sampai ke sini tak pernah hilang.',
    'Semoga setiap jalan memutar ternyata jalan pintas menuju hal yg lebih baik.',
    'Semoga kaka bisa beristirahat tanpa rasa bersalah, dan bermimpi tanpa batas.',
    'Semoga apa yg kaka kerjakan bermakna, dan maknamu menemukan tempat untuk berkarya.',
    'Semoga kebaikan yg kau tebarkan kembali padamu berlipat-lipat.',
    'Semoga saat menoleh ke belakang, kaka tersenyum — karena hari ini hanyalah awal.'
  ],
  celebrate: {
    capsPerThrow: 3,
    milestoneEvery: 5,
    words: ['SELAMAT!','HORE!','LULUS!','GEMILANG!','KEBANGGAAN!','KAKA LULUS!']
  }
};

const $  = (s,c=document)=>c.querySelector(s);
const $$ = (s,c=document)=>Array.from(c.querySelectorAll(s));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE    = matchMedia('(pointer: fine)').matches;
const hasGSAP = typeof window.gsap!=='undefined' && typeof window.ScrollTrigger!=='undefined';
if(hasGSAP) gsap.registerPlugin(ScrollTrigger);

const SPARK='<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2z"/></svg>';
function toast(msg){
  const el=document.createElement('div');
  el.className='toast'; el.innerHTML=SPARK+'<span>'+msg+'</span>';
  $('#toasts').appendChild(el);
  setTimeout(()=>el.classList.add('out'),2700);
  setTimeout(()=>el.remove(),3200);
}

let AC=null, soundOn=false, ambient=null, chimeTimer=null;
function ensureAC(){
  if(!AC){ try{ AC=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} }
  if(AC && AC.state==='suspended') AC.resume();
}
const PENTA=[523.25,587.33,659.25,783.99,880];
function playChime(freq){
  if(!soundOn||!AC) return;
  const f=freq||PENTA[(Math.random()*PENTA.length)|0];
  [f,f*2].forEach((ff,i)=>{
    const t=AC.currentTime+i*.02, o=AC.createOscillator(), g=AC.createGain();
    o.type='sine'; o.frequency.value=ff;
    g.gain.setValueAtTime(i?.03:.1,t);
    g.gain.exponentialRampToValueAtTime(.0001,t+2.2);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t+2.3);
  });
}
function playPop(){
  if(!soundOn||!AC) return;
  const t=AC.currentTime, o=AC.createOscillator(), g=AC.createGain();
  o.type='triangle'; o.frequency.setValueAtTime(520,t);
  o.frequency.exponentialRampToValueAtTime(110,t+.08);
  g.gain.setValueAtTime(.2,t); g.gain.exponentialRampToValueAtTime(.001,t+.1);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t+.11);
}
function playWhoosh(){
  if(!soundOn||!AC) return;
  const t=AC.currentTime, dur=.5;
  const buf=AC.createBuffer(1,AC.sampleRate*dur,AC.sampleRate), d=buf.getChannelData(0);
  for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
  const src=AC.createBufferSource(); src.buffer=buf;
  const bp=AC.createBiquadFilter(); bp.type='bandpass'; bp.Q.value=1.1;
  bp.frequency.setValueAtTime(200,t);
  bp.frequency.exponentialRampToValueAtTime(1500,t+dur*.55);
  bp.frequency.exponentialRampToValueAtTime(220,t+dur);
  const g=AC.createGain();
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(.14,t+dur*.3);
  g.gain.linearRampToValueAtTime(0,t+dur);
  src.connect(bp).connect(g).connect(AC.destination); src.start(t);
}
function playSparkle(){
  if(!soundOn||!AC) return;
  const t=AC.currentTime, o=AC.createOscillator(), g=AC.createGain();
  o.type='sine'; o.frequency.value=1568;
  g.gain.setValueAtTime(.05,t);
  g.gain.exponentialRampToValueAtTime(.0001,t+.5);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t+.55);
}
function startAmbient(){
  ensureAC(); if(!AC||ambient) return;
  const master=AC.createGain(); master.gain.value=0; master.connect(AC.destination);
  master.gain.linearRampToValueAtTime(.05,AC.currentTime+2.5);
  const lp=AC.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=640; lp.connect(master);
  const oscs=[110,164.81,220,329.63].map((f,i)=>{
    const o=AC.createOscillator(), g=AC.createGain();
    o.type=i<2?'sine':'triangle'; o.frequency.value=f; o.detune.value=Math.random()*10-5;
    g.gain.value=[.5,.35,.22,.12][i]; o.connect(g).connect(lp); o.start(); return o;
  });
  const lfo=AC.createOscillator(), lg=AC.createGain();
  lfo.frequency.value=.06; lg.gain.value=160;
  lfo.connect(lg).connect(lp.frequency); lfo.start(); oscs.push(lfo);
  ambient={master,oscs};
  (function loop(){ chimeTimer=setTimeout(()=>{ if(soundOn) playChime(); loop(); },7000+Math.random()*9000); })();
}
function stopAmbient(){
  if(!ambient) return;
  const {master,oscs}=ambient; ambient=null; clearTimeout(chimeTimer);
  try{
    master.gain.cancelScheduledValues(AC.currentTime);
    master.gain.setValueAtTime(master.gain.value,AC.currentTime);
    master.gain.linearRampToValueAtTime(0,AC.currentTime+.8);
  }catch(e){}
  setTimeout(()=>{ oscs.forEach(o=>{try{o.stop()}catch(e){}}); try{master.disconnect()}catch(e){} },900);
}

const MUSIC_FILE  = String(CONFIG.music.file||'').trim();
let activeMode=null, audioEl=null;
const musicDead={file:false,synth:false};

const chip=$('#musicChip');
function setChip(mode){
  if(!chip) return;
  if(!mode){ chip.hidden=true; return; }
  const L={file:'♪ MP3 — '+MUSIC_FILE, synth:'♪ Ambient — MP3 tidak tersedia'};
  chip.textContent=L[mode]||mode;
  chip.hidden=false;
}
function getAudio(){
  if(!audioEl){
    audioEl=new Audio();
    audioEl.preload='auto';
    audioEl.loop=true;
    audioEl.volume=clamp((CONFIG.music.volume??45)/100,0,1);
    audioEl.addEventListener('error',()=>{
      musicDead.file=true;
      if(soundOn && activeMode==='file'){
        toast('MP3 "'+MUSIC_FILE+'" tidak bisa dibaca. Cek: (1) file-nya ada, (2) namanya PERSIS seperti itu, (3) satu folder dengan file HTML ini.');
        startMusic();
      }
    });
    audioEl.src=MUSIC_FILE;
  }
  return audioEl;
}
if(MUSIC_FILE) getAudio();
function tryStartFile(){
  try{
    const p=getAudio().play();
    if(p && p.catch) p.catch(err=>{
      if(err && err.name==='AbortError') return;
      if(err && err.name==='NotAllowedError'){
        soundOn=false; activeMode=null; setChip(null);
        const b=$('#soundBtn'); b.classList.remove('on'); b.setAttribute('aria-pressed','false');
        toast('Browser memblokir suara. Ketuk tombol suara sekali lagi.');
        return;
      }
      musicDead.file=true;
      if(soundOn && activeMode==='file') startMusic();
    });
    return true;
  }catch(e){ musicDead.file=true; return false; }
}
function startMusic(){
  if(MUSIC_FILE && !musicDead.file){
    activeMode='file';
    setChip('file');
    tryStartFile();
  }else{
    activeMode='synth';
    setChip('synth');
    startAmbient();
  }
}
function stopMusic(){
  if(activeMode==='file' && audioEl){ audioEl.pause(); return; }
  stopAmbient();
}
 $('#soundBtn').addEventListener('click',()=>{
  soundOn=!soundOn; ensureAC();
  $('#soundBtn').classList.toggle('on',soundOn);
  $('#soundBtn').setAttribute('aria-pressed',String(soundOn));
  if(soundOn){
    startMusic(); playChime(659.25);
    toast('Memutar: '+CONFIG.music.title+' — file MP3 ♪');
  }else{
    stopMusic(); setChip(null);
    toast('Suara dimatikan.');
  }
});
window.addEventListener('pointerdown',ensureAC,{once:true});

const confetti=(()=>{
  const c=$('#confettiCanvas'), x=c.getContext('2d');
  let parts=[], sparks=[], rainT=0;
  const COLORS=['#E4C27A','#F2E8D2','#5B78B8','#C4744E','#FFFFFF','#9BB4E8'];
  function resize(){
    const d=Math.min(2,devicePixelRatio||1);
    c.width=innerWidth*d; c.height=innerHeight*d;
    c.style.width=innerWidth+'px'; c.style.height=innerHeight+'px';
    x.setTransform(d,0,0,d,0,0);
  }
  resize(); addEventListener('resize',resize);
  function spawn(px,py,vx,vy,life){
    if(parts.length>700) parts.splice(0,parts.length-700);
    parts.push({x:px,y:py,vx,vy,life,w:5+Math.random()*6,h:8+Math.random()*7,
      rot:Math.random()*6.28,vr:(Math.random()-.5)*14,ph:Math.random()*6.28,
      col:COLORS[(Math.random()*COLORS.length)|0]});
  }
  function burst(px,py,n){
    if(REDUCED) return;
    for(let i=0;i<n;i++){
      const a=-Math.PI/2+(Math.random()-.5)*2.6, s=300+Math.random()*620;
      spawn(px,py,Math.cos(a)*s,Math.sin(a)*s-120,2+Math.random()*1.4);
    }
  }
  function spark(px,py,n){
    if(REDUCED) return;
    for(let i=0;i<n;i++){
      const a=Math.random()*6.28, s=40+Math.random()*170;
      sparks.push({x:px,y:py,vx:Math.cos(a)*s,vy:Math.sin(a)*s-30,
        life:.6+Math.random()*.5,r:1.2+Math.random()*2.2,gold:Math.random()<.75});
    }
    if(sparks.length>240) sparks.splice(0,sparks.length-240);
  }
  function rain(sec){ rainT=sec; }
  function update(dt){
    x.clearRect(0,0,innerWidth,innerHeight);
    if(rainT>0){
      rainT-=dt;
      for(let i=0;i<6;i++) spawn(Math.random()*innerWidth,-16,(Math.random()-.5)*120,80+Math.random()*200,3.2+Math.random());
    }
    const drag=Math.exp(-dt*1.1);
    for(let i=parts.length-1;i>=0;i--){
      const p=parts[i];
      p.vy+=1350*dt; p.vx*=drag; p.vy*=drag;
      p.x+=p.vx*dt; p.y+=p.vy*dt; p.rot+=p.vr*dt; p.life-=dt;
      if(p.life<=0||p.y>innerHeight+40){ parts.splice(i,1); continue; }
      const sy=.25+.75*Math.abs(Math.sin(p.rot*1.7+p.ph));
      x.save(); x.globalAlpha=Math.min(1,p.life/.5);
      x.translate(p.x,p.y); x.rotate(p.rot); x.scale(1,sy);
      x.fillStyle=p.col; x.fillRect(-p.w/2,-p.h/2,p.w,p.h); x.restore();
    }
    for(let i=sparks.length-1;i>=0;i--){
      const s=sparks[i];
      s.life-=dt;
      if(s.life<=0){ sparks.splice(i,1); continue; }
      s.vy+=420*dt; s.vx*=.985;
      s.x+=s.vx*dt; s.y+=s.vy*dt;
      x.globalAlpha=Math.min(1,s.life*1.8);
      x.fillStyle=s.gold?'#F2D9A0':'#FFFFFF';
      x.beginPath();
      x.arc(s.x,s.y,s.r*(.4+.6*Math.min(1,s.life*2)),0,6.28);
      x.fill();
    }
    x.globalAlpha=1;
  }
  return {burst,rain,spark,update};
})();
if(!REDUCED){
  let lastT=performance.now();
  (function loop(t){ requestAnimationFrame(loop); confetti.update(Math.min(.05,(t-lastT)/1000||0)); lastT=t; })(lastT);
}

(()=>{
  const c=$('#starCanvas'); if(!c) return;
  const x=c.getContext('2d');
  let stars=[], meteors=[], W=0, H=0, mx=0, my=0, nextMeteor=4+Math.random()*6;
  function resize(){
    const d=Math.min(2,devicePixelRatio||1);
    W=innerWidth; H=innerHeight;
    c.width=W*d; c.height=H*d; c.style.width=W+'px'; c.style.height=H+'px';
    x.setTransform(d,0,0,d,0,0);
  }
  function seed(){
    stars=Array.from({length:Math.min(200,Math.round(W/7))},()=>({
      x:Math.random()*W, y:Math.random()*H, r:.4+Math.random()*1.3,
      tw:Math.random()*6.28, ts:.4+Math.random()*1.4, sp:.5+Math.random()*1.8,
      gold:Math.random()<.22
    }));
  }
  function spawnMeteor(){
    meteors.push({
      x:W*.15+Math.random()*W*.7, y:-20,
      vx:(Math.random()<.5?-1:1)*(320+Math.random()*260),
      vy:250+Math.random()*160, life:1
    });
  }
  resize(); seed();
  addEventListener('resize',()=>{resize();seed();});
  addEventListener('pointermove',e=>{ mx=e.clientX/W-.5; my=e.clientY/H-.5; },{passive:true});
  function draw(t,dt){
    x.clearRect(0,0,W,H);
    if(!REDUCED){
      nextMeteor-=dt;
      if(nextMeteor<=0){ spawnMeteor(); nextMeteor=7+Math.random()*9; }
      for(let i=meteors.length-1;i>=0;i--){
        const m=meteors[i];
        m.x+=m.vx*dt; m.y+=m.vy*dt; m.life-=dt*.85;
        if(m.life<=0||m.y>H+60){ meteors.splice(i,1); continue; }
        const tx=m.x-m.vx*.22, ty=m.y-m.vy*.22;
        const g2=x.createLinearGradient(m.x,m.y,tx,ty);
        g2.addColorStop(0,'rgba(246,236,206,'+(.9*m.life)+')');
        g2.addColorStop(1,'rgba(246,236,206,0)');
        x.strokeStyle=g2; x.lineWidth=2; x.lineCap='round';
        x.beginPath(); x.moveTo(m.x,m.y); x.lineTo(tx,ty); x.stroke();
      }
    }
    x.save(); x.translate(mx*18,my*12);
    for(const s of stars){
      const a=REDUCED?.5:.22+.55*Math.abs(Math.sin(t*.001*s.ts+s.tw));
      if(!REDUCED){ s.y+=s.sp*dt; if(s.y>H+4) s.y=-4; }
      x.globalAlpha=a; x.fillStyle=s.gold?'#E4C27A':'#DCE4FA';
      x.beginPath(); x.arc(s.x,s.y,s.r,0,6.28); x.fill();
    }
    x.restore(); x.globalAlpha=1;
  }
  if(REDUCED){ draw(0,0); }
  else{
    let prev=performance.now();
    (function loop(t){ requestAnimationFrame(loop); draw(t,Math.min(.05,(t-prev)/1000||0)); prev=t; })(prev);
  }
})();

let lenis=null;
if(window.Lenis && !REDUCED){
  document.documentElement.classList.add('lenis');
  lenis=new Lenis({lerp:.09});
  const raf=t=>{ lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  lenis.stop();
}
function lockScroll(v){
  document.body.classList.toggle('modal-open',v);
  if(lenis){ v?lenis.stop():lenis.start(); }
}
function scrollToEl(target){
  const el=typeof target==='string'?$(target):target;
  if(!el) return;
  if(lenis) lenis.scrollTo(el,{offset:-64,duration:1.5});
  else el.scrollIntoView({behavior:REDUCED?'auto':'smooth'});
}
 $$('.nav-link').forEach(a=>a.addEventListener('click',e=>{
  e.preventDefault(); scrollToEl(a.getAttribute('href'));
}));
 $$('[data-scroll]').forEach(b=>b.addEventListener('click',()=>{
  scrollToEl(b.dataset.scroll);
  if(b.id==='jumpLetterBtn' && letterOv.hidden && !letterBusy){
    setTimeout(()=>openLetterSequence(),1200);
  }
}));

const progressFill=$('#progressFill'), hudPercent=$('#hudPercent'),
      hudDepth=$('#hudDepth'), hudDot=$('#hudDot'),
      timelineEl=$('#timeline'), tlFill=$('#tlFill');
let targetP=0, displayP=-1, scrubTL=false;
function computeTarget(){
  const max=document.documentElement.scrollHeight-innerHeight;
  targetP = max>0 ? clamp((window.scrollY||0)/max,0,1) : 0;
}
function updateTimelineManual(){
  if(!timelineEl||!tlFill) return;
  const r=timelineEl.getBoundingClientRect();
  const p=clamp((innerHeight*.72-r.top)/r.height,0,1);
  tlFill.style.transform='scaleY('+p+')';
}
let scrollTick=false;
function onScrollProg(){
  scrollTick=false; computeTarget();
  if(!scrubTL) updateTimelineManual();
}
addEventListener('scroll',()=>{ if(!scrollTick){ scrollTick=true; requestAnimationFrame(onScrollProg); } },{passive:true});
addEventListener('resize',()=>{ computeTarget(); if(!scrubTL) updateTimelineManual(); });
(function hudLoop(){
  if(displayP<0) displayP=targetP;
  if(REDUCED) displayP=targetP;
  else{
    displayP+=(targetP-displayP)*.12;
    if(Math.abs(targetP-displayP)<.0004) displayP=targetP;
  }
  progressFill.style.transform='scaleX('+displayP+')';
  hudPercent.textContent=Math.round(displayP*100)+'%';
  hudDepth.textContent=Math.round(displayP*2026);
  hudDot.style.top=(displayP*100)+'%';
  if(displayP>=.995 && document.body.classList.contains('entered')) celebrateJourneyEnd();
  requestAnimationFrame(hudLoop);
})();

if(hasGSAP && !REDUCED){
  scrubTL=true;
  gsap.to('#tlFill',{scaleY:1,ease:'none',
    scrollTrigger:{trigger:'#timeline',start:'top 72%',end:'bottom 55%',scrub:true}});
  $$('[data-speed]').forEach(el=>{
    gsap.to(el,{yPercent:parseFloat(el.dataset.speed),ease:'none',
      scrollTrigger:{trigger:el.closest('section')||el,start:'top bottom',end:'bottom top',scrub:true}});
  });
  gsap.to('.hero-art',{yPercent:-14,ease:'none',
    scrollTrigger:{trigger:'#permukaan',start:'top top',end:'bottom top',scrub:true}});
}

const rvEls=$$('.rv');
if(REDUCED){
  rvEls.forEach(el=>el.classList.add('in'));
}else{
  const io=new IntersectionObserver(es=>{
    es.forEach(en=>{
      if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
    });
  },{threshold:.14,rootMargin:'0px 0px -6% 0px'});
  rvEls.forEach(el=>io.observe(el));
}

const navLinks=$$('.nav-link');
const navIO=new IntersectionObserver(es=>{
  es.forEach(en=>{
    if(en.isIntersecting)
      navLinks.forEach(l=>l.classList.toggle('is-active',l.getAttribute('href')==='#'+en.target.id));
  });
},{rootMargin:'-38% 0px -55% 0px'});
['permukaan','perjalanan','surat','perayaan'].forEach(id=>{
  const s=$('#'+id); if(s) navIO.observe(s);
});
addEventListener('scroll',()=>$('#topNav').classList.toggle('scrolled',scrollY>30),{passive:true});

const gate=$('#gate'), gateForm=$('#gateForm'),
      pinInput=$('#pinInput'), gateStatus=$('#gateStatus'), gateErr=$('#gateErr');
let unlocked=false;
if(FINE) pinInput.focus();
pinInput.addEventListener('input',()=>{
  pinInput.value=pinInput.value.replace(/\D/g,'');
  gateErr.textContent='';
  gate.classList.toggle('has-input',pinInput.value.length>0);
  gateStatus.textContent=pinInput.value.length?'Menahan napas…':'Menunggu kode rahasia…';
});
gateForm.addEventListener('submit',e=>{
  e.preventDefault();
  if(pinInput.value.trim()===String(CONFIG.pin)){
    gateStatus.textContent='Segelnya mulai terbuka…'; gateErr.textContent='';
    unlockGate();
  }else{
    gateErr.textContent='Kode rahasia belum tepat. Coba ingat-ingat tahun kelulusan kaka, ya.';
    gateStatus.textContent='Menunggu kode rahasia…';
    gateForm.classList.remove('shake'); void gateForm.offsetWidth; gateForm.classList.add('shake');
    pinInput.select();
  }
});
function unlockGate(){
  if(unlocked) return; unlocked=true;
  ensureAC();
  confetti.burst(innerWidth/2,innerHeight*.42,150); confetti.rain(1.6);
  if(soundOn){ playChime(783.99); setTimeout(()=>playChime(1046.5),180); }
  gate.classList.add('unlocked');
  gateStatus.textContent='Selamat datang…';
  setTimeout(()=>{
    gate.remove();
    document.body.classList.remove('locked');
    document.body.classList.add('entered');
    if(lenis) lenis.start();
    computeTarget();
    if(!REDUCED){
      setTimeout(()=>{ launchCap(innerWidth/2-46,innerHeight*.62,false);
                       launchCap(innerWidth/2+46,innerHeight*.62,false); },260);
    }
    setTimeout(()=>toast('Selamat datang! Gulir pelan — setiap bab menyimpan kejutan. ✦'),700);
    setTimeout(showMoonHint,2400);
  },REDUCED?120:950);
}

const CAP_SVG=`<svg viewBox="0 0 120 120" width="100%" aria-hidden="true">
  <path d="M60 14 L112 38 L60 62 L8 38 Z" fill="#E4C27A"/>
  <path d="M34 50 V68 C34 79 46 87 60 87 C74 87 86 79 86 68 V50" fill="none" stroke="#E4C27A" stroke-width="5" stroke-linecap="round"/>
  <line x1="105" y1="40" x2="105" y2="72" stroke="#C89B4B" stroke-width="3"/>
  <circle cx="105" cy="77" r="5.5" fill="#C89B4B"/>
  <path d="M105 82 C 99 96, 118 100, 110 116" fill="none" stroke="#C89B4B" stroke-width="3" stroke-linecap="round"/>
</svg>`;
let capCount=0, lastWord='';
function showWord(txt){
  const el=$('#burstWord');
  if(!el) return;
  el.innerHTML='';
  [...txt].forEach((ch,i)=>{
    const s=document.createElement('span');
    s.className='ch'; s.style.setProperty('--i',i);
    s.textContent=ch===' '?'\u00A0':ch;
    el.appendChild(s);
  });
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
}
function pickWord(){
  const ws=CONFIG.celebrate.words;
  let w; do{ w=ws[(Math.random()*ws.length)|0]; }while(w===lastWord&&ws.length>1);
  lastWord=w; return w;
}
function updateCapCount(){
  const b=$('#capCount'); if(!b) return;
  b.textContent=capCount;
  b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
}
function onCapPeak(px,py,primary){
  confetti.burst(px,py,primary?130:80);
  confetti.spark(px,py,primary?26:12);
  playPop();
  if(!primary) return;
  capCount++; updateCapCount();
  if(capCount%CONFIG.celebrate.milestoneEvery===0){
    showWord('MOMEN EMAS');
    confetti.rain(2.4);
    if(soundOn) [783.99,987.77,1174.66].forEach((f,i)=>setTimeout(()=>playChime(f),i*150));
    toast('Momen emas! '+CONFIG.celebrate.milestoneEvery+' toga terlempar — kaka memang bintang hari ini. ✦');
  }else{
    showWord(pickWord());
  }
}
function launchCap(x,y,primary){
  const layer=$('#capLayer');
  if(!layer||REDUCED) return;
  const el=document.createElement('div');
  el.className='thrown-cap';
  el.innerHTML=CAP_SVG;
  layer.appendChild(el);
  const drift=(Math.random()*2-1)*130;
  const spin=(Math.random()<.5?-1:1)*(520+Math.random()*280);
  const upT=.78+Math.random()*.14, fallT=1.15;
  const H=Math.max(140,Math.min(innerHeight*.44,y-70));
  const X=x+drift;
  const t0=performance.now();
  let peaked=false;
  function frame(now){
    const t=(now-t0)/1000;
    let py, sc=1, al=1;
    if(t<=upT){
      const p=t/upT, e=1-Math.pow(1-p,3);
      py=y-H*e;
      sc=1-.18*e;
    }else{
      if(!peaked){ peaked=true; onCapPeak(X,y-H,primary); }
      const ft=t-upT;
      py=(y-H)+140*ft+1300*ft*ft;
      const fadeStart=fallT*.55;
      al=ft<fadeStart?1:Math.max(0,1-(ft-fadeStart)/(fallT-fadeStart));
      sc=.82+.3*Math.min(1,ft/fallT);
      if(ft>=fallT){ el.remove(); return; }
    }
    el.style.transform=`translate(${X}px,${py}px) rotate(${(spin*t).toFixed(1)}deg) scale(${sc.toFixed(3)})`;
    el.style.opacity=al;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
function throwCaps(){
  ensureAC();
  const star=$('#wishStar');
  let x0=innerWidth/2, y0=innerHeight*.6;
  if(star){ const r=star.getBoundingClientRect(); x0=r.left+r.width/2; y0=r.top+r.height/2; }
  if(REDUCED){
    capCount++; updateCapCount(); showWord('SELAMAT!');
    if(soundOn) playChime(783.99);
    return;
  }
  playWhoosh();
  const n=CONFIG.celebrate.capsPerThrow;
  for(let i=0;i<n;i++){
    const primary=(i===0);
    setTimeout(()=>launchCap(x0+(i-(n-1)/2)*44, y0, primary), i*140);
  }
}

let journeyCelebrated=false;
function celebrateJourneyEnd(){
  if(journeyCelebrated) return;
  journeyCelebrated=true;
  showWord('SAMPAI DI UJUNG');
  if(!REDUCED){
    confetti.rain(2.2);
    confetti.burst(innerWidth/2,innerHeight*.5,90);
    setTimeout(()=>{
      launchCap(innerWidth/2-40,innerHeight*.55,false);
      launchCap(innerWidth/2+40,innerHeight*.55,false);
    },250);
  }
  if(soundOn){ playChime(659.25); setTimeout(()=>playChime(880),200); }
  setTimeout(()=>toast('100% — kaka menemukan semua yg kusimpan di sini. Terima kasih sudah sampai sejauh ini.'),600);
}

const dipBtn=$('#diplomaBtn');
if(dipBtn){
  dipBtn.addEventListener('click',()=>{
    ensureAC();
    const open=dipBtn.classList.toggle('open');
    dipBtn.setAttribute('aria-expanded',String(open));
    if(open){
      const r=dipBtn.getBoundingClientRect();
      const cx=clamp(r.left+r.width/2,40,innerWidth-40), cy=Math.max(80,r.top);
      confetti.burst(cx,cy,45);
      confetti.spark(cx,cy,18);
      if(soundOn) playChime(659.25);
      if(!dipBtn.dataset.toasted){
        dipBtn.dataset.toasted='1';
        toast('Gulungannya terbuka: CUMLAUDE — dengan segala penghargaan! ✦');
      }
    }else{
      if(soundOn) playPop();
    }
  });
}

 $('#lpName').textContent=CONFIG.recipientName||'mu';
 $('#lpPs').textContent=CONFIG.letter.ps||'';
if(!CONFIG.letter.ps) $('#lpPs').hidden=true;
const lpFrom=$('#lpFrom');
if(CONFIG.senderName){ lpFrom.hidden=false; lpFrom.textContent='— '+CONFIG.senderName; }
 $('#dName').textContent=CONFIG.diploma.name||CONFIG.recipientName;

CONFIG.letter.paragraphs.forEach((p,i)=>{
  const el=document.createElement('p');
  if(i===0) el.className='lp-lead';
  el.style.setProperty('--i',i);
  el.textContent=p;
  $('#lpBody').appendChild(el);
});

const scene=$('#bottleScene'), letterOv=$('#letterOverlay'), lpPaper=$('#lpPaper');
let letterBusy=false, letterOpened=false, letterTrigger=null;
function playBottleAnim(done){
  if(REDUCED){ done(); return; }
  if(hasGSAP){
    gsap.set(['#bottleBtn','#cork','#roll'],{clearProps:'all'});
    gsap.timeline()
      .to('#bottleBtn',{rotation:-4,duration:.28,ease:'power2.inOut'})
      .to('#bottleBtn',{rotation:3.5,duration:.42,ease:'sine.inOut'})
      .to('#bottleBtn',{rotation:-2.2,duration:.38,ease:'sine.inOut'})
      .add(()=>{ if(soundOn) playPop(); },'-=0.15')
      .to('#cork',{y:-140,rotation:26,opacity:0,duration:.75,ease:'power2.out'},'-=0.1')
      .to('#roll',{y:-190,scale:1.5,opacity:0,duration:.9,ease:'power1.in'},'-=0.25')
      .to('#bottleBtn',{y:-12,duration:.3,ease:'sine.out'},'-=0.4')
      .add(()=>done());
    return;
  }
  scene.classList.add('opening');
  setTimeout(()=>{ if(soundOn) playPop(); },700);
  setTimeout(done,1600);
}
function resetBottle(){
  if(hasGSAP && !REDUCED) gsap.set(['#bottleBtn','#cork','#roll'],{clearProps:'all'});
  scene.classList.remove('opening');
}
function openLetterSequence(){
  if(letterBusy || !letterOv.hidden) return;
  letterBusy=true;
  playBottleAnim(()=>{
    letterOv.hidden=false;
    lpPaper.scrollTop=0;
    requestAnimationFrame(()=>{ letterOv.classList.add('show'); $('#letterCloseBtn').focus(); });
    lockScroll(true);
    letterOpened=true;
    $('#reopenBtn').hidden=false;
    $('#bottleTap').textContent='Surat ini milikmu.';
    confetti.burst(innerWidth/2,innerHeight*.3,70);
    if(soundOn) playChime(523.25);
    setTimeout(()=>toast('Surat ditemukan. Gulir dengan roda mouse untuk membaca seluruhnya.'),400);
    setTimeout(()=>{ letterBusy=false; },800);
  });
}
function closeLetter(){
  letterOv.classList.remove('show'); lockScroll(false);
  setTimeout(()=>{
    letterOv.hidden=true;
    resetBottle();
    $('#bottleTap').textContent='Botol bisa dibuka lagi kapan pun kaka mau.';
    if(letterTrigger) letterTrigger.focus();
  },REDUCED?0:430);
}
 $('#bottleBtn').addEventListener('click',e=>{ letterTrigger=e.currentTarget; openLetterSequence(); });
 $('#reopenBtn').addEventListener('click',e=>{ letterTrigger=e.currentTarget; openLetterSequence(); });
 $('#letterCloseBtn').addEventListener('click',closeLetter);
letterOv.addEventListener('click',e=>{ if(e.target===letterOv) closeLetter(); });

if(FINE && !REDUCED){
  const tilt=$('#bottleTilt');
  let tx=0,ty=0,cx=0,cy=0;
  $('#surat').addEventListener('pointermove',e=>{
    const r=tilt.getBoundingClientRect();
    tx=clamp(((e.clientX-(r.left+r.width/2))/innerWidth)*16,-9,9);
    ty=clamp(((e.clientY-(r.top+r.height/2))/innerHeight)*12,-7,7);
  },{passive:true});
  (function loop(){
    cx+=(tx-cx)*.06; cy+=(ty-cy)*.06;
    tilt.style.transform=`rotate(${(cx*.4).toFixed(2)}deg) translate(${cx.toFixed(1)}px,${(-cy).toFixed(1)}px)`;
    requestAnimationFrame(loop);
  })();
}

const THEMES=[
  {cls:'',                label:'Gading Klasik'},
  {cls:'theme-moonlight', label:'Cahaya Bulan'},
  {cls:'theme-dawn',      label:'Fajar Rosé'}
];
let themeIdx=0;
const moonBtn=$('#moonBtn'), moonHint=$('#moonHint');
function showMoonHint(){
  if(!moonHint || moonBtn.dataset.used) return;
  moonHint.classList.add('show');
  setTimeout(()=>moonHint.classList.remove('show'), 8000);
}
if(moonBtn && lpPaper){
  moonBtn.addEventListener('click',()=>{
    ensureAC();
    moonBtn.dataset.used='1';
    if(moonHint) moonHint.classList.remove('show');
    themeIdx=(themeIdx+1)%THEMES.length;
    const t=THEMES[themeIdx];
    letterOv.classList.remove('theme-moonlight','theme-dawn');
    if(t.cls) letterOv.classList.add(t.cls);
    moonBtn.classList.toggle('is-sun', t.cls==='theme-dawn');
    lpPaper.classList.remove('theme-flash'); void lpPaper.offsetWidth; lpPaper.classList.add('theme-flash');
    moonBtn.classList.remove('moon-pulse'); void moonBtn.offsetWidth; moonBtn.classList.add('moon-pulse');
    const r=moonBtn.getBoundingClientRect();
    confetti.spark(r.left+r.width/2,r.top+r.height/2,20);
    if(soundOn) playChime();
    toast('Nuansa surat: '+t.label+(t.cls==='theme-dawn'?' — bulan berubah menjadi matahari fajar ☀':'')+' ✦');
  });
  moonBtn.addEventListener('animationend',()=>moonBtn.classList.remove('moon-pulse'));
}

const wishText=$('#wishText');
function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=(Math.random()*(i+1))|0; [a[i],a[j]]=[a[j],a[i]]; } return a; }
let wishOrder=shuffle([...CONFIG.wishes.keys()]), wishPtr=0;
function nextWish(quiet){
  if(wishPtr>=wishOrder.length){ wishOrder=shuffle(wishOrder); wishPtr=0; }
  wishText.textContent=CONFIG.wishes[wishOrder[wishPtr++]];
  wishText.classList.remove('swap'); void wishText.offsetWidth; wishText.classList.add('swap');
  if(!quiet){
    const star=$('#wishStar');
    if(star){
      const r=star.getBoundingClientRect();
      confetti.burst(r.left+r.width/2,r.top+r.height/2,60);
    }
    if(soundOn) playChime();
  }
}
 $('#wishBtn').addEventListener('click',()=>{ nextWish(true); throwCaps(); });
 $('#floatBackBtn').addEventListener('click',()=>scrollToEl('#permukaan'));
const wishIO=new IntersectionObserver(es=>{
  es.forEach(en=>{ if(en.isIntersecting){ wishIO.disconnect(); nextWish(true); } });
},{threshold:.4});
wishIO.observe($('#perayaan'));

(()=>{
  const wrap=$('#wishStarWrap'), ringA=$('#ringA'), ringB=$('#ringB');
  if(!wrap||!ringA||!ringB) return;
  let angA=0, angB=180;
  let spA=.16, spB=-.26;
  let boost=0;
  let clicks=0, added=0;
  const MAX_PER_RING=24;
  let ringFlip=false;
  function addOrbitStar(){
    const ring = (ringFlip=!ringFlip) ? ringA : ringB;
    const s=document.createElement('span');
    s.className='con-orb';
    const a=Math.random()*Math.PI*2;
    const r=16+Math.random()*30;
    s.style.left=(50+Math.cos(a)*r).toFixed(2)+'%';
    s.style.top =(50+Math.sin(a)*r).toFixed(2)+'%';
    const size=(5+Math.random()*6).toFixed(1);
    s.style.width=size+'px'; s.style.height=size+'px';
    const tw=(2.2+Math.random()*2.4).toFixed(2);
    s.style.animation=`orbPop .45s var(--ease) both, orbTw ${tw}s ease-in-out .45s infinite`;
    ring.appendChild(s);
    added++;
    const orbs=ring.querySelectorAll('.con-orb');
    if(orbs.length>MAX_PER_RING) orbs[0].remove();
  }
  if(!REDUCED){
    (function conLoop(){
      angA+=spA+boost;
      angB+=spB-boost;
      boost*=.965;
      ringA.style.transform=`rotate(${angA.toFixed(2)}deg)`;
      ringB.style.transform=`rotate(${angB.toFixed(2)}deg)`;
      requestAnimationFrame(conLoop);
    })();
  }
  wrap.addEventListener('click',()=>{
    ensureAC();
    addOrbitStar();
    boost=Math.min(boost+1.4,7);
    spA=Math.min(spA+.03,.8);
    spB=Math.max(spB-.05,-1.2);
    const r=wrap.getBoundingClientRect();
    confetti.spark(r.left+r.width/2,r.top+r.height/2,12);
    if(soundOn) playChime();
    clicks++;
    if(clicks%5===0){
      if(!REDUCED) confetti.burst(r.left+r.width/2,r.top+r.height/2,36);
      toast('Rasimu makin hidup — '+added+' bintang kini mengorbit bersamamu. ✦');
    }
  });
})();

const heroCap=$('#heroCapBtn');
if(heroCap){
  let heroToasted=false;
  heroCap.addEventListener('click',()=>{
    ensureAC();
    heroCap.classList.remove('spin'); void heroCap.offsetWidth; heroCap.classList.add('spin');
    const r=heroCap.getBoundingClientRect();
    confetti.burst(r.left+r.width/2,r.top+r.height/2,55);
    confetti.spark(r.left+r.width/2,r.top+r.height/2,16);
    if(soundOn) playPop();
    if(!heroToasted){
      heroToasted=true;
      toast('Topinya ikut senang! Coba juga tombol "Ayo Rayakan" di bagian Perayaan. ✦');
    }
  });
  heroCap.addEventListener('animationend',e=>{
    if(e.animationName==='capSpin') heroCap.classList.remove('spin');
  });
}

addEventListener('pointerdown',e=>{
  if(e.button!==undefined && e.button!==0) return;
  if(e.target.closest('button,a,input,select,textarea,label,.overlay,#topNav,#depthHud,#gate')) return;
  if(document.body.classList.contains('modal-open')||document.body.classList.contains('locked')) return;
  confetti.spark(e.clientX,e.clientY,14);
  if(soundOn && Math.random()<.6) playSparkle();
});

if(FINE && !REDUCED){
  let lastSpark=0;
  addEventListener('pointermove',e=>{
    const n=performance.now();
    if(n-lastSpark<48) return;
    lastSpark=n;
    if(document.body.classList.contains('modal-open')) return;
    confetti.spark(e.clientX+(Math.random()*10-5), e.clientY+(Math.random()*10-5), 1);
  },{passive:true});
}

if(FINE && !REDUCED){
  $$('.btn').forEach(b=>{
    b.addEventListener('pointermove',e=>{
      const r=b.getBoundingClientRect();
      const dx=(e.clientX-(r.left+r.width/2))/r.width;
      const dy=(e.clientY-(r.top+r.height/2))/r.height;
      b.style.setProperty('--mx',(dx*8).toFixed(1)+'px');
      b.style.setProperty('--my',(dy*6).toFixed(1)+'px');
    });
    b.addEventListener('pointerleave',()=>{
      b.style.setProperty('--mx','0px');
      b.style.setProperty('--my','0px');
    });
  });
}

if(FINE && !REDUCED){
  const halo=$('#cursorHalo');
  let hx=innerWidth/2, hy=innerHeight/2, tx=hx, ty=hy, shown=false;
  addEventListener('pointermove',e=>{
    tx=e.clientX; ty=e.clientY;
    if(!shown){ shown=true; halo.classList.add('visible'); }
  },{passive:true});
  (function loop(){
    hx+=(tx-hx)*.12; hy+=(ty-hy)*.12;
    halo.style.transform=`translate(${(hx-17).toFixed(1)}px,${(hy-17).toFixed(1)}px)`;
    requestAnimationFrame(loop);
  })();
}

const BASE_TITLE=document.title;
document.addEventListener('visibilitychange',()=>{
  document.title = document.hidden ? 'Ada yg menunggumu kembali…' : BASE_TITLE;
});

function trapTab(container,e){
  const els=Array.from(container.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])'))
    .filter(el=>!el.disabled && el.getClientRects().length>0);
  if(!els.length) return;
  e.preventDefault();
  const i=els.indexOf(document.activeElement);
  let n;
  if(e.shiftKey){ n = i<=0 ? els.length-1 : i-1; }
  else{ n = (i===-1||i===els.length-1) ? 0 : i+1; }
  els[n].focus();
}

addEventListener('keydown',e=>{
  if(!letterOv.hidden){
    if(e.key==='Escape') closeLetter();
    else if(e.key==='ArrowDown'){ e.preventDefault(); lpPaper.scrollBy({top:90,behavior:'auto'}); }
    else if(e.key==='ArrowUp'){ e.preventDefault(); lpPaper.scrollBy({top:-90,behavior:'auto'}); }
    else if(e.key==='Tab') trapTab(letterOv,e);
  }
});

computeTarget();
setTimeout(()=>toast('Psst — bulan di bagian surat bisa diketuk, dan rasi di Perayaan juga. ✦'),1500);
