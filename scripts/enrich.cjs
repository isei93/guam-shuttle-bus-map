const fs=require('fs');const file='data/schedule.json';const d=JSON.parse(fs.readFileSync(file));
const langs=['zh-CN','zh-TW','en','ja','ko'];
const labels={
donki:['唐吉诃德村','唐吉訶德村','Village of DONKI','ドンキ村','돈키 빌리지'],
nikko:['日航酒店','日航飯店','Hotel Nikko','ホテル日航','호텔 닛코'],
tsubaki:['椿塔酒店','椿塔飯店','The Tsubaki Tower','ツバキタワー','츠바키 타워'],
lotte:['乐天酒店','樂天飯店','Lotte Hotel','ロッテホテル','롯데 호텔'],
westin:['威斯汀酒店','威斯汀飯店','Westin','ウェスティン','웨스틴'],
dusit:['杜喜广场','杜喜廣場','Dusit Place','デュシットプレイス','두짓 플레이스'],
hyatt:['凯悦酒店','凱悅飯店','Hyatt Regency','ハイアットリージェンシー','하얏트 리젠시'],
'tumon-bay':['杜梦湾中心','杜夢灣中心','Tumon Bay Center','タモンベイセンター','투몬 베이 센터'],
holiday:['假日度假村','假日度假村','Holiday Resort','ホリデーリゾート','홀리데이 리조트'],
pic:['太平洋岛屿俱乐部','太平洋島嶼俱樂部','Pacific Islands Club','パシフィックアイランドクラブ','퍼시픽 아일랜즈 클럽'],
hilton:['希尔顿酒店','希爾頓飯店','Hilton Guam','ヒルトングアム','힐튼 괌'],
'red-1':['日航酒店','日航飯店','Hotel Nikko','ホテル日航','호텔 닛코'],
'red-1A':['椿塔酒店','椿塔飯店','The Tsubaki Tower','ツバキタワー','츠바키 타워'],
'red-2':['关岛乐天酒店','關島樂天飯店','Lotte Hotel Guam','ロッテホテルグアム','롯데 호텔 괌'],
'red-3':['威斯汀 / 礁石酒店','威斯汀 / 礁石飯店','Westin / Reef Hotel','ウェスティン / リーフホテル','웨스틴 / 리프 호텔'],
'red-4':['杜喜海滩 / 杜喜广场','杜喜海灘 / 杜喜廣場','Dusit Beach / Dusit Place Tumon Bay','デュシットビーチ / デュシットプレイス','두짓 비치 / 두짓 플레이스'],
'red-5':['Sandcastle / 凯悦酒店','Sandcastle / 凱悅飯店','Sandcastle / Hyatt Regency','サンドキャッスル / ハイアット','샌드캐슬 / 하얏트'],
'red-6':['杜梦金沙广场对面','杜夢金沙廣場對面','Across Tumon Sands Plaza','タモンサンズプラザ向かい','투몬 샌즈 플라자 건너편'],
'red-7':['假日度假村 / 皇冠假日','假日度假村 / 皇冠假日','Holiday Resort / Crowne Plaza','ホリデーリゾート / クラウンプラザ','홀리데이 리조트 / 크라운 플라자'],
'red-8':['太平洋岛屿俱乐部','太平洋島嶼俱樂部','Pacific Islands Club','パシフィックアイランドクラブ','퍼시픽 아일랜즈 클럽'],
'red-9':['伊帕欧公园 / 关岛游客局','伊帕歐公園 / 關島遊客局','Ypao Park / Guam Visitors Bureau','イパオ公園 / グアム政府観光局','이파오 공원 / 괌 관광청'],
'red-10':['关岛希尔顿','關島希爾頓','Hilton Guam','ヒルトングアム','힐튼 괌'],
'red-11':['皇家拉古纳丽嘉酒店','皇家拉古納麗嘉飯店','Rihga Royal Laguna','リーガロイヤルラグーナ','리가 로얄 라구나'],
'red-12':['星野度假村关岛里索纳雷','星野度假村關島里索納雷','Hoshino Resorts Risonare Guam','星野リゾート リゾナーレグアム','호시노 리조트 리조나레 괌'],
'red-13':['关岛奥特莱斯','關島暢貨中心','Guam Premier Outlets','グアムプレミアアウトレット','괌 프리미어 아울렛'],
'red-14':['太平洋岛屿俱乐部对面','太平洋島嶼俱樂部對面','Across Pacific Island Club','PIC向かい','PIC 건너편'],
'red-16':['假日度假村 / 皇冠假日对面','假日度假村 / 皇冠假日對面','Across Holiday Resort / Crowne Plaza','ホリデーリゾート / クラウンプラザ向かい','홀리데이 리조트 / 크라운 플라자 건너편'],
'red-17':['Acanta 商场 / 大广场','Acanta 商場 / 大廣場','Acanta Mall / Grand Plaza','アカンタモール / グランドプラザ','아칸타 몰 / 그랜드 플라자'],
'red-19':['凯悦酒店对面','凱悅飯店對面','Across Hyatt Regency','ハイアット向かい','하얏트 건너편'],
'red-21':['JP 百货','JP 百貨','JP Superstore','JPスーパーストア','JP 슈퍼스토어'],
'red-22':['密克罗尼西亚购物中心','密克羅尼西亞購物中心','Micronesia Mall','マイクロネシアモール','마이크로네시아 몰'],
'red-23':['威斯汀 / 太平洋广场对面','威斯汀 / 太平洋廣場對面','Across Westin / Pacific Place','ウェスティン / パシフィックプレイス向かい','웨스틴 / 퍼시픽 플레이스 건너편'],
'red-24':['The Beach','The Beach','The Beach','ザ・ビーチ','더 비치'],
'red-25':['Kmart 超市','Kmart 超市','Kmart','Kマート','K마트'],
'red-26':['关岛唐吉诃德','關島唐吉訶德','Don Don Donki Guam','ドンドンドンキグアム','돈돈돈키 괌'],
'red-market':['查莫洛村','查莫洛村','Chamorro Village','チャモロビレッジ','차모로 빌리지'],
'red-flea':['迪德多跳蚤市场','迪德多跳蚤市場','Dededo Flea Market','デデド朝市','데데도 벼룩시장'],
'red-lovers':['恋人岬','戀人岬','Two Lovers Point','恋人岬','사랑의 절벽'],
airport:['关岛国际机场','關島國際機場','Guam International Airport','グアム国際空港','괌 국제공항']
};
d.stops.push({id:'airport',name:'Guam International Airport',position:null,positionStatus:'unverified'});
for(const s of d.stops){const a=labels[s.id];s.names=Object.fromEntries(langs.map((l,i)=>[l,a?.[i]||s.name]));}
d.routes.push({id:'donki-airport',operatorId:'donki',name:'DONKI airport shuttle',direction:'Guam International Airport',sourceId:'donki-access',status:'service-window'});
d.serviceWindows=[{id:'donki-airport-daily',routeId:'donki-airport',fromStopId:'donki',toStopId:'airport',calendarId:'daily',start:'12:45',end:'14:30',fareUSD:5,freeThroughAge:5,sourceId:'donki-access'}];
d.calendars.push({id:'daily',days:[0,1,2,3,4,5,6]});
d.sources.push({id:'red-japanese-pdf',url:'https://www.coconuts-shin.com/pg/guam/lamlam/timetable_jp.pdf',status:'third-party-mirror'},{id:'red-english-pdf',url:'https://coconuts-shin.com/pg/guam/lamlam/timetable_en.pdf',status:'third-party-mirror'});
fs.writeFileSync(file,JSON.stringify(d,null,2)+'\n');
