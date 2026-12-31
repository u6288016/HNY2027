const target = new Date('2027-01-01T00:00:00+07:00').getTime();
const countdown = document.querySelector('#countdown');
const labels = ['วัน','ชั่วโมง','นาที','วินาที'];
countdown.innerHTML = labels.map(label => '<div class="unit"><b>00</b><small>'+label+'</small></div>').join('');
function tick() {
  let seconds = Math.max(0, Math.ceil((target-Date.now())/1000));
  const values = [Math.floor(seconds/86400), Math.floor(seconds/3600)%24, Math.floor(seconds/60)%60, seconds%60];
  countdown.querySelectorAll('b').forEach((el,i)=>el.textContent=String(values[i]).padStart(2,'0'));
  document.querySelector('#status').textContent = seconds ? 'นับถอยหลังสู่ปีใหม่ · เวลาไทย' : '🎉 สวัสดีปีใหม่ 2027!';
}
tick(); setInterval(tick,1000);
const canvas = document.querySelector('#sky'), ctx = canvas.getContext('2d');
let width, height, particles=[], stars=[], sound=false, audioContext;
function resize(){
 width=innerWidth; height=innerHeight;
 const dpr=Math.min(devicePixelRatio||1,2);
 canvas.width=width*dpr; canvas.height=height*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
 stars=Array.from({length:Math.floor(width*height/9000)},()=>({x:Math.random()*width,y:Math.random()*height,r:Math.random()*1.3+.3,p:Math.random()*6}));
}
addEventListener('resize',resize); resize();
function popSound(){
 if(!sound || !audioContext) return;
 const n=Math.floor(audioContext.sampleRate*.24), buffer=audioContext.createBuffer(1,n,audioContext.sampleRate), data=buffer.getChannelData(0);
 for(let i=0;i<n;i++) data[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);
 const src=audioContext.createBufferSource(), gain=audioContext.createGain();
 src.buffer=buffer; gain.gain.value=.12; src.connect(gain); gain.connect(audioContext.destination); src.start();
}
function burst(x,y){
 const hue=Math.random()*360;
 for(let i=0;i<85;i++){
  const a=Math.random()*Math.PI*2, speed=1+Math.random()*4;
  particles.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:1,h:(hue+Math.random()*45)%360});
 }
 popSound();
}
function celebrate(){
 for(let i=0;i<5;i++) setTimeout(()=>burst(width*(.15+Math.random()*.7),height*(.12+Math.random()*.42)),i*230);
}
document.querySelector('#celebrate').addEventListener('click',celebrate);
document.addEventListener('pointerdown',e=>{if(!e.target.closest('button,input,textarea,form,.panel')) burst(e.clientX,e.clientY)});
document.querySelector('#sound').addEventListener('click',async()=>{
 if(!audioContext) audioContext=new AudioContext();
 if(audioContext.state==='suspended') await audioContext.resume();
 sound=!sound; document.querySelector('#sound').textContent=sound?'♫ เสียงเปิด':'♫ เสียงปิด';
 if(sound) popSound();
});
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let last=0;
function draw(t){
 const dt=last?Math.min((t-last)/16.67,3):1; last=t;
 ctx.clearRect(0,0,width,height);
 stars.forEach(s=>{ctx.fillStyle='rgba(255,229,176,'+(reduced?.45:.4+.25*Math.sin(t/900+s.p))+')';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill()});
 particles=particles.filter(p=>p.life>0);
 particles.forEach(p=>{
  const ox=p.x,oy=p.y; p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.pow(.985,dt);p.vy+=.035*dt;p.life-=.012*dt;
  ctx.strokeStyle='hsla('+p.h+',95%,72%,'+Math.max(0,p.life)+')';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(p.x,p.y);ctx.stroke();
 });
 requestAnimationFrame(draw);
}
requestAnimationFrame(draw);

const greetings = [
 'ขอให้ปี 2027 เป็นปีที่เต็มไปด้วยความสุข สุขภาพแข็งแรง และรอยยิ้มของทุกคนในครอบครัว',
 'ขอให้ทุกวันมีเรื่องดี ๆ ให้ยิ้ม มีคนที่รักอยู่ข้างกัน และมีความสุขกับทุกช่วงเวลานะ',
 'ขอให้ปีใหม่นี้การงานราบรื่น การเงินมั่นคง สุขภาพดี และสมหวังในสิ่งที่ตั้งใจ',
 'ขอบคุณที่มีกันและกัน ขอให้ครอบครัวของเราอบอุ่นและรักกันแบบนี้ตลอดไป'
];
let greetingIndex=0;
document.querySelector('#next').addEventListener('click',()=>{
 greetingIndex=(greetingIndex+1)%greetings.length;
 document.querySelector('#wishText').textContent=greetings[greetingIndex];
 celebrate();
});
let wasNewYear = Date.now() >= target;
setInterval(()=>{
 const isNewYear = Date.now() >= target;
 if(isNewYear && !wasNewYear && !reduced) celebrate();
 wasNewYear = isNewYear;
},250);
if(!reduced) setInterval(()=>{ if(Date.now() >= target) burst(width*(.1+Math.random()*.8),height*(.08+Math.random()*.42)); },1100);

