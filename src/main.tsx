import React,{useEffect,useMemo,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './style.css';
import {guamParts,groupDepartures,activeCalendars,type Departure} from './time';
import {
 LANGUAGE_CODE,
 LANGUAGE_OPTIONS,
 ROUTE_METAS,
 UI_TEXT,
 buildTimetableMatrix,
 formatCountdown,
 getNextServiceDate,
 getStopBadge,
 getTripEndpoints,
 routeMetaById,
 splitRoundTrip,
 type Data,
 type Lang,
 type RouteMeta,
 type Stop,
 type Trip
} from './routeMeta';
import {
 MAP_AREA_LABELS,
 getRouteMapAsset,
 getRoutePathSegments,
 getStopPosition,
 pickDefaultRouteMapLang
} from './routePaths';
import {ROAD_ROUTE_GEOMETRY} from './routeRoadGeometry';
import raw from '../data/schedule.json';

const initialData=raw as unknown as Data;

function initialLang():Lang{
 const q=new URLSearchParams(location.search).get('lang');
 if(q==='zh-CN')return 'cn';
 if(q==='zh-TW')return 'zh';
 if(q==='ja')return 'ja';
 if(q==='ko')return 'ko';
 if(q==='en')return 'en';
 return 'cn';
}

function calendarLabel(calId:string,lang:Lang):string{
 const t=UI_TEXT[lang];
 if(calId==='mon-sat'||calId==='red-mon-sat')return t.monSat;
 if(calId==='sun'||calId==='red-sun')return t.sun;
 if(calId==='red-wed')return t.wedOnly;
 if(calId==='red-sat')return t.satOnly;
 return t.daily;
}

function formatDateWithWeekday(date:string,lang:Lang):string{
 const d=new Date(date+'T12:00:00Z');
 try{
  const wd=new Intl.DateTimeFormat(LANGUAGE_CODE[lang],{weekday:'short',timeZone:'UTC'}).format(d);
  return `${date} (${wd})`;
 }catch{
  return date;
 }
}

function pickDefaultCalendar(meta:RouteMeta,activeCals:string[]):string{
 const matched=meta.calendarIds.find(id=>activeCals.includes(id));
 return matched||meta.calendarIds[0];
}

function distanceMeters(a:[number,number],b:[number,number]):number{
 const R=6371000;
 const dLat=((b[0]-a[0])*Math.PI)/180;
 const dLng=((b[1]-a[1])*Math.PI)/180;
 const lat1=(a[0]*Math.PI)/180;
 const lat2=(b[0]*Math.PI)/180;
 const h=Math.sin(dLat/2)**2+Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLng/2)**2;
 return 2*R*Math.asin(Math.sqrt(h));
}

function formatDistance(meters:number):string{
 if(meters<1000)return `${Math.max(10,Math.round(meters/10)*10)} m`;
 if(meters<100000)return `${(meters/1000).toFixed(1)} km`;
 return `${Math.round(meters/1000)} km`;
}

function MatrixTable({
 title,
 trips,
 routeId,
 operatorId,
 stops,
 selectedStopId,
 onSelectStop,
 stopName,
 lang,
 isActiveDay,
 selectedTime,
 tableScrollRef
}:{
 title?:string;
 trips:Trip[];
 routeId:string;
 operatorId:'red'|'donki';
 stops:Stop[];
 selectedStopId:string;
 onSelectStop:(stopId:string)=>void;
 stopName:(s:Stop)=>string;
 lang:Lang;
 isActiveDay:boolean;
 selectedTime:string;
 tableScrollRef?:React.RefObject<HTMLDivElement>;
}){
 const t=UI_TEXT[lang];
 const matrix=useMemo(()=>buildTimetableMatrix(trips,routeId),[trips,routeId]);
 if(!matrix.rows.length||!matrix.trips.length)return null;

 // Determine which trip column is next upcoming when viewing active date
 const nextTripIdx=useMemo(()=>{
  if(!isActiveDay)return -1;
  return matrix.trips.findIndex(trip=>{
   const lastTime=trip.calls[trip.calls.length-1]?.time||'00:00';
   return lastTime>=selectedTime;
  });
 },[matrix.trips,isActiveDay,selectedTime]);

 const stopMap=useMemo(()=>new Map(stops.map(s=>[s.id,s])),[stops]);

 return (
  <div className="matrix-section">
   {title&&<h4 className="matrix-section-title">{title}</h4>}
   <div className="matrix-scroll" ref={tableScrollRef}>
    <table className="matrix-table">
     <thead>
      <tr>
       <th className="sticky-col">{t.stopCol}</th>
       {matrix.trips.map((trip,idx)=>{
        const isNext=idx===nextTripIdx;
        const lastTime=trip.calls[trip.calls.length-1]?.time||'00:00';
        const isPast=isActiveDay&&lastTime<selectedTime;
        const isLastSpecial=trip.id.endsWith('-last');
        const colLabel=lang==='en'
         ?`${t.tripCol}${idx+1}`
         :lang==='ko'
          ?`${idx+1}회`
          :lang==='ja'
           ?`${idx+1}便`
           :`${t.tripCol}${idx+1}班`;
        return (
         <th
          key={trip.id}
          data-trip-idx={idx}
          className={`${isNext?`col-next ${operatorId}`:''} ${isPast?'col-past':''}`}
         >
          {colLabel}
          {isNext&&<span className="col-next-tag">{t.nextTrip}</span>}
          {isLastSpecial&&!isNext&&<span className="col-next-tag">*</span>}
         </th>
        );
       })}
      </tr>
     </thead>
     <tbody>
      {matrix.rows.map(row=>{
       const stop=stopMap.get(row.stopId);
       const label=stop?stopName(stop):row.stopId;
       const roleText=row.role==='start'
        ?t.startLabel
        :row.role==='end'
         ?t.endLabel
         :row.role==='return'
          ?t.returnLabel
          :'';
       const isSelected=selectedStopId===row.stopId;
       return (
        <tr key={row.key} className={isSelected?'selected-stop-row':''}>
         <th className="sticky-col">
          <button
           type="button"
           className="stop-row-btn"
           onClick={()=>onSelectStop(row.stopId)}
           title={t.showOnMap}
          >
           <span className={`stop-code ${operatorId}`}>{getStopBadge(row.stopId)}</span>
           <span className="stop-row-name">
            {label}
            {roleText&&<span className="stop-row-role">({roleText})</span>}
           </span>
          </button>
         </th>
         {matrix.trips.map((trip,idx)=>{
          const call=matrix.cells[row.key]?.[idx];
          const isNext=idx===nextTripIdx;
          const lastTime=trip.calls[trip.calls.length-1]?.time||'00:00';
          const isPast=isActiveDay&&lastTime<selectedTime;
          const isLastSpecial=trip.id.endsWith('-last')&&Boolean(call);
          const cellClass=[
           isNext?`col-next ${operatorId}`:'',
           isPast?'col-past':'',
           !call?'cell-empty':'',
           isLastSpecial?'last-pickup-cell':''
          ].filter(Boolean).join(' ');
          return (
           <td
            key={trip.id}
            className={cellClass}
            title={isLastSpecial?t.lastPickupNote:undefined}
           >
            {call?call.time:'—'}
           </td>
          );
         })}
        </tr>
       );
      })}
     </tbody>
    </table>
   </div>
  </div>
 );
}

function AirportWindowCard({
 lang,
 fareUSD,
 start,
 end,
 isActive
}:{
 lang:Lang;
 fareUSD:number;
 start:string;
 end:string;
 isActive:boolean;
}){
 const t=UI_TEXT[lang];
 const hoursLabel=lang==='cn'?'每日服务时段':lang==='zh'?'每日服務時段':lang==='ja'?'毎日運行時間帯':lang==='ko'?'매일 운행 시간대':'Daily window';
 const fareLabel=lang==='cn'?'单程票价':lang==='zh'?'單程票價':lang==='ja'?'片道運賃':lang==='ko'?'편도 요금':'One-way fare';
 const childLabel=lang==='cn'?'5岁及以下免费':lang==='zh'?'5歲及以下免費':lang==='ja'?'5歳以下無料':lang==='ko'?'5세 이하 무료':'Children 5 & under free';
 const payLabel=lang==='cn'?'购票方式':lang==='zh'?'購票方式':lang==='ja'?'お支払い':lang==='ko'?'결제 안내':'Payment';
 return (
  <div className="airport-card">
   <div className="airport-route-visual">
    <div className="airport-point">{t.airportFrom}</div>
    <div className="airport-line" aria-hidden="true"/>
    <div className="airport-point">{t.airportTo}</div>
   </div>
   <div className="airport-facts">
    <div className="airport-fact">
     <div className="airport-fact-label">{hoursLabel}</div>
     <div className="airport-fact-value donki tabular">{start}–{end}</div>
    </div>
    <div className="airport-fact">
     <div className="airport-fact-label">{fareLabel}</div>
     <div className="airport-fact-value tabular">US${fareUSD}</div>
     <div className="airport-fact-label">{childLabel}</div>
    </div>
    <div className="airport-fact">
     <div className="airport-fact-label">{payLabel}</div>
     <div className="airport-note">{t.airportPayment}</div>
    </div>
   </div>
   <p className="airport-note">
    <strong>{t.airportWindowBadge}</strong> · {t.airportNoExactTimes}
    {!isActive&&` (${t.notRunningOnDate})`}
   </p>
  </div>
 );
}

function App(){
 const [data,setData]=useState<Data>(initialData);
 useEffect(()=>{
  fetch(new URL('./schedule.json',document.baseURI))
   .then(r=>r.ok&&r.headers.get('content-type')?.includes('json')?r.json():null)
   .then(d=>{if(d?.stops&&d?.trips&&d?.routes)setData(d);})
   .catch(()=>{});
 },[]);

 const [lang,setLang]=useState<Lang>(initialLang);
 const [now,setNow]=useState(guamParts);
 const [date,setDate]=useState(()=>guamParts().date);
 const [time,setTime]=useState(()=>guamParts().time);
 const [followNow,setFollowNow]=useState(true);
 const [viewMode,setViewMode]=useState<'timetable'|'stops'>('timetable');
 const [selectedRouteId,setSelectedRouteId]=useState('red-north');
 const [selectedCalendarId,setSelectedCalendarId]=useState<string>('red-mon-sat');
 const [selectedStopId,setSelectedStopId]=useState('red-13');
 const [stopQuery,setStopQuery]=useState('');
 const [showMapLine,setShowMapLine]=useState(true);
 const [mapLang,setMapLang]=useState<Lang>(initialLang);
 const [useCleanBase,setUseCleanBase]=useState<boolean>(false);
 const [showStopLabels,setShowStopLabels]=useState(true);
 const [routeMapOpen,setRouteMapOpen]=useState(false);
 const [routeMapLang,setRouteMapLang]=useState<'ja'|'en'>(()=>initialLang()==='ja'?'ja':'en');
 const [userPos,setUserPos]=useState<{lat:number;lng:number;accuracy:number}|null>(null);
 const [locating,setLocating]=useState(false);
 const [locateError,setLocateError]=useState<string|null>(null);

 const mapDiv=useRef<HTMLDivElement>(null);
 const mapRef=useRef<L.Map|null>(null);
 const tileLayerRef=useRef<L.TileLayer|null>(null);
 const layerRef=useRef<L.LayerGroup|null>(null);
 const userLayerRef=useRef<L.LayerGroup|null>(null);
 const matrixScrollRef=useRef<HTMLDivElement>(null);

 useEffect(()=>{
  document.documentElement.lang=LANGUAGE_CODE[lang];
 },[lang]);

 // Always keep current time synced strictly to Guam time (UTC+10), including when resuming mobile tab
 useEffect(()=>{
  const syncNow=()=>{
   const n=guamParts();
   setNow(n);
   if(followNow){
    setDate(n.date);
    setTime(n.time);
   }
  };
  const id=setInterval(syncNow,10000);
  const onVis=()=>{if(document.visibilityState==='visible')syncNow();};
  document.addEventListener('visibilitychange',onVis);
  window.addEventListener('focus',syncNow);
  return()=>{
   clearInterval(id);
   document.removeEventListener('visibilitychange',onVis);
   window.removeEventListener('focus',syncNow);
  };
 },[followNow]);

 // ESC key closes Route Map modal
 useEffect(()=>{
  if(!routeMapOpen)return;
  const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape')setRouteMapOpen(false);};
  window.addEventListener('keydown',onKey);
  return()=>window.removeEventListener('keydown',onKey);
 },[routeMapOpen]);

 function changeLanguage(l:Lang){
  setLang(l);
  setMapLang(l); // Default map language follows page language on change
  if(l==='en')setUseCleanBase(false);
  const url=new URL(location.href);
  url.searchParams.set('lang',LANGUAGE_CODE[l]);
  history.replaceState(null,'',url);
 }

 const t=UI_TEXT[lang];
 const activeCals=useMemo(()=>activeCalendars(date,data.calendars,data.exceptions),[date,data.calendars,data.exceptions]);
 const activeMeta=useMemo(()=>routeMetaById(selectedRouteId)||ROUTE_METAS[0],[selectedRouteId]);
 const isChristmas=['2026-12-24','2026-12-25'].includes(date);

 // Keep calendar tab synced when switching route or changing date
 useEffect(()=>{
  const nextCal=pickDefaultCalendar(activeMeta,activeCals);
  setSelectedCalendarId(nextCal);
 },[activeMeta.id,date]);

 const stopName=(s:Stop)=>s.names?.[LANGUAGE_CODE[lang]]||s.name;
 const mapStopName=(s:Stop)=>s.names?.[LANGUAGE_CODE[mapLang]]||s.name;
 const stopMap=useMemo(()=>new Map(data.stops.map(s=>[s.id,s])),[data.stops]);

 const redMetas=ROUTE_METAS.filter(m=>m.operatorId==='red');
 const donkiMetas=ROUTE_METAS.filter(m=>m.operatorId==='donki');

 // Trips for selected route + calendar tab
 const routeTrips=useMemo(()=>{
  return data.trips.filter(tr=>tr.routeId===activeMeta.id&&tr.calendarId===selectedCalendarId);
 },[data.trips,activeMeta.id,selectedCalendarId]);

 const routeIsRunningOnDate=activeMeta.calendarIds.some(id=>activeCals.includes(id));
 const viewingActiveCalendar=activeCals.includes(selectedCalendarId);
 const nextServiceDate=useMemo(()=>
  routeIsRunningOnDate?null:getNextServiceDate(date,activeMeta.calendarIds,data.calendars,data.exceptions,21),
 [routeIsRunningOnDate,date,activeMeta.calendarIds,data.calendars,data.exceptions]);

 // Stops belonging to current route (in timetable order) or all stops (in stops mode)
 const routeStopIds=useMemo(()=>{
  if(activeMeta.isServiceWindow)return ['donki','airport'];
  const ordered:string[]=[];
  const seen=new Set<string>();
  const source=routeTrips.length?routeTrips:data.trips.filter(tr=>tr.routeId===activeMeta.id);
  for(const tr of source){
   for(const c of tr.calls){
    if(!seen.has(c.stopId)){
     seen.add(c.stopId);
     ordered.push(c.stopId);
    }
   }
  }
  return ordered;
 },[activeMeta,routeTrips,data.trips]);

 const mapStops=useMemo(()=>{
  if(viewMode==='timetable'){
   const byId=new Map(data.stops.map(s=>[s.id,s]));
   return routeStopIds.map(id=>byId.get(id)).filter((s):s is Stop=>Boolean(s));
  }
  return data.stops;
 },[viewMode,data.stops,routeStopIds]);

 const filteredStopList=useMemo(()=>{
  const q=stopQuery.trim().toLowerCase();
  if(!q)return mapStops;
  return mapStops.filter(s=>{
   const local=stopName(s).toLowerCase();
   const badge=getStopBadge(s.id).toLowerCase();
   const en=(s.names?.en||s.name).toLowerCase();
   return local.includes(q)||en.includes(q)||badge.includes(q)||s.id.toLowerCase().includes(q);
  });
 },[mapStops,stopQuery,lang]);

 // Next trip summary for the matrix strip
 const nextTripInfo=useMemo(()=>{
  if(activeMeta.isServiceWindow||activeMeta.isRoundTripSplit||!viewingActiveCalendar||!routeTrips.length)return null;
  const idx=routeTrips.findIndex(tr=>(tr.calls[tr.calls.length-1]?.time||'00:00')>=time);
  if(idx<0)return {ended:true as const};
  const trip=routeTrips[idx];
  const first=trip.calls[0],last=trip.calls[trip.calls.length-1];
  return {ended:false as const,idx,trip,first,last};
 },[activeMeta,viewingActiveCalendar,routeTrips,time]);

 // Leaflet map init
 useEffect(()=>{
  if(!mapDiv.current||mapRef.current)return;
  const m=L.map(mapDiv.current).setView([13.508,144.798],13);
  mapRef.current=m;
  layerRef.current=L.layerGroup().addTo(m);
  userLayerRef.current=L.layerGroup().addTo(m);
  return()=>{
   m.remove();
   mapRef.current=null;
   tileLayerRef.current=null;
   layerRef.current=null;
   userLayerRef.current=null;
  };
 },[]);

 // Swap base map tiles independently (100% free, zero API keys):
 // - Default: colorful OSM Standard for ALL languages (+ localized CJK labels overlaid on top)
 // - Optional: clean Esri World Light Gray Base when user toggles "Clean light basemap"
 useEffect(()=>{
  const map=mapRef.current;
  if(!map)return;
  if(tileLayerRef.current){
   map.removeLayer(tileLayerRef.current);
   tileLayerRef.current=null;
  }
  const showOsm=mapLang==='en'||!useCleanBase;
  const tile=showOsm
   ?L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
    attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom:19
   })
   :L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',{
    attribution:'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ',
    maxNativeZoom:16,
    maxZoom:19
   });
  tile.addTo(map);
  tileLayerRef.current=tile;
 },[mapLang,useCleanBase]);

 const routeSegments=useMemo(()=>
  viewMode==='timetable'?getRoutePathSegments(activeMeta.id,selectedCalendarId):[],
 [viewMode,activeMeta.id,selectedCalendarId]);

 // Update Leaflet route polylines, arrows, localized area labels & numbered stop markers
 useEffect(()=>{
  const group=layerRef.current;
  const map=mapRef.current;
  if(!group||!map)return;
  group.clearLayers();

  const bounds:L.LatLngExpression[]=[];
  const overOsm=!useCleanBase;

  // Localized Guam area/road labels overlaid for non-English map languages
  if(mapLang!=='en'){
   for(const lbl of MAP_AREA_LABELS){
    L.marker(lbl.pos,{
     icon:L.divIcon({
      className:'map-area-label-wrap',
      html:`<div class="map-area-label ${lbl.kind} ${overOsm?'over-osm':''}">${lbl.text[mapLang]}</div>`,
      iconSize:[0,0]
     }),
     interactive:false
    }).addTo(group);
   }
  }

  // Draw detailed road-following route polylines with evenly spaced arrow chevrons
  if(showMapLine&&viewMode==='timetable'){
   for(const seg of routeSegments){
    const roadPts=ROAD_ROUTE_GEOMETRY[seg.id];
    const latlngs=roadPts&&roadPts.length>=2
     ?roadPts
     :seg.points
      .map(pt=>Array.isArray(pt)?pt:getStopPosition(stopMap.get(pt)))
      .filter((p):p is [number,number]=>Boolean(p));
    if(latlngs.length<2)continue;
    for(const p of latlngs)bounds.push(p);

    L.polyline(latlngs,{
     color:'#ffffff',
     weight:(seg.weight||4)+2.5,
     opacity:0.82,
     dashArray:seg.dashArray,
     lineCap:'round',
     lineJoin:'round'
    }).addTo(group);

    L.polyline(latlngs,{
     color:seg.color,
     weight:seg.weight||4,
     opacity:seg.opacity??0.94,
     dashArray:seg.dashArray,
     lineCap:'round',
     lineJoin:'round'
    }).addTo(group);

    if(seg.arrows){
     let accum=0;
     const spacing=1200; // Place one direction chevron roughly every 1.2 km along road geometry
     let nextMark=600;
     for(let i=1;i<latlngs.length;i++){
      const a=latlngs[i-1],b=latlngs[i];
      const segLen=distanceMeters(a,b);
      if(segLen<1)continue;
      if(accum+segLen>=nextMark){
       const tRatio=Math.min(1,Math.max(0,(nextMark-accum)/segLen));
       const pos:[number,number]=[a[0]+(b[0]-a[0])*tRatio,a[1]+(b[1]-a[1])*tRatio];
       const dLat=b[0]-a[0];
       const dLng=(b[1]-a[1])*Math.cos(((a[0]+b[0])/2)*Math.PI/180);
       const deg=(Math.atan2(dLng,dLat)*180)/Math.PI;
       L.marker(pos,{
        icon:L.divIcon({
         className:'map-arrow-wrap',
         html:`<svg width="13" height="13" viewBox="0 0 14 14" style="transform:rotate(${deg.toFixed(1)}deg);display:block"><path d="M7 1 L12.5 11.5 L7 8.5 L1.5 11.5 Z" fill="${seg.color}" stroke="#ffffff" stroke-width="1.3" stroke-linejoin="round"/></svg>`,
         iconSize:[13,13],
         iconAnchor:[6.5,6.5]
        }),
        interactive:false
       }).addTo(group);
       nextMark+=spacing;
      }
      accum+=segLen;
     }
    }
   }
  }

  // Group stops sharing the same coordinate
  const posGroups=new Map<string,{pos:[number,number];items:Stop[]}>();
  for(const s of mapStops){
   const pos=getStopPosition(s);
   if(!pos)continue;
   const key=pos.map(v=>v.toFixed(5)).join(',');
   const existing=posGroups.get(key);
   if(existing)existing.items.push(s);
   else posGroups.set(key,{pos,items:[s]});
  }

  for(const {pos,items} of posGroups.values()){
   bounds.push(pos);
   const isRed=items.every(s=>s.id.startsWith('red-'));
   const isSel=items.some(s=>s.id===selectedStopId);
   const badge=getStopBadge(items[0].id);
   const displayLabel=items.map(s=>`${getStopBadge(s.id)} ${mapStopName(s)}`).join(' / ');

   const marker=L.marker(pos,{
    icon:L.divIcon({
     className:'map-stop-pin-wrap',
     html:`<div class="map-stop-pin ${isRed?'red':''} ${isSel?'selected':''}">${badge}</div>`,
     iconSize:[26,26],
     iconAnchor:[13,13]
    }),
    zIndexOffset:isSel?500:items.length>1?200:100
   }).addTo(group);

   if(items.length===1){
    marker.on('click',()=>setSelectedStopId(items[0].id));
   }else{
    const box=document.createElement('div');
    for(const s of items){
     const btn=document.createElement('button');
     btn.textContent=(s.id.startsWith('red-')?'Red · ':'DONKI · ')+getStopBadge(s.id)+' '+mapStopName(s);
     btn.onclick=()=>{
      setSelectedStopId(s.id);
      marker.closePopup();
     };
     box.appendChild(btn);
    }
    marker.bindPopup(box);
   }

   // Show permanent labels only for the selected stop and route endpoints
   // (prevents overlapping tooltip stacks in dense Tumon corridors).
   const keyEndpoints=new Set([
    'red-13','red-22','red-market','red-flea','red-lovers','donki','airport','nikko','red-2'
   ]);
   const showPermanent=showStopLabels&&(
    isSel||(viewMode==='timetable'&&items.some(s=>keyEndpoints.has(s.id)))
   );
   const tipDir:'top'|'bottom'|'left'|'right'=items.some(s=>s.id==='red-13'||s.id==='donki'||s.id==='airport'||s.id==='red-market')
    ?'bottom'
    :items.some(s=>s.id==='red-22'||s.id==='red-flea')
     ?'right'
     :items.some(s=>s.id==='red-11'||s.id==='red-12')
      ?'left'
      :'top';
   const tipOffset:[number,number]=tipDir==='bottom'?[0,14]:tipDir==='left'?[-14,0]:tipDir==='right'?[14,0]:[0,-14];
   marker.bindTooltip(displayLabel,{
    permanent:showPermanent,
    direction:tipDir,
    offset:tipOffset,
    className:'map-stop-tooltip'
   });
  }

  if(viewMode==='timetable'&&bounds.length>=2){
   map.fitBounds(L.latLngBounds(bounds),{padding:[36,36],maxZoom:15});
  }
  const timer=window.setTimeout(()=>map.invalidateSize(),60);
  return ()=>window.clearTimeout(timer);
 },[viewMode,selectedRouteId,selectedCalendarId,selectedStopId,showMapLine,showStopLabels,mapLang,useCleanBase,data.stops,routeSegments,mapStops]);

 // Dedicated layer for the user's device location dot so route/stop updates never erase it
 useEffect(()=>{
  const uGroup=userLayerRef.current;
  if(!uGroup)return;
  uGroup.clearLayers();
  if(!userPos)return;
  const latlng:[number,number]=[userPos.lat,userPos.lng];
  if(userPos.accuracy>0){
   L.circle(latlng,{
    radius:Math.min(userPos.accuracy,2000),
    color:'#1a73e8',
    weight:1,
    opacity:0.45,
    fillColor:'#1a73e8',
    fillOpacity:0.12,
    interactive:false
   }).addTo(uGroup);
  }
  const marker=L.marker(latlng,{
   icon:L.divIcon({
    className:'map-user-pin-wrap',
    html:'<div class="map-user-pin"><span class="map-user-pulse"></span><span class="map-user-dot"></span></div>',
    iconSize:[24,24],
    iconAnchor:[12,12]
   }),
   zIndexOffset:900
  }).addTo(uGroup);
  marker.bindTooltip(`${t.locateSuccess} (${t.locateAccuracy(Math.round(userPos.accuracy))})`,{
   direction:'top',
   offset:[0,-12],
   className:'map-stop-tooltip'
  });
 },[userPos,lang]);

 const nearestStopInfo=useMemo(()=>{
  if(!userPos)return null;
  const origin:[number,number]=[userPos.lat,userPos.lng];
  let best:{stop:Stop;dist:number}|null=null;
  for(const s of data.stops){
   const pos=getStopPosition(s);
   if(!pos)continue;
   const dist=distanceMeters(origin,pos);
   if(!best||dist<best.dist)best={stop:s,dist};
  }
  const guamDist=distanceMeters(origin,[13.508,144.798]);
  return {best,isFarFromGuam:guamDist>50000};
 },[userPos,data.stops]);

 function locateDevice(){
  if(!navigator.geolocation){
   setLocateError(t.locateUnsupported);
   return;
  }
  setLocating(true);
  setLocateError(null);
  navigator.geolocation.getCurrentPosition(
   pos=>{
    const next={
     lat:pos.coords.latitude,
     lng:pos.coords.longitude,
     accuracy:pos.coords.accuracy||0
    };
    setUserPos(next);
    setLocating(false);
    const map=mapRef.current;
    if(map){
     const guamDist=distanceMeters([next.lat,next.lng],[13.508,144.798]);
     map.setView([next.lat,next.lng],guamDist<=50000?16:14,{animate:true});
    }
   },
   err=>{
    setLocating(false);
    if(err.code===err.PERMISSION_DENIED)setLocateError(t.locateDenied);
    else if(err.code===err.TIMEOUT)setLocateError(t.locateTimeout);
    else setLocateError(t.locateUnavailable);
   },
   {enableHighAccuracy:true,timeout:10000,maximumAge:30000}
  );
 }

 function clearUserLocation(){
  setUserPos(null);
  setLocateError(null);
 }

 function focusGuam(){
  if(mapRef.current){
   mapRef.current.setView([13.508,144.798],13,{animate:true});
  }
 }

 function focusStopOnMap(stopId:string){
  setSelectedStopId(stopId);
  const pos=getStopPosition(stopMap.get(stopId));
  if(pos&&mapRef.current){
   mapRef.current.setView(pos as L.LatLngExpression,15,{animate:true});
  }
  document.getElementById('map-section')?.scrollIntoView({behavior:'smooth',block:'nearest'});
 }

 const activeRouteMapAsset=getRouteMapAsset(activeMeta.id,selectedCalendarId);
 function openRouteMapModal(){
  if(!activeRouteMapAsset)return;
  setRouteMapLang(pickDefaultRouteMapLang(activeRouteMapAsset,lang));
  setRouteMapOpen(true);
 }

 function scrollToNextTripColumn(){
  if(!matrixScrollRef.current||!nextTripInfo||nextTripInfo.ended)return;
  const th=matrixScrollRef.current.querySelector(`th[data-trip-idx="${nextTripInfo.idx}"]`) as HTMLElement|null;
  if(th){
   const stickyOffset=window.innerWidth<=720?160:220;
   matrixScrollRef.current.scrollTo({left:Math.max(0,th.offsetLeft-stickyOffset),behavior:'smooth'});
  }
 }

 function selectRouteCard(meta:RouteMeta){
  const switchingFromStops=viewMode==='stops';
  setSelectedRouteId(meta.id);
  setViewMode('timetable');
  const nextCal=pickDefaultCalendar(meta,activeCals);
  setSelectedCalendarId(nextCal);
  if(switchingFromStops){
   window.scrollTo({top:0,behavior:'smooth'});
  }else{
   document.getElementById('timetable-section')?.scrollIntoView({behavior:'smooth',block:'nearest'});
  }
 }

 function resetNow(){
  const n=guamParts();
  setNow(n);
  setDate(n.date);
  setTime(n.time);
  setFollowNow(true);
 }

 function jumpToDate(targetDate:string){
  setFollowNow(false);
  setDate(targetDate);
 }

 // Stop Lookup derivations
 const selectedStop=data.stops.find(s=>s.id===selectedStopId)||data.stops[0];
 const stopGroups=useMemo(()=>{
  if(!selectedStop)return [];
  return groupDepartures(selectedStop.id,date,time,data.trips,data.calendars,data.exceptions);
 },[selectedStop?.id,date,time,data.trips,data.calendars,data.exceptions]);

 const stopNext=useMemo(()=>
  stopGroups.flatMap(g=>g.next?[g.next]:[]).sort((a,b)=>(a.date+'T'+a.time).localeCompare(b.date+'T'+b.time))[0],
 [stopGroups]);

 const relatedStops=selectedStop?.position
  ?data.stops.filter(s=>s.id!==selectedStop.id&&s.position?.join(',')===selectedStop.position?.join(','))
  :[];

 const airportWindow=(data.serviceWindows||[]).find(v=>v.routeId==='donki-airport');
 const activeNotes=(activeMeta.notesByCalendar?.[selectedCalendarId]||[]).concat(activeMeta.generalNotes||[]);

 function routeDisplayName(routeId:string){
  const m=routeMetaById(routeId);
  if(m)return m.shortName[lang];
  return data.routes.find(r=>r.id===routeId)?.name||routeId;
 }

 const roundSplit=activeMeta.isRoundTripSplit?splitRoundTrip(routeTrips):null;

 // Resolve unambiguous origin/destination labels for a departure group
 function groupEndpoints(g:{routeId:string;direction:string;next?:Departure;day:Departure[]}){
  const sampleTrip=g.next?.trip||g.day[0]?.trip||data.trips.find(tr=>tr.routeId===g.routeId);
  if(!sampleTrip)return {origin:'—',destination:'—'};
  return getTripEndpoints(sampleTrip,g.direction,stopMap,stopName,lang);
 }

 function switchTab(mode:'timetable'|'stops'){
  setViewMode(mode);
  window.scrollTo({top:0,behavior:'smooth'});
 }

 return (
  <>
   <header className="topbar">
    <div className="topbar-inner">
     <a className="brand" href="#top" onClick={e=>{e.preventDefault();switchTab('timetable');}}>{t.title}</a>
     <nav className="top-nav" aria-label="Primary">
      <a
       href="#timetable"
       style={viewMode==='timetable'?{color:'var(--text)',borderBottomColor:'var(--donki)'}:undefined}
       onClick={e=>{e.preventDefault();switchTab('timetable');}}
      >
       {t.navTimetable}
      </a>
      <a
       href="#stops"
       style={viewMode==='stops'?{color:'var(--text)',borderBottomColor:'var(--donki)'}:undefined}
       onClick={e=>{e.preventDefault();switchTab('stops');}}
      >
       {t.navStops}
      </a>
      <a href="#map-section">{t.navMap}</a>
     </nav>
     <select
      aria-label="Language"
      className="lang-select"
      value={lang}
      onChange={e=>changeLanguage(e.target.value as Lang)}
     >
      {LANGUAGE_OPTIONS.map(opt=><option key={opt.value} value={opt.value}>{opt.label}</option>)}
     </select>
    </div>
   </header>

   <main className="page" id="top">
    {/* Toolbar: Guam time, date/time selection, page tab switch */}
    <section className="toolbar" aria-label="Time and view controls">
     <div className="toolbar-time">
      <div className="live-clock" title={t.guamTimeNotice}>
       <span className="live-clock-label">{t.guamTime} · {t.guamTimeZoneBadge}</span>
       <span className="live-clock-value tabular">{now.date} {now.time}</span>
      </div>
      <label className="inline-field">
       <span>{t.date}</span>
       <input
        type="date"
        value={date}
        onChange={e=>{if(e.target.value){setFollowNow(false);setDate(e.target.value);}}}
       />
      </label>
      <label className="inline-field">
       <span>{t.time}</span>
       <input
        type="time"
        value={time}
        onChange={e=>{if(e.target.value){setFollowNow(false);setTime(e.target.value);}}}
       />
      </label>
      <button type="button" className={`btn-ghost ${followNow?'active':''}`} onClick={resetNow}>
       {t.useNow}
      </button>
     </div>

     <div className="segmented" role="tablist" aria-label="View mode">
      <button
       type="button"
       role="tab"
       aria-selected={viewMode==='timetable'}
       className={viewMode==='timetable'?'active':''}
       onClick={()=>switchTab('timetable')}
      >
       {t.modeTimetable}
      </button>
      <button
       type="button"
       role="tab"
       aria-selected={viewMode==='stops'}
       className={viewMode==='stops'?'active':''}
       onClick={()=>switchTab('stops')}
      >
       {t.modeStop}
      </button>
     </div>
    </section>

    {/* Christmas withholding notice */}
    {isChristmas&&(
     <div className="notice-banner" role="alert">
      <span>{t.christmasNotice}</span>
     </div>
    )}

    {/* PAGE 1: 按线路查时刻表 */}
    {viewMode==='timetable'&&(
     <>
      {/* Operator & Route Hub */}
      <section className="route-hub" id="routes-section" aria-label="Shuttle operators and routes">
     {/* Red Shuttle Group */}
     <div className="operator-panel">
      <div className="operator-head">
       <div className="operator-title-row">
        <span className="op-swatch red" aria-hidden="true"/>
        <h2>Red Shuttle</h2>
       </div>
       <p className="operator-sub">{t.redSectionDesc}</p>
      </div>

      <div className="route-list">
       {redMetas.map(meta=>{
        const isActive=viewMode==='timetable'&&selectedRouteId===meta.id;
        return (
         <button
          key={meta.id}
          type="button"
          className={`route-item ${isActive?'active red':''}`}
          onClick={()=>selectRouteCard(meta)}
         >
          <div className="route-item-top">
           <span className="route-item-name">{meta.shortName[lang]}</span>
           <span className="route-item-fare tabular">{meta.fareSummary[lang]}</span>
          </div>
          <span className="route-item-route">{meta.subtitle[lang]}</span>
          <span className="route-item-meta tabular">
           <span>{meta.daysSummary[lang]}</span>
           <span aria-hidden="true">·</span>
           <span>{meta.hoursSummary[lang]}</span>
          </span>
          {meta.reservation&&<span className="route-item-warn">⚠ {meta.reservation[lang]}</span>}
         </button>
        );
       })}
      </div>
     </div>

     {/* DONKI Shuttle Group */}
     <div className="operator-panel">
      <div className="operator-head">
       <div className="operator-title-row">
        <span className="op-swatch donki" aria-hidden="true"/>
        <h2>DONKI Shuttle</h2>
       </div>
       <p className="operator-sub">{t.donkiSectionDesc}</p>
      </div>

      <div className="route-list single-col">
       {donkiMetas.map(meta=>{
        const isActive=viewMode==='timetable'&&selectedRouteId===meta.id;
        const isFree=meta.id==='donki-loop';
        return (
         <button
          key={meta.id}
          type="button"
          className={`route-item ${isActive?'active donki':''}`}
          onClick={()=>selectRouteCard(meta)}
         >
          <div className="route-item-top">
           <span className="route-item-name">{meta.shortName[lang]}</span>
           <span className={`route-item-fare tabular ${isFree?'free':''}`}>{meta.fareSummary[lang]}</span>
          </div>
          <span className="route-item-route">{meta.subtitle[lang]}</span>
          <span className="route-item-meta tabular">
           <span>{meta.daysSummary[lang]}</span>
           <span aria-hidden="true">·</span>
           <span>{meta.hoursSummary[lang]}</span>
          </span>
         </button>
        );
       })}
      </div>
     </div>
    </section>

    <section className="panel" id="timetable-section" aria-label="Route timetable">
       <div className="route-detail-header">
        <div>
         <div className="route-detail-title-row">
          <span className={`route-operator-text ${activeMeta.operatorId}`}>
           {activeMeta.operatorId==='red'?'Red Shuttle':'DONKI Shuttle'}
          </span>
          <span className="route-meta-sep" aria-hidden="true">/</span>
          <h2>{activeMeta.shortName[lang]}</h2>
         </div>
         <p className="route-meta-line tabular">
          <span>{activeMeta.subtitle[lang]}</span>
          <span className="route-meta-sep" aria-hidden="true">·</span>
          <span>{activeMeta.daysSummary[lang]}</span>
          <span className="route-meta-sep" aria-hidden="true">·</span>
          <span>{activeMeta.fareDetail[lang]}</span>
         </p>
         {activeMeta.reservation&&(
          <p className="reservation-line">⚠ {activeMeta.reservation[lang]}</p>
         )}
        </div>

        <div className="header-actions">
         <button
          type="button"
          className="btn-ghost"
          onClick={()=>document.getElementById('map-section')?.scrollIntoView({behavior:'smooth',block:'start'})}
         >
          {t.showOnMap}
         </button>
         {activeRouteMapAsset&&(
          <button
           type="button"
           className={`btn-route-map ${activeMeta.operatorId}`}
           onClick={openRouteMapModal}
          >
           {t.routeMapBtn}
          </button>
         )}
        </div>
       </div>

       {/* Not running on selected date banner */}
       {!routeIsRunningOnDate&&(
        <div className="notice-banner" style={{marginTop:14}}>
         <span>
          {formatDateWithWeekday(date,lang)}：{t.notRunningOnDate}
          {nextServiceDate&&`（${t.jumpNextDate}：${formatDateWithWeekday(nextServiceDate,lang)}）`}
         </span>
         {nextServiceDate&&(
          <button type="button" onClick={()=>jumpToDate(nextServiceDate)}>
           {t.jumpNextDate} ({nextServiceDate.slice(5)})
          </button>
         )}
        </div>
       )}

       {/* Day Variant Tabs for Mon-Sat vs Sunday routes */}
       {activeMeta.hasDayVariants&&(
        <div className="controls-row">
         <div className="day-tabs">
          <div className="segmented" role="tablist" aria-label="Schedule day type">
           {activeMeta.calendarIds.map(calId=>{
            const count=data.trips.filter(tr=>tr.routeId===activeMeta.id&&tr.calendarId===calId).length;
            const active=selectedCalendarId===calId;
            return (
             <button
              key={calId}
              type="button"
              role="tab"
              aria-selected={active}
              className={active?'active':''}
              onClick={()=>setSelectedCalendarId(calId)}
             >
              {calendarLabel(calId,lang)} · {t.tripsCount(count)}
             </button>
            );
           })}
          </div>
          {viewingActiveCalendar&&(
           <span className="day-match-hint">
            {formatDateWithWeekday(date,lang)} · {t.matchesDate}
           </span>
          )}
         </div>
        </div>
       )}

       {/* Next Upcoming Trip Summary Strip */}
       {nextTripInfo&&(
        <div className={`next-strip ${activeMeta.operatorId}`}>
         {nextTripInfo.ended?(
          <span>{t.serviceEnded} ({formatDateWithWeekday(date,lang)})</span>
         ):(
          <>
           <span className="tabular">
            <strong>
             {t.nextTrip}（{lang==='en'?`#${nextTripInfo.idx+1}`:lang==='ko'?`${nextTripInfo.idx+1}회`:lang==='ja'?`${nextTripInfo.idx+1}便`:`第${nextTripInfo.idx+1}班`}）
            </strong>
            {' · '}
            {t.originLabel}：{stopName(stopMap.get(nextTripInfo.first.stopId)||{id:nextTripInfo.first.stopId,name:nextTripInfo.first.stopId,position:null,positionStatus:''})}（{nextTripInfo.first.time}）
            {nextTripInfo.trip.calls.length>1&&<>
             {' · '}
             {t.destinationLabel}：{stopName(stopMap.get(nextTripInfo.last.stopId)||{id:nextTripInfo.last.stopId,name:nextTripInfo.last.stopId,position:null,positionStatus:''})}（{nextTripInfo.last.time}）
            </>}
           </span>
           <button type="button" className="next-strip-action" onClick={scrollToNextTripColumn}>
            {t.nextTrip} →
           </button>
          </>
         )}
        </div>
       )}

       {/* Body: Airport window OR Outbound/Return split OR Matrix Timetable */}
       {activeMeta.isServiceWindow&&airportWindow?(
        <AirportWindowCard
         lang={lang}
         fareUSD={airportWindow.fareUSD}
         start={airportWindow.start}
         end={airportWindow.end}
         isActive={activeCals.includes(airportWindow.calendarId)}
        />
       ):roundSplit?(
        <>
         <p className="matrix-hint" style={{marginTop:14}}>{t.clickStopHint}</p>
         <MatrixTable
          title={activeMeta.outboundTitle?.[lang]||t.outboundLabel}
          trips={roundSplit.outbound}
          routeId={activeMeta.id}
          operatorId={activeMeta.operatorId}
          stops={data.stops}
          selectedStopId={selectedStopId}
          onSelectStop={focusStopOnMap}
          stopName={stopName}
          lang={lang}
          isActiveDay={viewingActiveCalendar}
          selectedTime={time}
         />
         <MatrixTable
          title={activeMeta.returnTitle?.[lang]||t.returnLabel}
          trips={roundSplit.ret}
          routeId={activeMeta.id}
          operatorId={activeMeta.operatorId}
          stops={data.stops}
          selectedStopId={selectedStopId}
          onSelectStop={focusStopOnMap}
          stopName={stopName}
          lang={lang}
          isActiveDay={viewingActiveCalendar}
          selectedTime={time}
         />
        </>
       ):(
        <>
         <p className="matrix-hint" style={{marginTop:14}}>{t.clickStopHint}</p>
         <MatrixTable
          trips={routeTrips}
          routeId={activeMeta.id}
          operatorId={activeMeta.operatorId}
          stops={data.stops}
          selectedStopId={selectedStopId}
          onSelectStop={focusStopOnMap}
          stopName={stopName}
          lang={lang}
          isActiveDay={viewingActiveCalendar}
          selectedTime={time}
          tableScrollRef={matrixScrollRef}
         />
        </>
       )}

       {/* Route Notes & Exceptions */}
       {activeNotes.length>0&&(
        <div className="notes-block">
         <h4>{t.keyNotes}</h4>
         <ul className="notes-list">
          {activeNotes.map((n,i)=><li key={i}>{n[lang]}</li>)}
         </ul>
        </div>
       )}
      </section>
     </>
    )}

    {/* Map + Stops Workspace (scoped to the active page tab) */}
    <section className="map-workspace" id="map-section" aria-label="Interactive shuttle map and stop list">
     <div className="map-frame">
      <div className="map-canvas" ref={mapDiv}/>
      {routeSegments.length>0&&showMapLine&&viewMode==='timetable'&&(
       <div className="map-legend" aria-label="Route line legend">
        {routeSegments.map(seg=>(
         <span className="map-legend-item" key={seg.id}>
          <span
           className={`map-legend-line ${seg.dashArray?'dashed':''}`}
           style={{color:seg.color}}
           aria-hidden="true"
          />
          <span>{seg.label[lang]}</span>
         </span>
        ))}
       </div>
      )}
      <div className="map-caption">
       <span className="map-caption-text">{t.approxCaveat} {t.mapApproxLineHint}</span>
       <div className="map-caption-toggles">
        <button
         type="button"
         className={`map-locate-btn ${userPos?'active':''}`}
         onClick={locateDevice}
         disabled={locating}
        >
         <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4"/>
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>
          <circle cx="12" cy="12" r="8"/>
         </svg>
         <span>{locating?t.locatingBtn:t.locateBtn}</span>
        </button>
        {viewMode==='timetable'&&(
         <label>
          <input type="checkbox" checked={showMapLine} onChange={e=>setShowMapLine(e.target.checked)}/>
          <span>{t.showMapLine}</span>
         </label>
        )}
        <label>
         <input type="checkbox" checked={showStopLabels} onChange={e=>setShowStopLabels(e.target.checked)}/>
         <span>{t.showStopLabels}</span>
        </label>
        {mapLang!=='en'&&(
         <label>
          <input type="checkbox" checked={useCleanBase} onChange={e=>setUseCleanBase(e.target.checked)}/>
          <span>{t.useCleanBase}</span>
         </label>
        )}
       </div>
      </div>
      {(locateError||userPos)&&(
       <div className={`map-locate-status ${locateError?'error':''}`} role="status">
        <span>
         {locateError
          ?locateError
          :<>
           <strong>{t.locateSuccess}</strong>
           {' · '}
           <span className="tabular">{t.locateAccuracy(Math.round(userPos!.accuracy))}</span>
           {nearestStopInfo?.isFarFromGuam
            ?` · ${t.locateFarNote}`
            :nearestStopInfo?.best
             ?` · ${t.locateNearestStop(`${getStopBadge(nearestStopInfo.best.stop.id)} ${stopName(nearestStopInfo.best.stop)}`,formatDistance(nearestStopInfo.best.dist))}`
             :null}
          </>}
        </span>
        <div className="map-locate-status-actions">
         {!locateError&&nearestStopInfo?.isFarFromGuam&&(
          <button type="button" className="map-locate-mini-btn" onClick={focusGuam}>
           {t.locateBackGuam}
          </button>
         )}
         {!locateError&&!nearestStopInfo?.isFarFromGuam&&nearestStopInfo?.best&&(
          <button type="button" className="map-locate-mini-btn" onClick={()=>focusStopOnMap(nearestStopInfo.best!.stop.id)}>
           {t.locateGoNearest}
          </button>
         )}
         <button type="button" className="map-locate-mini-btn" onClick={clearUserLocation}>
          {t.locateClear}
         </button>
        </div>
       </div>
      )}
      {/* Independent Map Language Selector */}
      <div className="map-lang-bar" aria-label={t.mapLangLabel}>
       <div className="map-lang-controls">
        <span className="map-lang-title">{t.mapLangLabel}</span>
        <div className="map-lang-buttons" role="group" aria-label={t.mapLangLabel}>
         {LANGUAGE_OPTIONS.map(opt=>(
          <button
           key={opt.value}
           type="button"
           className={`map-lang-btn ${mapLang===opt.value?'active':''}`}
           onClick={()=>{
            setMapLang(opt.value);
            if(opt.value==='en')setUseCleanBase(false);
           }}
          >
           {opt.label}
          </button>
         ))}
        </div>
       </div>
       <span className="map-lang-status">
        {mapLang===lang?t.mapLangSynced:t.mapLangCustom}
       </span>
      </div>
     </div>

     <aside className="stops-sidebar">
      <h3>
       {viewMode==='timetable'?activeMeta.shortName[lang]:t.allStops} · {t.stopsCount(mapStops.length)}
      </h3>
      <input
       type="search"
       className="stop-search"
       placeholder={t.searchStop}
       value={stopQuery}
       onChange={e=>setStopQuery(e.target.value)}
      />
      <div className="stops-list">
       {filteredStopList.map(s=>{
        const isRed=s.id.startsWith('red-');
        const isAct=selectedStopId===s.id;
        return (
         <button
          key={s.id}
          type="button"
          className={`stop-list-btn ${isAct?`active ${isRed?'red':''}`:''}`}
          onClick={()=>{
           setSelectedStopId(s.id);
           const pos=getStopPosition(s);
           if(pos&&mapRef.current)mapRef.current.setView(pos as L.LatLngExpression,15,{animate:true});
          }}
         >
          <span className={`stop-code ${isRed?'red':'donki'}`}>{getStopBadge(s.id)}</span>
          <span>
           {stopName(s)}
           {!s.position&&<small> · {t.locationUnverified}</small>}
          </span>
         </button>
        );
       })}
      </div>
     </aside>
    </section>

    {/* PAGE 2: 按站点查下一班 */}
    {viewMode==='stops'&&selectedStop&&(
     <section className="panel" aria-label="Selected stop departures">
      <div className="route-detail-header">
       <div>
        <div className="route-detail-title-row">
         <span className={`stop-code ${selectedStop.id.startsWith('red-')?'red':'donki'}`}>
          {getStopBadge(selectedStop.id)}
         </span>
         <h2>{stopName(selectedStop)}</h2>
        </div>
        <p className="route-meta-line">{t.horizonHint}</p>
       </div>
      </div>

      {/* Next Departure Hero with separate labeled fields */}
      {stopNext?(()=>{
       const ep=getTripEndpoints(stopNext.trip,stopNext.direction,stopMap,stopName,lang);
       const isRed=stopNext.trip.routeId.startsWith('red-');
       return (
        <div className={`next-hero ${isRed?'red':'donki'}`}>
         <div className="next-hero-time-box">
          <div className="next-hero-label">{t.stopDepartureTimeLabel}</div>
          <div className="next-hero-time tabular">{stopNext.time}</div>
          <div className="next-hero-countdown tabular">
           {formatCountdown(date,time,stopNext.date,stopNext.time,lang)} · {formatDateWithWeekday(stopNext.date,lang)}
          </div>
         </div>
         <div className="kv-grid">
          <div className="kv-item">
           <span className="kv-label">{t.routeNameLabel}</span>
           <span className={`kv-value ${isRed?'red':'donki'}`}>{routeDisplayName(stopNext.trip.routeId)}</span>
          </div>
          <div className="kv-item">
           <span className="kv-label">{t.originLabel}</span>
           <span className="kv-value">{ep.origin}</span>
          </div>
          <div className="kv-item">
           <span className="kv-label">{t.destinationLabel}</span>
           <span className="kv-value">{ep.destination}</span>
          </div>
         </div>
        </div>
       );
      })():(
       <p className="route-meta-line" style={{marginTop:14}}>{t.noDepartures}</p>
      )}

      {/* Related Landmark Stops */}
      {relatedStops.length>0&&(
       <div className="related-row">
        <span>{t.relatedStops}:</span>
        {relatedStops.map(s=>(
         <button key={s.id} type="button" onClick={()=>focusStopOnMap(s.id)}>
          {s.id.startsWith('red-')?'Red · ':'DONKI · '}{stopName(s)}
         </button>
        ))}
       </div>
      )}

      {/* Airport window card if viewing donki or airport */}
      {airportWindow&&(selectedStop.id==='donki'||selectedStop.id==='airport')&&(
       <AirportWindowCard
        lang={lang}
        fareUSD={airportWindow.fareUSD}
        start={airportWindow.start}
        end={airportWindow.end}
        isActive={activeCals.includes(airportWindow.calendarId)}
       />
      )}

      <h3 style={{margin:'22px 0 6px',fontSize:17}}>{t.routesAtStop}</h3>
      <div className="departure-grid">
       {stopGroups.map(g=>{
        const meta=routeMetaById(g.routeId);
        const isRed=g.routeId.startsWith('red-');
        const ep=groupEndpoints(g);
        return (
         <article className="departure-card" key={g.routeId+'|'+g.direction}>
          <div className="departure-card-head">
           <div className="dep-field-row">
            <span className="kv-label">{t.routeNameLabel}</span>
            <span className={`dep-field-value route-title ${isRed?'red':'donki'}`}>
             {routeDisplayName(g.routeId)}
            </span>
            <span className="departure-card-sub">
             {isRed?'Red Shuttle':'DONKI Shuttle'}
             {meta&&` · ${meta.fareSummary[lang]}`}
            </span>
           </div>
           {meta&&(
            <button
             type="button"
             className="link-btn"
             onClick={()=>selectRouteCard(meta)}
            >
             {t.viewFullTimetable} →
            </button>
           )}
          </div>

          <div className="dep-fields">
           <div className="dep-field-row">
            <span className="kv-label">{t.originLabel}</span>
            <span className="dep-field-value">{ep.origin}</span>
           </div>
           <div className="dep-field-row">
            <span className="kv-label">{t.destinationLabel}</span>
            <span className="dep-field-value">{ep.destination}</span>
           </div>
          </div>

          {g.next&&(
           <div className={`departure-next-box ${isRed?'red':'donki'}`}>
            <span className="departure-next-label">{t.stopDepartureTimeLabel}</span>
            <span className="departure-next-time tabular">
             {g.next.date!==date?`${g.next.date} `:''}{g.next.time}
            </span>
            <span className="departure-next-count tabular">
             {formatCountdown(date,time,g.next.date,g.next.time,lang)}
            </span>
           </div>
          )}

          <div className="departure-card-sub">{t.allDayTimes} ({date})</div>
          {g.day.length?(
           <div className="time-chips tabular">
            {g.day.map((d:Departure)=>(
             <span
              key={d.trip.id+'-'+d.callIndex}
              className={`time-chip ${d.time<time?'earlier':''} ${g.next?.date===d.date&&g.next?.time===d.time?`upcoming ${isRed?'red':''}`:''}`}
              title={d.time<time?t.earlier:undefined}
             >
              {d.time}{d.trip.id.endsWith('-last')?' *':''}
             </span>
            ))}
           </div>
          ):(
           <div className="departure-card-sub">{t.noDepartures}</div>
          )}
         </article>
        );
       })}
      </div>
     </section>
    )}

    {/* Footer: Disclaimers, Sources, Admin Link */}
    <footer className="footer-panel">
     <div className="footer-top">
      <span>{t.redSourceNote} <a href={data.sources[1]?.url} target="_blank" rel="noreferrer">{t.officialPdf}</a></span>
      <a href="./admin.html">{t.adminLink}</a>
     </div>
     <span>{t.guamTimeNotice}. {t.unconfirmedNote}</span>
     <div className="source-links">
      <span>{t.sources}:</span>
      {data.sources.map(s=><a key={s.id} href={s.url} target="_blank" rel="noreferrer">{s.id}</a>)}
     </div>
    </footer>
   </main>

   {/* Official Route Map Lightbox Modal */}
   {routeMapOpen&&activeRouteMapAsset&&(()=>{
    const currentSrc=routeMapLang==='ja'&&activeRouteMapAsset.ja
     ?activeRouteMapAsset.ja
     :activeRouteMapAsset.en;
    const hasBoth=Boolean(activeRouteMapAsset.ja&&activeRouteMapAsset.en);
    return (
     <div
      className="route-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t.routeMapModalTitle}
      onClick={()=>setRouteMapOpen(false)}
     >
      <div className="route-modal" onClick={e=>e.stopPropagation()}>
       <div className="route-modal-head">
        <div className="route-modal-title">
         <h3>{activeMeta.shortName[lang]} · {t.routeMapModalTitle}</h3>
         {activeMeta.hasDayVariants&&(
          <span className="route-meta-line" style={{margin:0}}>
           {calendarLabel(selectedCalendarId,lang)}
          </span>
         )}
        </div>
        <div className="route-modal-actions">
         {hasBoth&&(
          <div className="segmented" role="group" aria-label="Route map language">
           <button
            type="button"
            className={routeMapLang==='ja'?'active':''}
            onClick={()=>setRouteMapLang('ja')}
           >
            {t.routeMapLangJa}
           </button>
           <button
            type="button"
            className={routeMapLang==='en'?'active':''}
            onClick={()=>setRouteMapLang('en')}
           >
            {t.routeMapLangEn}
           </button>
          </div>
         )}
         <a className="btn-ghost" href={currentSrc} target="_blank" rel="noreferrer">
          {t.routeMapOpenFull}
         </a>
         <button type="button" className="btn-ghost" onClick={()=>setRouteMapOpen(false)}>
          {t.routeMapClose}
         </button>
        </div>
       </div>
       <div className="route-modal-body">
        <img
         src={currentSrc}
         alt={`${activeMeta.shortName[lang]} ${t.routeMapModalTitle}`}
         referrerPolicy="no-referrer"
        />
        {activeRouteMapAsset.isPoster&&(
         <p className="route-modal-note">{t.routeMapPosterNote}</p>
        )}
       </div>
      </div>
     </div>
    );
   })()}
  </>
 );
}

createRoot(document.getElementById('root')!).render(<App/>);
