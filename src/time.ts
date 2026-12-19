export function guamParts(date=new Date()){
 const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Pacific/Guam',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(date);
 const v=(k:string)=>p.find(x=>x.type===k)?.value??'';
 return {date:v('year')+'-'+v('month')+'-'+v('day'),time:v('hour')+':'+v('minute')};
}
export function activeCalendars(date:string,calendars:{id:string;days:number[];startDate?:string;endDate?:string}[],exceptions:{date:string;calendarId:string;active:boolean}[]){
 const day=new Date(date+'T12:00:00Z').getUTCDay();
 return calendars.filter(c=>{if((c.startDate&&date<c.startDate)||(c.endDate&&date>c.endDate))return false;const ex=exceptions.find(e=>e.date===date&&e.calendarId===c.id);return ex?ex.active:c.days.includes(day)}).map(c=>c.id);
}
export function isUpcoming(date:string,time:string,now:{date:string;time:string}){
 return date>now.date||(date===now.date&&time>=now.time);
}
