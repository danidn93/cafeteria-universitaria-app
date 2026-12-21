import type { Recap } from './recap2026Data';
const ART='/assets/recap/recap-2026-art.webp';

export async function createRecapPoster(data:Recap,name:string):Promise<File> {
  await document.fonts.ready;
  const canvas=document.createElement('canvas');
  canvas.width=1080; canvas.height=1920;
  const g=canvas.getContext('2d'); if(!g) throw new Error('No se pudo crear la imagen.');
  const img=new Image(); img.src=ART;
  await img.decode().catch(()=>undefined);
  const gradient=g.createLinearGradient(0,0,1080,1920);
  gradient.addColorStop(0,'#002e45'); gradient.addColorStop(.65,'#061a25'); gradient.addColorStop(1,'#152d3a');
  g.fillStyle=gradient;g.fillRect(0,0,1080,1920);
  g.fillStyle='#ff6900';g.fillRect(0,0,1080,22);g.fillRect(0,1898,1080,22);
  g.textAlign='center'; g.fillStyle='#fff1da';
  const text=(value:string,y:number,max:number,size:number,family='Recap Sans',color='#fff1da',weight='700')=>{
    g.fillStyle=color;let s=size;
    do {g.font=weight+' '+s+'px "'+family+'", sans-serif'; if(g.measureText(value).width<=max||s<=24)break; s-=2;}while(s>0);
    g.fillText(value,540,y,max);
  };
  text('CAFETERÍA UNEMI',100,950,38,'Recap Sans','#ffb66a');
  text('MI 2026',335,980,245,'Recap Anton','#ff6900','400');
  if(img.naturalWidth) {
    const tile=img.naturalWidth/2;
    g.save();g.beginPath();if(typeof g.roundRect==='function')g.roundRect(280,365,520,520,45);else g.rect(280,365,520,520);g.clip();g.drawImage(img,tile,tile,tile,tile,280,365,520,520);g.restore();
  }
  text(name,960,960,52);
  text(data.persona.name,1050,960,74,'Recap Anton','#ffcb6d','400');
  g.strokeStyle='#ff6900';g.lineWidth=3;g.beginPath();g.moveTo(84,1100);g.lineTo(996,1100);g.stroke();
  const cell=(x:number,y:number,v:string,label:string)=>{
    g.textAlign='center';g.font='400 118px "Recap Anton", sans-serif';g.fillStyle='#ffb66a';g.fillText(v,x,y,430);
    g.font='600 38px "Recap Sans", sans-serif';g.fillStyle='#fff1da';g.fillText(label,x,y+55,420);
  };
  cell(290,1260,String(data.orders),'Pedidos');cell(790,1260,String(data.quantity),'Productos');
  cell(290,1485,String(data.days),'Días de visita');cell(790,1485,data.rank?'#'+data.rank.position:String(data.products.length),data.rank?'Ranking anual':'Productos distintos');
  text('TU FAVORITO',1615,960,32,'Recap Sans','#ffb66a');
  text(data.favorite?.name||'Aún por descubrir',1715,960,75,'Recap Anton','#fff1da','400');
  text('Gracias por compartir tu año con nosotros.',1825,960,35);
  const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('No se pudo exportar.')),'image/png'));
  return new File([blob],'Mi-2026-Cafeteria-UNEMI.png',{type:'image/png'});
}

export function downloadRecap(file:File) {
  const url=URL.createObjectURL(file);const a=document.createElement('a');a.href=url;a.download=file.name;
  document.body.appendChild(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),30000);
}

// Original, optional instrumental motif (no third-party audio or autoplay).
export function startRecapMusic():()=>void {
  const context=new AudioContext();const master=context.createGain();master.gain.value=.065;master.connect(context.destination);
  const melody=[72,76,79,76,74,77,81,77,72,76,79,84,81,79,76,74];
  const bass=[48,53,45,55];
  const beat=.55, length=melody.length*beat;
  const sound=(note:number,start:number,duration:number,volume:number,type:OscillatorType)=>{
    const oscillator=context.createOscillator(),envelope=context.createGain();
    oscillator.type=type;oscillator.frequency.value=440*2**((note-69)/12);
    envelope.gain.setValueAtTime(.001,start);envelope.gain.exponentialRampToValueAtTime(volume,start+.04);
    envelope.gain.exponentialRampToValueAtTime(.001,start+duration);
    oscillator.connect(envelope);envelope.connect(master);oscillator.start(start);oscillator.stop(start+duration+.03);
  };
  let next=context.currentTime+.1;
  const schedule=()=>{if(context.state==='closed')return;while(next<context.currentTime+length+.3){melody.forEach((n,i)=>sound(n,next+i*beat,.43,.45,'sine'));bass.forEach((n,i)=>{sound(n,next+i*4*beat,1.8,.24,'triangle');sound(n+7,next+i*4*beat,1.5,.12,'sine');});next+=length;}};
  void context.resume().catch(()=>undefined);schedule();const timer=window.setInterval(schedule,1000);
  return ()=>{window.clearInterval(timer);void context.close().catch(()=>undefined);};
}
