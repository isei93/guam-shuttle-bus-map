import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {guamParts,activeCalendars,isUpcoming} from '../src/time.ts';
const d=JSON.parse(fs.readFileSync(new URL('../data/schedule.json',import.meta.url)));
test('Guam clock uses UTC+10 across midnight',()=>{
 assert.deepEqual(guamParts(new Date('2026-12-19T15:30:00Z')),{date:'2026-12-20',time:'01:30'});
});
test('weekly calendars and explicit exceptions',()=>{
 assert.deepEqual(activeCalendars('2026-12-19',d.calendars.filter(c=>['mon-sat','sun'].includes(c.id)),[]),['mon-sat']);
 assert.deepEqual(activeCalendars('2026-12-20',d.calendars.filter(c=>['mon-sat','sun'].includes(c.id)),[]),['sun']);
 assert.deepEqual(activeCalendars('2026-12-20',d.calendars.filter(c=>['mon-sat','sun'].includes(c.id)),[{date:'2026-12-20',calendarId:'sun',active:false}]),[]);
});
test('upcoming uses selected Guam date',()=>{
 const now={date:'2026-12-19',time:'12:00'};
 assert.equal(isUpcoming('2026-12-19','11:59',now),false);
 assert.equal(isUpcoming('2026-12-19','12:00',now),true);
 assert.equal(isUpcoming('2026-12-20','01:00',now),true);
 assert.equal(isUpcoming('2026-12-18','23:00',now),false);
});
test('all calls reference known stops and valid times',()=>{
 const ids=new Set(d.stops.map(s=>s.id));
 for(const t of d.trips){assert.ok(d.routes.some(r=>r.id===t.routeId));assert.ok(d.calendars.some(c=>c.id===t.calendarId));
 for(const c of t.calls){assert.ok(ids.has(c.stopId));assert.match(c.time,/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/);}}
});
test('published exceptions to hourly pattern',()=>{
 const sun=d.trips.find(t=>t.id==='sun-14');
 assert.ok(!sun.calls.some(c=>c.stopId==='tumon-bay'||c.stopId==='holiday'));
 assert.equal(d.trips.find(t=>t.id==='mon-sat-21').calls.at(-1).time,'21:41');
 assert.equal(d.trips.find(t=>t.id==='sun-21').calls.at(-1).time,'21:45');
 assert.equal(d.trips.find(t=>t.id==='sun-last').calls[0].type,'departure');
});

test('Red holiday dates are withheld and mirrored tables respect effective date',()=>{
 assert.ok(!activeCalendars('2026-12-25',d.calendars,d.exceptions).some(x=>x.startsWith('red-')));
 assert.ok(!activeCalendars('2026-08-31',d.calendars,d.exceptions).some(x=>x.startsWith('red-')));
});
test('mirrored table examples retain published times',()=>{
 const t=d.trips.find(x=>x.id==='red-p2-3');
 assert.equal(t.calls.find(c=>c.stopId==='red-13').time,'10:33');
 assert.equal(t.calls.find(c=>c.stopId==='red-22').time,'11:33');
 assert.equal(d.trips.find(x=>x.id==='red-lovers-out-0').calls[0].time,'10:15');
});

test('planning after the last bus rolls over to the next service date',async()=>{
 const {groupDepartures}=await import('../src/time.ts');
 const groups=groupDepartures('donki','2026-12-19','22:30',d.trips,d.calendars,d.exceptions);
 const g=groups.find(x=>x.routeId==='donki-loop');
 assert.equal(g.next.date,'2026-12-20');
 assert.equal(g.next.time,'11:00');
 assert.ok(g.day.some(x=>x.time==='21:45'));
});
test('station departures are grouped by route and direction',async()=>{
 const {groupDepartures}=await import('../src/time.ts');
 const groups=groupDepartures('red-25','2026-12-20','09:00',d.trips,d.calendars,d.exceptions);
 const shopping=groups.filter(x=>x.routeId==='red-shopping');
 assert.ok(shopping.some(x=>x.direction==='stop:red-22'));
 assert.ok(shopping.some(x=>x.direction==='stop:red-13'));
 assert.ok(shopping.every(x=>x.day.every(t=>t.date==='2026-12-20')));
 assert.ok(shopping.every(x=>!x.next||x.next.time>='09:00'));
});
test('weekly service and withheld dates are respected when finding the next bus',async()=>{
 const {groupDepartures}=await import('../src/time.ts');
 const groups=groupDepartures('red-22','2026-12-24','12:00',d.trips,d.calendars,d.exceptions);
 const lovers=groups.find(x=>x.routeId==='red-lovers'&&x.direction==='stop:red-lovers');
 assert.equal(lovers.day.length,0);
 assert.equal(lovers.next.date,'2026-12-27');
 assert.equal(lovers.next.time,'10:15');
});
