import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { seasonalDates } from './seasonalDates';
import { NewYearMonigote, NewYearWidow } from './NewYearDecorations';

// Retain the existing exported calendar helper.
export function kingsJourney(date: Date): number {
  return seasonalDates(date).journey;
}

function Tree() {
  return <svg viewBox="0 0 130 148" width="100%" height="100%">
    <ellipse cx="65" cy="139" rx="61" ry="8" fill="#08222d" opacity=".35"/>
    <rect x="59" y="106" width="13" height="28" rx="2" fill="#754734"/>
    <path d="M65 13 33 63H43L20 94H32L9 123Q65 139 121 123L98 94H110L87 63H97Z" fill="#165843" stroke="#0c4234" strokeWidth="2"/>
    <path d="M65 13 37 58Q58 64 79 57L65 13M43 63 25 92Q64 103 100 91L83 63M32 94 14 120Q59 129 109 119L97 96" fill="#26866a"/>
    <path d="M42 58 Q70 76 90 68 M30 90 Q58 105 100 94 M24 110 Q62 132 106 113" fill="none" stroke="#e9b64c" strokeWidth="2.5" strokeLinecap="round"/>
    {[[62,37],[48,58],[78,65],[35,84],[63,94],[89,87],[27,116],[55,115],[89,113],[104,119]].map(([x,y],i)=><g key={i} className="festive-tree-light" style={{animationDelay: i * -.42+'s'}}>
      <circle cx={x} cy={y} r="5" fill={['#ffcf52','#f65b52','#6acfff','#ffefab'][i%4]}/>
      <circle cx={x-1.4} cy={y-1.6} r="1.6" fill="#fff5dc"/>
    </g>)}
    <path className="festive-tree-star" d="m65 0 4.5 11 12 1-9 8 3 12L65 25l-10.5 7 3-12-9-8 12-1Z" fill="#ffdb6b" stroke="#f0af34" strokeWidth="1.5"/>
    <g strokeWidth="1.4" stroke="#762d35"><rect x="9" y="124" width="26" height="19" rx="2" fill="#d83e50"/><path d="M22 124v19M9 130h26" stroke="#f8d775" strokeWidth="3"/><rect x="85" y="121" width="32" height="22" rx="2" fill="#e9b84c"/><path d="M101 121v22M85 128h32" stroke="#a73b48" strokeWidth="3"/></g>
  </svg>;
}

function Nativity({ born }: { born: boolean }) {
  return <svg viewBox="0 0 220 132" width="100%" height="100%">
    <ellipse cx="110" cy="124" rx="105" ry="8" fill="#071d25" opacity=".38"/>
    <path d="M22 60 110 19 198 60V119H22Z" fill="#503b30"/>
    <path d="M33 61 110 32 187 61V118H33Z" fill="#ba9562"/>
    <path d="M42 63 110 37 178 63V118H42Z" fill="#e8c28a" opacity=".7"/>
    <path d="M12 63 110 16 208 63" fill="none" stroke="#69472c" strokeWidth="14" strokeLinejoin="round" strokeLinecap="round"/>
    <path d="M12 60 110 13 208 60" fill="none" stroke="#b58b56" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round"/>
    <path d="M22 60V123 M198 60V123" stroke="#795032" strokeWidth="10" strokeLinecap="round"/>
    <path d="M17 119H203" stroke="#986b42" strokeWidth="7" strokeLinecap="round"/>
    <path className="festive-nativity-star" d="M110 0 113 9 125 12 113 15 110 26 107 15 95 12 107 9Z" fill="#ffdf74" stroke="#ffb844"/>
    <g transform="translate(44 51)">
      <path d="M21 24Q7 30 1 68H47Q41 31 31 24Z" fill="#4785aa" stroke="#315e80" strokeWidth="1.5"/>
      <path d="M10 19Q10 0 27 0 43 1 44 19L49 47 33 37H18L7 46Z" fill="#c1e2ed"/>
      <ellipse cx="27" cy="17" rx="11" ry="14" fill="#efc3a2"/>
      <path d="M17 13Q27 0 38 14" fill="none" stroke="#5a4539" strokeWidth="3" strokeLinecap="round"/>
      <path d="M21 19h1m10 0h1" stroke="#46372c" strokeWidth="2" strokeLinecap="round"/>
      <path d="M17 39 33 49 41 42" fill="none" stroke="#f6d2b0" strokeWidth="6" strokeLinecap="round"/>
      <path d="M22 27q5 3 9 0" fill="none" stroke="#a36b55" strokeWidth="1"/>
    </g>
    <g transform="translate(137 45)">
      <path d="M10 29Q3 41 0 74H42Q38 41 31 29Z" fill="#688253" stroke="#4e623f" strokeWidth="1.5"/>
      <path d="M5 9Q20 -5 36 9L42 42 30 32H14L0 42Z" fill="#bba275"/>
      <ellipse cx="21" cy="19" rx="11" ry="14" fill="#dba77b"/>
      <path d="M10 21Q21 28 32 21L31 31Q21 39 11 31Z" fill="#674637"/>
      <path d="M15 19h1m10 0h1" stroke="#46372c" strokeWidth="2" strokeLinecap="round"/>
      <path d="M36 48H46" stroke="#e6b68e" strokeWidth="6" strokeLinecap="round"/>
      <path d="M45 73V12Q57 4 57 17" fill="none" stroke="#6f4d30" strokeWidth="3.5" strokeLinecap="round"/>
    </g>
    {/* The manger remains empty until Christmas Day in Ecuador. */}
    <g transform="translate(87 84)">
      <path d="M3 13 13 31H33L43 13Z" fill="#956136" stroke="#6b442b" strokeWidth="2"/>
      <ellipse cx="23" cy="12" rx="20" ry="6" fill="#efcf82"/>
      <path d="m6 12 12-4m-6 8 15-10m-6 12 14-9m-6 6 11-3" stroke="#b98b3b" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="m14 29-6 9m24-9 6 9" stroke="#6b442b" strokeWidth="4" strokeLinecap="round"/>
      {born && <g className="festive-baby-jesus">
        <ellipse cx="17" cy="6" rx="11" ry="10" fill="#ffdf80" opacity=".7"/>
        <ellipse cx="17" cy="6" rx="8.5" ry="7.5" fill="none" stroke="#fff2b6" strokeWidth="1.5"/>
        <path d="M22 9Q32 4 38 12Q35 20 22 15Z" fill="#fff7e8" stroke="#d5b681" strokeWidth="1.1"/>
        <path d="M26 9 33 15M30 8 36 12" stroke="#e4c999" strokeWidth="1"/>
        <circle cx="17" cy="7" r="6.2" fill="#efc19e" stroke="#ae7b5d" strokeWidth=".7"/>
        <path d="M12 5Q16 0 21 5" stroke="#8d5d39" strokeWidth="1.3" fill="none" strokeLinecap="round"/>
        <path d="M14 8q1 1 2 0m3 0q1 1 2 0" stroke="#795443" strokeWidth=".8" fill="none" strokeLinecap="round"/>
        <path d="M16 10.5q1.5 1 3 0" stroke="#b46e55" strokeWidth=".6" fill="none"/>
      </g>}
      <path d="M7 17h32" stroke="#d39d59" strokeWidth="2"/>
    </g>
  </svg>;
}

const kings = [
  { name: 'Melchor', robe: '#ae405a', cape: '#74416d', skin: '#e8bd91', beard: '#f5e4ce', gift: '#e4af3f' },
  { name: 'Gaspar', robe: '#398a8b', cape: '#275d80', skin: '#d8a072', beard: '#71472e', gift: '#b7c8d5' },
  { name: 'Baltasar', robe: '#7654a4', cape: '#523575', skin: '#9b644a', beard: '#473329', gift: '#d8ab62' },
];

function Kings() {
  return <svg viewBox="0 0 150 94" width="100%" height="100%">
    {kings.map((king,i)=><g key={king.name} transform={'translate('+(i*48+1)+' '+(i%2?5:0)+')'}>
      <ellipse cx="24" cy="84" rx="22" ry="4" fill="#08232d" opacity=".32"/>
      <path d="M13 29Q6 44 1 81H46Q40 44 31 29Z" fill={king.cape}/>
      <path d="M14 34 8 81H39L31 34Z" fill={king.robe} stroke="#bd9652" strokeWidth="1.4"/>
      <path d="M21 38v43" stroke="#e4bd62" strokeWidth="2"/>
      <ellipse cx="23" cy="22" rx="12" ry="14" fill={king.skin}/>
      <path d="M12 24Q23 29 34 24L31 36Q23 42 15 35Z" fill={king.beard}/>
      <path d="M9 9 12 1 19 9 24 0 29 9 37 2 35 15H11Z" fill="#e6b849" stroke="#a57931" strokeWidth="1"/>
      <path d="M13 13h20" stroke="#fff0a0" strokeWidth="2"/>
      <path d="M17 22h1m10 0h1" stroke="#372a27" strokeWidth="2" strokeLinecap="round"/>
      <path d="M14 43 5 52" stroke={king.skin} strokeWidth="6" strokeLinecap="round"/>
      <rect x="0" y="50" width="15" height="11" rx="2" fill={king.gift} stroke="#755628" strokeWidth="1.4"/>
      <path d="M7 50v11M0 54h15" stroke="#f9e4a3" strokeWidth="1.6"/>
    </g>)}
  </svg>;
}

function Elf() {
  return <svg viewBox="0 0 90 114" width="100%" height="100%">
    <ellipse cx="44" cy="107" rx="34" ry="5" fill="#0b2830" opacity=".25"/>
    <g className="festive-elf-leg"><path d="M35 75 32 99" stroke="#b43a45" strokeWidth="10" strokeLinecap="round"/><path d="M27 89h11" stroke="#fff1d4" strokeWidth="3"/><path d="M32 97q-14 0-15 8l21 1v-9" fill="#276b4b"/></g>
    <g className="festive-elf-leg festive-elf-leg--second"><path d="M49 75 54 99" stroke="#b43a45" strokeWidth="10" strokeLinecap="round"/><path d="M48 89h11" stroke="#fff1d4" strokeWidth="3"/><path d="M54 97q13 0 16 8l-22 1v-9" fill="#276b4b"/></g>
    <path d="M25 47Q42 37 58 47L69 78 54 86 43 80 32 86 17 78Z" fill="#328657" stroke="#226345" strokeWidth="1.6"/>
    <path d="M21 70h43" stroke="#543529" strokeWidth="5"/><rect x="37" y="67" width="10" height="9" rx="2" fill="#eac45c"/>
    <circle cx="42" cy="31" r="17" fill="#efbc91"/><path d="m23 29-13-6 7 15 9 3m34-12 13-6-7 15-9 3" fill="#efbc91"/>
    <path d="M21 23Q22 0 48 0L69 10 48 11 60 23Z" fill="#2d8259"/><circle cx="69" cy="10" r="5" fill="#edc65b"/><path d="M20 23h42" stroke="#c84148" strokeWidth="8" strokeLinecap="round"/>
    <path d="M33 32h1m16 0h1" stroke="#392c26" strokeWidth="2.8" strokeLinecap="round"/>
    <path d="M36 39q7 5 13 0" stroke="#a76754" strokeWidth="1.6" fill="none"/>
    <path d="M26 52 43 61 65 57" stroke="#efbc91" strokeWidth="7" fill="none" strokeLinecap="round"/>
    <rect x="55" y="46" width="31" height="29" rx="3" fill="#d63c50" stroke="#9c2838"/>
    <path d="M70 46v29M55 55h31" stroke="#f4d36d" strokeWidth="4"/>
    <path d="M70 46Q54 34 60 32Q69 32 70 46Q87 33 85 41Q80 44 70 46" fill="none" stroke="#e7bd58" strokeWidth="3"/>
  </svg>;
}

export default function ChristmasScene({ date }: { date: Date }) {
  const season = seasonalDates(date);
  const progress = season.journey;
  const [viewport, setViewport] = useState(() => ({
    width: typeof window === 'undefined' ? 1200 : window.innerWidth,
    height: typeof window === 'undefined' ? 800 : window.innerHeight,
  }));

  useEffect(() => {
    const update = () => setViewport({ width: window.innerWidth, height: window.innerHeight });
    update();
    window.addEventListener('resize', update);
    window.visualViewport?.addEventListener('resize', update);
    return () => {
      window.removeEventListener('resize', update);
      window.visualViewport?.removeEventListener('resize', update);
    };
  }, []);

  // CSS no admite de forma compatible la multiplicación de longitudes dentro
  // de calc(). Calculamos la trayectoria en píxeles para que funcione también
  // en teléfonos y el avance sea visible durante toda la temporada.
  const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
  const compact = viewport.width <= 600;
  let mangerWidth = compact ? clamp(viewport.width * 0.35, 112, 156) : clamp(viewport.width * 0.19, 154, 224);
  let kingsWidth = compact ? clamp(viewport.width * 0.20, 64, 95) : clamp(viewport.width * 0.12, 94, 146);
  if (viewport.height <= 480) {
    mangerWidth = 114;
    kingsWidth = 65;
  }

  const startLeft = viewport.width - 4 - kingsWidth;
  const endLeft = viewport.width / 2 - mangerWidth / 2 - kingsWidth - 9;
  const kingsLeft = startLeft + (endLeft - startLeft) * progress;
  const baseBottom = 4 + (1 - progress) * (viewport.height <= 480 ? 24 : 38);
  const monigoteWidth = compact ? clamp(viewport.width * 0.16, 57, 67) : clamp(viewport.width * 0.10, 74, 116);
  const kingsBottom = viewport.height <= 480 && season.monigote
    ? 72
    : season.monigote && viewport.width <= 900
      ? Math.max(baseBottom, monigoteWidth * 154 / 108 + 7)
      : baseBottom;

  const kingsStyle = {
    left: kingsLeft + 'px',
    right: 'auto',
    bottom: kingsBottom + 'px',
    transform: 'scale(' + (0.68 + 0.32 * progress) + ')',
  } as CSSProperties;

  return <div className={'festive-ground'+(season.monigote ? ' festive-ground--monigote' : '')}>
    <div className="festive-tree"><Tree/></div>
    <div className={'festive-nativity'+(season.born ? ' festive-nativity--born' : '')}><Nativity born={season.born}/></div>
    <div className="festive-kings" style={kingsStyle}><Kings/></div>
    <div className="festive-elf"><Elf/></div>
    {season.monigote && <><NewYearMonigote burning={season.burning}/><NewYearWidow/></>}
  </div>;
}
