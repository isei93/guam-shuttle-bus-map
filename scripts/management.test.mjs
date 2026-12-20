import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validate} from '../public/data-validation.js';
const d=JSON.parse(fs.readFileSync(new URL('../data/schedule.json',import.meta.url)));
test('managed data has five names per stop and passes validation',()=>{
 assert.equal(validate(d),d);
 for(const s of d.stops)for(const l of ['zh-CN','zh-TW','en','ja','ko'])assert.ok(s.names[l]);
});
test('airport is a service window without invented departures',()=>{
 const w=d.serviceWindows.find(x=>x.routeId==='donki-airport');
 assert.equal(w.start,'12:45');assert.equal(w.end,'14:30');
 assert.equal(w.fromStopId,'donki');assert.equal(w.toStopId,'airport');
 assert.equal(w.fareUSD,5);assert.equal(w.freeThroughAge,5);
 assert.equal(d.trips.filter(t=>t.routeId===w.routeId).length,0);
});
test('editing invalid times and coordinates is rejected',()=>{
 let copy=structuredClone(d);copy.trips[0].calls[0].time='25:30';assert.throws(()=>validate(copy));
 copy=structuredClone(d);copy.stops[0].position=[100,0];assert.throws(()=>validate(copy));
});
