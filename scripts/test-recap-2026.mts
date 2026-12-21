import {buildRecap} from '../src/components/recap2026Data.ts';
import assert from 'node:assert/strict';
const order=(id:string,created_at:string,estado='entregado',calificado=true)=>({id,created_at,estado,calificado,cafeteria_id:'c1',items:[{item_id:'a',item_nombre:'Americano',cantidad:2},{item_id:'b',item_nombre:'Sándwich',cantidad:1}]});
const input=[order('prior','2026-01-01T04:59:59Z'),order('a','2026-01-01T05:00:00Z'),order('b','2026-01-02T05:10:00Z'),order('b','2026-01-02T05:10:00Z'),order('cancel','2026-01-03T05:00:00Z','cancelado'),order('c','2027-01-01T04:59:59Z'),order('next','2027-01-01T05:00:00Z')];
const recap=buildRecap(input,{c1:'Bloque R'},{position:2,participants:30},[5,4,3]);
assert.equal(recap.orders,3);assert.equal(recap.quantity,9);assert.equal(recap.days,3);assert.equal(recap.streak,2);assert.equal(recap.favorite?.name,'Americano');assert.equal(recap.favorite?.count,6);assert.equal(recap.monthCounts[0],2);assert.equal(recap.monthCounts[11],1);assert.equal(recap.mean,4);assert.equal(recap.cafe?.name,'Bloque R');assert.equal(recap.combo?.count,3);assert.equal(recap.rank?.position,2);
const empty=buildRecap([],{},null,null);assert.equal(empty.orders,0);assert.equal(empty.favorite,null);assert.equal(empty.mean,null);assert.equal(empty.persona.name,'Un nuevo comienzo');
console.log('Annual recap checks passed: annual timezone boundaries, canceled orders, deduplication, products, streak, months, ratings, cafe, rank, combination, empty history.');

