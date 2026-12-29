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
    <svg viewBox="0 0 100 160" width="100%" height="100%">
      <ellipse cx="50" cy="153" rx="39" ry="5" fill="#081b24" opacity=".42"/>

      {/* Vestido negro amplio y silueta femenina. */}
      <path d="M37 73Q50 67 64 74L86 145Q50 154 14 145Z" fill="#17191e" stroke="#080a0e" strokeWidth="2"/>
      <path d="M24 107Q50 119 76 107L83 142Q50 151 17 142Z" fill="#292d34"/>
      <path d="M25 79Q13 88 8 111M75 79Q87 88 92 111" fill="none" stroke="#15171b" strokeWidth="9" strokeLinecap="round"/>

      {/* Blusa, cuello y pañuelo rojo. */}
      <path d="M36 68Q50 62 65 69L70 91Q50 100 30 91Z" fill="#f4eee5" stroke="#bdb4aa" strokeWidth="1.5"/>
      <path d="M37 70 50 83 64 70" fill="none" stroke="#30343b" strokeWidth="2"/>
      <path d="M31 72Q50 84 69 72L65 86Q50 95 35 86Z" fill="#b62f40" stroke="#79212d" strokeWidth="1.3"/>

      {/* Cabello largo y rostro claramente femenino. */}
      <path d="M28 43Q29 20 50 18Q72 20 73 44L69 78Q62 86 50 86Q38 86 31 78Z" fill="#17171b"/>
      <circle cx="50" cy="46" r="18" fill="#e4ae86" stroke="#8e5c4a" strokeWidth="1.4"/>
      <path d="M34 44Q35 24 50 23Q66 24 67 44L62 37Q50 42 38 36Z" fill="#202126"/>
      <path d="M34 48Q29 62 35 73M66 48Q72 62 65 74" fill="none" stroke="#17171b" strokeWidth="6" strokeLinecap="round"/>
      <path d="M41 46h2m14 0h2" stroke="#352421" strokeWidth="2" strokeLinecap="round"/>
      <path d="M39 43q3-3 6 0m10 0q3-3 6 0" fill="none" stroke="#352421" strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M45 57Q50 60 55 57" fill="none" stroke="#a34850" strokeWidth="1.6" strokeLinecap="round"/>
      <circle cx="36" cy="51" r="1.6" fill="#d87477"/><circle cx="64" cy="51" r="1.6" fill="#d87477"/>

      {/* Sombrero negro con cinta roja y velo. */}
      <path d="M24 30Q50 5 76 30L71 38H29Z" fill="#101116" stroke="#050609" strokeWidth="2"/>
      <path d="M18 34Q50 26 82 34L78 40H22Z" fill="#0b0c10" stroke="#050609" strokeWidth="2"/>
      <path d="M28 29Q50 35 72 29" fill="none" stroke="#bd3545" strokeWidth="3"/>
      <path d="M68 36Q82 49 77 66" fill="none" stroke="#4b4d55" strokeWidth="2" opacity=".7"/>

      {/* Manos y cartera. */}
      <path d="M8 110Q20 101 31 110L28 118Q17 114 9 121Z" fill="#e0a87f" stroke="#8e5c4a" strokeWidth="1.2"/>
      <path d="M69 110Q80 101 92 110L91 121Q80 114 71 119Z" fill="#e0a87f" stroke="#8e5c4a" strokeWidth="1.2"/>
      <path d="M68 108Q78 99 86 108L83 125H68Z" fill="#4b2028" stroke="#241117" strokeWidth="1.5"/>
      <path d="M72 108Q76 101 80 108" fill="none" stroke="#d9a47d" strokeWidth="2"/>
      <path d="M34 145Q50 149 66 145" fill="none" stroke="#b62f40" strokeWidth="3"/>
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
