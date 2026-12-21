import { useEffect, useMemo, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowLeft, ArrowRight, X, Play, Pause, Volume2, VolumeX, Download, Share2, RotateCcw, Loader2 } from 'lucide-react';
import { loadAnnualRecap } from './recap2026Api';
import { months, formatDate } from './recap2026Data';
import type { Recap, Product } from './recap2026Data';
import { createRecapPoster, downloadRecap, startRecapMusic } from './recap2026Extras';
import './Recap2026.css';

type Story = 'intro'|'orders'|'favorite'|'top'|'month'|'time'|'visits'|'rank'|'ratings'|'local'|'milestones'|'persona'|'final';
const labels:Record<Story,string>={intro:'Mi 2026',orders:'Tu año en números',favorite:'Tu favorito',top:'Tu podio',month:'Tu mes favorito',time:'Tu momento del día',visits:'Tus visitas',rank:'Ranking anual',ratings:'Tu opinión',local:'Tu cafetería',milestones:'Tus momentos',persona:'Tu personalidad',final:'Tu tarjeta'};
const DURATION=8500;
const integer=(number:number)=>new Intl.NumberFormat('es-EC',{maximumFractionDigits:0}).format(number);
const decimal=(number:number)=>new Intl.NumberFormat('es-EC',{maximumFractionDigits:1,minimumFractionDigits:1}).format(number);

function Art({tile,className=''}:{tile:'coffee'|'food'|'trophy'|'mascot';className?:string}) {
  return <div className={'recap-art recap-art--'+tile+' '+className} aria-hidden="true"/>;
}
function ProductArt({product}:{product:Product}) {
  const safe=product.id&&/^[\w-]+$/.test(product.id);
  return <div className="recap-product-art"><Art tile="food"/>{safe&&<img src={'/assets/items/item_'+product.id+'.svg'} alt={product.name} onLoad={e=>{e.currentTarget.classList.add("is-loaded");}} onError={e=>{e.currentTarget.hidden=true;}}/>}</div>;
}
function Stat({value,label}:{value:string;label:string}) {
  return <div className="recap-stat"><strong>{value}</strong><span>{label}</span></div>;
}
function Header({eyebrow,title,subtitle}:{eyebrow?:string;title:string;subtitle?:string}) {
  return <header className="recap-story-heading">{eyebrow&&<div className="recap-kicker">{eyebrow}</div>}<h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}</header>;
}

function StoryBody({story,data,name}:{story:Story;data:Recap;name:string}) {
  const favorite=data.favorite, first=name.split(' ')[0]||'';
  switch(story) {
    case 'intro': return <><div className="recap-kicker">CAFETERÍA UNEMI · {first}</div><div className="recap-intro-title">MI <em>2026</em></div><p className="recap-script">Un año a tu gusto.</p><Art tile="coffee" className="recap-hero-art"/><p className="recap-note">{data.orders?'Cada pausa tiene una historia. Esta es la tuya.':'Tu próxima pausa cafetera está por llegar.'}</p></>;
    case 'orders': return <><Header title="Un año de buenos momentos"/><div className="recap-giant">{integer(data.orders)}</div><p className="recap-script">Pedidos disfrutados</p><Art tile="food" className="recap-hero-art"/><div className="recap-stats"><Stat value={integer(data.quantity)} label="Productos recibidos"/><Stat value={integer(data.days)} label="Días de visita"/></div></>;
    case 'favorite': return favorite&&<><Header eyebrow="EL SABOR DEL AÑO" title="Tu favorito"/><div className="recap-product-name">{favorite.name}</div><ProductArt product={favorite}/><div className="recap-favorite-total"><div className="recap-giant">{integer(favorite.count)}</div><p className="recap-script">veces elegido</p></div></>;
    case 'top': return <><Header title="El podio de tus sabores" subtitle="Los productos que más pediste"/><div className="recap-podium">{data.products.slice(0,3).map((p,i)=><div className={'recap-podium-place recap-podium-place--'+(i+1)} key={p.id||p.name}><ProductArt product={p}/><div className="recap-podium-block"><strong>{String(i+1).padStart(2,'0')}</strong><b>{p.name}</b><span>{integer(p.count)} unidades</span></div></div>)}</div><p className="recap-note">Probaste {integer(data.products.length)} productos diferentes.</p></>;
    case 'month': return <><Header title="Tu mes estrella"/><div className="recap-product-name">{data.month}</div><p className="recap-script">{integer(data.monthCount)} pedidos</p><div className="recap-month-chart" aria-label="Pedidos por mes">{data.monthCounts.map((v,i)=><div key={i} className={'recap-month '+(months[i]===data.month?'is-peak':'')} aria-label={months[i]+': '+v+' pedidos'}><span>{v}</span><div className="recap-bar-track"><i style={{height:(v/Math.max(1,...data.monthCounts)*100)+'%'}}/></div><small>{months[i].slice(0,3)}</small></div>)}</div><p className="recap-note">Tus pedidos entregados, mes a mes.</p></>;
    case 'time': return <><Header title="Tu momento del día"/><div className="recap-clock"><span>{String(data.hour).padStart(2,'0')}:00</span><span className="recap-clock-orbit"/></div><p className="recap-script">Tu hora más frecuente</p><div className="recap-weekday">{data.weekday}</div><p className="recap-note">Tu día de la semana con más pedidos.</p><Art tile="coffee" className="recap-small-art"/></>;
    case 'visits': return <><Header title="Pequeñas pausas, grandes recuerdos"/><div className="recap-giant">{integer(data.days)}</div><p className="recap-script">Días de visita</p><div className="recap-streak"><strong>{integer(data.streak)}</strong><span>Tu mejor racha de días consecutivos</span></div><Art tile="mascot" className="recap-hero-art"/></>;
    case 'rank': return <><Header title="Tu ranking anual"/>{data.rank?<><div className="recap-giant recap-gold">#{integer(data.rank.position)}</div><p className="recap-script">Entre {integer(data.rank.participants)} participantes</p><Art tile="trophy" className="recap-hero-art"/><p className="recap-note">Posición por número de pedidos entregados. Los empates comparten puesto.</p></>:<><Art tile="trophy" className="recap-hero-art"/><p className="recap-script">Tu esfuerzo cuenta</p><p className="recap-note">El ranking anual todavía no está disponible. Tus demás estadísticas están listas.</p></>}</>;
    case 'ratings': return <><Header title="Tu opinión también cuenta"/><div className="recap-rating-stars" aria-hidden="true">★ ★ ★ ★ ★</div><div className="recap-giant">{integer(data.ratings)}</div><p className="recap-script">Pedidos calificados</p>{data.mean!==null&&<div className="recap-streak"><strong>{decimal(data.mean)} / 5</strong><span>Tu calificación promedio</span></div>}<p className="recap-note">Gracias por ayudarnos a mejorar. Tus comentarios no se muestran en este resumen.</p></>;
    case 'local': return data.cafe&&<><Header title="Tu lugar de siempre"/><div className="recap-product-name">{data.cafe.name}</div><Art tile="food" className="recap-hero-art"/><div className="recap-giant">{integer(data.cafe.count)}</div><p className="recap-script">Pedidos en tu cafetería favorita</p></>;
    case 'milestones': return <><Header title="Momentos que marcaron tu año"/><div className="recap-timeline"><div><small>Primer pedido</small><strong>{formatDate(data.first)}</strong></div>{data.bestDay&&<div><small>Tu día más activo</small><strong>{formatDate(data.bestDay.date)}</strong><span>{integer(data.bestDay.count)} pedidos</span></div>}<div><small>Último pedido</small><strong>{formatDate(data.last)}</strong></div></div>{data.combo&&<div className="recap-combo"><small>Tu combinación habitual</small><b>{data.combo.name}</b><span>{integer(data.combo.count)} pedidos juntos</span></div>}</>;
    case 'persona': return <><Header title="Tu personalidad cafetera"/><Art tile="mascot" className="recap-hero-art"/><div className="recap-product-name">{data.persona.name}</div><p className="recap-note">{data.persona.description}</p></>;
    case 'final': return <><div className="recap-kicker">CAFETERÍA UNEMI</div><div className="recap-intro-title recap-intro-title--final">MI <em>2026</em></div><Art tile="mascot" className="recap-final-art"/><p className="recap-script">{name}</p><h2 className="recap-persona-name">{data.persona.name}</h2><div className="recap-stats recap-stats--final"><Stat value={integer(data.orders)} label="Pedidos"/><Stat value={integer(data.quantity)} label="Productos"/><Stat value={data.rank?'#'+integer(data.rank.position):integer(data.days)} label={data.rank?'Ranking anual':'Días de visita'}/><Stat value={favorite?.name||'Por descubrir'} label="Favorito"/></div><p className="recap-note">Gracias por compartir tu año con nosotros.</p></>;
  }
}

export default function Recap2026({userId,name,cafeterias,open,onOpenChange}:{userId:string;name:string;cafeterias:{id:string;nombre_local:string}[];open:boolean;onOpenChange:(open:boolean)=>void}) {
  const [data,setData]=useState<Recap|null>(null),[error,setError]=useState(false),[retry,setRetry]=useState(0);
  const [index,setIndex]=useState(0),[elapsed,setElapsed]=useState(0),[paused,setPaused]=useState(false),[hidden,setHidden]=useState(document.hidden);
  const [music,setMusic]=useState(false),[saving,setSaving]=useState(false),[message,setMessage]=useState('');
  const musicStop=useRef<null|(()=>void)>(null),touch=useRef<number|null>(null),scrollRef=useRef<HTMLDivElement>(null);
  const knownNames=useRef<Record<string,string>>({});
  knownNames.current=Object.fromEntries(cafeterias.map(c=>[c.id,c.nombre_local]));
  const stories=useMemo<Story[]>(()=>!data?[]:data.orders===0?['intro','persona','final']:['intro','orders',...(data.favorite?['favorite','top'] as Story[]:[]),'month','time','visits','rank','ratings',...(data.cafe?['local'] as Story[]:[]),'milestones','persona','final'],[data]);
  const story=stories[index]||'intro', isLast=index===stories.length-1;
  useEffect(()=>{scrollRef.current?.scrollTo(0,0);},[index]);
  useEffect(()=>{
    if(!open) return;
    let alive=true;
    setData(null);setError(false);setIndex(0);setElapsed(0);setMessage('');setPaused(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    loadAnnualRecap(userId,knownNames.current).then(d=>{if(alive)setData(d);}).catch(()=>{if(alive)setError(true);});
    return ()=>{alive=false;};
  },[userId,open,retry]);
  useEffect(()=>{
    const handler=()=>setHidden(document.hidden);
    document.addEventListener('visibilitychange',handler);
    return ()=>document.removeEventListener('visibilitychange',handler);
  },[]);
  useEffect(()=>{
    if(open&&data&&!paused&&!isLast&&!hidden){
      const timer=window.setInterval(()=>setElapsed(e=>Math.min(DURATION,e+100)),100);
      return ()=>window.clearInterval(timer);
    }
  },[open,data,paused,isLast,hidden,index]);
  useEffect(()=>{
    if(elapsed>=DURATION&&!isLast){setIndex(i=>i+1);setElapsed(0);}
  },[elapsed,isLast]);
  useEffect(()=>{
    if(!open||hidden){musicStop.current?.();musicStop.current=null;setMusic(false);}
  },[open,hidden]);
  useEffect(()=>()=>{musicStop.current?.();},[]);
  const move=(amount:number)=>{
    setIndex(i=>Math.max(0,Math.min(stories.length-1,i+amount)));setElapsed(0);setMessage('');
  };
  const toggleMusic=()=>{
    if(musicStop.current){musicStop.current();musicStop.current=null;setMusic(false);}
    else {try{musicStop.current=startRecapMusic();setMusic(true);}catch{setMessage('El audio no está disponible en este dispositivo.');}}
  };
  const exportPoster=async (share:boolean)=>{
    if(!data||saving)return;
    setSaving(true);setPaused(true);setMessage('');
    try {
      const file=await createRecapPoster(data,name);
      if(share&&navigator.canShare?.({files:[file]})&&navigator.share) {
        try {await navigator.share({files:[file],title:'Mi 2026 · Cafetería UNEMI'});setMessage('¡Resumen compartido!');}
        catch(e){if((e as Error).name!=='AbortError'){downloadRecap(file);setMessage('Imagen descargada para compartir.');}}
      }else{downloadRecap(file);setMessage('Imagen descargada.');}
    } catch {setMessage('No se pudo generar la imagen. Intenta de nuevo.');}
    finally{setSaving(false);}
  };
  return <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Trigger asChild><button type="button" className="recap-entry"><div className="recap-entry-copy"><span>CAFETERÍA UNEMI</span><strong>MI <em>2026</em></strong><i>Un año a tu gusto</i><b>Ver mi resumen <ArrowRight size={17}/></b></div><Art tile="coffee"/></button></Dialog.Trigger>
    <Dialog.Portal><Dialog.Overlay className="recap-overlay"/>
      <Dialog.Content className="recap-modal" aria-describedby={undefined} onKeyDown={e=>{
        if(!data)return;
        if(e.key==='ArrowLeft'){e.preventDefault();move(-1);}
        if(e.key==='ArrowRight'){e.preventDefault();move(1);}
      }}>
        <Dialog.Title className="recap-sr">Mi año en la Cafetería UNEMI · 2026</Dialog.Title>
        <section className={'recap-stage recap-stage--'+story}>
          <div className="recap-toolbar">
            <span className="recap-toolbar-brand">UNEMI / 2026</span>
            <div className="recap-toolbar-buttons">
              {data&&<button type="button" aria-label={paused?'Reanudar historias':'Pausar historias'} onClick={()=>setPaused(p=>!p)} disabled={isLast}>{paused?<Play size={19}/>:<Pause size={19}/>}</button>}
              {data&&<button type="button" onClick={toggleMusic} aria-label={music?'Silenciar música':'Activar música'}>{music?<Volume2 size={20}/>:<VolumeX size={20}/>}</button>}
              <Dialog.Close asChild><button type="button" aria-label="Cerrar resumen"><X size={23}/></button></Dialog.Close>
            </div>
          </div>
          {data&&<div className="recap-progress">{stories.map((s,i)=><button type="button" key={s} aria-label={'Ir a '+labels[s]} aria-current={i===index?'step':undefined} onClick={()=>{setIndex(i);setElapsed(0);setMessage('');}}><span style={{width:(i<index||isLast&&i===index?100:i===index?elapsed/DURATION*100:0)+'%'}}/></button>)}</div>}
          {!data?<div className="recap-loading"><Art tile="coffee"/>{error?<><h2>No pudimos cargar tu resumen</h2><p>Revisa tu conexión y vuelve a intentarlo.</p><button className="recap-primary" onClick={()=>setRetry(n=>n+1)}>Reintentar</button></>:<><Loader2 className="recap-spinner" size={34}/><h2>Preparando tu 2026…</h2></>}</div>:
            <><div ref={scrollRef} className="recap-story-scroll" onTouchStart={e=>{touch.current=e.touches[0].clientX;}} onTouchEnd={e=>{if(touch.current!==null){const delta=e.changedTouches[0].clientX-touch.current;if(Math.abs(delta)>55)move(delta<0?1:-1);}touch.current=null;}}>
              <article key={story} className="recap-story"><StoryBody story={story} data={data} name={name}/></article>
              {isLast&&<div className="recap-actions"><button type="button" className="recap-primary" disabled={saving} onClick={()=>void exportPoster(false)}><Download size={18}/> Descargar imagen</button><button type="button" disabled={saving} onClick={()=>void exportPoster(true)}><Share2 size={18}/> Compartir</button><button type="button" onClick={()=>{setIndex(0);setElapsed(0);setPaused(false);setMessage('');}}><RotateCcw size={17}/> Volver a ver</button></div>}
            </div>
            <div className="recap-navigation"><button type="button" aria-label="Historia anterior" disabled={index===0} onClick={()=>move(-1)}><ArrowLeft size={22}/></button><span>{index+1} / {stories.length} · {labels[story]}</span>{isLast?<Dialog.Close asChild><button type="button" aria-label="Finalizar"><X size={22}/></button></Dialog.Close>:<button type="button" aria-label="Siguiente historia" onClick={()=>move(1)}><ArrowRight size={22}/></button>}</div></>}
          {message&&<div className="recap-feedback" role="status">{message}</div>}
        </section>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
