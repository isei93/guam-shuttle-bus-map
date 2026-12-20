export const GUAM_TIMEZONE='Pacific/Guam';

export function guamParts(date=new Date()){
 const p=new Intl.DateTimeFormat('en-CA',{timeZone:GUAM_TIMEZONE,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(date);
 const v=(k:string)=>p.find(x=>x.type===k)?.value??'';
 const hour=v('hour')==='24'?'00':v('hour');
 return {date:v('year')+'-'+v('month')+'-'+v('day'),time:hour+':'+v('minute')};
}
export function activeCalendars(date:string,calendars:{id:string;days:number[];startDate?:string;endDate?:string}[],exceptions:{date:string;calendarId:string;active:boolean}[]){
 const day=new Date(date+'T12:00:00Z').getUTCDay();
 return calendars.filter(c=>{if((c.startDate&&date<c.startDate)||(c.endDate&&date>c.endDate))return false;const ex=exceptions.find(e=>e.date===date&&e.calendarId===c.id);return ex?ex.active:c.days.includes(day)}).map(c=>c.id);
}
export function isUpcoming(date:string,time:string,now:{date:string;time:string}){
 return date>now.date||(date===now.date&&time>=now.time);
}

export type Calendar={id:string;days:number[];startDate?:string;endDate?:string};
export type Exception={date:string;calendarId:string;active:boolean};
export type ScheduleTrip={id:string;routeId:string;calendarId:string;calls:{stopId:string;time:string;type:string}[]};
export type Departure={date:string;time:string;trip:ScheduleTrip;direction:string;callIndex:number};
export type DepartureGroup={routeId:string;direction:string;day:Departure[];next:Departure|undefined};

export function addDays(date:string,days:number){
 const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+days);
 return d.toISOString().slice(0,10);
}

// Direction is derived from the published trip and stop sequence. Shopping
// loops visit Kmart twice, so the call index matters.
export function directionFor(trip:ScheduleTrip,index:number):string{
 const stop=trip.calls[index].stopId;
 switch(trip.routeId){
  case 'donki-loop':return stop==='donki'?'hotels':'stop:donki';
  case 'red-north':return 'stop:red-22';
  case 'red-south':return 'stop:red-13';
  case 'red-shopping':
   return trip.calls.slice(index+1).some(c=>c.stopId==='red-22')||['red-13','red-26','red-21'].includes(stop)
    ?'stop:red-22':'stop:red-13';
  case 'red-night':return trip.id.includes('-out-')?'stop:red-market':'hotels';
  case 'red-flea':return trip.id.includes('-out')?'stop:red-flea':'hotels';
  case 'red-lovers':return trip.id.includes('-out-')?'stop:red-lovers':'stop:red-22';
  default:return trip.calls.length?'stop:'+trip.calls[trip.calls.length-1].stopId:'unknown';
 }
}

// Include the whole selected day, then search subsequent days for the
// nearest departure at or after the requested local time.
export function groupDepartures(stopId:string,date:string,time:string,trips:ScheduleTrip[],calendars:Calendar[],exceptions:Exception[],horizon=14):DepartureGroup[]{
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))return [];
 const groups=new Map<string,DepartureGroup>();
 for(const trip of trips)trip.calls.forEach((c,i)=>{
  if(c.stopId!==stopId||c.type!=='departure')return;
  const direction=directionFor(trip,i),key=trip.routeId+'|'+direction;
  if(!groups.has(key))groups.set(key,{routeId:trip.routeId,direction,day:[],next:undefined});
 });
 for(let offset=0;offset<=horizon;offset++){
  const d=addDays(date,offset),active=new Set(activeCalendars(d,calendars,exceptions));
  for(const trip of trips){
   if(!active.has(trip.calendarId))continue;
   trip.calls.forEach((c,i)=>{
    if(c.stopId!==stopId||c.type!=='departure')return;
    const direction=directionFor(trip,i),g=groups.get(trip.routeId+'|'+direction)!;
    const dep={date:d,time:c.time,trip,direction,callIndex:i};
    if(offset===0)g.day.push(dep);
    if((offset>0||c.time>=time)&&(!g.next||d+'T'+c.time<g.next.date+'T'+g.next.time))g.next=dep;
   });
  }
 }
 const cmp=(a:Departure,b:Departure)=>(a.date+'T'+a.time).localeCompare(b.date+'T'+b.time);
 for(const g of groups.values())g.day.sort(cmp);
 return [...groups.values()].sort((a,b)=>a.next&&b.next?cmp(a.next,b.next):a.next?-1:b.next?1:(a.routeId+a.direction).localeCompare(b.routeId+b.direction));
}
