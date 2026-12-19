import {appendRed} from './red.mjs';
import fs from 'node:fs';
const names=['Village of DONKI','Nikko','Tsubaki','Lotte','Westin','Dusit Place','Hyatt Regency','Tumon Bay Center','Holiday Resort','PIC','Hilton'];
const ids=['donki','nikko','tsubaki','lotte','westin','dusit','hyatt','tumon-bay','holiday','pic','hilton'];
const stops=names.map((name,i)=>({id:ids[i],name,position:null,positionStatus:'unverified'}));
const trips=[];
function add(day,id,minutes,sequence,notes=''){
 const calls=sequence.map(([index,minute])=>({stopId:ids[index],type:(index===0&&sequence.length>1&&minute===sequence.at(-1)[1])?'arrival':'departure',time:String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0')}));
 trips.push({id:day+'-'+id,routeId:'donki-loop',calendarId:day,calls,notes});
}
const normal=[0,1,2,3,4,5,6,7,8,9,10,0];
const offsets=[0,30,31,32,33,35,36,37,39,41,45,55];
for(let h=10;h<=20;h++){
 const seq=normal.map((s,i)=>[s,h*60+offsets[i]]).filter(([s],i)=>h!==10||i!==0);
 add('mon-sat',h,0,seq);
}
add('mon-sat',21,0,[[0,1260],[2,1280],[5,1283],[9,1289],[10,1291],[0,1301]]);
add('mon-sat','last',0,[[0,1305]],'Last pickup 21:45. Inform driver of hotel for drop-off.');
const sunOffsets=[0,22,23,24,25,27,28,29,31,43,47,60];
for(let h=10;h<=20;h++){
 const seq=normal.map((s,i)=>[s,h*60+sunOffsets[i]]).filter(([s],i)=>(h!==10||i!==0)&&(h<14||![7,8].includes(s)));
 add('sun',h,0,seq);
}
add('sun',21,0,[[0,1260],[2,1280],[5,1283],[9,1293],[10,1295],[0,1305]]);
add('sun','last',0,[[0,1305]],'Last pickup 21:45. Inform driver of hotel for drop-off.');
const data={version:1,timeZone:'Pacific/Guam',reviewed:'2026-12-19',sources:[{id:'donki-access',url:'https://www.villageofdonki.com/access/',image:'https://www.villageofdonki.com/assets/img/access/202510_shuttle_bus.jpg'},{id:'red-timetable',url:'https://guamredshuttle.com/article/timetable_en?lng=en-US'},{id:'red-map',url:'https://guamredshuttle.com/article/routemap_en?lng=en-US'}],operators:[{id:'donki',name:'Village of DONKI',status:'transcribed'},{id:'red',name:'Guam Red Shuttle',status:'unverified'}],calendars:[{id:'mon-sat',days:[1,2,3,4,5,6]},{id:'sun',days:[0]}],routes:[{id:'donki-loop',operatorId:'donki',name:'DONKI hotel shuttle',sourceId:'donki-access',status:'transcribed'}],stops,trips,exceptions:[],limitations:['Official Red Shuttle page HTML was empty; Red trips are transcribed from a third-party mirrored branded PDF and remain provisional.','DONKI holiday exceptions are unconfirmed. Published weekly schedule may change.','Airport service is advertised 12:45–14:30 daily, one way to airport; individual departures unconfirmed.','Final 21:45 pickup has on-request hotel drop-off; intermediate times unconfirmed.']};
const geo=JSON.parse(fs.readFileSync(new URL('../data/osm-places.json',import.meta.url),'utf8'));
for(let i=0;i<stops.length;i++){const g=geo[i]?.result;if(g&&Number(g.lat)>13&&Number(g.lat)<14&&Number(g.lon)>144&&Number(g.lon)<145){stops[i].position=[Number(g.lat),Number(g.lon)];stops[i].positionStatus='osm-place-approximate';stops[i].positionSource={osmType:g.osm_type,osmId:g.osm_id,displayName:g.display_name};}}
appendRed(data);
fs.writeFileSync(new URL('../data/schedule.json',import.meta.url),JSON.stringify(data,null,2)+'\n');
