import {addDays,activeCalendars,type Calendar,type Exception} from './time';

export type Lang='cn'|'zh'|'en'|'ja'|'ko';
export type LocaleCode='zh-CN'|'zh-TW'|'en'|'ja'|'ko';
export type Stop={id:string;name:string;position:number[]|null;positionStatus:string;names?:Record<string,string>};
export type Call={stopId:string;time:string;type:string};
export type Trip={id:string;routeId:string;calendarId:string;calls:Call[]};
export type Route={id:string;operatorId:string;name:string;status:string;direction?:string};
export type ServiceWindow={id:string;routeId:string;fromStopId:string;toStopId:string;calendarId:string;start:string;end:string;fareUSD:number;freeThroughAge:number;sourceId:string};
export type Data={
 stops:Stop[];
 trips:Trip[];
 calendars:Calendar[];
 exceptions:Exception[];
 routes:Route[];
 operators:{id:string;name:string}[];
 sources:{id:string;url:string}[];
 serviceWindows?:ServiceWindow[];
};

export const LANGUAGE_CODE:Record<Lang,LocaleCode>={
 cn:'zh-CN',
 zh:'zh-TW',
 en:'en',
 ja:'ja',
 ko:'ko'
};

export const LANGUAGE_OPTIONS:{value:Lang;label:string}[]=[
 {value:'cn',label:'简体中文'},
 {value:'zh',label:'繁體中文'},
 {value:'en',label:'English'},
 {value:'ja',label:'日本語'},
 {value:'ko',label:'한국어'}
];

export type LocalizedText=Record<Lang,string>;

export type RouteMeta={
 id:string;
 operatorId:'red'|'donki';
 order:number;
 secondary?:boolean;
 shortName:LocalizedText;
 subtitle:LocalizedText;
 daysSummary:LocalizedText;
 fareSummary:LocalizedText;
 fareDetail:LocalizedText;
 reservation?:LocalizedText;
 calendarIds:string[];
 hasDayVariants:boolean;
 isRoundTripSplit?:boolean;
 isServiceWindow?:boolean;
 outboundTitle?:LocalizedText;
 returnTitle?:LocalizedText;
 hoursSummary:LocalizedText;
 notesByCalendar?:Record<string,LocalizedText[]>;
 generalNotes?:LocalizedText[];
};

export const UI_TEXT:Record<Lang,{
 title:string;
 navRoutes:string;
 navTimetable:string;
 navStops:string;
 navMap:string;
 routeNameLabel:string;
 originLabel:string;
 destinationLabel:string;
 stopDepartureTimeLabel:string;
 hotelsDropoffLabel:string;
 hotelsAlongLabel:string;
 guamTime:string;
 guamTimeZoneBadge:string;
 guamTimeNotice:string;
 routeMapBtn:string;
 routeMapModalTitle:string;
 routeMapLangJa:string;
 routeMapLangEn:string;
 routeMapOpenFull:string;
 routeMapClose:string;
 routeMapPosterNote:string;
 mapLangLabel:string;
 mapLangSynced:string;
 mapLangCustom:string;
 showStopLabels:string;
 useCleanBase:string;
 locateBtn:string;
 locatingBtn:string;
 locateSuccess:string;
 locateBackGuam:string;
 locateClear:string;
 locateFarNote:string;
 locateNearestStop:(name:string,dist:string)=>string;
 locateAccuracy:(m:number)=>string;
 locateDenied:string;
 locateUnavailable:string;
 locateTimeout:string;
 locateUnsupported:string;
 locateGoNearest:string;
 mapApproxLineHint:string;
 date:string;
 time:string;
 useNow:string;
 modeTimetable:string;
 modeStop:string;
 redSectionDesc:string;
 donkiSectionDesc:string;
 moreRoutes:string;
 hideMoreRoutes:string;
 monSat:string;
 sun:string;
 wedOnly:string;
 satOnly:string;
 sunOnly:string;
 daily:string;
 matchesDate:string;
 notRunningOnDate:string;
 jumpNextDate:string;
 nextTrip:string;
 nextDeparture:string;
 serviceEnded:string;
 tripCol:string;
 stopCol:string;
 startLabel:string;
 endLabel:string;
 returnLabel:string;
 outboundLabel:string;
 noStop:string;
 lastPickupNote:string;
 allStops:string;
 searchStop:string;
 showMapLine:string;
 clickStopHint:string;
 viewFullTimetable:string;
 routesAtStop:string;
 allDayTimes:string;
 earlier:string;
 noDepartures:string;
 horizonHint:string;
 relatedStops:string;
 locationUnverified:string;
 approxCaveat:string;
 routeLineCaveat:string;
 christmasNotice:string;
 redSourceNote:string;
 officialPdf:string;
 unconfirmedNote:string;
 sources:string;
 adminLink:string;
 airportWindowBadge:string;
 airportNoExactTimes:string;
 airportPayment:string;
 airportFrom:string;
 airportTo:string;
 inMinutes:(m:number)=>string;
 inHoursMin:(h:number,m:number)=>string;
 tomorrow:string;
 nowLabel:string;
 keyNotes:string;
 tripsCount:(n:number)=>string;
 stopsCount:(n:number)=>string;
 showOnMap:string;
}>={
 cn:{
  title:'关岛接驳巴士',
  navRoutes:'线路总览',
  navTimetable:'线路时刻表',
  navStops:'站点查询',
  navMap:'地图',
  routeNameLabel:'线路名称',
  originLabel:'起点',
  destinationLabel:'终点',
  stopDepartureTimeLabel:'本站发车时间',
  hotelsDropoffLabel:'各酒店（请告知司机下车点）',
  hotelsAlongLabel:'杜梦湾酒店沿线',
  guamTime:'关岛时间',
  guamTimeZoneBadge:'UTC+10',
  guamTimeNotice:'所有当前时间与班次倒计时均严格按关岛当地时间（UTC+10）计算，不受手机时区影响',
  routeMapBtn:'路线图',
  routeMapModalTitle:'官方路线图',
  routeMapLangJa:'日本語',
  routeMapLangEn:'English',
  routeMapOpenFull:'新窗口看大图',
  routeMapClose:'关闭',
  routeMapPosterNote:'以下为 DONKI 官方中/英/日/韩海报（含酒店接驳路线图与机场专线说明）',
  mapLangLabel:'地图语言',
  mapLangSynced:'与网页语言同步',
  mapLangCustom:'独立切换（不改变网页语言）',
  showStopLabels:'显示站名标签',
  useCleanBase:'简洁浅灰底图',
  locateBtn:'当前定位',
  locatingBtn:'定位中…',
  locateSuccess:'已定位到当前位置',
  locateBackGuam:'回到关岛',
  locateClear:'清除定位',
  locateFarNote:'您当前不在关岛附近',
  locateNearestStop:(name,dist)=>`最近站点：${name}（约 ${dist}）`,
  locateAccuracy:m=>`精度约 ${m} 米`,
  locateDenied:'定位权限被拒绝，请在浏览器设置中允许位置访问。',
  locateUnavailable:'暂时无法获取当前位置，请检查设备定位服务。',
  locateTimeout:'定位超时，请稍后重试。',
  locateUnsupported:'当前浏览器不支持定位功能。',
  locateGoNearest:'查看最近站点',
  mapApproxLineHint:'线路轨迹已贴合实际道路生成预测路径，实际绕行以现场为准。',
  date:'日期',
  time:'时间',
  useNow:'当前时间',
  modeTimetable:'按线路查时刻表',
  modeStop:'按站点查下一班',
  redSectionDesc:'单次 $7（6岁以上，5岁及以下免费）· 1日通票 $15 / 2日 $20 / 3日 $25 / 4日 $30 / 5日 $35（6–11岁半价）',
  donkiSectionDesc:'酒店往返免费（所有人）· 机场专线每日 12:45–14:30 单程 $5',
  moreRoutes:'查看购物中心环线（Red Shuttle 其余线路）',
  hideMoreRoutes:'收起购物中心环线',
  monSat:'周一至周六',
  sun:'周日',
  wedOnly:'仅周三',
  satOnly:'仅周六',
  sunOnly:'仅周日',
  daily:'每日',
  matchesDate:'当前所选日期适用',
  notRunningOnDate:'所选日期不运行此线路',
  jumpNextDate:'切换至下个运行日',
  nextTrip:'下一班',
  nextDeparture:'下一班出发',
  serviceEnded:'当日班次已结束',
  tripCol:'第',
  stopCol:'站点',
  startLabel:'始发',
  endLabel:'到达',
  returnLabel:'返程',
  outboundLabel:'去程',
  noStop:'不停',
  lastPickupNote:'末班上车，请告知司机下车酒店',
  allStops:'站点列表',
  searchStop:'搜索站名或站号...',
  showMapLine:'在地图上显示预测路线',
  clickStopHint:'点击任一站名可在地图定位并查看本站所有线路',
  viewFullTimetable:'查看完整时刻表',
  routesAtStop:'本站停靠线路与方向',
  allDayTimes:'当日全部发车时刻',
  earlier:'早于所选时间',
  noDepartures:'暂无班次',
  horizonHint:'查询范围涵盖所选日期及之后 14 天。',
  relatedStops:'同一地标附近的其他站台',
  locationUnverified:'位置待确认',
  approxCaveat:'酒店及地标为近似位置，实际上车处以现场站牌为准。',
  routeLineCaveat:'地图虚线仅为站点顺序示意，不代表实际道路轨迹。',
  christmasNotice:'12 月 24–25 日的 Red Shuttle 常规班次暂不显示，请以圣诞特别公告为准。',
  redSourceNote:'Red Shuttle 时刻整理自 2026 年 9 月起生效的 PDF 时刻表，节假日请以现场/官网为准。',
  officialPdf:'查看 PDF 时刻表',
  unconfirmedNote:'节假日临时停运与 DONKI 机场专线单班具体发车时间尚未公布。',
  sources:'资料来源',
  adminLink:'时刻与站点管理',
  airportWindowBadge:'每日服务时段 · 无固定单班时刻表',
  airportNoExactTimes:'官方仅公布每日 12:45–14:30 服务时段，未公布各班具体发车时刻。建议提前抵达 DONKI 上车点。',
  airportPayment:'可在 DONKI 信息中心刷卡购票',
  airportFrom:'Village of DONKI',
  airportTo:'关岛国际机场 (GUM)',
  inMinutes:m=>m===0?'即将发车':`${m} 分钟后`,
  inHoursMin:(h,m)=>m>0?`${h} 小时 ${m} 分后`:`${h} 小时后`,
  tomorrow:'次日',
  nowLabel:'当前',
  keyNotes:'乘车与绕行提示',
  tripsCount:n=>`${n} 班`,
  stopsCount:n=>`${n} 站`,
  showOnMap:'在地图定位'
 },
 zh:{
  title:'關島接駁巴士',
  navRoutes:'路線總覽',
  navTimetable:'路線時刻表',
  navStops:'站點查詢',
  navMap:'地圖',
  routeNameLabel:'路線名稱',
  originLabel:'起點',
  destinationLabel:'終點',
  stopDepartureTimeLabel:'本站發車時間',
  hotelsDropoffLabel:'各飯店（請告知司機下車處）',
  hotelsAlongLabel:'杜夢灣飯店沿線',
  guamTime:'關島時間',
  guamTimeZoneBadge:'UTC+10',
  guamTimeNotice:'所有目前時間與班次倒數均嚴格依關島當地時間（UTC+10）計算，不受手機時區影響',
  routeMapBtn:'路線圖',
  routeMapModalTitle:'官方路線圖',
  routeMapLangJa:'日本語',
  routeMapLangEn:'English',
  routeMapOpenFull:'新視窗看大圖',
  routeMapClose:'關閉',
  routeMapPosterNote:'以下為 DONKI 官方海報（含飯店接駁路線圖與機場專線說明）',
  mapLangLabel:'地圖語言',
  mapLangSynced:'與網頁語言同步',
  mapLangCustom:'獨立切換（不改變網頁語言）',
  showStopLabels:'顯示站名標籤',
  useCleanBase:'簡潔淺灰底圖',
  locateBtn:'目前定位',
  locatingBtn:'定位中…',
  locateSuccess:'已定位到目前位置',
  locateBackGuam:'回到關島',
  locateClear:'清除定位',
  locateFarNote:'您目前不在關島附近',
  locateNearestStop:(name,dist)=>`最近站點：${name}（約 ${dist}）`,
  locateAccuracy:m=>`精準度約 ${m} 公尺`,
  locateDenied:'定位權限被拒絕，請在瀏覽器設定中允許位置存取。',
  locateUnavailable:'暫時無法取得目前位置，請檢查裝置定位服務。',
  locateTimeout:'定位逾時，請稍後重試。',
  locateUnsupported:'目前瀏覽器不支援定位功能。',
  locateGoNearest:'查看最近站點',
  mapApproxLineHint:'路線軌跡已貼合實際道路生成預測路徑，實際繞行以現場為準。',
  date:'日期',
  time:'時間',
  useNow:'目前時間',
  modeTimetable:'依路線查時刻表',
  modeStop:'依站點查下一班',
  redSectionDesc:'單次 $7（6歲以上，5歲以下免費）· 1日通票 $15 / 2日 $20 / 3日 $25 / 4日 $30 / 5日 $35（6–11歲半價）',
  donkiSectionDesc:'飯店往返免費（所有人）· 機場專線每日 12:45–14:30 單程 $5',
  moreRoutes:'查看購物中心環線（Red Shuttle 其餘路線）',
  hideMoreRoutes:'收合購物中心環線',
  monSat:'週一至週六',
  sun:'週日',
  wedOnly:'僅週三',
  satOnly:'僅週六',
  sunOnly:'僅週日',
  daily:'每日',
  matchesDate:'目前所選日期適用',
  notRunningOnDate:'所選日期未行駛此路線',
  jumpNextDate:'切換至下個營運日',
  nextTrip:'下一班',
  nextDeparture:'下一班出發',
  serviceEnded:'當日班次已結束',
  tripCol:'第',
  stopCol:'站點',
  startLabel:'起站',
  endLabel:'抵達',
  returnLabel:'返程',
  outboundLabel:'去程',
  noStop:'不停',
  lastPickupNote:'末班上車，請告知司機下車飯店',
  allStops:'站點列表',
  searchStop:'搜尋站名或站號...',
  showMapLine:'在地圖上顯示預測路線',
  clickStopHint:'點擊任一站名可在地圖定位並查看本站所有路線',
  viewFullTimetable:'查看完整時刻表',
  routesAtStop:'本站停靠路線與方向',
  allDayTimes:'當日全部發車時刻',
  earlier:'早於所選時間',
  noDepartures:'暫無班次',
  horizonHint:'查詢範圍涵蓋所選日期及之後 14 天。',
  relatedStops:'同一地標附近的其他站台',
  locationUnverified:'位置待確認',
  approxCaveat:'飯店及地標為近似位置，實際上車處以現場站牌為準。',
  routeLineCaveat:'地圖虛線僅為站點順序示意，不代表實際道路軌跡。',
  christmasNotice:'12 月 24–25 日的 Red Shuttle 常規班次暫不顯示，請以聖誕特別公告為準。',
  redSourceNote:'Red Shuttle 時刻整理自 2026 年 9 月起生效的 PDF 時刻表，假日請以現場/官網為準。',
  officialPdf:'查看 PDF 時刻表',
  unconfirmedNote:'假日例外與 DONKI 機場專線單班具體發車時間尚未公布。',
  sources:'資料來源',
  adminLink:'時刻與站點管理',
  airportWindowBadge:'每日服務時段 · 無固定單班時刻表',
  airportNoExactTimes:'官方僅公布每日 12:45–14:30 服務時段，未公布各班具體發車時刻。建議提前抵達 DONKI 上車處。',
  airportPayment:'可在 DONKI 資訊中心刷卡購票',
  airportFrom:'Village of DONKI',
  airportTo:'關島國際機場 (GUM)',
  inMinutes:m=>m===0?'即將發車':`${m} 分鐘後`,
  inHoursMin:(h,m)=>m>0?`${h} 小時 ${m} 分後`:`${h} 小時後`,
  tomorrow:'次日',
  nowLabel:'目前',
  keyNotes:'乘車與繞行提示',
  tripsCount:n=>`${n} 班`,
  stopsCount:n=>`${n} 站`,
  showOnMap:'在地圖定位'
 },
 en:{
  title:'Guam Shuttle Bus',
  navRoutes:'Routes',
  navTimetable:'Timetables',
  navStops:'By Stop',
  navMap:'Map',
  routeNameLabel:'Route',
  originLabel:'From',
  destinationLabel:'To',
  stopDepartureTimeLabel:'Departs this stop',
  hotelsDropoffLabel:'Hotels (tell driver)',
  hotelsAlongLabel:'Tumon hotels',
  guamTime:'Guam time',
  guamTimeZoneBadge:'UTC+10',
  guamTimeNotice:'All times and countdowns strictly use Guam time (UTC+10), regardless of your device timezone',
  routeMapBtn:'Route map',
  routeMapModalTitle:'Official Route Map',
  routeMapLangJa:'日本語',
  routeMapLangEn:'English',
  routeMapOpenFull:'Open full image',
  routeMapClose:'Close',
  routeMapPosterNote:'Official DONKI poster (includes hotel loop route map and airport shuttle window)',
  mapLangLabel:'Map language',
  mapLangSynced:'Synced with page',
  mapLangCustom:'Independent (page language unchanged)',
  showStopLabels:'Show stop names',
  useCleanBase:'Clean light basemap',
  locateBtn:'My location',
  locatingBtn:'Locating…',
  locateSuccess:'Showing your location',
  locateBackGuam:'Back to Guam',
  locateClear:'Clear',
  locateFarNote:'You are currently far from Guam',
  locateNearestStop:(name,dist)=>`Nearest stop: ${name} (~${dist})`,
  locateAccuracy:m=>`Accuracy ~${m} m`,
  locateDenied:'Location access denied. Please allow location permission in your browser.',
  locateUnavailable:'Unable to determine your location. Check device location services.',
  locateTimeout:'Location request timed out. Please try again.',
  locateUnsupported:'Geolocation is not supported in this browser.',
  locateGoNearest:'Focus nearest stop',
  mapApproxLineHint:'Route lines follow mapped roads as a predicted path; actual detours may vary.',
  date:'Date',
  time:'Time',
  useNow:'Now',
  modeTimetable:'Route timetables',
  modeStop:'Next bus by stop',
  redSectionDesc:'One ride $7 (6y+; ≤5 free) · Passes: 1-Day $15 / 2-Day $20 / 3-Day $25 / 4-Day $30 / 5-Day $35 (6–11y half price)',
  donkiSectionDesc:'Hotel shuttle FREE for everyone · Airport shuttle daily 12:45–14:30, $5 one-way',
  moreRoutes:'Show Shopping Mall Shuttle (additional Red Shuttle line)',
  hideMoreRoutes:'Hide Shopping Mall Shuttle',
  monSat:'Mon–Sat',
  sun:'Sunday',
  wedOnly:'Wednesdays only',
  satOnly:'Saturdays only',
  sunOnly:'Sundays only',
  daily:'Daily',
  matchesDate:'Active for selected date',
  notRunningOnDate:'Not running on selected date',
  jumpNextDate:'Jump to next service day',
  nextTrip:'Next',
  nextDeparture:'Next departure',
  serviceEnded:'Service ended for this day',
  tripCol:'#',
  stopCol:'Stop',
  startLabel:'Start',
  endLabel:'Arr',
  returnLabel:'Return',
  outboundLabel:'Outbound',
  noStop:'—',
  lastPickupNote:'Last pickup. Tell the driver your hotel.',
  allStops:'Stops',
  searchStop:'Search stop name or number...',
  showMapLine:'Show road route line',
  clickStopHint:'Click any stop name to locate it on the map and see all routes serving it.',
  viewFullTimetable:'Full timetable',
  routesAtStop:'Routes & directions at this stop',
  allDayTimes:'All departures on selected date',
  earlier:'Earlier than selected time',
  noDepartures:'No departures found',
  horizonHint:'Search covers the selected date and the next 14 days.',
  relatedStops:'Other stops at the same landmark',
  locationUnverified:'Location unverified',
  approxCaveat:'Hotel and landmark locations are approximate; follow on-site signs for exact boarding.',
  routeLineCaveat:'Dashed map lines show stop sequence only, not exact road paths.',
  christmasNotice:'Regular Red Shuttle schedules are withheld for Dec 24–25 pending Christmas service confirmation.',
  redSourceNote:'Red Shuttle times come from PDF timetables effective Sep 2026. Confirm holidays with the operator.',
  officialPdf:'View PDF mirror',
  unconfirmedNote:'Holiday exceptions and individual DONKI airport departure times are unpublished.',
  sources:'Sources',
  adminLink:'Schedule & stop manager',
  airportWindowBadge:'Daily service window · exact departure intervals unpublished',
  airportNoExactTimes:'Only the daily 12:45–14:30 window is published. Arrive early at Village of DONKI.',
  airportPayment:'Card payment accepted at DONKI Information Center',
  airportFrom:'Village of DONKI',
  airportTo:'Guam International Airport (GUM)',
  inMinutes:m=>m===0?'Now':`in ${m} min`,
  inHoursMin:(h,m)=>m>0?`in ${h}h ${m}m`:`in ${h}h`,
  tomorrow:'Next day',
  nowLabel:'Now',
  keyNotes:'Service notes & exceptions',
  tripsCount:n=>`${n} trips`,
  stopsCount:n=>`${n} stops`,
  showOnMap:'Locate on map'
 },
 ja:{
  title:'グアム シャトルバス',
  navRoutes:'路線一覧',
  navTimetable:'路線別時刻表',
  navStops:'停留所別検索',
  navMap:'地図',
  routeNameLabel:'路線名',
  originLabel:'始発',
  destinationLabel:'終点',
  stopDepartureTimeLabel:'この停留所の発車',
  hotelsDropoffLabel:'各ホテル（運転手に伝達）',
  hotelsAlongLabel:'タモン各ホテル',
  guamTime:'グアム時間',
  guamTimeZoneBadge:'UTC+10',
  guamTimeNotice:'現在時刻と次の便の計算はすべて端末のタイムゾーンに関わらずグアム現地時間（UTC+10）基準です',
  routeMapBtn:'路線図',
  routeMapModalTitle:'公式路線図',
  routeMapLangJa:'日本語',
  routeMapLangEn:'English',
  routeMapOpenFull:'別タブで拡大',
  routeMapClose:'閉じる',
  routeMapPosterNote:'ドンキ公式ポスター（ホテル循環路線図・空港シャトル案内）',
  mapLangLabel:'地図の言語',
  mapLangSynced:'ページ言語と連動',
  mapLangCustom:'地図のみ切替（ページ言語はそのまま）',
  showStopLabels:'停留所名を表示',
  useCleanBase:'シンプルな地図',
  locateBtn:'現在地',
  locatingBtn:'取得中…',
  locateSuccess:'現在地を表示中',
  locateBackGuam:'グアムに戻る',
  locateClear:'解除',
  locateFarNote:'現在はグアム付近ではありません',
  locateNearestStop:(name,dist)=>`最寄り停留所：${name}（約 ${dist}）`,
  locateAccuracy:m=>`誤差 約 ${m} m`,
  locateDenied:'位置情報の利用が拒否されました。ブラウザ設定で許可してください。',
  locateUnavailable:'現在地を取得できませんでした。端末の位置情報設定をご確認ください。',
  locateTimeout:'位置情報の取得がタイムアウトしました。再試行してください。',
  locateUnsupported:'このブラウザは位置情報に対応していません。',
  locateGoNearest:'最寄り停留所を見る',
  mapApproxLineHint:'路線ラインは道路に沿った予測ルートです。実際の迂回は現地案内に従ってください。',
  date:'日付',
  time:'時刻',
  useNow:'現在時刻',
  modeTimetable:'路線別 時刻表',
  modeStop:'停留所別 次の便',
  redSectionDesc:'1回 $7（6歳以上・5歳以下無料）· 1日券 $15 / 2日 $20 / 3日 $25 / 4日 $30 / 5日 $35（6〜11歳半額）',
  donkiSectionDesc:'ホテル循環はどなたでも無料 · 空港便は毎日 12:45–14:30 片道 $5',
  moreRoutes:'ショッピングモールシャトルを表示',
  hideMoreRoutes:'ショッピングモールシャトルを閉じる',
  monSat:'月〜土',
  sun:'日曜',
  wedOnly:'水曜限定',
  satOnly:'土曜限定',
  sunOnly:'日曜限定',
  daily:'毎日',
  matchesDate:'選択日に適用',
  notRunningOnDate:'選択日は運休です',
  jumpNextDate:'次の運行日に移動',
  nextTrip:'次の便',
  nextDeparture:'次の出発',
  serviceEnded:'本日の運行は終了しました',
  tripCol:'#',
  stopCol:'停留所',
  startLabel:'発',
  endLabel:'着',
  returnLabel:'復路',
  outboundLabel:'往路',
  noStop:'—',
  lastPickupNote:'最終乗車。降車ホテルを運転手にお伝えください。',
  allStops:'停留所',
  searchStop:'停留所名・番号で検索...',
  showMapLine:'予測ルート線を表示',
  clickStopHint:'停留所名をクリックすると地図で位置を確認し、全路線の時刻が見られます。',
  viewFullTimetable:'時刻表全体を見る',
  routesAtStop:'この停留所の路線と行先',
  allDayTimes:'指定日の全出発時刻',
  earlier:'指定時刻より前',
  noDepartures:'便が見つかりません',
  horizonHint:'指定日とその後 14 日間を検索します。',
  relatedStops:'同じ施設付近の別停留所',
  locationUnverified:'位置未確認',
  approxCaveat:'ホテルや施設の位置は概略です。実際の乗り場は現地の案内をご確認ください。',
  routeLineCaveat:'地図の点線は停車順を示す概略線であり、実際の道路経路ではありません。',
  christmasNotice:'12月24〜25日の通常ダイヤはクリスマス運行確認のため非表示です。',
  redSourceNote:'Red Shuttle の時刻は2026年9月版PDFに基づきます。祝日は運行会社にご確認ください。',
  officialPdf:'PDF 時刻表を見る',
  unconfirmedNote:'祝日ダイヤおよびドンキ空港便の個別発車時刻は未公表です。',
  sources:'出典',
  adminLink:'時刻・停留所管理',
  airportWindowBadge:'毎日運行時間帯 · 個別発車時刻は未公表',
  airportNoExactTimes:'12:45〜14:30の運行時間帯のみ公表されており、個別発車時刻はありません。',
  airportPayment:'ドンキ案内所でカード決済可',
  airportFrom:'Village of DONKI',
  airportTo:'グアム国際空港 (GUM)',
  inMinutes:m=>m===0?'まもなく':`${m}分後`,
  inHoursMin:(h,m)=>m>0?`${h}時間${m}分後`:`${h}時間後`,
  tomorrow:'翌日',
  nowLabel:'現在',
  keyNotes:'運行案内・注意点',
  tripsCount:n=>`${n}便`,
  stopsCount:n=>`${n}停留所`,
  showOnMap:'地図で見る'
 },
 ko:{
  title:'괌 셔틀버스',
  navRoutes:'노선 안내',
  navTimetable:'노선별 시간표',
  navStops:'정류장별 검색',
  navMap:'지도',
  routeNameLabel:'노선명',
  originLabel:'출발지',
  destinationLabel:'도착지',
  stopDepartureTimeLabel:'이 정류장 출발',
  hotelsDropoffLabel:'각 호텔 (기사에게 전달)',
  hotelsAlongLabel:'투몬 호텔 경유',
  guamTime:'괌 시간',
  guamTimeZoneBadge:'UTC+10',
  guamTimeNotice:'모든 현재 시각과 다음 출발 안내가 기기 시간대와 무관하게 괌 현지 시간(UTC+10) 기준입니다',
  routeMapBtn:'노선도',
  routeMapModalTitle:'공식 노선도',
  routeMapLangJa:'日本語',
  routeMapLangEn:'English',
  routeMapOpenFull:'새 탭에서 크게 보기',
  routeMapClose:'닫기',
  routeMapPosterNote:'돈키 공식 포스터 (호텔 순환 노선도 및 공항 셔틀 안내 포함)',
  mapLangLabel:'지도 언어',
  mapLangSynced:'페이지 언어와 동일',
  mapLangCustom:'지도만 별도 전환 (페이지 언어 유지)',
  showStopLabels:'정류장명 표시',
  useCleanBase:'심플한 배경지도',
  locateBtn:'내 위치',
  locatingBtn:'위치 확인 중…',
  locateSuccess:'현재 위치를 표시 중',
  locateBackGuam:'괌으로 돌아가기',
  locateClear:'지우기',
  locateFarNote:'현재 괌 근처가 아닙니다',
  locateNearestStop:(name,dist)=>`가장 가까운 정류장: ${name} (약 ${dist})`,
  locateAccuracy:m=>`오차 약 ${m} m`,
  locateDenied:'위치 권한이 거부되었습니다. 브라우저 설정에서 허용해 주세요.',
  locateUnavailable:'현재 위치를 가져올 수 없습니다. 기기 위치 서비스를 확인하세요.',
  locateTimeout:'위치 확인 시간이 초과되었습니다. 다시 시도해 주세요.',
  locateUnsupported:'이 브라우저에서는 위치 기능을 지원하지 않습니다.',
  locateGoNearest:'가까운 정류장 보기',
  mapApproxLineHint:'노선 선은 실제 도로를 따라 그린 예측 경로이며 실제 우회 운행은 현장 안내를 따르세요.',
  date:'날짜',
  time:'시각',
  useNow:'현재 시각',
  modeTimetable:'노선별 시간표',
  modeStop:'정류장별 다음 출발',
  redSectionDesc:'1회 $7 (6세 이상, 5세 이하 무료) · 1일권 $15 / 2일 $20 / 3일 $25 / 4일 $30 / 5일 $35 (6~11세 반액)',
  donkiSectionDesc:'호텔 순환 셔틀 무료 · 공항 셔틀 매일 12:45–14:30 편도 $5',
  moreRoutes:'쇼핑몰 셔틀 더 보기',
  hideMoreRoutes:'쇼핑몰 셔틀 접기',
  monSat:'월~토',
  sun:'일요일',
  wedOnly:'수요일 한정',
  satOnly:'토요일 한정',
  sunOnly:'일요일 한정',
  daily:'매일',
  matchesDate:'선택한 날짜 적용',
  notRunningOnDate:'선택한 날짜에는 운행하지 않습니다',
  jumpNextDate:'다음 운행일로 이동',
  nextTrip:'다음',
  nextDeparture:'다음 출발',
  serviceEnded:'금일 운행이 종료되었습니다',
  tripCol:'#',
  stopCol:'정류장',
  startLabel:'출발',
  endLabel:'도착',
  returnLabel:'복편',
  outboundLabel:'가는 편',
  noStop:'—',
  lastPickupNote:'마지막 탑승. 기사에게 하차 호텔을 알려 주세요.',
  allStops:'정류장',
  searchStop:'정류장명 또는 번호 검색...',
  showMapLine:'예측 노선선 표시',
  clickStopHint:'정류장 이름을 누르면 지도에서 위치를 찾고 모든 노선을 볼 수 있습니다.',
  viewFullTimetable:'전체 시간표 보기',
  routesAtStop:'이 정류장의 노선과 방향',
  allDayTimes:'선택 날짜 전체 출발 시각',
  earlier:'선택 시각 이전',
  noDepartures:'운행 없음',
  horizonHint:'선택 날짜와 이후 14일을 검색합니다.',
  relatedStops:'같은 건물 근처의 다른 정류장',
  locationUnverified:'위치 미확인',
  approxCaveat:'호텔 및 명소 위치는 대략적이며 실제 승차 위치는 현장 표지판을 확인하세요.',
  routeLineCaveat:'지도의 점선은 정류장 순서 표시이며 실제 도로 경로가 아닙니다.',
  christmasNotice:'12월 24~25일 Red Shuttle 정규 시간표는 성탄절 운행 확인을 위해 표시하지 않습니다.',
  redSourceNote:'Red Shuttle 시간표는 2026년 9월 PDF 기준입니다. 공휴일은 운영사에 확인하세요.',
  officialPdf:'PDF 시간표 보기',
  unconfirmedNote:'공휴일 예외와 돈키 공항 셔틀의 개별 출발 시각은 미공개입니다.',
  sources:'출처',
  adminLink:'시간표 및 정류장 관리',
  airportWindowBadge:'매일 운행 시간대 · 개별 출발 시각 미공개',
  airportNoExactTimes:'매일 12:45–14:30 운행 시간대만 공개되어 있으며 개별 출발 시각은 없습니다.',
  airportPayment:'돈키 안내센터에서 카드 결제 가능',
  airportFrom:'Village of DONKI',
  airportTo:'괌 국제공항 (GUM)',
  inMinutes:m=>m===0?'곧 출발':`${m}분 후`,
  inHoursMin:(h,m)=>m>0?`${h}시간 ${m}분 후`:`${h}시간 후`,
  tomorrow:'다음 날',
  nowLabel:'현재',
  keyNotes:'이용 안내 및 주의사항',
  tripsCount:n=>`${n}회`,
  stopsCount:n=>`${n}개 정류장`,
  showOnMap:'지도에서 보기'
 }
};

export const ROUTE_METAS:RouteMeta[]=[
 {
  id:'red-north',
  operatorId:'red',
  order:1,
  shortName:{cn:'Tumon 北向',zh:'Tumon 北向',en:'Tumon Northbound',ja:'タモン北回り',ko:'투몬 북행'},
  subtitle:{cn:'GPO → 密克罗尼西亚购物中心',zh:'GPO → 密克羅尼西亞購物中心',en:'GPO → Micronesia Mall',ja:'GPO → マイクロネシアモール',ko:'GPO → 마이크로네시아 몰'},
  daysSummary:{cn:'周一至周六 / 周日不同时刻',zh:'週一至週六 / 週日不同時刻',en:'Mon–Sat & Sunday schedules',ja:'月〜土・日曜で別ダイヤ',ko:'월~토 / 일요일 별도 시간표'},
  fareSummary:{cn:'单次 $7 · 日通票 $15+',zh:'單次 $7 · 日通票 $15+',en:'$7 / ride · Pass $15+',ja:'$7 / 1日券 $15+',ko:'$7 / 1일권 $15+'},
  fareDetail:{cn:'6岁及以上 $7（5岁及以下免费）；成人日通票 1–5日 $15/$20/$25/$30/$35（6–11岁半价）',zh:'6歲及以上 $7（5歲以下免費）；成人通票 1–5日 $15/$20/$25/$30/$35（6–11歲半價）',en:'$7 one ride (6y+; ≤5 free). Passes (12y+): 1–5 Days $15/$20/$25/$30/$35 (6–11y half price).',ja:'1回 $7（6歳以上）。1〜5日券 $15/$20/$25/$30/$35（6〜11歳半額・5歳以下無料）。',ko:'1회 $7 (6세 이상). 1~5일권 $15/$20/$25/$30/$35 (6~11세 반액, 5세 이하 무료).'},
  calendarIds:['red-mon-sat','red-sun'],
  hasDayVariants:true,
  hoursSummary:{cn:'09:07–21:49',zh:'09:07–21:49',en:'09:07–21:49',ja:'09:07–21:49',ko:'09:07–21:49'},
  notesByCalendar:{
   'red-mon-sat':[
    {cn:'第 1–2 班从 Hoshino (12) 始发；第 15–16 班终点为 Lotte Hotel (2)，不前往购物中心。',zh:'第 1–2 班從 Hoshino (12) 發車；第 15–16 班終點為 Lotte Hotel (2)。',en:'Trips 1–2 start at Hoshino (12). Trips 15–16 end at Lotte Hotel (2).',ja:'1・2便は星野リゾート(12)始発、15・16便はロッテホテル(2)止まり。',ko:'1~2회는 호시노(12) 출발, 15~16회는 롯데호텔(2) 종착.'}
   ],
   'red-sun':[
    {cn:'周日因活动封路改走非常规路线：不停 16/17/19 号站，改停 3 (Westin/Reef) 与 4 (Dusit Beach)。',zh:'週日因活動封路改走非常規路線：不停 16/17/19 號站，改停 3 與 4。',en:'Sunday event detour: skips stops 16, 17, 19 and adds 3 (Westin/Reef) & 4 (Dusit Beach).',ja:'日曜はイベント規制のため迂回運行：16・17・19を通過し、3・4に停車。',ko:'일요일 행사 우회: 16/17/19 미정차, 3·4 정차.'},
    {cn:'第 1–2 班从 Hoshino (12) 始发；第 14 班 (19:55) 终点为 Dusit Beach (4)。',zh:'第 1–2 班從 Hoshino (12) 發車；第 14 班終點為 Dusit Beach (4)。',en:'Trips 1–2 start at Hoshino (12). Trip 14 (19:55) ends at Dusit Beach (4).',ja:'1・2便は星野リゾート(12)始発、14便はデュシットビーチ(4)止まり。',ko:'1~2회는 호시노(12) 출발, 14회는 두짓 비치(4) 종착.'}
   ]
  }
 },
 {
  id:'red-south',
  operatorId:'red',
  order:2,
  shortName:{cn:'Tumon 南向',zh:'Tumon 南向',en:'Tumon Southbound',ja:'タモン南回り',ko:'투몬 남행'},
  subtitle:{cn:'密克罗尼西亚购物中心 → GPO',zh:'密克羅尼西亞購物中心 → GPO',en:'Micronesia Mall → Guam Premier Outlets',ja:'マイクロネシアモール → GPO',ko:'마이크로네시아 몰 → GPO'},
  daysSummary:{cn:'周一至周六 / 周日不同时刻',zh:'週一至週六 / 週日不同時刻',en:'Mon–Sat & Sunday schedules',ja:'月〜土・日曜で別ダイヤ',ko:'월~토 / 일요일 별도 시간표'},
  fareSummary:{cn:'单次 $7 · 日通票 $15+',zh:'單次 $7 · 日通票 $15+',en:'$7 / ride · Pass $15+',ja:'$7 / 1日券 $15+',ko:'$7 / 1일권 $15+'},
  fareDetail:{cn:'6岁及以上 $7（5岁及以下免费）；成人日通票 1–5日 $15/$20/$25/$30/$35（6–11岁半价）',zh:'6歲及以上 $7（5歲以下免費）；成人通票 1–5日 $15/$20/$25/$30/$35（6–11歲半價）',en:'$7 one ride (6y+; ≤5 free). Passes (12y+): 1–5 Days $15/$20/$25/$30/$35 (6–11y half price).',ja:'1回 $7（6歳以上）。1〜5日券 $15/$20/$25/$30/$35（6〜11歳半額・5歳以下無料）。',ko:'1회 $7 (6세 이상). 1~5일권 $15/$20/$25/$30/$35 (6~11세 반액, 5세 이하 무료).'},
  calendarIds:['red-mon-sat','red-sun'],
  hasDayVariants:true,
  hoursSummary:{cn:'09:38–21:31',zh:'09:38–21:31',en:'09:38–21:31',ja:'09:38–21:31',ko:'09:38–21:31'},
  notesByCalendar:{
   'red-mon-sat':[
    {cn:'第 1 班从 Across Westin (23) 始发；第 9–15 班增停 The Beach (24)；第 15 班止于 Hoshino (12)。',zh:'第 1 班從 Across Westin (23) 發車；第 9–15 班增停 The Beach (24)；第 15 班止於 Hoshino (12)。',en:'Trip 1 starts at Across Westin (23). Trips 9–15 add The Beach (24). Trip 15 ends at Hoshino (12).',ja:'1便はウェスティン向かい(23)始発。9〜15便はザ・ビーチ(24)にも停車。15便は星野リゾート(12)止まり。',ko:'1회는 웨스틴 맞은편(23) 출발, 9~15회는 더 비치(24) 추가 정차, 15회는 호시노(12) 종착.'}
   ],
   'red-sun':[
    {cn:'周日分两段停靠：第 1–5 班停 5/6/7 号站（不停 21/25）；第 6–14 班改停 21 (JP) 与 25 (Kmart)（不停 5/6/7）。',zh:'週日分兩段停靠：第 1–5 班停 5/6/7 號站（不停 21/25）；第 6–14 班改停 21 (JP) 與 25 (Kmart)（不停 5/6/7）。',en:'Split Sunday routing: trips 1–5 stop at 5, 6, 7 (skip 21 & 25); trips 6–14 stop at 21 (JP) & 25 (Kmart) (skip 5, 6, 7).',ja:'日曜は時間帯で経路が異なります：1〜5便は5・6・7停車（21・25通過）、6〜14便は21・25停車（5・6・7通過）。',ko:'일요일 시간대별 노선 분리: 1~5회 5/6/7 정차(21/25 통과), 6~14회 21/25 정차(5/6/7 통과).'},
    {cn:'第 1 班从 Across Westin (23) 始发；第 13–14 班止于 Hoshino (12)。',zh:'第 1 班從 Across Westin (23) 發車；第 13–14 班止於 Hoshino (12)。',en:'Trip 1 starts at Across Westin (23). Trips 13–14 end at Hoshino (12).',ja:'1便はウェスティン向かい(23)始発、13・14便は星野リゾート(12)止まり。',ko:'1회는 웨스틴 맞은편(23) 출발, 13~14회는 호시노(12) 종착.'}
   ]
  }
 },
 {
  id:'red-night',
  operatorId:'red',
  order:3,
  shortName:{cn:'查莫洛村夜市',zh:'查莫洛村夜市',en:'Chamorro Village Night Market',ja:'チャモロビレッジ夜市',ko:'차모로 빌리지 야시장'},
  subtitle:{cn:'GPO ⇄ 查莫洛村 ⇄ 杜梦湾酒店',zh:'GPO ⇄ 查莫洛村 ⇄ 杜夢灣飯店',en:'GPO → Chamorro Village → Hotels',ja:'GPO → チャモロビレッジ → ホテル',ko:'GPO → 차모로 빌리지 → 호텔'},
  daysSummary:{cn:'仅每周三',zh:'僅每週三',en:'Wednesdays only',ja:'水曜のみ運行',ko:'매주 수요일 한정'},
  fareSummary:{cn:'往返 成人$15 / 儿童$8',zh:'往返 成人$15 / 兒童$8',en:'Round-trip $15 / Child $8',ja:'往復 大人$15 / 子供$8',ko:'왕복 성인$15 / 어린이$8'},
  fareDetail:{cn:'往返套票：成人 $15，儿童（6–11岁）$8。',zh:'往返套票：成人 $15，兒童（6–11歲）$8。',en:'Round-trip ticket: Adult $15, Child (6–11y) $8.',ja:'往復チケット：大人 $15、子供（6〜11歳）$8。',ko:'왕복 티켓: 성인 $15, 어린이(6~11세) $8.'},
  calendarIds:['red-wed'],
  hasDayVariants:false,
  isRoundTripSplit:true,
  outboundTitle:{cn:'去程：GPO → 查莫洛村夜市',zh:'去程：GPO → 查莫洛村夜市',en:'To Chamorro Village (from GPO)',ja:'往路：チャモロビレッジ行き',ko:'가는 편: 차모로 빌리지행'},
  returnTitle:{cn:'回程：查莫洛村夜市 → 酒店沿线',zh:'回程：查莫洛村夜市 → 飯店沿線',en:'From Chamorro Village (to Hotels)',ja:'復路：チャモロビレッジ発（ホテル方面）',ko:'돌아오는 편: 차모로 빌리지 출발'},
  hoursSummary:{cn:'去 17:45–18:50 · 回 19:15–21:01',zh:'去 17:45–18:50 · 回 19:15–21:01',en:'Out 17:45–18:50 · Back 19:15–21:01',ja:'往 17:45–18:50 · 復 19:15–21:01',ko:'갈 때 17:45–18:50 · 올 때 19:15–21:01'},
  generalNotes:[
   {cn:'去程仅从 GPO (13) 发车；回程从查莫洛村经 Hoshino (12) 至 Lotte Hotel (2) 沿途下客。',zh:'去程僅從 GPO (13) 發車；回程經 Hoshino (12) 至 Lotte Hotel (2)。',en:'Outbound departs GPO (13) only. Return drops off along hotels from Hoshino (12) to Lotte (2).',ja:'往路はGPO(13)発のみ。復路は星野リゾート(12)〜ロッテホテル(2)各停留所に停車。',ko:'가는 편은 GPO(13) 출발만 운행. 돌아오는 편은 호시노(12)~롯데(2) 순으로 하차.'}
  ]
 },
 {
  id:'red-flea',
  operatorId:'red',
  order:4,
  shortName:{cn:'跳蚤市场早市',zh:'跳蚤市場早市',en:'Flea Market Shuttle',ja:'デデド朝市シャトル',ko:'데데도 벼룩시장 셔틀'},
  subtitle:{cn:'杜梦湾酒店 ⇄ 迪迪多早市',zh:'杜夢灣飯店 ⇄ 迪迪多早市',en:'Hotels ⇄ Dededo Flea Market',ja:'ホテル ⇄ デデド朝市',ko:'호텔 ⇄ 데데도 벼룩시장'},
  daysSummary:{cn:'仅每周六清晨',zh:'僅每週六清晨',en:'Saturdays only',ja:'土曜のみ運行',ko:'매주 토요일 한정'},
  fareSummary:{cn:'往返 成人$20 / 儿童$10',zh:'往返 成人$20 / 兒童$10',en:'Round-trip $20 / Child $10',ja:'往復 大人$20 / 子供$10',ko:'왕복 성인$20 / 어린이$10'},
  fareDetail:{cn:'往返套票：成人 $20，儿童（6–11岁）$10。',zh:'往返套票：成人 $20，兒童（6–11歲）$10。',en:'Round-trip ticket: Adult $20, Child (6–11y) $10.',ja:'往復チケット：大人 $20、子供（6〜11歳）$10。',ko:'왕복 티켓: 성인 $20, 어린이(6~11세) $10.'},
  reservation:{cn:'必须提前预约电子票，无预约不可乘车',zh:'須提前預約電子票，無預約不可乘車',en:'Advance e-ticket reservation required',ja:'事前電子チケット予約必須（予約なし不可）',ko:'사전 전자티켓 예약 필수 (미예약 탑승 불가)'},
  calendarIds:['red-sat'],
  hasDayVariants:false,
  isRoundTripSplit:true,
  outboundTitle:{cn:'去程：酒店 → 迪迪多跳蚤市场',zh:'去程：飯店 → 迪迪多跳蚤市場',en:'To Flea Market',ja:'往路：デデド朝市行き',ko:'가는 편: 벼룩시장행'},
  returnTitle:{cn:'回程：跳蚤市场 → 酒店',zh:'回程：跳蚤市場 → 飯店',en:'From Flea Market',ja:'復路：デデド朝市発',ko:'돌아오는 편: 벼룩시장 출발'},
  hoursSummary:{cn:'去 05:45–06:40 · 回 08:00–08:45',zh:'去 05:45–06:40 · 回 08:00–08:45',en:'Out 05:45–06:40 · Back 08:00–08:45',ja:'往 05:45–06:40 · 復 08:00–08:45',ko:'갈 때 05:45–06:40 · 올 때 08:00–08:45'},
  generalNotes:[
   {cn:'官方要求提前购买跳蚤市场电子票，现场无预约无法上车。',zh:'官方要求提前購買電子票，無預約無法上車。',en:'Please purchase an e-ticket in advance; boarding without a reservation is not available.',ja:'事前にEチケットの購入が必要です。事前予約がない場合は乗車できません。',ko:'사전 E-티켓 구매가 필요하며 미예약 시 이용할 수 없습니다.'}
  ]
 },
 {
  id:'red-lovers',
  operatorId:'red',
  order:5,
  shortName:{cn:'恋人岬周日专线',zh:'戀人岬週日專線',en:'Two Lovers Point Sunday',ja:'恋人岬サンデーシャトル',ko:'사랑의 절벽 일요일 셔틀'},
  subtitle:{cn:'密克罗尼西亚购物中心 ⇄ 恋人岬',zh:'密克羅尼西亞購物中心 ⇄ 戀人岬',en:'Micronesia Mall ⇄ Two Lovers Point',ja:'マイクロネシアモール ⇄ 恋人岬',ko:'마이크로네시아 몰 ⇄ 사랑의 절벽'},
  daysSummary:{cn:'仅每周日',zh:'僅每週日',en:'Sundays only',ja:'日曜のみ運行',ko:'매주 일요일 한정'},
  fareSummary:{cn:'往返 成人$10 / 儿童$5',zh:'往返 成人$10 / 兒童$5',en:'Round-trip $10 / Child $5',ja:'往復 大人$10 / 子供$5',ko:'왕복 성인$10 / 어린이$5'},
  fareDetail:{cn:'往返套票：成人（12岁+）$10，儿童（6–11岁）$5，5岁及以下免费。',zh:'往返套票：成人（12歲+）$10，兒童（6–11歲）$5，5歲以下免費。',en:'Round-trip: Adult (12y+) $10, Child (6–11y) $5, 5y & under free.',ja:'往復：大人（12歳以上）$10、子供（6〜11歳）$5、5歳以下無料。',ko:'왕복: 성인(12세 이상) $10, 어린이(6~11세) $5, 5세 이하 무료.'},
  reservation:{cn:'须于前一日 16:00 前购买电子票预约',zh:'須於前一日 16:00 前購買電子票預約',en:'Reserve e-ticket by 4:00 p.m. the day before',ja:'前日16時までに事前予約必須',ko:'전일 오후 4시까지 사전 예약 필수'},
  calendarIds:['red-sun'],
  hasDayVariants:false,
  isRoundTripSplit:true,
  outboundTitle:{cn:'去程：购物中心 (22) → 恋人岬',zh:'去程：購物中心 (22) → 戀人岬',en:'To Two Lovers Point',ja:'往路：恋人岬行き',ko:'가는 편: 사랑의 절벽행'},
  returnTitle:{cn:'回程：恋人岬 → 购物中心 (22)',zh:'回程：戀人岬 → 購物中心 (22)',en:'From Two Lovers Point',ja:'復路：恋人岬発',ko:'돌아오는 편: 사랑의 절벽 출발'},
  hoursSummary:{cn:'去 10:15–12:45 · 回 11:15–13:55',zh:'去 10:15–12:45 · 回 11:15–13:55',en:'Out 10:15–12:45 · Back 11:15–13:55',ja:'往 10:15–12:45 · 復 11:15–13:55',ko:'갈 때 10:15–12:45 · 올 때 11:15–13:55'},
  generalNotes:[
   {cn:'往返各 4 班，单程约 10–20 分钟；受交通或天气影响可能临时调整。',zh:'往返各 4 班，單程約 10–20 分鐘。',en:'4 outbound and 4 return trips; schedule may change due to traffic or weather.',ja:'往復各4便。交通・天候等により変更となる場合があります。',ko:'왕복 각 4회 운행. 교통·날씨 사정으로 변경될 수 있습니다.'}
  ]
 },
 {
  id:'red-shopping',
  operatorId:'red',
  order:6,
  shortName:{cn:'购物中心环线',zh:'購物中心環線',en:'Shopping Mall Shuttle',ja:'ショッピングモール',ko:'쇼핑몰 셔틀'},
  subtitle:{cn:'GPO → DONKI → Kmart → 购物中心 → GPO',zh:'GPO → DONKI → Kmart → 購物中心 → GPO',en:'GPO → DONKI → Kmart → Mall → GPO',ja:'GPO → ドンキ → Kマート → モール',ko:'GPO → 돈키 → K마트 → 몰'},
  daysSummary:{cn:'周一至周六 / 周日末班不同',zh:'週一至週六 / 週日末班不同',en:'Mon–Sat & Sunday (last bus differs)',ja:'月〜土・日曜（最終便の終点相違）',ko:'월~토 / 일요일 (막차 종점 상이)'},
  fareSummary:{cn:'单次 $7 · 可用日通票',zh:'單次 $7 · 可用日通票',en:'$7 / ride · Day pass valid',ja:'$7 / デイパス利用可',ko:'$7 / 데이패스 이용 가능'},
  fareDetail:{cn:'单程 $7（6岁及以上，5岁及以下免费）；持有 Red Shuttle 日通票可搭乘。',zh:'單程 $7（6歲以上）；持有日通票可搭乘。',en:'$7 one ride (6y+; ≤5 free). Day pass holders may ride.',ja:'片道 $7（6歳以上）。デイパスをお持ちの方は乗車可。',ko:'편도 $7 (6세 이상). 데이패스 소지자 이용 가능.'},
  calendarIds:['red-mon-sat','red-sun'],
  hasDayVariants:true,
  hoursSummary:{cn:'11:35–19:50',zh:'11:35–19:50',en:'11:35–19:50',ja:'11:35–19:50',ko:'11:35–19:50'},
  notesByCalendar:{
   'red-mon-sat':[
    {cn:'第 6 班 (19:20) 为区间末班，经 DONKI、Kmart 后止于 JP Superstore (21)。',zh:'第 6 班 (19:20) 止於 JP Superstore (21)。',en:'Last trip (19:20) ends early at JP Superstore (21).',ja:'最終6便(19:20)はJPスーパーストア(21)止まり。',ko:'막차 6회(19:20)는 JP 슈퍼스토어(21) 종착.'}
   ],
   'red-sun':[
    {cn:'第 6 班 (19:20) 为区间末班，经 DONKI、Kmart 后止于 Dusit Beach (4)。',zh:'第 6 班 (19:20) 止於 Dusit Beach (4)。',en:'Last trip (19:20) ends early at Dusit Beach (4).',ja:'最終6便(19:20)はデュシットビーチ(4)止まり。',ko:'막차 6회(19:20)는 두짓 비치(4) 종착.'}
   ]
  }
 },
 {
  id:'donki-loop',
  operatorId:'donki',
  order:1,
  shortName:{cn:'DONKI 酒店接驳',zh:'DONKI 飯店接駁',en:'Hotel Shuttle',ja:'ホテル循環シャトル',ko:'호텔 순환 셔틀'},
  subtitle:{cn:'Village of DONKI ⇄ 杜梦湾各酒店',zh:'Village of DONKI ⇄ 杜夢灣各飯店',en:'Village of DONKI ⇄ Tumon Hotels',ja:'ドンキ ⇄ タモン主要ホテル',ko:'돈키 ⇄ 투몬 주요 호텔'},
  daysSummary:{cn:'周一至周六 / 周日不同时刻',zh:'週一至週六 / 週日不同時刻',en:'Mon–Sat & Sunday schedules',ja:'月〜土・日曜で別ダイヤ',ko:'월~토 / 일요일 별도 시간표'},
  fareSummary:{cn:'免费',zh:'免費',en:'FREE',ja:'無料',ko:'무료'},
  fareDetail:{cn:'所有人免费搭乘。车内禁烟禁饮食；婴儿车须折叠；6岁以下须由家长抱坐。',zh:'所有人免費搭乘。車內禁菸禁飲食；嬰兒車須折疊；6歲以下須由家長抱坐。',en:'Free for everyone. No smoking/food/drink; fold strollers; children under 6 held on lap.',ja:'どなたでも無料。車内禁煙・飲食禁止。ベビーカーは折りたたみ。6歳未満は保護者の膝の上。',ko:'누구나 무료. 차내 금연·음식물 금지, 유모차 접기, 6세 미만은 보호자 무릎 탑승.'},
  calendarIds:['mon-sat','sun'],
  hasDayVariants:true,
  hoursSummary:{cn:'10:22–21:45',zh:'10:22–21:45',en:'10:22–21:45',ja:'10:22–21:45',ko:'10:22–21:45'},
  notesByCalendar:{
   'mon-sat':[
    {cn:'第 1 班从 Nikko (10:30) 始发；第 12 班 (21:00) 仅停 Tsubaki、Dusit、PIC、Hilton。',zh:'第 1 班從 Nikko (10:30) 發車；第 12 班 (21:00) 僅停 Tsubaki、Dusit、PIC、Hilton。',en:'Trip 1 starts at Nikko (10:30). Trip 12 (21:00) stops only at Tsubaki, Dusit, PIC, and Hilton.',ja:'1便はニッコー(10:30)始発。12便(21:00)はツバキ・デュシット・PIC・ヒルトンのみ停車。',ko:'1회는 닛코(10:30) 출발, 12회(21:00)는 츠바키·두짓·PIC·힐튼만 정차.'},
    {cn:'第 13 班 (21:45) 为末班上车，上车时请告知司机下车酒店。',zh:'第 13 班 (21:45) 為末班上車，請告知司機下車飯店。',en:'Trip 13 (21:45) is the last pickup from DONKI — inform the driver of your hotel.',ja:'13便(21:45)は最終お迎え。降車ホテルを運転手にお伝えください。',ko:'13회(21:45)는 마지막 탑승. 기사에게 하차 호텔을 알려 주세요.'}
   ],
   'sun':[
    {cn:'周日 14:00–20:00 班次（第 5–11 班）不停 Tumon Bay Center 与 Holiday Resort。',zh:'週日 14:00–20:00 班次不停 Tumon Bay Center 與 Holiday Resort。',en:'Sunday 14:00–20:00 trips (5–11) skip Tumon Bay Center and Holiday Resort.',ja:'日曜14:00〜20:00の便(5〜11便)はタモンベイセンターとホリデーリゾートを通過。',ko:'일요일 14:00~20:00(5~11회)는 투몬 베이 센터와 홀리데이 리조트 미정차.'},
    {cn:'第 12 班 (21:00) 仅停 Tsubaki、Dusit、PIC、Hilton；第 13 班 (21:45) 为末班上车，请告知司机酒店。',zh:'第 12 班 (21:00) 僅停 Tsubaki、Dusit、PIC、Hilton；第 13 班 (21:45) 為末班上車。',en:'Trip 12 (21:00) stops only at Tsubaki, Dusit, PIC, Hilton. Trip 13 (21:45) is last pickup.',ja:'12便(21:00)はツバキ・デュシット・PIC・ヒルトンのみ。13便(21:45)は最終お迎え。',ko:'12회(21:00)는 츠바키·두짓·PIC·힐튼만 정차, 13회(21:45) 마지막 탑승.'}
   ]
  }
 },
 {
  id:'donki-airport',
  operatorId:'donki',
  order:2,
  shortName:{cn:'DONKI 机场专线',zh:'DONKI 機場專線',en:'Airport Shuttle',ja:'空港シャトル',ko:'공항 셔틀'},
  subtitle:{cn:'Village of DONKI → 关岛国际机场',zh:'Village of DONKI → 關島國際機場',en:'Village of DONKI → Guam Airport (GUM)',ja:'ドンキ → グアム国際空港',ko:'돈키 → 괌 국제공항'},
  daysSummary:{cn:'每日 12:45–14:30',zh:'每日 12:45–14:30',en:'Daily 12:45–14:30',ja:'毎日 12:45–14:30',ko:'매일 12:45–14:30'},
  fareSummary:{cn:'单程 $5 · ≤5岁免费',zh:'單程 $5 · ≤5歲免費',en:'$5 one-way · ≤5 free',ja:'片道 $5 · 5歳以下無料',ko:'편도 $5 · 5세 이하 무료'},
  fareDetail:{cn:'单程成人 $5，5岁及以下免费。可在 DONKI 信息中心刷卡购票。',zh:'單程成人 $5，5歲及以下免費。可在 DONKI 資訊中心刷卡購票。',en:'One-way ticket: Adult $5, children 5 and under free. Card payment at DONKI Information Center.',ja:'片道：大人 $5、5歳以下無料。ドンキ案内所でカード決済可。',ko:'편도: 성인 $5, 5세 이하 무료. 돈키 안내센터 카드 결제 가능.'},
  calendarIds:['daily'],
  hasDayVariants:false,
  isServiceWindow:true,
  hoursSummary:{cn:'12:45–14:30',zh:'12:45–14:30',en:'12:45–14:30',ja:'12:45–14:30',ko:'12:45–14:30'}
 }
];

export function routeMetaById(id:string){
 return ROUTE_METAS.find(m=>m.id===id);
}

export function getStopBadge(stopId:string):string{
 if(stopId.startsWith('red-')){
  const code=stopId.slice(4);
  if(/^\d+[A-Z]?$/.test(code))return code;
  if(code==='market')return 'CV';
  if(code==='flea')return 'FM';
  if(code==='lovers')return 'TL';
 }
 if(stopId==='donki')return 'D';
 if(stopId==='airport')return '✈';
 return '•';
}

export type MatrixRow={
 key:string;
 stopId:string;
 occurrence:number;
 role:'normal'|'start'|'end'|'return';
};

export type MatrixData={
 rows:MatrixRow[];
 trips:Trip[];
 cells:Record<string,(Call|undefined)[]>;
};

// Build rows in canonical stop order across all trips in the selected calendar,
// keeping loop start/return occurrences separate (e.g., DONKI start vs return, GPO, Kmart).
export function buildTimetableMatrix(trips:Trip[],routeId:string):MatrixData{
 if(!trips.length)return {rows:[],trips:[],cells:{}};
 const isLoop=routeId==='donki-loop'||routeId==='red-shopping';
 const seenKeys=new Set<string>();
 const baseOrder:MatrixRow[]=[];

 // Use the longest trip first to establish the backbone order, then splice in extra stops
 const sortedForOrder=[...trips].sort((a,b)=>b.calls.length-a.calls.length);
 for(const trip of sortedForOrder){
  const counts=new Map<string,number>();
  let prevIndex=-1;
  trip.calls.forEach((call,ci)=>{
   const occ=(counts.get(call.stopId)||0)+1;
   counts.set(call.stopId,occ);
   // For donki-loop, trip 1 starts at nikko (donki is return #2, not start #1!)
   let effectiveOcc=occ;
   if(routeId==='donki-loop'&&call.stopId==='donki'&&ci===trip.calls.length-1&&trip.calls.length>1){
    effectiveOcc=2;
   }
   if(routeId==='donki-loop'&&call.stopId==='donki'&&ci===0){
    effectiveOcc=1;
   }
   const key=`${call.stopId}#${effectiveOcc}`;
   const existingIdx=baseOrder.findIndex(r=>r.key===key);
   if(existingIdx>=0){
    prevIndex=existingIdx;
    return;
   }
   const role:MatrixRow['role']=isLoop
    ?effectiveOcc===2?'return':(call.stopId==='donki'||call.stopId==='red-13')&&ci===0?'start':'normal'
    :'normal';
   const row:MatrixRow={key,stopId:call.stopId,occurrence:effectiveOcc,role};
   baseOrder.splice(prevIndex+1,0,row);
   seenKeys.add(key);
   prevIndex=prevIndex+1;
  });
 }

 const cells:Record<string,(Call|undefined)[]>={};
 for(const row of baseOrder)cells[row.key]=new Array(trips.length).fill(undefined);

 trips.forEach((trip,ti)=>{
  const counts=new Map<string,number>();
  trip.calls.forEach((call,ci)=>{
   const occ=(counts.get(call.stopId)||0)+1;
   counts.set(call.stopId,occ);
   let effectiveOcc=occ;
   if(routeId==='donki-loop'&&call.stopId==='donki'&&ci===trip.calls.length-1&&trip.calls.length>1){
    effectiveOcc=2;
   }
   if(routeId==='donki-loop'&&call.stopId==='donki'&&ci===0){
    effectiveOcc=1;
   }
   const key=`${call.stopId}#${effectiveOcc}`;
   if(cells[key])cells[key][ti]=call;
  });
 });

 // Label first & last rows for non-loop routes subtly
 if(!isLoop&&baseOrder.length>=2){
  baseOrder[0].role='start';
  baseOrder[baseOrder.length-1].role='end';
 }

 // Specific polish for Sunday Southbound PDF order: put 21 & 25 right after 4 (before 5, 6, 7)
 if(routeId==='red-south'){
  const idx4=baseOrder.findIndex(r=>r.stopId==='red-4');
  const idx21=baseOrder.findIndex(r=>r.stopId==='red-21');
  const idx25=baseOrder.findIndex(r=>r.stopId==='red-25');
  if(idx4>=0&&idx21>=0&&idx25>=0&&idx21>idx4){
   const r25=baseOrder.splice(idx25,1)[0];
   const r21=baseOrder.splice(baseOrder.findIndex(r=>r.stopId==='red-21'),1)[0];
   const insertAt=baseOrder.findIndex(r=>r.stopId==='red-4')+1;
   baseOrder.splice(insertAt,0,r21,r25);
  }
 }

 return {rows:baseOrder,trips,cells};
}

export function splitRoundTrip(trips:Trip[]):{outbound:Trip[];ret:Trip[]}{
 const outbound=trips.filter(t=>t.id.includes('-out')).sort((a,b)=>(a.calls[0]?.time||'').localeCompare(b.calls[0]?.time||''));
 const ret=trips.filter(t=>t.id.includes('-back')).sort((a,b)=>(a.calls[0]?.time||'').localeCompare(b.calls[0]?.time||''));
 return {outbound,ret};
}

export function getNextServiceDate(date:string,calendarIds:string[],calendars:Calendar[],exceptions:Exception[],horizon=21):string|null{
 for(let offset=0;offset<=horizon;offset++){
  const d=addDays(date,offset);
  const active=activeCalendars(d,calendars,exceptions);
  if(calendarIds.some(id=>active.includes(id)))return d;
 }
 return null;
}

export function minutesBetween(fromDate:string,fromTime:string,toDate:string,toTime:string):number{
 const a=new Date(`${fromDate}T${fromTime}:00Z`).getTime();
 const b=new Date(`${toDate}T${toTime}:00Z`).getTime();
 return Math.round((b-a)/60000);
}

export function formatCountdown(fromDate:string,fromTime:string,toDate:string,toTime:string,lang:Lang):string{
 const t=UI_TEXT[lang];
 const mins=minutesBetween(fromDate,fromTime,toDate,toTime);
 if(mins<0)return '';
 if(mins<60)return t.inMinutes(mins);
 if(fromDate===toDate){
  const h=Math.floor(mins/60),m=mins%60;
  return t.inHoursMin(h,m);
 }
 return `${t.tomorrow} ${toTime}`;
}

export function getTripEndpoints(
 trip:{id:string;routeId:string;calls:{stopId:string;time:string;type:string}[]},
 direction:string,
 stopMap:Map<string,Stop>,
 stopName:(s:Stop)=>string,
 lang:Lang
):{origin:string;destination:string}{
 const t=UI_TEXT[lang];
 const label=(id:string)=>{
  const s=stopMap.get(id);
  return s?stopName(s):id;
 };
 if(!trip.calls.length)return {origin:'—',destination:'—'};
 const firstId=trip.calls[0].stopId;
 const lastId=trip.calls[trip.calls.length-1].stopId;

 // Special handling for DONKI last pickup (1-call trip) and hotel loop
 if(trip.routeId==='donki-loop'){
  if(trip.id.endsWith('-last')){
   return {origin:label('donki'),destination:t.hotelsDropoffLabel};
  }
  if(direction==='hotels'){
   return {origin:label(firstId),destination:`${t.hotelsAlongLabel} → ${label(lastId)}`};
  }
  return {origin:label(firstId),destination:label(lastId)};
 }

 // For shopping loop, split origin/destination cleanly by outbound vs return direction
 if(trip.routeId==='red-shopping'&&trip.calls.some(c=>c.stopId==='red-22')){
  if(direction==='stop:red-22'){
   return {origin:label('red-13'),destination:label('red-22')};
  }
  return {origin:label('red-22'),destination:label('red-13')};
 }

 return {origin:label(firstId),destination:label(lastId)};
}
