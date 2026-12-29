import type { CSSProperties } from 'react';

/** Purely decorative, local vector artwork, with no sound or interaction. */
export function NewYearMonigote({ burning }: { burning: boolean }) {
  return <div className={'festive-monigote'+(burning?' festive-monigote--burning':'')} aria-hidden="true">
    <svg viewBox="0 0 108 154" width="100%" height="100%">
      <ellipse cx="55" cy="147" rx="49" ry="7" fill="#0a1b25" opacity=".5"/>
      <g className="festive-monigote-body">
        {/* Rag-and-paper effigy, dressed in a stitched work shirt and trousers. */}
        <path d="M32 83 52 83 49 131 25 134Z" fill="#426a86" stroke="#29485c" strokeWidth="2"/>
        <path d="M54 83H75L83 133 59 134Z" fill="#3c566e" stroke="#29485c" strokeWidth="2"/>
        <path d="M29 129 45 129 45 140Q34 146 20 143 16 138 29 129ZM62 130H77Q91 137 89 143L62 145Z" fill="#493830" stroke="#30251f" strokeWidth="2"/>
        <path d="M36 46 19 48 5 84 19 91 34 65Z" fill="#c09965" stroke="#785831" strokeWidth="2" strokeLinejoin="round"/>
        <path d="M72 47 90 50 104 83 91 92 73 65Z" fill="#c09965" stroke="#785831" strokeWidth="2" strokeLinejoin="round"/>
        <path d="M5 83 18 86 16 95 8 98 3 92ZM91 87 104 82 106 92 100 98 92 94Z" fill="#d9b686" stroke="#785831" strokeWidth="1.5"/>
        <path d="M33 45 53 42 74 45 79 93 29 94Z" fill="#c84236" stroke="#702e2a" strokeWidth="2" strokeLinejoin="round"/>
        <path d="M53 48V92M36 58H73M35 76H75" stroke="#f4ba88" strokeWidth="2" strokeDasharray="3 3" opacity=".75"/>
        <rect x="36" y="64" width="13" height="12" rx="1.5" fill="#9b342d"/><path d="M36 64H49" stroke="#f4ba88" strokeWidth="1.5"/>
        <path d="M29 93H78" stroke="#3a2b27" strokeWidth="5"/><rect x="48" y="90" width="11" height="8" rx="1" fill="#d8a84b" stroke="#5c4024"/>
        <path d="M35 14Q53 3 73 14L78 29 70 46Q51 55 35 45L29 28Z" fill="#e4bd87" stroke="#82633c" strokeWidth="2"/>
        <path d="M32 19Q53 5 75 19L71 12Q54 2 36 11Z" fill="#50382a"/>
        <path d="M29 21Q52 26 78 21" stroke="#9d733e" strokeWidth="2" strokeDasharray="3 3"/>
        <circle cx="44" cy="31" r="3" fill="#332721"/><circle cx="63" cy="31" r="3" fill="#332721"/>
        <path d="M48 40Q54 44 61 39" fill="none" stroke="#644333" strokeWidth="2.3" strokeLinecap="round"/>
        <path d="M24 17H84L78 12H67L63 2H44L40 12H29Z" fill="#7b5938" stroke="#4d3828" strokeWidth="2" strokeLinejoin="round"/>
        <path d="M40 12H68" stroke="#cda46e" strokeWidth="3"/>
        <path d="M28 67 33 70M76 70 79 75M37 104 44 106M63 117 72 117" stroke="#f2d5a5" strokeDasharray="2 2" strokeWidth="2"/>
      </g>
      {burning && <>
        <g className="festive-flame festive-flame--back">
          <path d="M22 143Q8 126 20 107T17 71Q37 84 38 105Q30 74 49 40Q49 73 58 88Q56 56 72 31Q70 79 84 99Q92 81 96 70Q109 113 94 142Z" fill="#f34d16" opacity=".86"/>
          <path d="M28 143Q19 126 32 112T35 87Q54 107 53 119Q52 91 65 68Q64 94 78 110Q90 123 82 143Z" fill="#ff9c16"/>
        </g>
        <g className="festive-flame festive-flame--front">
          <path d="M24 145Q10 131 25 107Q27 126 40 130Q32 106 50 85Q48 111 58 123Q62 107 73 94Q68 121 88 130Q94 135 86 145Z" fill="#ff9b18"/>
          <path d="M35 145Q25 136 39 122Q40 133 49 135Q47 118 57 110Q58 130 65 135L72 124Q84 137 73 145Z" fill="#fff293"/>
        </g>
      </>}
    </svg>
    {burning&&<>
      <div className="festive-monigote-smoke">{Array.from({length:4},(_,i)=><i key={i} style={{'--smoke-x': (i*19-26)+'px',animationDelay:i*.65+'s'} as CSSProperties}/>)}</div>
      <div className="festive-monigote-sparks">{Array.from({length:12},(_,i)=><i key={i} style={{'--spark-x':(Math.cos(i*2.4)*46)+'px','--spark-y':(-32-Math.abs(Math.sin(i*1.7))*55)+'px',animationDelay:(i%6)*.45+'s'} as CSSProperties}/>)}</div>
      <div className="festive-camareta-simulation">{[0,1,2].map(i=><span key={i} style={{left:[8,84,43][i]+'%',bottom:[14,35,5][i]+'%',animationDelay:[1.2,3.7,5.5][i]+'s'}}><svg viewBox="0 0 80 80" width="100%" height="100%"><path d="M40 5 44 28 60 12 53 32 77 30 58 42 73 58 52 51 56 76 43 57 32 75 33 51 9 61 24 44 4 30 30 33 18 12 35 29Z" fill="#ffae38" opacity=".82"/><path d="M40 22 45 34 57 28 51 40 62 47 46 46 44 59 37 47 23 49 32 40 25 30 37 35Z" fill="#fff2ad"/></svg></span>)}</div>
    </>}
  </div>;
}


export function NewYearWidow() {
  return <div className="festive-widow" aria-hidden="true">
    <div className="festive-widow-message">¡Una caridad<br/>para el viejito!</div>
    <svg viewBox="0 0 100 154" width="100%" height="100%">
      <ellipse cx="50" cy="148" rx="40" ry="6" fill="#081b24" opacity=".45"/>
      <path d="M25 70Q49 58 76 72L91 145Q50 153 9 145Z" fill="#17191d" stroke="#080a0d" strokeWidth="2"/>
      <path d="M27 82Q50 96 75 82L82 132Q50 141 18 132Z" fill="#2c3036" opacity=".9"/>
      <path d="M22 73Q7 87 5 112M76 73Q92 86 95 111" fill="none" stroke="#17191d" strokeWidth="10" strokeLinecap="round"/>
      <circle cx="50" cy="43" r="21" fill="#e2ac83" stroke="#8f5d4a" strokeWidth="1.5"/>
      <path d="M30 43Q32 22 50 20Q69 21 71 43L67 67Q50 78 33 66Z" fill="#14161a"/>
      <path d="M34 49Q50 57 67 49L65 66Q50 75 36 65Z" fill="#e4b087"/>
      <path d="M41 45h2m14 0h2" stroke="#372722" strokeWidth="2.2" strokeLinecap="round"/>
      <path d="M44 57Q50 61 56 57" fill="none" stroke="#9c5f57" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M22 29Q50 4 79 29L73 39H27Z" fill="#0e1014" stroke="#050609" strokeWidth="2"/>
      <path d="M27 29H73" stroke="#5c626a" strokeWidth="3"/>
      <path d="M30 72Q50 84 70 72" fill="none" stroke="#b52f3e" strokeWidth="8"/>
      <path d="M8 110Q23 99 37 111L31 119Q18 115 8 122Z" fill="#d9a47d" stroke="#8f5d4a" strokeWidth="1.2"/>
      <path d="M63 111Q78 99 93 110L91 122Q78 115 66 120Z" fill="#d9a47d" stroke="#8f5d4a" strokeWidth="1.2"/>
      <path d="M14 128Q50 139 86 128" fill="none" stroke="#b52f3e" strokeWidth="3" opacity=".8"/>
    </svg>
  </div>; 
}

const bursts = [
  {x:12,y:14,color:'#ffcd65',delay:-1.6,size:155}, {x:82,y:17,color:'#f09ab4',delay:-3.9,size:180},
  {x:50,y:38,color:'#71dfff',delay:-5.1,size:185}, {x:18,y:62,color:'#8ceabf',delay:-4.4,size:150},
  {x:84,y:69,color:'#ffb05a',delay:-2.1,size:190}, {x:57,y:86,color:'#ebadff',delay:-.5,size:145},
];
export function NewYearFireworks() {
  return <div className="festive-fireworks" aria-hidden="true">
    {bursts.map((b,i)=><div key={i} className="festive-firework" style={{left:b.x+'%',top:b.y+'%',width:b.size+'px','--firework-color':b.color,animationDelay:b.delay+'s'} as CSSProperties}>
      <svg viewBox="0 0 180 180" width="100%" height="100%">
        {Array.from({length:18},(_,j)=>{
          const angle=j*Math.PI/9;
          const r1=28+(j%3)*4, r2=72+(j%4)*3;
          const x1=90+Math.cos(angle)*r1, y1=90+Math.sin(angle)*r1;
          const x2=90+Math.cos(angle)*r2, y2=90+Math.sin(angle)*r2;
          return <g key={j}><path d={`M${x1} ${y1} Q${(x1+x2)/2+Math.sin(angle)*6} ${(y1+y2)/2+7} ${x2} ${y2}`} stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round"/><circle cx={x2} cy={y2} r={1.8+(j%2)} fill="currentColor"/>{j%2===0&&<circle cx={90+Math.cos(angle)*48} cy={90+Math.sin(angle)*48} r="1.6" fill="#fff4d5"/>}</g>;
        })}
        <circle cx="90" cy="90" r="4" fill="#fff1bd"/>
      </svg>
    </div>)}
  </div>;
}
