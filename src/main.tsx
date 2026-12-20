import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './style.css';
import {guamParts,groupDepartures,activeCalendars,type Departure} from './time';
import raw from '../data/schedule.json';
type Stop={id:string;name:string;position:number[]|null;positionStatus:string;names?:Record<string,string>};
type ServiceWindow={id:string;routeId:string;fromStopId:string;toStopId:string;calendarId:string;start:string;end:string;fareUSD:number;freeThroughAge:number;sourceId:string};
type Trip={id:string;routeId:string;calendarId:string;calls:{stopId:string;time:string;type:string}[]};
type Route={id:string;operatorId:string;name:string;status:string;direction?:string};
type Data={stops:Stop[];trips:Trip[];calendars:{id:string;days:number[];startDate?:string}[];exceptions:{date:string;calendarId:string;active:boolean}[];routes:Route[];operators:{id:string;name:string}[];sources:{id:string;url:string}[];serviceWindows?:ServiceWindow[]};
const initialData=raw as unknown as Data;
const words={
 en:['Guam Shuttle Bus Map','Date','Operator','Route','All','Stops','Next departure','Remaining that day','Guam time','No upcoming departures','Hotel and landmark locations are approximate; actual boarding points may differ.','Sources','Location unverified','Red Shuttle times come from a third-party PDF mirror dated September 2026. Confirm with the operator, especially on holidays.','Holiday exceptions and individual DONKI airport departures are unconfirmed.','Schematic connections are not road routes.','Last DONKI pickup 21:45. Tell the driver your hotel.','Direction','Official timetable','Hotels','Show schematic connections'],
 zh:['關島接駁巴士地圖','日期','營運商','路線','全部','站點','下一班','當日後續班次','關島時間','無後續班次','飯店及地標位置為近似位置，實際上車處可能不同。','資料來源','位置尚未確認','Red Shuttle 時刻來自 2026 年 9 月的第三方 PDF 鏡像，假日請向營運商核對。','假日例外及 DONKI 機場接駁的個別發車時間尚未確認。','示意連線不代表道路行駛路線。','DONKI 最後上車時間為 21:45，請告知司機飯店。','方向','官方時刻表','飯店','顯示示意連線'],
 ja:['グアム シャトルマップ','日付','運行会社','路線','すべて','停留所','次の便','当日の残りの便','グアム時間','以降の便はありません','ホテルや施設の位置は概略です。実際の乗車場所は異なる場合があります。','出典','位置未確認','Red Shuttle の時刻は2026年9月の第三者PDFに基づきます。祝日は運行会社にご確認ください。','祝日の例外とドンキ空港便の個別時刻は未確認です。','線は道路経路を示しません。','ドンキ最終乗車は21:45です。ホテルを運転手にお伝えください。','行先','公式時刻表','ホテル','概略線を表示'],
 ko:['괌 셔틀버스 지도','날짜','운영사','노선','전체','정류장','다음 출발','오늘 남은 운행','괌 현지 시간','이후 운행 없음','호텔과 명소 위치는 대략적이며 실제 승차 위치와 다를 수 있습니다.','출처','위치 미확인','Red Shuttle 시간은 2026년 9월 제3자 PDF 사본 기준입니다. 공휴일에는 운영사에 확인하세요.','공휴일 예외와 돈키 공항 셔틀의 개별 출발 시각은 미확인입니다.','연결선은 실제 도로 경로를 나타내지 않습니다.','돈키 마지막 탑승은 21:45입니다. 기사에게 호텔을 알려 주세요.','방향','공식 시간표','호텔','개략 연결선 표시']
};
const simplified=['关岛接驳巴士地图','日期','运营商','线路','全部','站点','下一班','当日后续班次','关岛时间','无后续班次','酒店及地标为近似位置，实际上车处可能不同。','资料来源','位置尚未确认','Red Shuttle 时刻来自 2026 年 9 月第三方 PDF 镜像，节假日请向运营商核对。','节假日例外及 DONKI 机场接驳的具体发车时间尚未确认。','示意连线不代表道路行驶路线。','DONKI 最后上车时间为 21:45，请告知司机酒店。','方向','官方时刻表','酒店','显示示意连线'];
type Lang=keyof typeof words|'cn';
const languageCode:Record<Lang,string>={cn:'zh-CN',zh:'zh-TW',en:'en',ja:'ja',ko:'ko'};
const donkiLabels:Record<keyof typeof words,string[]>={en:[],zh:['唐吉訶德村','日航酒店','椿塔酒店','樂天酒店','威斯汀酒店','杜喜酒店','凱悅酒店','杜夢灣中心','假日度假村','太平洋島嶼俱樂部','希爾頓酒店'],ja:['ドンキ村','ホテル日航','ツバキタワー','ロッテホテル','ウェスティン','デュシット','ハイアット','タモンベイセンター','ホリデーリゾート','PIC','ヒルトン'],ko:['돈키 빌리지','호텔 닛코','츠바키 타워','롯데 호텔','웨스틴','두짓','하얏트','투몬 베이 센터','홀리데이 리조트','PIC','힐튼']};
const routeLabels:Record<keyof typeof words,Record<string,string>>={
 en:{},zh:{'donki-loop':'DONKI 飯店接駁','red-north':'Tumon 北向','red-south':'Tumon 南向','red-shopping':'購物中心接駁','red-night':'查莫洛村夜市','red-flea':'跳蚤市場接駁','red-lovers':'戀人岬週日接駁'},
 ja:{'donki-loop':'ドンキホテルシャトル','red-north':'タモン北回り','red-south':'タモン南回り','red-shopping':'ショッピングモール','red-night':'チャモロビレッジ夜市','red-flea':'フリーマーケット','red-lovers':'恋人岬日曜便'},
 ko:{'donki-loop':'돈키 호텔 셔틀','red-north':'투몬 북행','red-south':'투몬 남행','red-shopping':'쇼핑몰 셔틀','red-night':'차모로 빌리지 야시장','red-flea':'벼룩시장 셔틀','red-lovers':'사랑의 절벽 일요일 셔틀'}
};
const plannerText:Record<keyof typeof words,{time:string;now:string;nearest:string;groups:string;day:string;next:string;none:string;before:string;allRoutes:string;horizon:string;hotels:string;loop:string;related:string}> = {
 en:{time:'Departure time · Guam',now:'Use current time',nearest:'Next departure from your selected date and time',groups:'Routes and directions at this stop',day:'All departures on selected date',next:'Next in this direction',none:'No departures found',before:'Earlier than selected time',allRoutes:'Includes all operators and routes serving this stop.',horizon:'Search covers the selected day and the next 14 days.',hotels:'Hotels',loop:'Shopping loop',related:'Other stops at the same approximate landmark'},
 zh:{time:'出發時間 · 關島',now:'使用目前時間',nearest:'所選日期時間之後的最近班次',groups:'本站各路線及方向',day:'所選日期全部發車時間',next:'此方向下一班',none:'查無班次',before:'早於所選時間',allRoutes:'顯示停靠本站的所有營運商及路線。',horizon:'搜尋所選日期及之後 14 天。',hotels:'飯店',loop:'購物環線',related:'同一地標附近的其他站點'},
 ja:{time:'出発時刻 · グアム',now:'現在時刻を使用',nearest:'指定日時以降の直近の便',groups:'停留所の路線と行先',day:'指定日の全出発時刻',next:'この方向の次の便',none:'便が見つかりません',before:'指定時刻より前',allRoutes:'この停留所の全運行会社・路線を表示します。',horizon:'指定日とその後14日間を検索します。',hotels:'ホテル',loop:'ショッピング循環',related:'同じ施設付近の別の停留所'},
 ko:{time:'출발 시각 · 괌',now:'현재 시각 사용',nearest:'선택한 날짜와 시각 이후 가장 가까운 출발',groups:'이 정류장의 노선과 방향',day:'선택한 날짜의 전체 출발',next:'이 방향의 다음 출발',none:'운행 정보를 찾을 수 없습니다',before:'선택한 시각 이전',allRoutes:'이 정류장의 모든 운영사와 노선을 표시합니다.',horizon:'선택한 날짜와 이후 14일을 검색합니다.',hotels:'호텔',loop:'쇼핑 순환',related:'같은 명소 근처의 다른 정류장'}
};
function App(){
 const [data,setData]=useState<Data>(initialData);
 useEffect(()=>{fetch(new URL('./schedule.json',document.baseURI)).then(r=>r.ok&&r.headers.get('content-type')?.includes('json')?r.json():null).then(d=>{if(d?.stops&&d?.trips&&d?.routes)setData(d)}).catch(()=>{});},[]);
 const [lang,setLang]=useState<Lang>(()=>{const l=new URLSearchParams(location.search).get('lang');return l==='zh-CN'?'cn':l==='zh-TW'?'zh':l==='ja'||l==='ko'?l:'en'}),[now,setNow]=useState(guamParts),[date,setDate]=useState(guamParts().date),[time,setTime]=useState(guamParts().time),[followNow,setFollowNow]=useState(true),[operator,setOperator]=useState('all'),[route,setRoute]=useState('all'),[selected,setSelected]=useState('donki'),[connections,setConnections]=useState(false);
 function changeLanguage(l:Lang){setLang(l);const url=new URL(location.href);url.searchParams.set('lang',languageCode[l]);history.replaceState(null,'',url);document.documentElement.lang=languageCode[l]}
 const baseLang=lang==='cn'?'zh':lang;
 const p=lang==='cn'?{before:'早于所选时间',time:'出发时间 · 关岛',now:'使用当前时间',nearest:'所选日期时间之后的最近班次',groups:'本站各线路及方向',day:'所选日期全部发车时间',next:'此方向下一班',none:'查无班次',allRoutes:'显示停靠本站的所有运营商及线路。',horizon:'搜索所选日期及之后 14 天。',hotels:'酒店',loop:'购物环线',related:'同一地标附近的其他站点'}:plannerText[baseLang],w=lang==='cn'?simplified:words[baseLang],mapDiv=useRef<HTMLDivElement>(null),map=useRef<L.Map|null>(null),layer=useRef<L.LayerGroup|null>(null);
 useEffect(()=>{const id=setInterval(()=>{const n=guamParts();setNow(n);if(followNow){setDate(n.date);setTime(n.time)}},15000);return()=>clearInterval(id)},[followNow]);
 useEffect(()=>{if(!mapDiv.current)return;const m=L.map(mapDiv.current).setView([13.51,144.80],13);L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',maxZoom:19}).addTo(m);map.current=m;layer.current=L.layerGroup().addTo(m);return()=>{m.remove();map.current=null}},[]);
 const name=(s:Stop)=>s.names?.[languageCode[lang]]||s.name;
 const routeName=(r:Route)=>(lang==='cn'?({'donki-loop':'DONKI 酒店接驳','red-north':'Tumon 北向','red-south':'Tumon 南向','red-shopping':'购物中心接驳','red-night':'查莫洛村夜市','red-flea':'跳蚤市场接驳','red-lovers':'恋人岬周日接驳','donki-airport':'DONKI 机场接驳'} as Record<string,string>)[r.id]:routeLabels[baseLang][r.id])||r.name;
 const trips=data.trips.filter(t=>data.routes.some(r=>r.id===t.routeId&&(operator==='all'||r.operatorId===operator)&&(route==='all'||r.id===route)));
 const visible=data.stops.filter(s=>trips.some(t=>t.calls.some(c=>c.stopId===s.id))||(data.serviceWindows||[]).some(v=>(v.fromStopId===s.id||v.toStopId===s.id)&&(operator==='all'||data.routes.find(r=>r.id===v.routeId)?.operatorId===operator)&&(route==='all'||v.routeId===route)));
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
 },[selected,lang,operator,route,connections]);
 const groups=groupDepartures(selected,date,time,data.trips,data.calendars,data.exceptions);
 const next=groups.flatMap(g=>g.next?[g.next]:[]).sort((a,b)=>(a.date+'T'+a.time).localeCompare(b.date+'T'+b.time))[0];
 function directionName(key:string){if(key==='hotels')return w[19];if(key==='loop')return p.loop;if(key.startsWith('stop:')){const s=data.stops.find(x=>x.id===key.slice(5));return s?name(s):key.slice(5)}return '—'}
 function departureLabel(d:Departure){return d.date+' · '+d.time}
 const related=stop?.position?data.stops.filter(s=>s.id!==stop.id&&s.position?.join(',')===stop.position?.join(',')):[];
 function resetNow(){const n=guamParts();setNow(n);setDate(n.date);setTime(n.time);setFollowNow(true)}
 function changeOperator(v:string){setOperator(v);setRoute('all')}
 function routeFor(id:string){return data.routes.find(r=>r.id===id)}
 return <main><header><div><span className="eyebrow">GUAM · TRANSIT</span><h1>{w[0]}</h1><small>{w[8]} · {now.date} {now.time}</small></div><select aria-label="Language" value={lang} onChange={e=>changeLanguage(e.target.value as Lang)}><option value="en">English</option><option value="cn">简体中文</option><option value="zh">繁體中文</option><option value="ja">日本語</option><option value="ko">한국어</option></select></header>
 <section className="filters"><label>{w[1]}<input type="date" value={date} onChange={e=>{if(e.target.value){setFollowNow(false);setDate(e.target.value)}}}/></label><label>{p.time}<input type="time" value={time} onChange={e=>{if(e.target.value){setFollowNow(false);setTime(e.target.value)}}}/></label><button className="reset-time" onClick={resetNow}>{p.now}</button><label>{w[2]}<select value={operator} onChange={e=>changeOperator(e.target.value)}><option value="all">{w[4]}</option>{data.operators.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}</select></label><label>{w[3]}<select value={route} onChange={e=>{setRoute(e.target.value);setConnections(false)}}><option value="all">{w[4]}</option>{data.routes.filter(r=>operator==='all'||r.operatorId===operator).map(r=><option key={r.id} value={r.id}>{routeName(r)}</option>)}</select></label></section>
 {operator!=='donki'&&['2026-12-24','2026-12-25'].includes(date)&&<p className="notice">{{en:'Red Shuttle regular times are withheld for December 24–25 pending Christmas service confirmation.',zh:'12 月 24–25 日的 Red Shuttle 常規班次暫不顯示，請核對聖誕營運公告。',cn:'12 月 24–25 日的 Red Shuttle 常规班次暂不显示，请核对圣诞运营公告。',ja:'12月24～25日の通常時刻はクリスマス運行確認のため非表示です。',ko:'12월 24~25일 Red Shuttle 정규 시간은 성탄절 운행 확인을 위해 표시하지 않습니다.'}[lang]}</p>}{operator!=='donki'&&<p className="notice">{w[13]} <a href={data.sources[1].url} target="_blank" rel="noreferrer">{w[18]}</a></p>}
 <section className="workspace"><div className="map" ref={mapDiv}/><aside><h2>{w[5]}</h2><p className="muted">{w[10]}</p>{route!=='all'&&<label><input type="checkbox" checked={connections} onChange={e=>setConnections(e.target.checked)}/> {w[20]}</label>}<div className="stops">{visible.map(s=><button key={s.id} className={selected===s.id?'active':''} onClick={()=>{setSelected(s.id);if(s.position)map.current?.setView(s.position as L.LatLngExpression,15)}}>{name(s)} {!s.position&&<small>· {w[12]}</small>}</button>)}</div></aside></section>
 {stop&&<section className="details"><h2>{name(stop)}</h2>
 <h3>{p.nearest}</h3>{next?<div className="next-card"><strong className="next">{departureLabel(next)}</strong><div>{data.operators.find(o=>o.id===routeFor(next.trip.routeId)?.operatorId)?.name} · {routeName(routeFor(next.trip.routeId)!)} · {w[17]} → {directionName(next.direction)}</div></div>:<p>{p.none}</p>}
 <p className="muted">{p.horizon}</p>
 {related.length>0&&<div><h3>{p.related}</h3><div className="links">{related.map(s=><button key={s.id} onClick={()=>{changeOperator('all');setSelected(s.id)}}>{(s.id.startsWith('red-')?'Red · ':'DONKI · ')+name(s)}</button>)}</div></div>}
 {(data.serviceWindows||[]).filter(v=>(v.fromStopId===selected||v.toStopId===selected)&&(operator==='all'||data.routes.find(r=>r.id===v.routeId)?.operatorId===operator)&&(route==='all'||v.routeId===route)).map(v=><article className="departure-group service-window" key={v.id}>
 <h4>{name(data.stops.find(s=>s.id===v.fromStopId)!)} → {name(data.stops.find(s=>s.id===v.toStopId)!)}</h4>
 <p>{({cn:'服务时段，具体发车时间未公布',zh:'服務時段，個別發車時間未公布',en:'Service window · individual departures unpublished',ja:'運行時間帯 · 個別の発車時刻は未公表',ko:'운행 시간대 · 개별 출발 시각 미공개'} as Record<Lang,string>)[lang]} · {date}</p>
 {activeCalendars(date,data.calendars,data.exceptions).includes(v.calendarId)?<>
 <strong>{v.start}–{v.end} · US${v.fareUSD}</strong>
 <p>{({cn:'5 岁及以下儿童免费 · 单程 · 可在 DONKI 信息中心刷卡',zh:'5 歲及以下兒童免費 · 單程 · 可在 DONKI 資訊中心刷卡',en:'Children 5 and under free · One way · Card payment at DONKI information center',ja:'5歳以下無料 · 片道 · ドンキ案内所でカード決済可',ko:'5세 이하 무료 · 편도 · 돈키 안내센터 카드 결제 가능'} as Record<Lang,string>)[lang]}</p>
 </>:<p>{p.none}</p>}
 </article>)}
 <h3>{p.groups}</h3><p className="muted">{p.allRoutes}</p>
 <div className="departure-groups">{groups.map(g=>{const r=routeFor(g.routeId);return <article className="departure-group" key={g.routeId+'|'+g.direction}>
 <h4>{r&&routeName(r)} → {directionName(g.direction)}</h4><small>{data.operators.find(o=>o.id===r?.operatorId)?.name}</small>
 {g.next&&<p className="group-next">{p.next} · {departureLabel(g.next)}</p>}
 <p className="muted">{p.day} · {date}</p>
 {g.day.length?<div className="time-chips">{g.day.map(d=><span key={d.trip.id+'-'+d.callIndex} className={'time-chip '+(d.time<time?'earlier':'')+(g.next?.date===d.date&&g.next?.time===d.time?' upcoming':'')} title={d.time<time?p.before:undefined}>{d.time}{d.trip.id.endsWith('-last')&&<small> · {w[16]}</small>}</span>)}</div>:<p>{p.none}</p>}
 </article>})}</div></section>}
 <section className="details"><a href="./admin.html">⚙ {({cn:"时刻与站点管理",zh:"時刻與站點管理",en:"Schedule and stop manager",ja:"時刻・停留所管理",ko:"시간표 및 정류장 관리"} as Record<Lang,string>)[lang]}</a><p className="muted">{w[14]} {w[15]}</p><h3>{w[11]}</h3><div className="links">{data.sources.map(s=><a key={s.id} href={s.url} target="_blank" rel="noreferrer">{s.id}</a>)}</div></section></main>
}
createRoot(document.getElementById('root')!).render(<App/>);
