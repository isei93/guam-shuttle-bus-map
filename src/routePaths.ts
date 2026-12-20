import type {Lang,LocalizedText,Stop} from './routeMeta';

// Approximate display coordinates strictly for rendering complete schematic lines
// for stops whose official positions remain unverified (null) in data/schedule.json.
export const SUPPLEMENTAL_STOP_POSITIONS:Record<string,[number,number]>={
 'dusit':[13.5150749,144.8054516],
 'tumon-bay':[13.50964,144.80553],
 'red-9':[13.50425,144.78975],
 'red-12':[13.49478,144.77471],
 'red-21':[13.51420,144.80695],
 'red-market':[13.47760,144.75216],
 'airport':[13.49295,144.80485]
};

export function getStopPosition(stop?:Stop|null):[number,number]|null{
 if(!stop)return null;
 if(stop.position&&stop.position.length===2)return [stop.position[0],stop.position[1]];
 return SUPPLEMENTAL_STOP_POSITIONS[stop.id]||null;
}

export type RouteMapAsset={
 ja?:string;
 en:string;
 isPoster?:boolean;
};

// Exact mapping of the user-provided official route map images (JA + EN).
const ROUTE_MAP_ASSETS:Record<string,RouteMapAsset>={
 'red-north|red-mon-sat':{
  ja:'./assets/aistudio/image_84015e89.png',
  en:'./assets/aistudio/image_0593b1a8.png'
 },
 'red-north|red-sun':{
  ja:'./assets/aistudio/image_6765b71c.png',
  en:'./assets/aistudio/image_f559332d.png'
 },
 'red-south|red-mon-sat':{
  ja:'./assets/aistudio/image_5d6cee68.png',
  en:'./assets/aistudio/image_7931130e.png'
 },
 'red-south|red-sun':{
  ja:'./assets/aistudio/image_d32f246e.png',
  en:'./assets/aistudio/image_45653a3f.png'
 },
 'red-shopping|red-mon-sat':{
  ja:'./assets/aistudio/image_1c7e17a0.png',
  en:'./assets/aistudio/image_d90536e0.png'
 },
 'red-shopping|red-sun':{
  ja:'./assets/aistudio/image_94da4ed2.png',
  en:'./assets/aistudio/image_76de083b.png'
 },
 'red-night|red-wed':{
  ja:'./assets/aistudio/image_f808331d.png',
  en:'./assets/aistudio/image_e50abc04.png'
 },
 'red-flea|red-sat':{
  ja:'./assets/aistudio/image_2bedbbfa.png',
  en:'./assets/aistudio/image_fc7d65de.png'
 },
 'donki-loop|mon-sat':{
  en:'./assets/aistudio/image_f319e7e7.png',
  isPoster:true
 },
 'donki-loop|sun':{
  en:'./assets/aistudio/image_f319e7e7.png',
  isPoster:true
 },
 'donki-airport|daily':{
  en:'./assets/aistudio/image_f319e7e7.png',
  isPoster:true
 }
};

export function getRouteMapAsset(routeId:string,calendarId:string):RouteMapAsset|null{
 return ROUTE_MAP_ASSETS[`${routeId}|${calendarId}`]||null;
}

export function pickDefaultRouteMapLang(asset:RouteMapAsset,pageLang:Lang):'ja'|'en'{
 if(pageLang==='ja'&&asset.ja)return 'ja';
 return 'en';
}

export type RoutePathSegment={
 id:string;
 color:string;
 dashArray?:string;
 weight?:number;
 opacity?:number;
 label:LocalizedText;
 // Ordered sequence of stopIds or explicit [lat, lng] road waypoints
 points:(string|[number,number])[];
 arrows?:boolean;
};

// Guam road waypoints so routes follow Marine Corps Dr & Pale San Vitores Rd cleanly
const WP={
 gpoExit:[13.4864,144.7803] as [number,number],
 marineGpo:[13.4858,144.7770] as [number,number],
 marineTamuning:[13.4810,144.7650] as [number,number],
 marineDonki:[13.4900,144.7932] as [number,number],
 marineKmart:[13.4982,144.7998] as [number,number],
 marineMall:[13.5060,144.8122] as [number,number],
 marineRt16:[13.5160,144.8165] as [number,number],
 hotelHiltonCurve:[13.5030,144.7850] as [number,number],
 hotelSanVitores1:[13.5020,144.7975] as [number,number],
 hotelSanVitores2:[13.5090,144.8058] as [number,number],
 hotelWestinTurn:[13.5162,144.8086] as [number,number],
 mallSouthLoop:[13.5180,144.8168] as [number,number],
 sanVitoresMall:[13.5175,144.8122] as [number,number],
 fleaRd:[13.5165,144.8260] as [number,number]
};

export function getRoutePathSegments(routeId:string,calendarId:string):RoutePathSegment[]{
 // 1. Tumon Shuttle Northbound (Blue)
 if(routeId==='red-north'&&calendarId==='red-mon-sat'){
  return [{
   id:'north-mon-sat',
   color:'#00479d',
   label:{cn:'北向（周一至周六）',zh:'北向（週一至週六）',en:'Northbound (Mon–Sat)',ja:'北回り（月〜土）',ko:'북행 (월~토)'},
   points:[
    'red-13','red-12','red-11',WP.hotelHiltonCurve,'red-10','red-14','red-25',
    'red-16','red-17','red-19','red-21','red-23','red-1','red-1A','red-2',
    WP.hotelWestinTurn,WP.sanVitoresMall,'red-22'
   ],
   arrows:true
  }];
 }
 if(routeId==='red-north'&&calendarId==='red-sun'){
  return [{
   id:'north-sun',
   color:'#00479d',
   label:{cn:'北向（周日绕行路线）',zh:'北向（週日繞行路線）',en:'Northbound (Sunday detour)',ja:'北回り（日曜迂回）',ko:'북행 (일요일 우회)'},
   points:[
    'red-13','red-12','red-11',WP.hotelHiltonCurve,'red-10','red-14','red-25',
    WP.marineMall,WP.hotelWestinTurn,'red-23','red-1','red-1A','red-2','red-3','red-4',
    'red-21',WP.hotelWestinTurn,WP.sanVitoresMall,'red-22'
   ],
   arrows:true
  }];
 }

 // 2. Tumon Shuttle Southbound (Green)
 if(routeId==='red-south'&&calendarId==='red-mon-sat'){
  return [
   {
    id:'south-mon-sat',
    color:'#008a45',
    label:{cn:'南向主线',zh:'南向主線',en:'Southbound main route',ja:'南回り本線',ko:'남행 본선'},
    points:[
     'red-22',WP.sanVitoresMall,'red-23','red-1','red-1A','red-2','red-3','red-4',
     'red-5','red-6','red-7','red-8','red-9','red-10',WP.hotelHiltonCurve,'red-11','red-12','red-13'
    ],
    arrows:true
   },
   {
    id:'south-beach-ext',
    color:'#008a45',
    dashArray:'6 6',
    weight:3,
    label:{cn:'第9–15班增停 The Beach (24)',zh:'第9–15班增停 The Beach (24)',en:'Trips 9–15 add The Beach (24)',ja:'9〜15便 ザ・ビーチ(24)経由',ko:'9~15회 더 비치(24) 경유'},
    points:['red-23','red-24','red-1'],
    arrows:false
   }
  ];
 }
 if(routeId==='red-south'&&calendarId==='red-sun'){
  return [
   {
    id:'south-sun-shared-1',
    color:'#008a45',
    label:{cn:'第1–5班（经 5/6/7）',zh:'第1–5班（經 5/6/7）',en:'Trips 1–5 (via 5, 6, 7)',ja:'1〜5便（5・6・7経由）',ko:'1~5회 (5·6·7 경유)'},
    points:[
     'red-22',WP.sanVitoresMall,'red-23','red-1','red-1A','red-2','red-3','red-4',
     'red-5','red-6','red-7','red-8','red-9','red-10',WP.hotelHiltonCurve,'red-11','red-12','red-13'
    ],
    arrows:true
   },
   {
    id:'south-sun-6-14',
    color:'#005930',
    label:{cn:'第6–14班（经 21/25）',zh:'第6–14班（經 21/25）',en:'Trips 6–14 (via 21, 25)',ja:'6〜14便（21・25経由）',ko:'6~14회 (21·25 경유)'},
    points:['red-4','red-21',WP.hotelWestinTurn,WP.marineMall,'red-25','red-8'],
    arrows:true
   }
  ];
 }

 // 3. Shopping Mall Shuttle (Rose + Purple dashed last bus)
 if(routeId==='red-shopping'&&calendarId==='red-mon-sat'){
  return [
   {
    id:'shop-main',
    color:'#d95a69',
    label:{cn:'第1–5班（环线）',zh:'第1–5班（環線）',en:'Trips 1–5 (loop)',ja:'1〜5便（循環）',ko:'1~5회 (순환)'},
    points:[
     'red-13',WP.gpoExit,WP.marineDonki,'red-26','red-25',WP.marineMall,'red-22',
     WP.sanVitoresMall,'red-4','red-25','red-8',WP.hotelHiltonCurve,'red-13'
    ],
    arrows:true
   },
   {
    id:'shop-last',
    color:'#8b1ea0',
    dashArray:'7 7',
    weight:3.5,
    label:{cn:'第6班末班（止于 JP 21）',zh:'第6班末班（止於 JP 21）',en:'Last bus (ends at JP 21)',ja:'最終6便（JP 21止まり）',ko:'막차 6회 (JP 21 종착)'},
    points:['red-13',WP.gpoExit,WP.marineDonki,'red-26','red-25','red-21'],
    arrows:true
   }
  ];
 }
 if(routeId==='red-shopping'&&calendarId==='red-sun'){
  return [
   {
    id:'shop-sun-main',
    color:'#d95a69',
    label:{cn:'第1–5班（周日环线）',zh:'第1–5班（週日環線）',en:'Trips 1–5 (Sunday loop)',ja:'1〜5便（日曜循環）',ko:'1~5회 (일요일 순환)'},
    points:[
     'red-13',WP.gpoExit,WP.marineDonki,'red-26','red-25',WP.marineMall,'red-22',
     WP.sanVitoresMall,'red-4',WP.hotelWestinTurn,WP.marineMall,'red-25','red-8',WP.hotelHiltonCurve,'red-13'
    ],
    arrows:true
   },
   {
    id:'shop-sun-last',
    color:'#8b1ea0',
    dashArray:'7 7',
    weight:3.5,
    label:{cn:'第6班末班（止于 Dusit 4）',zh:'第6班末班（止於 Dusit 4）',en:'Last bus (ends at Dusit 4)',ja:'最終6便（デュシット4止まり）',ko:'막차 6회 (두짓 4 종착)'},
    points:['red-13',WP.gpoExit,WP.marineDonki,'red-26','red-25',WP.marineMall,WP.sanVitoresMall,'red-4'],
    arrows:true
   }
  ];
 }

 // 4. Chamorro Village Night Market (Wed, Brown dashed outbound + solid return)
 if(routeId==='red-night'){
  return [
   {
    id:'night-out',
    color:'#9b4300',
    dashArray:'7 7',
    weight:3.5,
    label:{cn:'去程：GPO → 查莫洛村',zh:'去程：GPO → 查莫洛村',en:'To Chamorro Village',ja:'往路：チャモロビレッジ行',ko:'가는 편: 차모로 빌리지행'},
    points:['red-13',WP.marineGpo,WP.marineTamuning,'red-market'],
    arrows:true
   },
   {
    id:'night-back',
    color:'#9b4300',
    label:{cn:'回程：查莫洛村 → 酒店',zh:'回程：查莫洛村 → 飯店',en:'From Chamorro Village',ja:'復路：チャモロビレッジ発',ko:'돌아오는 편: 호텔 방면'},
    points:[
     'red-market',WP.marineTamuning,'red-12','red-11',WP.hotelHiltonCurve,'red-10',
     'red-14','red-16','red-17','red-19','red-21','red-23','red-1','red-1A','red-2'
    ],
    arrows:true
   }
  ];
 }

 // 5. Flea Market Shuttle (Sat, Orange outbound + Purple return)
 if(routeId==='red-flea'){
  return [
   {
    id:'flea-out',
    color:'#ef7300',
    label:{cn:'去程：酒店 → 跳蚤市场',zh:'去程：飯店 → 跳蚤市場',en:'To Flea Market',ja:'往路：デデド朝市行',ko:'가는 편: 벼룩시장행'},
    points:[
     'red-12','red-11',WP.hotelHiltonCurve,'red-10','red-14','red-16','red-17','red-19',
     'red-21','red-23','red-1','red-1A','red-2',WP.hotelWestinTurn,WP.fleaRd,'red-flea'
    ],
    arrows:true
   },
   {
    id:'flea-back',
    color:'#8b1ea0',
    label:{cn:'回程：跳蚤市场 → 酒店',zh:'回程：跳蚤市場 → 飯店',en:'From Flea Market',ja:'復路：デデド朝市発',ko:'돌아오는 편: 호텔 방면'},
    points:[
     'red-flea',WP.fleaRd,WP.hotelWestinTurn,'red-23','red-1','red-1A','red-2','red-4',
     'red-5','red-6','red-7','red-8','red-10',WP.hotelHiltonCurve,'red-11','red-12'
    ],
    arrows:true
   }
  ];
 }

 // 6. Two Lovers Point Sunday Shuttle
 if(routeId==='red-lovers'){
  return [{
   id:'lovers-rt',
   color:'#d41b6d',
   label:{cn:'往返：购物中心 ⇄ 恋人岬',zh:'往返：購物中心 ⇄ 戀人岬',en:'Micronesia Mall ⇄ Two Lovers Point',ja:'モール ⇄ 恋人岬',ko:'몰 ⇄ 사랑의 절벽'},
   points:['red-22',WP.mallSouthLoop,'red-lovers'],
   arrows:true
  }];
 }

 // 7. DONKI Hotel Loop
 if(routeId==='donki-loop'){
  return [
   {
    id:'donki-out',
    color:'#146072',
    label:{cn:'去程：DONKI → 酒店沿线',zh:'去程：DONKI → 飯店沿線',en:'DONKI → Tumon hotels',ja:'ドンキ → ホテル方面',ko:'돈키 → 호텔 방면'},
    points:['donki',WP.marineKmart,WP.marineMall,WP.hotelWestinTurn,'nikko'],
    arrows:true
   },
   {
    id:'donki-hotels',
    color:'#0e7b8f',
    label:{cn:'酒店回程：Nikko → DONKI',zh:'飯店回程：Nikko → DONKI',en:'Hotels → DONKI',ja:'ホテル循環 → ドンキ',ko:'호텔 순환 → 돈키'},
    points:['nikko','tsubaki','lotte','westin','dusit','hyatt','tumon-bay','holiday','pic','hilton',WP.hotelHiltonCurve,WP.marineDonki,'donki'],
    arrows:true
   }
  ];
 }

 // 8. DONKI Airport Shuttle
 if(routeId==='donki-airport'){
  return [{
   id:'donki-air',
   color:'#146072',
   dashArray:'7 7',
   weight:3.5,
   label:{cn:'单程：DONKI → 关岛机场',zh:'單程：DONKI → 關島機場',en:'DONKI → Guam Airport (one-way)',ja:'片道：ドンキ → 空港',ko:'편도: 돈키 → 공항'},
   points:['donki',WP.marineDonki,'airport'],
   arrows:true
  }];
 }

 return [];
}

export type AreaLabel={
 id:string;
 pos:[number,number];
 kind:'water'|'district'|'road'|'landmark';
 text:LocalizedText;
};

// Localized Guam geographic labels overlaid on non-English map modes
export const MAP_AREA_LABELS:AreaLabel[]=[
 {
  id:'tumon-bay',
  pos:[13.5165,144.7955],
  kind:'water',
  text:{cn:'杜梦湾',zh:'杜夢灣',en:'Tumon Bay',ja:'タモン湾',ko:'투몬 만'}
 },
 {
  id:'tamuning',
  pos:[13.4945,144.7830],
  kind:'district',
  text:{cn:'塔穆宁',zh:'塔穆寧',en:'Tamuning',ja:'タムニン',ko:'타무닝'}
 },
 {
  id:'hagatna',
  pos:[13.4755,144.7505],
  kind:'district',
  text:{cn:'哈加尼亚',zh:'哈加尼亞',en:'Hagåtña',ja:'ハガニア',ko:'하갓냐'}
 },
 {
  id:'dededo',
  pos:[13.5180,144.8380],
  kind:'district',
  text:{cn:'迪迪多',zh:'迪迪多',en:'Dededo',ja:'デデド',ko:'데데도'}
 },
 {
  id:'barrigada',
  pos:[13.4985,144.8285],
  kind:'district',
  text:{cn:'巴里加达',zh:'巴里加達',en:'Barrigada',ja:'バリガダ',ko:'바리가다'}
 },
 {
  id:'hotel-road',
  pos:[13.5082,144.7968],
  kind:'road',
  text:{cn:'酒店街',zh:'飯店街',en:'Hotel Road',ja:'ホテルロード',ko:'호텔 로드'}
 },
 {
  id:'marine-drive',
  pos:[13.4962,144.8065],
  kind:'road',
  text:{cn:'1号公路',zh:'1號公路',en:'Marine Corps Dr',ja:'マリンドライブ',ko:'마린 드라이브'}
 },
 {
  id:'airport-area',
  pos:[13.4840,144.8050],
  kind:'landmark',
  text:{cn:'关岛国际机场',zh:'關島國際機場',en:'Guam Airport',ja:'グアム国際空港',ko:'괌 국제공항'}
 },
 {
  id:'two-lovers-area',
  pos:[13.5355,144.8072],
  kind:'landmark',
  text:{cn:'恋人岬',zh:'戀人岬',en:'Two Lovers Point',ja:'恋人岬',ko:'사랑의 절벽'}
 }
];
