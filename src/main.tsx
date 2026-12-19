import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './style.css';
import {guamParts,activeCalendars,isUpcoming} from './time';
import raw from '../data/schedule.json';
type Stop={id:string;name:string;position:number[]|null;positionStatus:string};
type Trip={id:string;routeId:string;calendarId:string;calls:{stopId:string;time:string;type:string}[]};
type Route={id:string;operatorId:string;name:string;status:string;direction?:string};
const data=raw as unknown as {stops:Stop[];trips:Trip[];calendars:{id:string;days:number[];startDate?:string}[];exceptions:{date:string;calendarId:string;active:boolean}[];routes:Route[];operators:{id:string;name:string}[];sources:{id:string;url:string}[]};
const words={
 en:['Guam Shuttle Bus Map','Date','Operator','Route','All','Stops','Next departure','Remaining that day','Guam time','No upcoming departures','Hotel and landmark locations are approximate; actual boarding points may differ.','Sources','Location unverified','Red Shuttle times come from a third-party PDF mirror dated September 2026. Confirm with the operator, especially on holidays.','Holiday exceptions and individual DONKI airport departures are unconfirmed.','Schematic connections are not road routes.','Last DONKI pickup 21:45. Tell the driver your hotel.','Direction','Official timetable','Hotels','Show schematic connections'],
 zh:['關島接駁巴士地圖','日期','營運商','路線','全部','站點','下一班','當日後續班次','關島時間','無後續班次','飯店及地標位置為近似位置，實際上車處可能不同。','資料來源','位置尚未確認','Red Shuttle 時刻來自 2026 年 9 月的第三方 PDF 鏡像，假日請向營運商核對。','假日例外及 DONKI 機場接駁的個別發車時間尚未確認。','示意連線不代表道路行駛路線。','DONKI 最後上車時間為 21:45，請告知司機飯店。','方向','官方時刻表','飯店','顯示示意連線'],
 ja:['グアム シャトルマップ','日付','運行会社','路線','すべて','停留所','次の便','当日の残りの便','グアム時間','以降の便はありません','ホテルや施設の位置は概略です。実際の乗車場所は異なる場合があります。','出典','位置未確認','Red Shuttle の時刻は2026年9月の第三者PDFに基づきます。祝日は運行会社にご確認ください。','祝日の例外とドンキ空港便の個別時刻は未確認です。','線は道路経路を示しません。','ドンキ最終乗車は21:45です。ホテルを運転手にお伝えください。','行先','公式時刻表','ホテル','概略線を表示'],
 ko:['괌 셔틀버스 지도','날짜','운영사','노선','전체','정류장','다음 출발','오늘 남은 운행','괌 현지 시간','이후 운행 없음','호텔과 명소 위치는 대략적이며 실제 승차 위치와 다를 수 있습니다.','출처','위치 미확인','Red Shuttle 시간은 2026년 9월 제3자 PDF 사본 기준입니다. 공휴일에는 운영사에 확인하세요.','공휴일 예외와 돈키 공항 셔틀의 개별 출발 시각은 미확인입니다.','연결선은 실제 도로 경로를 나타내지 않습니다.','돈키 마지막 탑승은 21:45입니다. 기사에게 호텔을 알려 주세요.','방향','공식 시간표','호텔','개략 연결선 표시']
};
type Lang=keyof typeof words;
const donkiLabels:Record<Lang,string[]>={en:[],zh:['唐吉訶德村','日航酒店','椿塔酒店','樂天酒店','威斯汀酒店','杜喜酒店','凱悅酒店','杜夢灣中心','假日度假村','太平洋島嶼俱樂部','希爾頓酒店'],ja:['ドンキ村','ホテル日航','ツバキタワー','ロッテホテル','ウェスティン','デュシット','ハイアット','タモンベイセンター','ホリデーリゾート','PIC','ヒルトン'],ko:['돈키 빌리지','호텔 닛코','츠바키 타워','롯데 호텔','웨스틴','두짓','하얏트','투몬 베이 센터','홀리데이 리조트','PIC','힐튼']};
const routeLabels:Record<Lang,Record<string,string>>={
 en:{},zh:{'donki-loop':'DONKI 飯店接駁','red-north':'Tumon 北向','red-south':'Tumon 南向','red-shopping':'購物中心接駁','red-night':'查莫洛村夜市','red-flea':'跳蚤市場接駁','red-lovers':'戀人岬週日接駁'},
 ja:{'donki-loop':'ドンキホテルシャトル','red-north':'タモン北回り','red-south':'タモン南回り','red-shopping':'ショッピングモール','red-night':'チャモロビレッジ夜市','red-flea':'フリーマーケット','red-lovers':'恋人岬日曜便'},
 ko:{'donki-loop':'돈키 호텔 셔틀','red-north':'투몬 북행','red-south':'투몬 남행','red-shopping':'쇼핑몰 셔틀','red-night':'차모로 빌리지 야시장','red-flea':'벼룩시장 셔틀','red-lovers':'사랑의 절벽 일요일 셔틀'}
};
function App(){
 const [lang,setLang]=useState<Lang>('en'),[now,setNow]=useState(guamParts),[date,setDate]=useState(guamParts().date),[operator,setOperator]=useState('all'),[route,setRoute]=useState('all'),[selected,setSelected]=useState('donki'),[connections,setConnections]=useState(false);
 const w=words[lang],mapDiv=useRef<HTMLDivElement>(null),map=useRef<L.Map|null>(null),layer=useRef<L.LayerGroup|null>(null);
 useEffect(()=>{const id=setInterval(()=>setNow(guamParts()),15000);return()=>clearInterval(id)},[]);
 useEffect(()=>{if(!mapDiv.current)return;const m=L.map(mapDiv.current).setView([13.51,144.80],13);L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',maxZoom:19}).addTo(m);map.current=m;layer.current=L.layerGroup().addTo(m);return()=>{m.remove();map.current=null}},[]);
 const name=(s:Stop)=>s.id==='donki'||!s.id.startsWith('red-')?donkiLabels[lang][data.stops.findIndex(x=>x.id===s.id)]||s.name:s.name;
 const routeName=(r:Route)=>routeLabels[lang][r.id]||r.name;
 const active=activeCalendars(date,data.calendars,data.exceptions);
 const trips=data.trips.filter(t=>active.includes(t.calendarId)&&data.routes.some(r=>r.id===t.routeId&&(operator==='all'||r.operatorId===operator)&&(route==='all'||r.id===route)));
 const visible=data.stops.filter(s=>trips.some(t=>t.calls.some(c=>c.stopId===s.id)));
 const stop=visible.find(s=>s.id===selected);
 useEffect(()=>{if(!stop&&visible.length)setSelected(visible[0].id)},[operator,route,date]);
 useEffect(()=>{
  const group=layer.current;if(!group)return;group.clearLayers();
  if(connections&&route!=='all'){
   const example=[...trips].sort((a,b)=>b.calls.length-a.calls.length)[0];
   if(example)for(let i=1;i<example.calls.length;i++){
    const a=data.stops.find(s=>s.id===example.calls[i-1].stopId)?.position,b=data.stops.find(s=>s.id===example.calls[i].stopId)?.position;
    if(a&&b)L.polyline([a,b] as L.LatLngExpression[],{color:'#176174',dashArray:'5 8',weight:3}).addTo(group);
   }
  }
  const groups=new Map<string,Stop[]>();
  for(const s of visible){if(!s.position)continue;const key=s.position.join(',');groups.set(key,[...(groups.get(key)||[]),s])}
  for(const items of groups.values()){
   const pos=items[0].position as L.LatLngExpression,red=items.every(s=>s.id.startsWith('red-'));
   const marker=L.circleMarker(pos,{radius:items.some(s=>s.id===selected)?10:7,color:'#fff',weight:2,fillColor:red?'#c83d36':'#176174',fillOpacity:1}).addTo(group);
   const box=document.createElement('div');
   for(const s of items){const btn=document.createElement('button');btn.textContent=(s.id.startsWith('red-')?'Red · ':'DONKI · ')+name(s);btn.onclick=()=>{setSelected(s.id);marker.closePopup()};box.appendChild(btn)}
   if(items.length===1)marker.on('click',()=>setSelected(items[0].id));else marker.bindPopup(box);marker.bindTooltip(items.map(name).join(' / '));
  }
 },[selected,lang,operator,route,date,connections]);
 const calls=trips.flatMap(t=>t.calls.filter(c=>c.stopId===selected&&c.type==='departure').map(c=>({...c,trip:t}))).sort((a,b)=>a.time.localeCompare(b.time));
 const remaining=calls.filter(c=>isUpcoming(date,c.time,now));
 function changeOperator(v:string){setOperator(v);setRoute('all')}
 function destination(t:Trip){const last=t.calls.at(-1);const s=data.stops.find(x=>x.id===last?.stopId);return t.id.endsWith('-last')?w[19]:s?name(s):'—'}
 function routeFor(id:string){return data.routes.find(r=>r.id===id)}
 return <main><header><div><span className="eyebrow">GUAM · TRANSIT</span><h1>{w[0]}</h1><small>{w[8]} · {now.date} {now.time}</small></div><select aria-label="Language" value={lang} onChange={e=>setLang(e.target.value as Lang)}><option value="en">English</option><option value="zh">繁體中文</option><option value="ja">日本語</option><option value="ko">한국어</option></select></header>
 <section className="filters"><label>{w[1]}<input type="date" value={date} onChange={e=>e.target.value&&setDate(e.target.value)}/></label><label>{w[2]}<select value={operator} onChange={e=>changeOperator(e.target.value)}><option value="all">{w[4]}</option>{data.operators.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}</select></label><label>{w[3]}<select value={route} onChange={e=>{setRoute(e.target.value);setConnections(false)}}><option value="all">{w[4]}</option>{data.routes.filter(r=>operator==='all'||r.operatorId===operator).map(r=><option key={r.id} value={r.id}>{routeName(r)}</option>)}</select></label></section>
 {operator!=='donki'&&['2026-12-24','2026-12-25'].includes(date)&&<p className="notice">{{en:'Red Shuttle regular times are withheld for December 24–25 pending Christmas service confirmation.',zh:'12 月 24–25 日的 Red Shuttle 常規班次暫不顯示，請核對聖誕營運公告。',ja:'12月24～25日の通常時刻はクリスマス運行確認のため非表示です。',ko:'12월 24~25일 Red Shuttle 정규 시간은 성탄절 운행 확인을 위해 표시하지 않습니다.'}[lang]}</p>}{operator!=='donki'&&<p className="notice">{w[13]} <a href={data.sources[1].url} target="_blank" rel="noreferrer">{w[18]}</a></p>}
 <section className="workspace"><div className="map" ref={mapDiv}/><aside><h2>{w[5]}</h2><p className="muted">{w[10]}</p>{route!=='all'&&<label><input type="checkbox" checked={connections} onChange={e=>setConnections(e.target.checked)}/> {w[20]}</label>}<div className="stops">{visible.map(s=><button key={s.id} className={selected===s.id?'active':''} onClick={()=>{setSelected(s.id);if(s.position)map.current?.setView(s.position as L.LatLngExpression,15)}}>{name(s)} {!s.position&&<small>· {w[12]}</small>}</button>)}</div></aside></section>
 {stop&&<section className="details"><h2>{name(stop)}</h2><div className="links">{[...new Set(trips.filter(t=>t.calls.some(c=>c.stopId===selected)).map(t=>t.routeId))].map(id=>{const r=routeFor(id);return r?<span key={id} className="badge">{data.operators.find(o=>o.id===r.operatorId)?.name} · {routeName(r)}</span>:null})}</div><h3>{w[6]}</h3><strong className="next">{remaining[0]?.time??'—'}</strong><h3>{w[7]}</h3>{remaining.length?<ul>{remaining.map((c,i)=>{const r=routeFor(c.trip.routeId);return <li key={c.trip.id+i}><b>{c.time}</b><span>{data.operators.find(o=>o.id===r?.operatorId)?.name} · {r&&routeName(r)} · {w[17]} → {destination(c.trip)}{c.trip.id.endsWith('-last')&&<small> · {w[16]}</small>}</span></li>})}</ul>:<p>{w[9]}</p>}</section>}
 <section className="details"><p className="muted">{w[14]} {w[15]}</p><h3>{w[11]}</h3><div className="links">{data.sources.map(s=><a key={s.id} href={s.url} target="_blank" rel="noreferrer">{s.id}</a>)}</div></section></main>
}
createRoot(document.getElementById('root')!).render(<App/>);
