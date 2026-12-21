import { useMemo, useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import './ChristmasSnow.css';
import ChristmasScene from './ChristmasScene';
import { seasonalDates } from './seasonalDates';

type Snowflake = {
  left: string;
  delay: string;
  duration: string;
  size: string;
  opacity: number;
  drift: string;
};

export default function ChristmasSnow({ date }: { date: Date }) {
  const flakes = useMemo<Snowflake[]>(() =>
    Array.from({ length: 35 }, (_, i) => ({
      left: `${(i * 37.618) % 100}%`,
      delay: `-${(i * 2.71) % 16}s`,
      duration: `${9 + (i % 8) * 1.6}s`,
      size: `${3 + (i % 4) * 1.5}px`,
      opacity: 0.35 + (i % 5) * 0.12,
      drift: `${(i % 2 ? 1 : -1) * (20 + (i % 6) * 9)}px`,
    })),
  []);

  const season = seasonalDates(date);
  return (
    <div className={'christmas-snow'+(season.newYearCelebration ? ' christmas-snow--newyear' : '')} aria-hidden="true">
      <ChristmasCharacters />
      {season.newYearCelebration && <div className="festive-newyear-message"><span>FELIZ {season.newYear}</span></div> }
      <ChristmasScene date={date} />
      {flakes.map((flake, index) => (
        <span
          key={index}
          className="christmas-snow__flake"
          style={{
            left: flake.left,
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
            '--snow-drift': flake.drift,
          } as CSSProperties}
        />
      ))}
    </div>
  );
}

function Penguin({ sweeping = false }: { sweeping?: boolean }) {
  return <svg viewBox="0 0 120 130" width="100%" height="100%">
    <ellipse cx="42" cy="119" rx="18" ry="7" fill="#ef9b29"/><ellipse cx="72" cy="119" rx="18" ry="7" fill="#ef9b29"/>
    <ellipse cx="57" cy="80" rx="35" ry="40" fill="#182d3c"/>
    <ellipse cx="57" cy="85" rx="25" ry="31" fill="#fff"/>
    <ellipse cx="23" cy="78" rx="9" ry="22" fill="#182d3c" transform="rotate(25 23 78)"/>
    <ellipse cx="88" cy="78" rx="9" ry="22" fill="#182d3c" transform="rotate(-25 88 78)"/>
    <circle cx="57" cy="42" r="30" fill="#182d3c"/>
    <ellipse cx="46" cy="43" rx="13" ry="17" fill="#fff"/><ellipse cx="68" cy="43" rx="13" ry="17" fill="#fff"/>
    <g className="festive-eyes" fill="#182d3c"><circle cx="48" cy="42" r="3.5"/><circle cx="66" cy="42" r="3.5"/></g>
    <path d="M49 52 Q57 47 65 52 L57 61Z" fill="#f4a32b"/>
    <path d="M27 27 Q31 -4 65 4 Q85 8 89 30 L28 30Z" fill="#d52c40"/>
    <circle cx="83" cy="9" r="9" fill="#fff"/><rect x="24" y="24" width="64" height="12" rx="6" fill="#fff"/>
    <path d="M29 66 Q58 77 85 65 L82 77 Q56 86 30 77Z" fill="#d52c40"/><path d="M68 74 L80 76 L84 102 L71 100Z" fill="#b91f32"/>
    {sweeping && <g className="festive-broom"><path d="M83 72 L108 113" stroke="#9b622d" strokeWidth="5" strokeLinecap="round"/><path d="M100 106 L115 103 L120 125 L98 125Z" fill="#e5b54e"/><path d="M101 114 L118 111" stroke="#b97a2b" strokeWidth="3"/></g>}
  </svg>;
}
function Sleigh() {
  return <svg viewBox="0 0 360 150" width="100%" height="100%">
    <g stroke="#e5af47" strokeWidth="3" fill="none"><path d="M135 88 Q212 36 319 40"/><path d="M135 98 Q212 52 319 53"/></g>
    {[190,275].map((x,i)=><g key={x} transform={'translate('+x+' '+(i?0:17)+')'}><g fill="#a96b38" stroke="#704624" strokeWidth="2"><ellipse cx="27" cy="61" rx="27" ry="15"/><path d="M40 59 L47 33 L58 35 L55 65Z"/><ellipse cx="57" cy="29" rx="16" ry="11"/><path d="M9 71 L4 91 M23 73 L27 92 M42 71 L48 89 M51 66 L62 82" fill="none" strokeWidth="5" strokeLinecap="round"/><path d="M51 20 L45 6 M45 12 L36 8 M61 19 L65 4 M64 10 L73 5" fill="none" strokeWidth="4" strokeLinecap="round"/></g><circle cx="70" cy="30" r="5" fill="#d92c36"/><circle cx="59" cy="25" r="2" fill="#222"/><path d="M45 44 L56 47" stroke="#dc303d" strokeWidth="6"/></g>)}
    <path d="M15 124 H132 Q151 124 151 111 M31 106 L25 124 M111 108 L117 124" stroke="#e9b43e" strokeWidth="6" fill="none" strokeLinecap="round"/>
    <rect x="17" y="53" width="37" height="37" rx="6" fill="#328b65"/><path d="M35 53 V90 M17 66 H54" stroke="#f3c34d" strokeWidth="5"/>
    <ellipse cx="86" cy="77" rx="28" ry="30" fill="#d8273a"/><circle cx="87" cy="38" r="20" fill="#f3c4a1"/><path d="M66 40 Q87 48 108 40 Q107 70 87 68 Q69 64 66 40" fill="#fff"/><path d="M65 31 Q74 1 100 13 L113 31Z" fill="#d8273a"/><rect x="64" y="28" width="45" height="9" rx="4" fill="#fff"/><circle cx="108" cy="15" r="7" fill="#fff"/><circle cx="94" cy="38" r="2" fill="#222"/>
    <path d="M7 82 Q65 98 142 76 L132 110 Q64 126 20 108Z" fill="#c82134" stroke="#8e1726" strokeWidth="2"/><path d="M8 82 Q65 98 142 76" stroke="#f0bf45" strokeWidth="5" fill="none"/>
  </svg>;
}

type PenguinAction = 'sweep' | 'left' | 'right';
function ChristmasCharacters() {
  const [sleigh, setSleigh] = useState<number | null>(null);
  const [penguin, setPenguin] = useState<PenguinAction | null>(null);
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let santaTimer: number, penguinTimer: number;
    const random = (min: number, max: number) => min + Math.random() * (max - min);
    const stop = () => { window.clearTimeout(santaTimer); window.clearTimeout(penguinTimer); setSleigh(null); setPenguin(null); };
    const santa = (first = false) => { santaTimer = window.setTimeout(() => {
      setSleigh(random(15, 48));
      santaTimer = window.setTimeout(() => { setSleigh(null); santa(); }, 9000);
    }, first ? random(4000, 10000) : random(25000, 80000)); };
    const bird = (first = false) => { penguinTimer = window.setTimeout(() => {
      const actions: PenguinAction[] = ['sweep', 'left', 'right'];
      const action = first ? 'sweep' : actions[Math.floor(Math.random() * actions.length)];
      setPenguin(action);
      penguinTimer = window.setTimeout(() => { setPenguin(null); bird(); }, action === 'sweep' ? 16000 : 5000);
    }, first ? random(1000, 3500) : random(15000, 40000)); };
    const refresh = () => { stop(); if (!document.hidden && !motion.matches) { santa(true); bird(true); } };
    refresh();
    document.addEventListener('visibilitychange', refresh);
    motion.addEventListener('change', refresh);
    return () => { window.clearTimeout(santaTimer); window.clearTimeout(penguinTimer); document.removeEventListener('visibilitychange', refresh); motion.removeEventListener('change', refresh); };
  }, []);
  return <>
    <div className="festive-lights">{Array.from({length: 36}, (_, i) => <i key={i} style={{'--bulb': ['#f04a51','#ffd35a','#56c58b','#52bce8'][i%4], animationDelay: (i%5)*-.37+'s'} as CSSProperties}/>)}</div>
    <div className={'festive-snowbank'+(penguin === 'sweep' ? ' festive-snowbank--swept' : '')}/>
    {sleigh !== null && <div className="festive-sleigh" style={{top: sleigh+'%'}}><Sleigh/></div>}
    {penguin && <div className={'festive-penguin festive-penguin--'+penguin}><Penguin sweeping={penguin === 'sweep'}/></div>}
  </>;
}
