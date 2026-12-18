/* Musik & efek suara dibuat langsung dengan WebAudio (tanpa file audio). */
export function createAudio(set){
/* ============ audio: musik dangdut-gamelan koplo + sfx (WebAudio, tanpa file) ============ */
let AC,MB,SB,REV,NZ,nextT=0,step=0;
const hz=m=>440*2**((m-69)/12);
const NOTE={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const midi=n=>{const m=/^([A-G])(#?)(\d)$/.exec(n);return(+m[3]+1)*12+NOTE[m[1]]+(m[2]?1:0)};
const applyVol=()=>{if(!AC)return;MB.gain.setTargetAtTime(set.m,AC.currentTime,.05);SB.gain.setTargetAtTime(set.s,AC.currentTime,.05)};
function impulse(sec,decay){const n=AC.sampleRate*sec|0,b=AC.createBuffer(2,n,AC.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,decay)}return b}
const ac=()=>{
  if(!AC){try{
    AC=new(window.AudioContext||window.webkitAudioContext)();
    const comp=AC.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=4;comp.knee.value=12;
    const out=AC.createGain();out.gain.value=.9;comp.connect(out).connect(AC.destination);
    MB=AC.createGain();SB=AC.createGain();MB.connect(comp);SB.connect(comp);
    REV=AC.createConvolver();REV.buffer=impulse(1.6,2.8);const rg=AC.createGain();rg.gain.value=.32;REV.connect(rg).connect(MB);
    NZ=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const nd=NZ.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
    applyVol();nextT=AC.currentTime+.25;setInterval(sched,30);
  }catch{AC=null}}
  if(AC&&AC.state==='suspended')AC.resume();return AC};
document.addEventListener('visibilitychange',()=>{if(AC){document.hidden?AC.suspend():AC.resume()}});
/* sfx sederhana */
function tone(f,d=.15,type='sine',g=.2,when=0){
  if(!AC||set.s<=0)return;const t=AC.currentTime+when,o=AC.createOscillator(),n=AC.createGain();
  o.type=type;o.frequency.value=f;n.gain.setValueAtTime(.0001,t);n.gain.linearRampToValueAtTime(g,t+.008);n.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(n).connect(SB);o.start(t);o.stop(t+d+.05);
}
const sfx={click:()=>tone(720,.07,'triangle',.18),coin:()=>{tone(988,.1,'square',.07);tone(1319,.3,'square',.07,.09)},pick:()=>tone(520,.12,'triangle',.2),
  err:()=>{tone(180,.18,'sawtooth',.09);tone(140,.25,'sawtooth',.09,.12)},door:()=>{tone(784,.35,'sine',.14);tone(587,.5,'sine',.14,.18)},
  up:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.25,'triangle',.16,i*.09))};
/* instrumen musik */
function mnote(f,t,d,{type='triangle',g=.2,a=.01,lp=0,rev=0,vib=0}={}){
  const o=AC.createOscillator(),n=AC.createGain();o.type=type;o.frequency.value=f;let node=o;
  if(lp){const q=AC.createBiquadFilter();q.type='lowpass';q.frequency.value=lp;o.connect(q);node=q}
  n.gain.setValueAtTime(.0001,t);n.gain.linearRampToValueAtTime(g,t+a);n.gain.setValueAtTime(g,t+Math.max(a,d*.6));n.gain.exponentialRampToValueAtTime(.0001,t+d);
  node.connect(n);n.connect(MB);if(rev){const s=AC.createGain();s.gain.value=rev;n.connect(s).connect(REV)}
  if(vib){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=5.6;lg.gain.value=vib;l.connect(lg).connect(o.detune);l.start(t);l.stop(t+d+.1)}
  o.start(t);o.stop(t+d+.1);
}
function bell(f,t,g){[[1,1],[2.76,.5],[5.4,.25]].forEach(([r,a])=>mnote(f*r,t,1.1/r**.3,{type:'sine',g:g*a,a:.003,rev:.6}))}
function gong(t){[[1,1],[1.5,.4],[2.01,.35],[2.9,.2]].forEach(([r,a])=>mnote(65.4*r,t,3.2,{type:'sine',g:.3*a,a:.02,rev:.5}))}
function kendang(t,low,g=.5){
  if(low){const o=AC.createOscillator(),n=AC.createGain();o.frequency.setValueAtTime(190,t);o.frequency.exponentialRampToValueAtTime(70,t+.12);
    n.gain.setValueAtTime(g,t);n.gain.exponentialRampToValueAtTime(.001,t+.26);o.connect(n).connect(MB);o.start(t);o.stop(t+.3)}
  else{const s=AC.createBufferSource(),f=AC.createBiquadFilter(),n=AC.createGain();s.buffer=NZ;f.type='bandpass';f.frequency.value=2200;f.Q.value=1.6;
    n.gain.setValueAtTime(g,t);n.gain.exponentialRampToValueAtTime(.001,t+.09);s.connect(f).connect(n).connect(MB);s.start(t);s.stop(t+.12)}
}
const BPM=130,ST=60/BPM/2;
const ROOT=[45,50,52,45],CH=[[57,60,64],[57,62,65],[56,59,64],[57,60,64]];
const PH=[
 ['E5 - D5 C5 B4 - C5 D5','F5 - E5 D5 C5 - D5 E5','G#4 - B4 D5 E5 - D5 B4','A4 - - - . . E4 A4'],
 ['A5 - G#5 A5 E5 - C5 E5','F5 - A5 - D5 - F5 E5','E5 - G#5 - B5 - G#5 E5','A4 - C5 E5 A5 - - .']];
const MEL=PH.flatMap(ph=>ph.map(bar=>{const ev=Array(8).fill(null),tk=bar.split(' ');let last=-1;
  tk.forEach((x,i)=>{if(x==='-'){if(last>=0)ev[last][1]++}else if(x==='.')last=-1;else{ev[i]=[midi(x),1];last=i}});return ev}));
function playStep(s,t){
  const bar=(s>>3)%8,pos=s&7,ci=bar%4,r=ROOT[ci];
  if(pos===0&&ci===0&&bar===0)gong(t);
  if(pos===0||pos===3||pos===4)kendang(t,true,pos===0?.55:.38);
  if(pos===2||pos===6||pos===7)kendang(t,false,pos===7?.16:.26);
  if(pos===5)kendang(t,false,.1);
  if(pos===0||pos===3||pos===4||pos===6)mnote(hz(pos===4?r+7:pos===6?r+12:r),t,ST*1.6,{type:'triangle',g:.34,a:.005,lp:700});
  if(pos===2||pos===6)CH[ci].forEach(m=>mnote(hz(m),t,ST*.9,{type:'sawtooth',g:.035,a:.004,lp:1700}));
  if(pos===0||pos===4)bell(hz(CH[ci][pos?2:0]+24),t,.07);
  const m=MEL[bar][pos];if(m)mnote(hz(m[0]),t,ST*m[1]*.95,{type:'sine',g:.2,a:.05,lp:3200,rev:.3,vib:7});
}
function sched(){
  if(!AC)return;
  if(set.m<=0||AC.state!=='running'){nextT=Math.max(nextT,AC.currentTime+.05);return}
  while(nextT<AC.currentTime+.18){playStep(step,nextT);step++;nextT+=ST}
}


return{ac,sfx,applyVol};
}
