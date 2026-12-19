import fs from 'node:fs';
export function appendRed(data){
 const tables=JSON.parse(fs.readFileSync(new URL('../data/red-tables.json',import.meta.url),'utf8'));
 const names={'1':'Hotel Nikko','1A':'The Tsubaki Tower','2':'Lotte Hotel Guam','3':'Westin / Reef Hotel','4':'Dusit Beach / Dusit Place Tumon Bay','5':'Sandcastle / Hyatt Regency','6':'Across Tumon Sands Plaza','7':'Holiday Resort / Crowne Plaza','8':'Pacific Islands Club','9':'Ypao Park / Guam Visitors Bureau','10':'Hilton Guam','11':'Rihga Royal Laguna','12':'Hoshino Resorts Risonare Guam','13':'Guam Premier Outlets','14':'Across Pacific Island Club','16':'Across Holiday Resort / Crowne Plaza','17':'Acanta Mall / Grand Plaza','19':'Across Hyatt Regency','21':'JP Superstore','22':'Micronesia Mall','23':'Across Westin / Pacific Place','24':'The Beach','25':'Kmart','26':'Don Don Donki Guam','market':'Chamorro Village','flea':'Dededo Flea Market','lovers':'Two Lovers Point'};
 const places=JSON.parse(fs.readFileSync(new URL('../data/red-osm-places.json',import.meta.url),'utf8'));
 const locations={'14':'pic','16':'holiday','1':'nikko','1A':'tsubaki','2':'lotte','3':'westin','8':'pic','10':'hilton','26':'donki'};
 for(const [id,name] of Object.entries(names)){
  const match=data.stops.find(s=>s.id===locations[id]);const g=places[id];
  data.stops.push({id:'red-'+id,name,position:g?[Number(g.lat),Number(g.lon)]:match?.position??null,positionStatus:g||match?.position?'osm-landmark-approximate':'unverified',...(g?{positionSource:{osmType:g.osm_type,osmId:g.osm_id,displayName:g.display_name}}:match?.positionSource?{positionSource:match.positionSource}:{})});
 }
 data.sources.push({id:'red-pdf-mirror',url:'https://www.coconuts-shin.com/pg/guam/lamlam/timetable_en.pdf',status:'third-party-mirror',effectiveFrom:'2026-09-01'});
 data.calendars.push({id:'red-mon-sat',days:[1,2,3,4,5,6],startDate:'2026-09-01'},{id:'red-sun',days:[0],startDate:'2026-09-01'},{id:'red-wed',days:[3],startDate:'2026-09-01'},{id:'red-sat',days:[6],startDate:'2026-09-01'});
 const routeInfo=[
  ['red-north','Tumon northbound','red-mon-sat','Micronesia Mall'],
  ['red-south','Tumon southbound','red-mon-sat','Guam Premier Outlets'],
  ['red-shopping','Shopping Mall Shuttle','red-mon-sat','Shopping loop'],
  ['red-night','Chamorro Village Night Market','red-wed','Chamorro Village / hotels'],
  ['red-flea','Flea Market Shuttle','red-sat','Flea Market / hotels'],
  ['red-lovers','Two Lovers Point Sunday Shuttle','red-sun','Two Lovers Point / Micronesia Mall']
 ];
 for(const date of ['2026-12-24','2026-12-25'])for(const calendarId of ['red-mon-sat','red-sun','red-wed','red-sat'])data.exceptions.push({date,calendarId,active:false,reason:'Regular times withheld pending confirmation of Christmas service notice.'});
 for(const [id,name,calendar,direction] of routeInfo)data.routes.push({id,operatorId:'red',name,status:'mirror-provisional',direction,sourceId:'red-pdf-mirror'});
 for(const p of tables){
  const route=p.page<=2?'red-north':p.page<=4?'red-south':'red-shopping';
  const cal=p.page%2===0?'red-sun':'red-mon-sat';
  const count=p.rows[0].times.length;
  for(let col=0;col<count;col++){
   const calls=p.rows.flatMap((row,i)=>row.times[col]?[{stopId:'red-'+row.stopId,time:row.times[col],type:(i===p.rows.length-1?'arrival':'departure')}]:[]);
   data.trips.push({id:'red-p'+p.page+'-'+(col+1),routeId:route,calendarId:cal,calls,sourcePage:p.page,notes:'Third-party mirror; verify with operator.'});
  }
 }
 function add(id,route,calendar,calls,page){
  data.trips.push({id,routeId:route,calendarId:calendar,sourcePage:page,notes:'Third-party mirror; verify with operator.',calls:calls.map(([id,time,type])=>({stopId:'red-'+id,time,type:type??'departure'}))});
 }
 for(let n=0;n<2;n++){
  const ids=['12','11','10','14','16','17','19','21','23','1','1A','2'];
  const times=n===0?['19:30','19:34','19:42','19:45','19:50','19:51','19:53','19:56','19:57','19:59','20:00','20:01']:['20:30','20:34','20:42','20:45','20:50','20:51','20:53','20:56','20:57','20:59','21:00','21:01'];
  add('red-night-out-'+n,'red-night','red-wed',[['13',n?'18:30':'17:45'],['market',n?'18:50':'18:05','arrival']],7);
  add('red-night-back-'+n,'red-night','red-wed',[['market',n?'20:15':'19:15'],...ids.map((id,i)=>[id,times[i]])],7);
 }
 const fleaIds=['12','11','10','14','16','17','19','21','23','1','1A','2','flea'];
 const fleaTimes=['05:45','05:48','05:56','06:01','06:04','06:06','06:08','06:15','06:20','06:22','06:23','06:24','06:40'];
 add('red-flea-out','red-flea','red-sat',fleaIds.map((id,i)=>[id,fleaTimes[i],i===12?'arrival':'departure']),8);
 const backIds=['flea','23','1','1A','2','4','5','6','7','8','10','11','12'];
 const backTimes=['08:00','08:15','08:18','08:19','08:20','08:23','08:24','08:25','08:28','08:31','08:34','08:42','08:45'];
 add('red-flea-back','red-flea','red-sat',backIds.map((id,i)=>[id,backTimes[i]]),8);
 for(let i=0;i<4;i++){
  const a=['10:15','11:00','11:45','12:35'],b=['10:25','11:10','11:55','12:45'],c=['11:15','12:00','12:50','13:35'],d=['11:35','12:20','13:10','13:55'];
  add('red-lovers-out-'+i,'red-lovers','red-sun',[['22',a[i]],['lovers',b[i],'arrival']],9);
  add('red-lovers-back-'+i,'red-lovers','red-sun',[['lovers',c[i]],['22',d[i],'arrival']],9);
 }
 data.sources.push({id:'red-official-home',url:'https://guamredshuttle.com/?lng=en-US'});
 data.operators.find(o=>o.id==='red').status='mirror-provisional';
 data.limitations.push('Red Shuttle PDF is a third-party mirror dated 2026-09-01; current official publication and holiday exceptions could not be independently confirmed.');
}
