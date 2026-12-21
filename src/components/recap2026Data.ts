// Annual recap calculations. All calendar grouping follows continental Ecuador.
export const YEAR = 2026;
export const START = '2026-01-01T05:00:00.000Z';
export const END = '2027-01-01T05:00:00.000Z';
const tz = 'America/Guayaquil';
const calendar = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' });
export const months = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const weekdays = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
export type RecapOrder = { id: string; estado: string; created_at: string; calificado: boolean; cafeteria_id: string | null; items: { item_id: string | null; item_nombre: string | null; cantidad: number | string | null }[] | null };
export type Product = { id: string | null; name: string; count: number };
export type Rank = { position: number; participants: number };
const clean = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const top = <T,>(items: T[], score: (x: T) => number) => [...items].sort((a,b) => score(b)-score(a))[0];
const dateParts = (value: string) => {
  const parts = calendar.formatToParts(new Date(value));
  const read = (key: string) => Number(parts.find(x => x.type === key)?.value);
  const year = read('year'), month = read('month'), day = read('day'), hour = read('hour');
  const dayIndex = Math.floor(Date.UTC(year,month-1,day)/86400000);
  return { month, hour, dayIndex, week: new Date(dayIndex*86400000).getUTCDay(), key: [year, String(month).padStart(2,'0'), String(day).padStart(2,'0')].join('-') };
};
export const formatDate = (value: string | null) => value ? new Date(value).toLocaleDateString('es-EC',{timeZone:tz, day:'numeric',month:'long'}) : '—';

export function buildRecap(input: RecapOrder[], names: Record<string,string>, rank: Rank | null, stars: number[] | null) {
  const seen = new Set<string>();
  const orders = input.filter(o => {
    const d = Date.parse(o.created_at);
    if(o.estado !== 'entregado' || !Number.isFinite(d) || d < Date.parse(START) || d >= Date.parse(END) || seen.has(o.id)) return false;
    seen.add(o.id); return true;
  }).sort((a,b) => Date.parse(a.created_at)-Date.parse(b.created_at));
  const monthCounts = months.map(() => 0), hourCounts = Array.from({length:24},()=>0), weekCounts = weekdays.map(()=>0);
  const products = new Map<string,Product>(), days = new Map<number,number>(), cafes = new Map<string,number>(), combos = new Map<string,number>();
  let quantity = 0;
  for (const order of orders) {
    const p = dateParts(order.created_at);
    monthCounts[p.month-1]++; hourCounts[p.hour]++; weekCounts[p.week]++;
    days.set(p.dayIndex,(days.get(p.dayIndex)||0)+1);
    if(order.cafeteria_id) cafes.set(order.cafeteria_id,(cafes.get(order.cafeteria_id)||0)+1);
    const combo = new Set<string>();
    for (const row of order.items || []) {
      const count = Number(row.cantidad), name = row.item_nombre?.trim();
      if (!name || !Number.isFinite(count) || count<=0) continue;
      quantity += count;
      const key = row.item_id || clean(name);
      const old = products.get(key);
      products.set(key,{id:row.item_id,name,count:(old?.count||0)+count});
      combo.add(name);
    }
    if(combo.size >= 2) {
      const key = [...combo].sort((a,b)=>a.localeCompare(b,'es')).join(' + ');
      combos.set(key,(combos.get(key)||0)+1);
    }
  }
  const sorted = [...products.values()].sort((a,b)=>b.count-a.count || a.name.localeCompare(b.name,'es'));
  const favorite=sorted[0]||null, monthIndex=monthCounts.indexOf(Math.max(...monthCounts)), hour=hourCounts.indexOf(Math.max(...hourCounts)), weekday=weekCounts.indexOf(Math.max(...weekCounts));
  let streak=0, current=0, prev=-Infinity;
  for (const d of [...days.keys()].sort((a,b)=>a-b)) { current=d===prev+1?current+1:1; streak=Math.max(streak,current); prev=d; }
  const cafe=top([...cafes], x=>x[1]), bestDay=top([...days], x=>x[1]), combo=top([...combos], x=>x[1]);
  const ratings=orders.filter(o=>o.calificado).length;
  const mean = stars && stars.length===ratings && ratings>0 ? stars.reduce((s,x)=>s+x,0)/stars.length : null;
  const favoriteName=clean(favorite?.name||'');
  let persona={name:'Buen compañero',description:'Cada visita hizo de este año un buen momento.'};
  if(!orders.length) persona={name:'Un nuevo comienzo',description:'Tu próxima pausa cafetera está por llegar.'};
  else if(rank && rank.position<=10) persona={name:'La leyenda de la cafetería',description:'Estás entre los diez usuarios más activos del año.'};
  else if(orders.length>=5 && ratings / orders.length >= .85) persona={name:'El crítico gastronómico',description:'Tu opinión acompañó casi todos tus pedidos.'};
  else if(sorted.length>=8) persona={name:'El explorador del menú',description:'Probaste una gran variedad de sabores.'};
  else if(/cafe|capuchino|cappuccino|latte|espresso|americano/.test(favoriteName)) persona={name:'El cafetero fiel',description:'Tu producto favorito fue una auténtica pausa de café.'};
  else if(/dulce|chocolate|pastel|torta|galleta|postre|brownie|muffin/.test(favoriteName)) persona={name:'El amante de lo dulce',description:'Los sabores dulces fueron protagonistas de tus pedidos.'};
  else if(hour<10) persona={name:'El madrugador',description:'Tus pedidos se concentraron en las primeras horas del día.'};
  return {orders:orders.length,quantity,days:days.size,products:sorted,favorite,monthCounts,month:months[monthIndex],monthCount:monthCounts[monthIndex],hour,weekday:weekdays[weekday],streak,
    cafe:cafe?{name:names[cafe[0]]||'Cafetería UNEMI',count:cafe[1]}:null, ratings,mean,rank:orders.length?rank:null,persona,
    first:orders[0]?.created_at||null,last:orders.at(-1)?.created_at||null,bestDay:bestDay?{date:new Date(bestDay[0]*86400000+5*3600000).toISOString(),count:bestDay[1]}:null,combo:combo&&combo[1]>1?{name:combo[0],count:combo[1]}:null};
}
export type Recap = ReturnType<typeof buildRecap>;
