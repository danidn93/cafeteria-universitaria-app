import { supabase } from '@/services/supabaseClient';
import { START, END, buildRecap } from './recap2026Data';
import type { RecapOrder, Rank } from './recap2026Data';

const PAGE=500;
export async function loadAnnualRecap(userId: string, knownNames: Record<string,string>) {
  const orders:RecapOrder[]=[];
  for(let offset=0;;offset+=PAGE) {
    const {data,error}=await supabase.from('pedidos_pwa')
      .select('id, estado, created_at, calificado, cafeteria_id, items:pedido_pwa_items(item_id,item_nombre,cantidad)')
      .eq('user_id',userId).eq('estado','entregado').gte('created_at',START).lt('created_at',END)
      .order('id',{ascending:true}).range(offset,offset+PAGE-1);
    if(error) throw error;
    const page=(data||[]) as unknown as RecapOrder[];
    orders.push(...page);
    if(page.length<PAGE) break;
  }
  const names={...knownNames};
  const cafeIds=[...new Set(orders.flatMap(o=>o.cafeteria_id?[o.cafeteria_id]:[]))].filter(id=>!names[id]);
  if(cafeIds.length) {
    const {data}=await supabase.from('configuracion').select('id,nombre_local').in('id',cafeIds);
    for(const cafe of data||[]) names[cafe.id]=cafe.nombre_local;
  }
  const rated=orders.filter(o=>o.calificado);
  async function ratings() {
    if(!rated.length) return [];
    const scores=new Map<string,number>();
    // Only the user's stars; never request private comments.
    for(let i=0;i<rated.length;i+=100) {
      const {data,error}=await supabase.from('calificaciones_pwa').select('pedido_id,estrellas')
        .eq('user_id',userId).in('pedido_id',rated.slice(i,i+100).map(o=>o.id));
      if(error) return null;
      for(const row of data||[]) {const n=Number(row.estrellas);if(n>=1&&n<=5) scores.set(row.pedido_id,n);}
    }
    return scores.size===rated.length?[...scores.values()]:null;
  }
  async function ranking():Promise<Rank|null> {
    if(!orders.length) return null;
    const {data,error}=await supabase.rpc('get_user_2026_cafe_rank',{p_user_id:userId});
    if(error) return null; // The rest of the recap works before the SQL migration is applied.
    const value=Array.isArray(data)?data[0]:data;
    const position=Number(value?.position), participants=Number(value?.participants);
    return Number.isSafeInteger(position)&&Number.isSafeInteger(participants)&&position>0&&participants>=position?{position,participants}:null;
  }
  const [rank,stars]=await Promise.all([ranking(),ratings()]);
  return buildRecap(orders,names,rank,stars);
}
