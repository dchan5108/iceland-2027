/* 網站資料：地點、地圖、餐廳、預算／訂位、準備清單。改資料只需要改這個檔。 */
window.DATA={
/* 旅程日期：全部用旅程所在地日期（YYYY-MM-DD）。tz＝所在地時區（今日判斷、午夜更新倒數）。
   注意：程式將日期當作 UTC 00:00 計算；冰島全年 UTC+0 所以準確，其他時區要另外處理。 */
TRIPDATE:{
 tz:"Atlantic/Reykjavik",
 year:2027,              /* 行程日子文字（例如 9/12）用嘅年份 */
 d0:"2027-09-11",        /* D0 日期；Dn＝d0＋n 日 */
 first:"2027-09-12",     /* D1 出發日（倒數目標） */
 last:"2027-09-23",      /* 最後一日 */
 end:"2027-09-24",       /* 旅程結束後第一日 */
 adminFrom:"2027-09-05", /* T&D 旅程階段開始（提早出發） */
 countFrom:"2026-09-12", /* 倒數卡進度條起點 */
 sim:{def:"2027-09-20T08:30",min:"2027-09-08T00:00",max:"2027-09-24T23:59"} /* 管理者模擬時間 */
},
/* 同行人數及車數（預算平分用） */
PARTY:{people:7,cars:2},
/* 準備頁規則：hide＝唔顯示嘅預訂項目（名稱開頭）；imp＝重要項目；wx＝受天氣影響（出發前 7 日要再確認）；
   due＝出發前清單期限（asap＝越早越好）；dueDef＝其他出發前清單預設期限；
   cancelDT＝T&D 私人預訂免費取消期限：[名稱, 日期]，按名稱搵返嗰行；preHide＝唔顯示嘅出發前清單項目 */
BOOKRULE:{
 hide:/^(不接受訂位|Vök Baths|GeoSea|Messinn|Settlement Center|Strikið|Vogafjós|Hof 一帶晚餐|旅遊保險|safetravel|再確認|Parka|離線地圖|eSIM|Lava Show|Perlan)/,
 imp:/^(租車|9\/\d+ 住宿|.*冰川健行|旅遊保險|駕駛執照|離線地圖)/,
 wx:/獨木舟|冰川健行|賞鯨|冰浮|騎馬|浮潛/,
 due:{"旅遊保險":"asap","駕駛執照":"2027-07-31","8 月尾再確認":"2027-08-31"},
 dueDef:"2027-08-29",
 cancelDT:[[/Laugavegur/,"2027-08-23"]],
 preHide:/^(溫泉用品|轉插和充電|信用卡|取車檢查|8 月尾再確認|預訂確認)$/
},
/* 注意事項（貼士）：[分類, [[標題, 內容], ...]] */
TIPS:[
 ["駕駛",[
  ["租車折扣", "epiciceland.net 列出的租車折扣：Lava 7%（代碼 EPICICELAND，可與 Lava 其他折扣疊加）、Europcar 10%（EPICICELAND）、Isak 4×4 11%（epiciceland）、Geysir 5%（EPICICELAND）；Go、Blue 用網頁連結自動套用。條款以租車公司為準，要出發前再核實。"],
   ["時間原則","每日出發時間以當日時間表為準，請準時；所有車程要在日落前完成，日落後不開車；晚餐在住處自己煮或去步行可到的餐廳。"],
  ["頭燈","任何時間都要開車頭燈，日頭都要；取車時確認是否自動開。"],
  ["測速相機","1 號公路有固定和流動測速相機。超速罰款由約 2 萬到 8 萬多 ISK，租車公司再收約 3,000–6,000 ISK 手續費，可能回國後才扣卡；即時繳交通常有約兩成半折扣。"],
  ["喝酒","血液酒精上限只是 0.02%，一罐啤酒都可能超標；開車那天一滴都不要喝，換人駕駛。"],
  ["交通規則","離開道路駕駛違法，罰款很重；一般速限是柏油路 90、碎石路 80、市區 50 公里；單線橋讓先到的車；路上常有羊；不要在路中停車拍照。"],
  ["加油","東部和北部油站較少，剩半缸就加；很多油站是自助的，要用有 PIN 碼的信用卡。無人油站入油前會先冷結信用卡一筆預授權，幾日後先退回，用額度夠的卡。"],
  ["兩部車","每部車都要有能開車的人，約好會合點；有些路段沒有電話訊號。"],
  ["不行碎石路","全程已避開碎石路；跟住每日路線行，不要跟導航抄捷徑，特別是 54 號公路 Skógarströnd、59、715、711、939 Öxi 和所有 F 字頭山路。景點入口有碎石支路的（例如 Ytri Tunga、Hvalnes 燈塔、迪霍拉里上層）會在時間表註明。"],["路況","每日出發前看 umferdin.is。"]]],
 ["停車",[
  ["繳費方法","很多景點停車場用車牌辨識收費：可以用 Parka 或 EasyPark app，或者現場機器繳費；記得選對停車場名稱。"],
  ["登記車牌","出發前在 app 登記兩部租車的車牌，兩部車要各自繳費。部分租車公司有自動停車繳費系統，可能要另外啟動，取車時問清楚。"],
  ["罰款","沒有繳費會收罰款，通常是停車費的三至四倍，會經租車公司扣你信用卡，可能回國後才扣。"],
  ["收費","南岸主要景點大多約 1,000 ISK 以內；Þingvellir 和 Geysir 約 1,000 ISK；同一日內 Þingvellir 不同停車場通用。"],
  ["雷克雅維克","市中心路邊分收費區，收費時間按路牌；用同一個 app 繳費。住處最好有免費停車位。"],
  ["不要亂停","不要停在路邊、草地或者苔蘚上，亦不要擋住單線路和農場閘口。"]]],
 ["廁所",[
  ["哪裡有","景點停車場、遊客中心、油站（N1、Olís）和餐廳；很多景點之間開整個小時都沒有廁所，見到就去。"],
  ["收費","很多要收費，約 200–500 ISK，多數可以刷卡，少數只收現金；在油站或餐廳買東西通常可以免費用。"],
  ["無人油站","Orkan、ÓB 這類無人油站通常沒有廁所。"],
  ["長車程日子","D3、D5、D6、D9 開車時間長，午餐地點和中途油站一定要去一次；每日卡片的景點詳情有寫每個景點有沒有廁所。"]]],
 ["天氣／溫度",[
  ["氣溫","9 月中下旬雷克雅維克日間大約 8–11°C、晚上 3–6°C；北部和東部再冷少少；冰川上接近 0°C，風大時體感更冷。"],
  ["日照","日出大約 06:30–07:10，日落大約 19:20–20:10，越後越早黑。"],
  ["強風","開車門要抓緊，車門被風吹壞通常不在租車保險範圍內；風速超過約 15 m/s 要小心駕駛。"],
  ["衣著","洋蔥式穿法，帶防風防水外套、防水褲、防水鞋、帽子和手套。"],
  ["查天氣","每日出發前看 vedur.is（天氣）和 safetravel.is（警告），天氣會變得很快。"]]],
 ["其他",[
  ["安全","緊急電話 112；出發前在 safetravel.is 登記行程。"],
  ["付款","幾乎全部可以刷卡，刷卡時選用 ISK 付款；小費不是必須。"],
  ["喝水","自來水可以直接喝，自備水壺。"]]]
],
/* 搜尋同義字：每組入面任何一個字都會互相搵到 */
SEARCH:{alias:[["4wd","4x4","4×4","四驅","f 路"],["極光","aurora","northern lights"],["溫泉","hot spring","lagoon","laug"],["瀑布","foss","waterfall"],["冰川","glacier","jokull"],["黑沙灘","black sand","reynisfjara"],["鯨","whale"],["潮汐","潮退","tide"],["日落","sunset"],["日出","sunrise"],["超市","bonus","kronan","netto"],["油站","n1","olis","入油"]]},
/* 預算：src＝價錢來源（按項目 id）；cats＝分類及項目。
   項目：[id, 名稱, 單價 ISK, 數量, scope, 選項]；scope：a 自選（參加先計）、p 每人、c 每車（平分）、g 全組（平分）、i 各自填。
   dt:1＝只限 T&D；privRest:1＝加入 T&D 私人項目（privIds 以外）；privIds＝只顯示呢啲 T&D 私人項目（冇就唔顯示分類）。 */
BUDGET:{
 src:{
  bl:["Blue Lagoon 2026 價目","https://www.bluelagoon.com/travel-professionals/BL-ratecard2026"],
  hvamm:["Hvammsvík 官網","https://hvammsvik.com/"],
  sky:["Cars Iceland：Sky Lagoon 價錢","https://carsiceland.com/post/sky-lagoon"],
  myv:["Arctic Adventures：Mývatn 溫泉","https://adventures.is/iceland/attractions/myvatn-nature-baths"],
  whale:["North Sailing 胡薩維克賞鯨","https://www.northsailing.is/project-category/husavik/"],
  kayak:["Nonni Travel：冰河湖獨木舟","https://nonnitravel.is/?p=7708"],
  silf:["Nonni Travel：Silfra 浮潛","https://nonnitravel.is/?p=7733"],
  stok:["Stokksnes 入場費","https://beyondthemoments.com/what-to-know-before-visiting-stokksnes-vestrahorn-in-iceland"],
  tun:["Go Car Rental：隧道費","https://www.gocarrental.is/useful-information/vadlaheidargoeng-tunnel"],
  km:["Blue Car Rental：2026 油價和里程稅","https://www.bluecarrental.is/blog/iceland-fuel-prices-2026-did-car-rental-get-cheaper/"],
  volc:["Inside the Volcano：行程資料","https://insidethevolcano.com/the-tour"],
  food:["isnet：2026 冰島每日開支","https://isnet.is/guides/iceland-budget-realistic-2026-daily-cost"]
 },
 cats:[
  {t:"溫泉（自選，只計參加的人）",rows:[
   ["hvamm","Hvammsvík 溫泉 Classic（D1）",6900,1,"a",{note:"起價，以官網為準"}],
   ["sky","Sky Lagoon Saman（D10）",13990,1,"a",{note:"2026 年起價；Pure 通行證已改名"}],
   ["myvb","Mývatn Nature Baths（D4，可選）",0,1,"a",{on:false,def:false,note:"可選行程；價錢以官網為準，未填"}]
  ]},
  {t:"活動（自選，只計參加的人）",rows:[
   ["kayak","冰河湖獨木舟（D8）",18400,1,"a",{note:"列明 5–9 月開團，要向公司確認 9/19 11:00 有團（補做版 09:00）"}],
   ["glac","Troll 冰川健行＋攀冰（D7）",31729,1,"a",{src:"",note:"ISK 31,290＋國家公園費 ISK 439；14:00 集合"}],
   ["horse","Polar Hestar 騎馬（D4）",18000,1,"a",{est:1,src:"",note:"價錢待確認，以官網為準"}],
   ["silf","Silfra 浮潛（D11）",22900,1,"a",{note:"現場集合，不含接送"}]
  ]},
  {t:"飲食和入場（每人都有）",rows:[
   ["stok","西角山入場費（D6）",800,1,"p"],
   ["bf","早餐（超市）",1500,12,"p",{est:1,src:"",note:"每日"}],
   ["lunch","午餐（出外吃）",3500,11,"p",{est:1,src:"food",note:"每餐，咖啡店午餐約 3,000"}],
   ["dinner","晚餐（出外吃）",6500,10,"p",{est:1,src:"food",note:"每餐，中價主菜約 4,500–5,000，另加飲品"}],
   ["lob","赫本小龍蝦晚餐（D6）",11000,1,"p",{est:1,src:""}]
  ]},
  {t:"交通（每車，全組平均分攤）",rows:[
   ["car","租車 Zero Car（9/12 市區取車，Fiskislóð 22；9/22 市區還車，11 日）",18000,11,"c",{est:1,src:"",note:"每日價錢，9 月下旬 SUV／大旅行車估價，待報價；7 人加行李要較大的車"}],
   ["carins","租車保險（SCDW＋碎石 GP＋沙塵 SAAP）",4500,11,"c",{est:1,src:"",note:"每日；碎石和沙塵是冰島最常見損壞，不要省；有些公司已包在日租，比較時看總價"}],
   ["drv2","第二司機",1000,11,"c",{est:1,src:"",note:"每日；有些公司免費，取車時加名；每部車最少 2 個人可以駕駛"}],
   ["km","道路里程費（每公里）",7,2000,"c",{src:"km",note:"2026 年起每公里約 6.95 ISK，數量 = 公里；有些租車公司已計入日租，這麼就剔走"}],
   ["fuel","油費（約 2,000 公里）",29000,1,"c",{est:1,src:"km",note:"約 2,000 km × 每百公里 7 公升 × 約 205 ISK/L（2026 年油稅減了）；Costco 入油較便宜（要會員卡）"}],
   ["tun","Vaðlaheiðargöng 隧道費",2200,1,"c",{est:1,note:"約 USD 17，網上繳"}],
   ["parka","Parka 月費",490,1,"c",{src:"",note:"每部車開一個月費，免每次約 89 ISK 手續費；用完取消續訂"}],
   ["park","停車費和雜費",6000,1,"c",{est:1,src:""}]
  ]},
  {t:"住宿（全組平均分攤，按上面「住宿」切換）",privRest:1,rows:[
   ["midh","D2 Miðhraun - Lava Resort（4 房 apartment）",108900,1,"g",{src:"",conf:1,note:"已確定；按每人 HKD 1,000 × 7 人、1 ISK = 0.0643 HKD 計；酒店早餐要另外付費（每人約 EUR 18），預算按自己解決計"}],
   ["air1","D1 9/12 雷克雅維克 Reykjavík",90000,1,"g",{on:false,est:1,src:"",note:"Airbnb 整間屋（7 人）估價，已計服務費；市中心較貴；選有停車位"}],
   ["air3","D3 9/14 Old farm – Íslandsbærinn（Akureyri 附近）",100700,1,"g",{on:false,conf:1,src:"",note:"Agoda 總價 HKD 6,475，按 1 ISK = 0.0643 HKD 換算；不可退款"}],
   ["air4","D4 9/15 米湖 Mývatn",75000,1,"g",{on:false,est:1,src:"",note:"Airbnb 整間屋（7 人）估價，已計服務費"}],
   ["air5","D5 9/16 埃伊爾斯塔濟 Egilsstaðir",60000,1,"g",{on:false,est:1,src:"",note:"Airbnb 整間屋（7 人）估價，已計服務費"}],
   ["air6","D6 9/17 赫本 Höfn",60000,1,"g",{on:false,est:1,src:"",note:"Airbnb 整間屋（7 人）估價，已計服務費"}],
   ["air7","D7 9/18 Hótel Jökulsárlón",70000,1,"g",{on:false,est:1,src:"",note:"估價，以酒店報價為準"}],
   ["air8","D8 9/19 維克 Vík（Vík Apartments／Hotel Vík í Mýrdal）",70000,1,"g",{on:false,est:1,src:"",note:"整間屋（7 人）估價，已計服務費"}],
   ["air9","D9 9/20 Brún（Austurbyggð 3, Laugarás；未定）",55000,1,"g",{on:false,est:1,src:"",note:"Airbnb 整間屋（7 人）估價，已計服務費"}],
   ["air10","D10 9/21 雷克雅維克 Reykjavík",90000,1,"g",{on:false,est:1,src:"",note:"Airbnb 整間屋（7 人）估價，已計服務費；和 D11 連住 2 晚"}],
   ["air11","D11 9/22 雷克雅維克 Reykjavík（第 2 晚）",90000,1,"g",{on:false,est:1,src:"",note:"Airbnb 整間屋（7 人）估價，已計服務費"}],
   ["clean","Airbnb 清潔費",10000,9,"g",{on:false,est:1,src:"",note:"每次預訂收一次；冰河湖附近連住兩晚算一次"}],
   ["hotel","酒店（7 人約 4 間房，Miðhraun 以外 10 晚）",90000,10,"g",{on:true,est:1,src:"food",note:"每晚，每間雙人房約 20,000–25,000；部分包早餐；Hótel Jökulsárlón 等可能更貴"}]
  ]},
  {t:"個人預算：出發前（只有你看到）",dt:1,rows:[
   ["tins","旅遊保險",8000,1,"p",{est:1,src:"",note:"包醫療、行程取消、租車自負額（CDW excess）；約 HKD 500，按自己保單改"}],
   ["sim","eSIM／漫遊數據",3000,1,"p",{est:1,src:"",note:"12 日約 5–10 GB；Síminn、Nova 當地卡或 eSIM"}]
  ]},
  {t:"個人預算：額外（只計參加的人）",privIds:["dthike"]},
  {t:"個人預算：自己填（只有你看到）",dt:1,rows:[
   ["flight","機票",0,1,"i",{src:"",note:"各自購買；用積分就填稅項"}],
   ["own","其他自己的開支",0,1,"i",{src:"",note:"例如自己加的活動、行李超重"}]
  ]}
 ]
},
/* 地圖：市區景點 */
CITY:[["哈爾格林姆大教堂",-21.9266,64.1417],["Harpa 音樂廳",-21.9326,64.1504],["Sun Voyager",-21.9223,64.1476],["Bæjarins Beztu 熱狗",-21.9378844,64.1481942],["Grótta 燈塔",-22.0222,64.1647],["BSÍ 巴士站",-21.9365,64.1374],["Hlemmur 美食廣場",-21.9150,64.1430],["Grandi 美食廣場",-21.9515,64.1555],["Messinn",-21.937745,64.1465917],["Perlan",-21.919,64.129],["Laugardalslaug",-21.878,64.146],["Nauthólsvík",-21.931,64.122],["Zero Car 取車（Fiskislóð 22）",-21.946386999999998,64.15536731173869]],
/* 地圖：市區景點（管理者） */
CITYDT:[["Grái Kötturinn",-21.9333,64.1468],["書店酒吧",-21.9285,64.1454]],
/* 地圖：海岸線 */
coast:[[-22.72,63.82],[-22.72,64.02],[-22.4,64.08],[-22.05,64.07],[-21.95,64.18],[-21.75,64.2],[-21.9,64.3],[-22.1,64.34],[-22.0,64.5],[-22.6,64.70],[-23.4,64.72],[-24.1,64.86],[-23.85,64.96],[-23.6,64.97],[-23.0,64.96],[-22.5,65.06],[-22.0,65.15],[-22.6,65.4],[-23.4,65.45],[-24.53,65.5],[-24.2,65.8],[-23.6,66.05],[-23.1,66.18],[-22.4,66.45],[-21.6,66.1],[-21.4,65.75],[-21.15,65.2],[-20.95,65.45],[-20.65,65.7],[-20.4,65.6],[-20.2,66.1],[-19.5,65.75],[-18.8,66.15],[-18.45,66.1],[-18.17,65.85],[-18.1,65.68],[-17.95,65.85],[-18.0,66.05],[-17.75,66.15],[-17.55,65.98],[-17.38,66.05],[-17.1,66.2],[-16.6,66.0],[-16.1,66.55],[-15.95,66.45],[-14.55,66.38],[-14.9,66.1],[-14.7,65.75],[-14.0,65.55],[-13.5,65.27],[-13.6,65.0],[-14.0,64.8],[-14.28,64.65],[-14.6,64.4],[-15.2,64.22],[-15.8,64.08],[-16.2,64.0],[-16.6,63.8],[-17.4,63.75],[-18.0,63.6],[-19.0,63.38],[-19.13,63.38],[-19.6,63.47],[-20.3,63.66],[-21.0,63.82],[-21.4,63.85],[-22.0,63.83],[-22.4,63.83]],
/* 地點：Google Maps 搜尋名 */
Q:{dirtyb:"Brúartorg 6, Borgarnes",strik:"Strikið, Skipagata 14, Akureyri",rub:"Rub23, Kaupvangsstræti 6, Akureyri",brynja:"Brynja, Aðalstræti 3, Akureyri",ketil:"Ketilkaffi, Kaupvangsstræti 8, Akureyri",hafn:"Hafnarbúðin, Ránarslóð 12, Höfn",hlemd:"Hlemmur Mathöll, Reykjavík",zhu:"https://maps.app.goo.gl/3bMcjyP71gDwTtPJ8",fine:"Fine Restaurant, Rauðarárstígur 33, Reykjavík",akwalk:"Akureyrarkirkja, Akureyri",polar:"Grýtubakki II, Grenivík",k16:"Old farm Íslandsbærinn Akureyri",thing:"Þingvellir National Park",diam:"Diamond Beach Iceland",dc3:"DC-3 Airplane wreck Eyvindarholt",lmlg:"Landmannalaugar",seydt:"Seyðisfjörður Iceland",osland:"Ósland Höfn Iceland",vikf:"Víkurfjara Vík Iceland",husah:"Húsavík harbour Iceland",trollb:"Troll Expeditions Skaftafell",skool:"Skool Beans Vík Iceland",hrafn:"Hrafntinnusker hut",alft:"Álftavatn hut",emst:"Botnar Emstrur hut",thor:"Langidalur hut Þórsmörk",myvb:"Mývatn Nature Baths",tjor:"Tjörnin Reykjavík",viti:"Víti Krafla",rjuk:"Rjúkandi waterfall",djst:"Djúpivogur",nauth:"Nauthólsvík Geothermal Beach",geosea:"GeoSea Geothermal Sea Baths",leir:"Leirhnjúkur",fridh:"Friðheimar",hofsk:"Hofskirkja Öræfi",hverf:"Hverfjall",thingv:"Þingvellir National Park",almg:"Almannagjá",oxar:"Öxarárfoss",hall:"Hallgrimskirkja Main Entrance, Reykjavík",hallg:"Hallgrimskirkja Main Entrance, Reykjavík",perlan:"Perlan Reykjavík",lavash:"Lava Show Fiskislóð 73 Reykjavík",laugd:"Laugardalslaug",dimmu:"Dimmuborgir",skutu:"Skútustaðagígar",grab:"Grábrók",glaum:"Glaumbær",klaus:"Systrafoss",akur:"Akureyri",midh:"Miðhraun Lava Resort",gufu:"Gufufoss Seyðisfjörður",fask:"Fáskrúðsfjörður",egg:"Eggin í Gleðivík",hvaln:"Hvalnes lighthouse",petra:"Steinasafn Petru",stykk:"Stykkishólmskirkja",hvit:"Hvítserkur",kef:"Keflavík International Airport",bl:"Blue Lagoon",rvk:"Reykjavík",ytri:"Ytri Tunga",budir:"Búðakirkja",ingj:"Ingjaldshólskirkja",kirk:"Kirkjufellsfoss",grund:"Grundarfjörður",borg:"Landnámssetur Íslands, Borgarnes",kolu:"Kolugljúfur",hjal:"Hjalteyri",husa:"Húsavík harbour",goda:"Goðafoss",hver:"Hverir",myv:"Reykjahlíð",dett:"Dettifoss",egil:"Egilsstaðir",seyd:"Seyðisfjarðarkirkja",hofn:"Höfn",vest:"Vestrahorn",jok:"Jökulsárlón",hjok:"Hótel Jökulsárlón",skaf:"Troll Expeditions Skaftafell",eld:"Eldhraun",fjad:"Fjaðrárgljúfur",vik:"Vík í Mýrdal",reyn:"Reynisfjara",dyr:"Dyrhólaey",solh:"Sólheimajökull",skog:"Skógafoss",skal:"Skálakot",selj:"Seljalandsfoss",self:"Mr Iceland, Landeyjavegur, Hvolsvöllur",gull:"Gullfoss",geys:"Geysir",silf:"Silfra",costco:"Costco Kauptún, Garðabær",skyl:"Sky Lagoon",djup:"Djúpalónssandur",grjo:"Grjótagjá",stud:"Stuðlagil",fjall:"Fjallsárlón",stjo:"Stjórnarfoss",hvamm:"Hvammsvík Hot Springs"},
/* 地點：導航名 */
VQ:{"Hvalfjörður 隧道":null,"博爾加內斯":"Borgarnes","Hjá Góðu Fólki（午餐）":"Hjá Góðu Fólki","54、56 號公路":null,"54 號公路":null},
/* 地點：景點資料（停車、廁所、停留時間） */
SP:REAL=>({
 kef:{t:"KEF 機場",d:"冰島主要的國際機場，位於雷克雅內斯半島，距離雷克雅維克市中心約 50 公里。"},
 egil:{t:"埃伊爾斯塔濟",d:"東部最大的城鎮，位於 Lagarfljót 湖畔；有超市、油站和餐廳，是東部峽灣一帶的補給點。"},
 djst:{t:"Djúpivogur",d:"東部峽灣的小漁村，冰島第一個加入慢活城市（Cittaslow）的地方；港口可望見金字塔形的 Búlandstindur 山。"},
 fridh:{t:"Friðheimar 番茄農場",d:"黃金圈 Reykholt 的番茄溫室農場，靠地熱和燈光全年種植；餐廳設在溫室內，招牌是番茄湯。",stay:"80 分鐘",book:"7 人要提前訂位（D10 12:00）"},
 thingv:{t:"Þingvellir 國家公園",d:"冰島議會於 930 年在此成立；位於北美與歐亞板塊之間的裂谷，是聯合國世界遺產。"},
 hvamm:{t:"Hvammsvík Hot Springs 溫泉",park:"溫泉門口停車場，免費",d:"Hvalfjörður 峽灣海邊八個天然溫泉池，地熱水混海水，部分池隨潮汐變化，水溫由約 10°C 到 42°C；有蒸氣浴。",stay:"約 2 小時 15 分鐘",hours:"8 月 21 日至 5 月 31 日每日 10:30–20:30（19:00 最後入場）；出發前再核實",closed:"無",ticket:"Natural 由 4,900 ISK、Classic 由 6,900 ISK 起，以官網為準",book:"要網上預約時段（hvammsvik.com）",when:"預約 12:00 入場時段；先喺 Stormur Bistro 食午餐，13:00 開始浸",bag:"毛巾、水鞋可以租；自己帶較平",w:["由雷克雅維克導航約 50 分鐘","不可以帶外面食物飲品入場"]}, storm:{t:"Stormur Bistro（Hvammsvík）",park:"Hvammsvík 停車場",d:"Hvammsvík 溫泉嘅餐廳：海鮮湯配酸種麵包、開放式三文治、蛋糕。",stay:"約 1 小時",hours:"約 11:00–19:30（網上資料），出發前再查",closed:"—",ticket:"—",book:"12:00 要先入場：門票包 Full access to Stormur Bistro",w:["AI 建議","約 2,000–3,000 ISK／人"]}, bl:{t:"藍湖",park:"藍湖專用停車場，免費；D1 坐巴士不用停車",d:"池水來自旁邊地熱發電廠排出的海水，含矽和藻類，所以呈乳藍色；池邊有矽泥面膜，四周是黑色熔岩原。",stay:"2–2.5 小時",hours:"每日開放，時段以預約為準",closed:"無固定休館日；附近火山活動時可能臨時關閉",ticket:"Comfort 由 11,990 ISK 起（2026 年，按時段浮動）",book:"必須預約入場時段，建議提早 4–6 星期",when:"13:00 時段；市區取車、放好行李後先去",photo:"入口步道兩旁的藍色水池；池內拍照要用防水手機袋",dress:"入池前要赤身淋浴，再穿泳衣；頭髮先塗護髮素，盡量不要弄濕",w:["矽泥會令頭髮變乾變硬","手機、首飾留在儲物櫃"],alt:"Sky Lagoon（雷克雅維克市郊）"},
 dc3:{t:"Eyvindarholt DC-3 飛機殘骸",park:"Eyvindarholt 農場旁停車處（Seljalandsfoss 附近，Markarvegur 248）",d:"一架 DC-3 機身，2023 年搬到 Eyvindarholt 農場旁展示；由停車處行幾分鐘就到。",stay:"約 30 分鐘",hours:"全日",closed:"無",ticket:"以現場為準",book:"不用",when:"Seljalandsfoss 之後順路",w:["地圖位置係大概，導航用 Google Maps 搜「DC-3 Airplane wreck Eyvindarholt」"]}, myvb:{t:"Mývatn Nature Baths 米湖地熱溫泉（Earth Lagoon Mývatn）",park:"溫泉門口停車場，免費",d:"米湖東面嘅地熱溫泉，奶藍色泉水約 36–40°C，有蒸氣浴；比藍湖平、人少，可以望到米湖一帶嘅火山地貌。",stay:"約 1 小時 45 分鐘",hours:"9 月 12:00–22:00（官網；21:45 前上水）",closed:"無",ticket:"要買票，價錢以官網為準",book:"建議網上預約時段",when:"晚飯後 20:00 去，天黑可能見到北極光",bag:"毛巾可以租，自己帶較平",w:["住處開車約 5 分鐘","出發前再核實 9 月時間"]}, blcafe:{t:"藍湖 Blue Café／Lava 餐廳",park:"藍湖停車場",d:"藍湖入面兩個食飯地方：Blue Café 輕食、三文治、沙律，快；Lava 餐廳係坐低食嘅餐廳，餐廳嵌喺熔岩崖壁入面。",stay:"約 40 分鐘",hours:"跟藍湖開放時間；Lava 午餐時間出發前查",closed:"—",ticket:"—",book:"Blue Café 不用訂；Lava 建議預約",w:["想快就揀 Blue Café","價錢偏貴，以餐牌為準"]}, hjag:{t:"Hjá Góðu Fólki",park:"餐廳門口停車場，免費",d:"Ytri Tunga 附近嘅農場小餐廳：魚湯、溫室蔬菜湯、深盤薄餅、自家蛋糕。",stay:"約 1 小時 15 分鐘（7 人）",hours:"季節性營業，出發前確認營業時間",closed:"—",ticket:"—",book:"可以打 +354 892 5667 預先通知",w:["位置：Eyja- og Miklaholtshreppur（Ytri Tunga 開車約 15 分鐘）","約 3,000–4,500 ISK／人"]}, akwalk:{t:"Akureyri 市區散步",park:"市中心或教堂附近停車場（部分收費）",d:"Akureyrarkirkja 教堂長階梯、Gamla Akureyri 舊城區彩色木屋、心形紅綠燈（Hearts of Akureyri）、Hof 旁 Strandgata 海濱街；全程約 3 公里，平路為主。",stay:"約 1 小時",hours:"全日",closed:"—",ticket:"—",book:"不用",w:["D4 早上加植物公園 Lystigarðurinn，就喺 LYST 旁邊"]}, naust:{t:"Naustið（胡薩維克）",park:"港口一帶路邊停車",d:"Húsavík 港口附近嘅海鮮餐廳：魚湯、烤魚串。",stay:"約 45 分鐘",hours:"星期三 12:00–15:00（Google Maps），出發前再查",closed:"—",ticket:"—",book:"不用",w:["地址 Ásgarðsvegur 1, Húsavík"]}, fjkaf:{t:"Fjallakaffi（Möðrudalur 農場）",park:"農場門口停車場，免費",d:"冰島海拔最高嘅農場 Möðrudalur 入面嘅咖啡店，草皮屋外觀；主打農場羊肉湯、自家麵包同蛋糕。",stay:"約 1 小時",hours:"出發前用 Google Maps 查 9 月時間",closed:"—",ticket:"—",book:"不用",w:["由 1 號公路轉入 901 號路約 8 公里"]}, aldan:{t:"Hotel Aldan 餐廳（Seyðisfjörður）",park:"鎮中心路邊停車，免費",d:"藍色教堂附近嘅酒店餐廳，用東部峽灣本地食材（餐牌以餐廳為準）。",stay:"約 45 分鐘",hours:"9 月午餐時間要先確認",closed:"—",ticket:"—",book:"預先問：+354 472 1277／info@hotelaldan.is",w:["地址 Norðurgata 2, Seyðisfjörður","價錢未查到，以餐牌為準"]}, pakk:{t:"Pakkhús（赫本小龍蝦）",park:"Pakkhús 旁邊有停車位",d:"赫本港口舊倉庫改建嘅餐廳，主打挪威海螯蝦（當地叫龍蝦）：烤蝦尾、龍蝦湯。",stay:"約 1 小時 15 分鐘",hours:"約 12:00–22:00（網上資料有寫 21:00 關，出發前再查）",closed:"—",ticket:"—",book:"不接受訂位，建議早少少去排隊",w:["地址 Krosseyjarvegur 3, Höfn","查詢：+354 478 2280"]}, cvat:{t:"Cafe Vatnajökull",park:"餐廳門口停車場",d:"健行前喺 Höfn 往 Skaftafell 路上食午餐嘅咖啡店。",stay:"約 1 小時",hours:"出發前用 Google Maps 查位置同 9 月時間",closed:"—",ticket:"—",book:"不用",w:["13:40 Troll 報到，12:00–13:00 食完就出發"]}, gunna:{t:"Gunna á Leiti（Hótel Jökulsárlón 酒店餐廳）",park:"酒店停車場",d:"住嗰間 Hótel Jökulsárlón 嘅酒店餐廳，獨木舟之後就近食。",stay:"約 30 分鐘",hours:"午餐時間要向酒店確認",closed:"—",ticket:"—",book:"—",w:["食快啲：13:45 要出發去 Fjallsárlón"]}, skogl:{t:"Skógar 午餐",park:"Skógafoss 停車場",d:"Skógafoss 一帶食午餐：Hótel Skógafoss Bistro，或者停車場嘅餐車（例如 Mia's Country Van 炸魚薯條）。",stay:"約 40 分鐘",hours:"出發前用 Google Maps 查",closed:"—",ticket:"—",book:"不用",w:["揀快嘅，12:40 要出發去 Seljalandsfoss"]}, vikk:{t:"Víkurkirkja 紅屋頂教堂",park:"教堂門口細停車場，免費",d:"Vík 鎮後面小山上嘅白色紅屋頂教堂，可以望到 Vík 鎮同海蝕柱。",stay:"約 20 分鐘",hours:"外觀全日；內部以現場為準",closed:"—",ticket:"—",book:"不用"}, bbp:{t:"Bæjarins Beztu Pylsur 羊肉熱狗",park:"市中心，步行或附近停車場（收費）",d:"雷克雅維克最出名嘅熱狗檔，羊肉熱狗；叫「eina með öllu」即係全配料。",stay:"約 20 分鐘",hours:"每日 09:00 開",closed:"—",ticket:"—",book:"不用",w:["地址 Tryggvagata 1, Reykjavík","約 800–1,000 ISK／人"]}, fjall:{t:"Fjallsárlón 小冰河湖",park:"Fjallsárlón 湖邊停車場（1 號公路轉入小路），免費",d:"大冰河湖西邊的小冰河湖，離冰川更近，人比較少；湖邊有 Frost 餐廳，有 Zodiac 船團。",stay:"湖邊 45 分鐘（D8 唔做冰浮）",hours:"全日；船團季節和時間以官網為準",closed:"無",ticket:"免費入場；冰浮、坐船要收費（冰浮價錢網上未列）",book:"冰浮、坐船都要預約（+354 570 2700）",when:"D8 下午（Frost 午餐後）",photo:"湖邊小山丘，連浮冰和冰川一齊影",w:["湖邊碎石路不平，著防滑鞋","不要自己爬上浮冰"],alt:"大冰河湖岸邊"},
 hof:{t:"Hofskirkja 草皮教堂",park:"教堂旁小停車場，免費",d:"冰島最後一座按傳統方法建造的草皮教堂（1884 年），屋頂長滿草，四周是墓園。",stay:"20–30 分鐘",hours:"外觀全日可看；內部開放時間要確認",closed:"—",ticket:"免費（可自由捐獻）",book:"不用",when:"上午",photo:"墓園入口望教堂草屋頂",dress:"墓園內保持安靜，不要踩上草屋頂",w:["在 1 號公路旁的 Hof 農場，離斯卡夫塔山約 20 分鐘"]},
 lyst:{t:"LYST（Café Lyst，植物公園內）",park:"植物公園 Lystigarðurinn 門口路邊停車，免費",d:"Akureyri 植物公園入面嘅玻璃屋咖啡店，主打咖啡、食物、酒同朱古力；有酸種麵包、牛油果多士、蛋類早餐、魚配蔬菜同自家檸檬蛋糕，有英文餐牌。",stay:"約 1 小時 15 分鐘",hours:"約 10:00 開（網上資料唔一致，有寫 08:00）；午餐 11:30–13:30（以 Google Maps／Facebook 為準）",closed:"無",ticket:"—",book:"可以 email：lyst@lystak.is",when:"散步完 11:15 到",w:["地址 Eyrarlandsvegur 30（Lystigarðurinn 內）","食完可以順便行植物公園"]}, graik:{t:"Grái Kötturinn（地下室早餐）",park:"市中心，步行前往（D1 未取車）",d:"市中心一間小小的地下室咖啡店，以份量大的冰島式早餐聞名，例如招牌的「Truck」。",stay:"45–60 分鐘",hours:"每日 08:00–14:30（Google Maps），廚房 14:00 截單",closed:"無",ticket:"—",book:"不用，但位少",when:"早一點去，09:00 前人較少",bag:"地方小，不要帶大行李入去",w:["地址 Hverfisgata 16"]},
 icemem:{t:"Iceland Memories",park:"市中心，步行前往（D1 未取車）",d:"彩虹街 Skólavörðustígur 20 號的手信店，有本地設計手信、羊毛衫和飾物，可以買黑綿羊磁貼。",stay:"15–30 分鐘",hours:"每日 10:00–19:00（Google Maps）",closed:"資料顯示無；9/12 是星期日，出發前再確認",ticket:"免費入場",book:"不用",when:"10:30 後",w:["小店，7 人入去會好逼，分批入"]},
 rainb:{t:"彩虹街 Rainbow Street（Skólavörðustígur）",park:"市中心，步行（D0 無車）",d:"由哈爾格林姆大教堂落山嘅一段街，路面油咗彩虹色，影相可以順便影埋教堂；兩邊係設計小店、手作店同咖啡店。",stay:"約 15–20 分鐘",hours:"街道全日開放；小店約 10:00–18:00",closed:"—",ticket:"免費",book:"不用",photo:"企喺街尾向上影，彩虹路面連教堂"},
 laugv:{t:"Laugavegur 大街",park:"市中心，步行",d:"雷克雅維克主要購物街，有戶外用品（66°North、Icewear）、手信、書店、咖啡店同酒吧。",stay:"約 30–45 分鐘",hours:"商店約 10:00–18:00（星期六可能較早關）",closed:"—",ticket:"免費",book:"不用",w:["退稅：同一間店買滿指定金額可以問 tax-free 表格","資料由 AI 整理，未核實：出發前再查開放時間"]},
 baboo:{t:"BabooTea 珍珠奶茶",park:"市中心，步行",d:"Skólavörðustígur 6 嘅珍珠奶茶店，喺彩虹街落山近 Laugavegur 嗰頭。",stay:"約 15 分鐘",hours:"每日 13:00–20:00（Google Maps）",closed:"無",ticket:"以店內價錢為準",book:"不用",w:["13:00 先開門，早上去唔到"],map:"BabooTea Skólavörðustígur 6, 101 Reykjavík"},
 yocha:{t:"YOCHA 有茶",park:"市中心，步行",d:"Laugavegur 101 嘅茶飲店，喺 Laugavegur 東端近 Hlemmur。小紅書話唔好叫冰沙。",stay:"約 15 分鐘",hours:"以 Google Maps 為準",closed:"以 Google Maps 為準",ticket:"以店內價錢為準",book:"不用",w:["營業時間未核實：出發前再查","小紅書話唔好叫冰沙"],map:"YOCHA Laugavegur 101, 105 Reykjavík"},
 roast:{t:"Reykjavik Roasters 咖啡站",park:"市中心，步行",d:"Kárastígur 1 嘅精品咖啡店，自家烘焙；細細間，有黑膠唱片機。推介 flat white，或者手沖 V60 試單品豆。後備：Mokka Kaffi（Skólavörðustígur 3a），1958 年開業，冰島最老咖啡店之一，招牌係鬆餅配果醬同忌廉、熱朱古力。",stay:"約 30 分鐘",hours:"以 Google Maps 為準",closed:"以 Google Maps 為準",ticket:"咖啡約 700–900 ISK（估計）",book:"不用",w:["座位少，多人可以外賣","資料由 AI 整理，未核實：出發前再查開放時間"]},
 harpa:{t:"Harpa 音樂廳",park:"市中心，步行；有地下收費停車場",d:"2011 年開幕嘅音樂廳同會議中心，玻璃外牆由藝術家 Ólafur Elíasson 設計，日光下反射出唔同顏色；大堂免費入去行，上高層可以望海港。",stay:"約 20–30 分鐘",hours:"大堂大約 10:00 開到晚上（以官網為準）",closed:"—",ticket:"大堂免費",book:"不用",photo:"入面向上影玻璃格仔天花",w:["有免費洗手間","資料由 AI 整理，未核實：出發前再查開放時間"]},
 sunv:{t:"Sun Voyager 太陽航海者",park:"海邊步道，步行；Sæbraut 路邊有少量車位",d:"不鏽鋼船形雕塑（Sólfar），Jón Gunnar Árnason 作品，1990 年豎立；面向海同對岸 Esja 山。",stay:"約 15 分鐘",hours:"全日開放",closed:"—",ticket:"免費",book:"不用",photo:"由側面影船身連 Esja 山",w:["海邊風大，帶外套","資料由 AI 整理，未核實：出發前再查開放時間"]},
 hlemd:{t:"Hlemmur 美食廣場（Hlemmur Mathöll）",park:"Hlemmur 巴士總站旁，市中心步行可到",d:"舊巴士站改建嘅美食廣場，有十幾間小店（街頭小食、亞洲菜、意粉、酒吧等），7 人可以各自揀。",stay:"約 1 小時",hours:"大約 08:00–23:00（各店唔同）",closed:"—",ticket:"每人約 3,000–5,000 ISK（估計）",book:"不用",w:["晚市多人，先霸位","資料由 AI 整理，未核實：出發前再查營業時間"]},
 zhu:{t:"朱老闆中菜館",park:"見 Google Maps",d:"華人老闆中菜館（資料由你提供）。",stay:"約 1 小時",hours:"出發前核實",closed:"出發前核實",ticket:"—",book:"—",w:["資料由 AI 整理，未核實：出發前再查營業時間"]},
 fine:{t:"Fine Restaurant 飯（川菜）",park:"Rauðarárstígur 33，近 Hlemmur；路邊收費泊車",d:"中國老闆同廚師，自家包餃子、手拉麵；推介牛肉麵、辣子雞、水煮魚。",stay:"約 1 小時",hours:"網上資料：每日 11:00 起，星期日至四到 21:00，星期五、六到 22:00",closed:"出發前核實",ticket:"每人約 4,000–6,000 ISK（估計）",book:"—",w:["資料由 AI 整理，未核實：出發前再查營業時間"]},
 hlad:{t:"Hlaðan（Miðhraun 酒店餐廳）",park:"住處，唔使揸車",d:"Miðhraun Lava Resort 嘅餐廳，舊穀倉改建；供應早餐自助同晚餐單點。",stay:"約 1–1.5 小時",hours:"網上資料：每日大約 11:00–22:00；餐廳 5 月至 10 月底開",closed:"11 月至 4 月（大團可以預約特別開）",ticket:"—",book:"訂房時一齊問晚餐",w:["資料由 AI 整理，未核實：出發前再查營業時間"]},
 dirtyb:{t:"Dirty Burger and Ribs（博爾加內斯）",park:"Brúartorg 6 門口停車場，免費",d:"美式漢堡同豬肋骨，櫃位落單；可以揀漢堡＋肋骨套餐。",stay:"約 45 分鐘",hours:"博爾加內斯分店時間網上搵唔到，出發前用 Google Maps 查",closed:"出發前核實",ticket:"每人約 3,000–4,500 ISK（估計）",book:"不用",w:["資料由 AI 整理，未核實：出發前再查營業時間"]},
 strik:{t:"Strikið（Akureyri）",park:"Skipagata 14 對面大停車場",d:"5 樓餐廳，望 Eyjafjörður 峽灣同 Hof；現代冰島菜、海鮮。",stay:"約 1.5 小時",hours:"網上資料：星期一至四 11:30–21:00，星期五 11:30–22:00；星期日 12:00–14:00、17:00–21:00",closed:"出發前核實",ticket:"每人約 7,000–10,000 ISK（估計）",book:"晚市建議訂位",w:["資料由 AI 整理，未核實：出發前再查營業時間"]},
 rub:{t:"Rub23（Akureyri）",park:"Kaupvangsstræti 6，市中心路邊或附近停車場",d:"海鮮為主嘅餐廳，壽司同魚、肉配招牌香料醃料（rub）。",stay:"約 1.5 小時",hours:"網上資料（2026）：星期一至四 11:30–14:00、17:00–22:00；星期五至日晚市 17:00–23:00",closed:"出發前核實",ticket:"每人約 8,000–12,000 ISK（估計）",book:"晚市建議訂位",w:["資料由 AI 整理，未核實：出發前再查營業時間"]},
 brynja:{t:"Brynja 冰淇淋店（Akureyri）",park:"Aðalstræti 3，門口路邊停車",d:"冰島最老、最出名嘅雪糕店之一，軟雪糕用牛奶做；揀口味再揀配料，有奶昔，亦有純素選擇。",stay:"約 20–30 分鐘",hours:"網上資料（2026）：星期一至五 14:00–23:00，星期六、日 12:00–23:00",closed:"—",ticket:"一杯約 800–1,500 ISK（估計）",book:"不用",w:["份量好大，細杯已經夠","資料由 AI 整理，未核實：出發前再查營業時間"]},
 ketil:{t:"Ketilkaffi（Akureyri 美術館）",park:"Kaupvangsstræti 8–12，美術館附近停車",d:"Akureyri 美術館入面嘅咖啡店，精品咖啡、早午餐、湯同多士。",stay:"約 1 小時",hours:"網上資料（2026）：每日 07:30–17:00",closed:"—",ticket:"每人約 2,500–4,000 ISK（估計）",book:"不用",w:["資料由 AI 整理，未核實：出發前再查營業時間"]},
 hafn:{t:"Hafnarbúðin（赫本）",park:"Ránarslóð 12，港口旁",d:"港口小快餐店，龍蝦包（langoustine roll）、炸魚薯條，比大餐廳平。",stay:"約 45 分鐘",hours:"網上舊資料：大約 09:00–22:00",closed:"出發前核實",ticket:"每人約 3,000–4,000 ISK（估計）",book:"不用",w:["資料由 AI 整理，未核實：出發前再查營業時間"]},
 frost:{t:"Frost 餐廳（Fjallsárlón）",park:"Fjallsárlón 停車場，免費",d:"小冰河湖旁邊，大窗望冰川；自助形式，有熱食、沙律、湯、三文治同蛋糕。",stay:"約 1 小時",hours:"網上資料：夏季 09:30–17:00（9 月出發前核實）",closed:"出發前核實",ticket:"每人約 3,000–5,000 ISK（估計）",book:"不用",w:["資料由 AI 整理，未核實：出發前再查營業時間"]},
 mias:{t:"Mia's Country Grill（Skógar）",park:"Skógafoss 附近，餐車旁停車",d:"紅色餐車，只賣炸魚薯條，配冰島他他醬；室外座位或外賣。",stay:"約 45 分鐘",hours:"網上資料：每日 12:00–16:00",closed:"天氣差可能唔開",ticket:"每人約 3,000 ISK（估計）",book:"不用",w:["資料由 AI 整理，未核實：出發前再查營業時間"]},
 hall:{t:"哈爾格林姆大教堂・熱狗",park:"住市中心就行過去最省；開車就泊 P3／P4 區或收費區外再行（P1 最貴，每次最多 3 小時）；用 Parka 或 EasyPark app 繳費",d:"雷克雅維克地標，塔高約 74.5 米，塔頂可以俯瞰全市。附近的 Bæjarins Beztu 熱狗攤是著名小吃。",stay:"45–60 分鐘",hours:"每日 10:00–17:00（Google Maps）；塔頂到 16:45",closed:"無固定休館日；星期日約 10:30–12:30 崇拜時關閉；星期四 11:45–12:45 大堂關閉；有活動時會改時間",ticket:"教堂免費；登塔成人 1,500 ISK，只可即日在教堂商店買",book:"登塔不接受預約",when:"開門時段，排隊較少",photo:"教堂正面配 Leifur Eiríksson 雕像；塔頂望彩色屋頂",dress:"教堂內保持安靜，崇拜時不要入去",bag:"大行李不要帶入教堂，D12 留在車內（車要停好、不要放當眼位置）",w:["升降機小，要排隊"]},
 nauth:{t:"Nauthólsvík 地熱海灘",park:"海灘旁停車場，免費；D0 無車可坐巴士或的士",d:"雷克雅維克市內的人工沙灘，地熱水流入海灣，有熱水池，亦可以落海冷水浴。",stay:"最少 2 小時（換衫、沖身、浸、休息）",hours:"9 月是冬季時間：星期二至五 11:00–19:00，星期六 11:00–16:00",closed:"星期日和星期一閉館",ticket:"有入場費，金額以現場為準",book:"不用",when:"9/11 星期六，16:00 前要離開",dress:"帶泳衣和毛巾；入池前要淋浴",bag:"有更衣室",w:["在市中心以南，坐巴士或的士約 10–15 分鐘"],alt:"市內公眾泳池（例如 Sundhöllin）"},
 volc:{t:"Þríhnúkagígur 火山內部",park:"團體有接送；自駕的話在 Bláfjöll 滑雪場停車場集合",d:"坐開放式升降台降到一座休眠火山的岩漿庫裡面，深約 120 米。",stay:"連接送約 5–6 小時",hours:"每年 5 月 5 日至 10 月 30 日",closed:"季節外；天氣差會取消",ticket:"成人 51,000 ISK；接送另加 4,500–6,399 ISK",book:"必須預約，選可以免費改期的時段",when:"上午團",photo:"升降台降到底時向上影出口",dress:"防水外套、登山鞋；入面潮濕清涼",bag:"只帶小背囊",w:["要行約 3 公里去入口，單程 45–50 分鐘，最後一段有斜坡"],alt:"Raufarhólshellir 熔岩隧道（較便宜）"},
 ytri:{t:"Ytri Tunga 海豹沙灘",park:"54 號公路轉入農場碎石路，盡頭小停車場，免費",d:"冰島少見的淺色沙灘，盡頭岩石區常有海豹休息，由停車場步行幾分鐘；退潮時較易見到，6–8 月最多，9 月機會較低，要保持距離。",stay:"30 分鐘",hours:"全日",closed:"無",ticket:"免費",book:"不用",when:"退潮時海豹較多；9 月中不一定見到",photo:"由沙灘向海邊岩石，用長鏡",w:["保持距離，不要走近、追趕或餵吃海豹"],alt:"Arnarstapi 海岸步道"},
 budir:{t:"布迪爾黑教堂",park:"教堂旁碎石停車場，免費",d:"熔岩原上孤零零的一座黑色木教堂，天晴時背景是 Snæfellsjökull 冰川和海岸；外觀隨時可看。",stay:"20–30 分鐘",hours:"外觀全日可看；教堂內部通常不開放",closed:"—",ticket:"免費",book:"不用",when:"任何時間",photo:"由教堂前的石牆外，連後面的山一齊影",w:["只走步道，熔岩原上的苔蘚很脆弱"]},
 djup:{t:"Djúpalónssandur 黑沙灘",park:"574 號公路轉入，海灘上方停車場（有洗手間），免費",d:"鋪滿黑色鵝卵石的海灘，留有 1948 年英國拖網漁船擱淺的鐵殘骸，還有漁民昔日用來試力量的「力量石」；海浪危險，不要走近水邊。",stay:"30–40 分鐘",hours:"全日",closed:"無",ticket:"免費",book:"不用",when:"白天",photo:"由停車場落海灘的熔岩小路",w:["有瘋狗浪，不要走近水邊","不要拿走鵝卵石"],alt:"Lóndrangar 海蝕柱觀景台（附近）"},
 ingj:{t:"Ingjaldshóll 教堂",park:"教堂前路邊空地，不要停在路中",d:"1903 年建成的白色教堂，是冰島最早期的混凝土教堂之一；通往教堂的筆直道路是常見的拍照角度。",stay:"15–20 分鐘",hours:"外觀全日可看",closed:"—",ticket:"免費",book:"不用",when:"下午光線較好",photo:"站在道路遠處，正面對住教堂",w:["在路上拍照要留意來車，不要停在路中"]},
 kirk:{t:"草帽山瀑布",park:"選免費位：網友分享沿 54 號公路再開前少少，有一個碎石地停車位不用錢（旁邊可能有冰島馬）；不要駛入瀑布旁收費停車場，一入閘鏡頭影車牌就要付款。只泊正式停車位，不要泊路肩",d:"高 463 米，是冰島最常被拍攝的山，《權力遊戲》曾在這裡取景；經典角度在公路對面的小瀑布旁，以瀑布作前景。",stay:"30 分鐘",hours:"全日",closed:"無",ticket:"免費（收費停車場每車約 750–1,400 ISK，用 app 或現場機器付，不收現金）",book:"不用",when:"日落前的金黃光線；日落約 20:10",photo:"瀑布上方小橋旁，把瀑布和草帽山放在同一畫面",w:["不建議攀登草帽山，曾有人墮崖","日落後不要開車，可以由鎮上步行約 2 公里"]},
 borg:{t:"Settlement Center（博爾加內斯）",park:"Settlement Center 門口停車場，免費",d:"介紹冰島定居歷史和《埃吉爾薩迦》的展覽館，附設餐廳。",stay:"午餐 45 分鐘；看展覽加約 30–60 分鐘",hours:"展覽（官方網站）：每日 10:00–16:00；餐廳（第三方資料）：10:00–21:00，2027 年營業時間待確認",closed:"餐廳每年 11 月 1 日至 3 月 1 日休業（官方網站）",ticket:"展覽要收費，金額向館方確認",book:"—",when:"中午",w:["電話 +354 437 1600"]},
 stykk:{t:"Stykkishólmskirkja 教堂",park:"教堂旁停車場；Súgandisey 用港口停車場",d:"1990 年建成的白色現代教堂，外形像鯨魚骨或海螺，坐在小山上俯瞰港口。附近 Súgandisey 小島有燈塔。",stay:"30–40 分鐘",hours:"外觀全日可看；內部未必開放",closed:"—",ticket:"免費",book:"不用",when:"上午",photo:"Súgandisey 燈塔小山頂，望港口和布雷達灣小島",w:["Súgandisey 頂部風大，小心崖邊"]},
 kolu:{t:"Kolugljúfur 峽谷",park:"715 號公路旁峽谷停車場，免費",d:"Víðidalsá 河切出的峽谷，Kolufossar 瀑布分幾級落入谷底；在公路上看不到，要由停車場過行人橋到兩個觀景台。傳說是女巨人 Kola 挖出來的。",stay:"30–45 分鐘",hours:"全日",closed:"無",ticket:"免費",book:"不用",when:"白天",photo:"峽谷上的小橋",w:["無圍欄的崖邊不要靠近","要由 1 號公路轉入 715 號碎石路約 6 公里"]},
 husa:{t:"胡薩維克賞鯨（快艇 RIB）",park:"胡薩維克港口公眾停車場，近賞鯨公司售票處（Gentle Giants 在港口邊 Harbour Side）",d:"冰島的賞鯨重鎮，9 月中仍然常見座頭鯨。坐快艇 RIB（硬底橡皮艇）出海，比大船快、貼近海面、看鯨魚距離近，但是較顛和較冷。例如 Gentle Giants「GG2 Big Whale Safari & Puffins」：約 2 小時，有專業導賞；9 月已經沒有海鸚，不會去 Puffin Island。",stay:"約 2 小時（連報到、換保暖衣約 2.5 小時）",hours:"4 月 1 日至 10 月 31 日；開船時間按官網時間表，選 12:00 班",closed:"天氣或海面差會改時間或取消",ticket:"Gentle Giants 2027 年：每人 22,990 ISK（已含稅）",book:"必須預約（gentlegiants.is）；24 小時前取消免費；每團最少 6 人先開",when:"12:00 班；11:40 前到碼頭報到換衫",dress:"船公司提供保暖連身衣和救生衣（一定要著），需要時有雨外套；裡面著保暖、防水衣物和鞋，帶手套、冷帽和太陽眼鏡",bag:"只帶小背囊；相機手機用防水袋，大行李留在車",w:["不保證見到鯨魚，亦沒有寫明見不到會退款",...(REAL?["快艇沒有廁所，上船前先去"]:[])],alt:"GeoSea 海水溫泉，或 Leirhnjúkur 熔岩原"},
 viti:{t:"Víti 火山口湖（Krafla）",park:"Krafla／Víti 停車場（863 號公路尾，全程柏油路）；可能收停車費（約 800 ISK／車，以現場為準）",d:"18 世紀（1724 年）火山爆發形成的爆炸火山口，直徑約 300 米，底部是一個綠藍色火山口湖。",stay:"30–45 分鐘",hours:"全日；冬季可能封路",closed:"無",ticket:"免費；停車可能收費",book:"不用",when:"晴天下午，湖水顏色最漂亮",photo:"火口邊步道俯瞰湖面",dress:"防風外套；火口邊風很大",w:["只可以在火口邊步道行，不要落火山口","步道約 350 米去到觀景點，之後原路返"]},
 grjo:{t:"Grjótagjá 洞穴溫泉",park:"洞口旁小停車場，免費",d:"熔岩裂縫下的地熱溫泉洞，洞內水色清藍，《權力遊戲》曾在這裡拍攝；水溫偏高，現在只可觀看，不可下水。",stay:"20–30 分鐘",hours:"全日（地主有時會封閉）",closed:"無",ticket:"免費",book:"不用",when:"中午至下午，陽光照入洞口最漂亮",photo:"由洞口影入面的藍色溫泉",dress:"防滑鞋；洞口好低，石頭濕滑",w:["不可以下水浸：水溫好高，而且地主禁止","入洞要彎身，小心撞頭和跣腳"]},
 geosea:{t:"GeoSea 海水溫泉",park:"GeoSea 門口停車場，免費",d:"池水是地熱井抽出的海水，池邊對正 Skjálfandi 海灣，天晴可見對岸雪山；規模比藍湖小，人也較少。",stay:"最少 2 小時（換衫、沖身、浸、休息）",hours:"9 月每日 10:00–22:00（官網：5 月同 9 月）；出發前再確認",closed:"以官網為準",ticket:"成人 ISK 7,490；學生 ISK 5,190（需學生證，證件種類未核實）；折扣碼 EPICICELAND 可再減 5–10%",book:"建議預約",when:"12:15，開門後",photo:"溫泉邊緣對住海灣",dress:"入池前要赤身淋浴",bag:"有儲物櫃",w:["由碼頭開車約 3 分鐘"]},
 leir:{t:"Leirhnjúkur 熔岩原",park:"Krafla 發電站附近的 Leirhnjúkur 停車場（863 號公路）",d:"Krafla 火山區的熔岩原，1975–1984 年噴發留下的黑色熔岩仍然冒煙，地面有彩色地熱泥土。",stay:"1–1.5 小時",hours:"全日",closed:"大雪時路面可能封閉",ticket:"免費；停車可能收費",book:"不用",when:"中午至下午",photo:"環形步道最高點，望冒煙的熔岩",dress:"登山鞋",w:["一定要留在步道上，地面可能很燙或很薄","由 Hverir 開車約 10 分鐘"],alt:"Dimmuborgir 熔岩迷宮"},
 goda:{t:"眾神瀑布",park:"東岸大停車場（Fosshóll 對面）或西岸停車場，兩邊都可以，免費",d:"高約 12 米、寬約 30 米的弧形瀑布，相傳公元 1000 年冰島改信基督教時，有人把舊神像丟進瀑布。",stay:"30–40 分鐘",hours:"全日",closed:"無",ticket:"免費",book:"不用",when:"下午",photo:"東岸（遊客中心對面）可以影到整個弧形",w:["兩岸都可以看；岸邊石頭濕滑"]},
 hver:{t:"Hverir 地熱區",park:"Hverir 停車場（1 號公路旁），收費約 1,200–1,400 ISK（app 繳費）",d:"Námafjall 山腳的地熱區，滿佈冒煙噴氣孔和沸騰泥漿池，硫磺味濃；地面高溫，只可以走圍欄內的步道。",stay:"30 分鐘",hours:"全日",closed:"無",ticket:"停車可能收費",book:"不用",when:"下午",photo:"由步道望噴氣孔，背景是 Námafjall 山",dress:"穿舊鞋，泥漿會黏在鞋上",w:["一定要留在步道和繩索內，地表可能很薄，下面是滾燙泥漿"],alt:"Dimmuborgir 熔岩迷宮（柏油路）"},
 
 dett:{t:"黛提瀑布",park:"西岸停車場（862 號鋪裝公路盡頭），有洗手間，免費",d:"歐洲水量最大的瀑布之一，寬約 100 米、落差約 44 米；上游約 1 公里有 Selfoss 瀑布。",stay:"1 小時（連 Selfoss）",hours:"全日",closed:"西岸 862 號公路冬季可能封閉，9 月中通常開放",ticket:"免費；停車可能收費",book:"不用",when:"上午",photo:"西岸觀景台，晴天下午有彩虹",dress:"防水外套，水花大",w:["走西岸鋪裝道路","不要越過繩索走近崖邊"],alt:"Selfoss 瀑布（同一條步道）"},
 gufu:{t:"Gufufoss 瀑布",park:"93 號公路旁小停車處，免費",d:"Seyðisfjörður 鎮外山路旁的瀑布，水花像蒸氣，所以叫「蒸氣瀑布」。",stay:"10 分鐘",hours:"全日",closed:"無",ticket:"免費",book:"不用",when:"上午",photo:"停車處旁望瀑布，背景是峽灣",w:["停車處小，不要停在彎位路邊"]},
 fask:{t:"Fáskrúðsfjörður 法國小漁村",park:"鎮中心路邊或港口停車，免費",d:"17 世紀起到第一次世界大戰前，法國漁船常在這一帶作業；街牌同時寫冰島文和法文，法國人建的舊醫院現在是博物館和酒店。",stay:"45 分鐘（連午餐）",hours:"全日",closed:"—",ticket:"免費",book:"不用",when:"中午",photo:"海邊的法文路牌和彩色房屋",w:["餐廳少，9 月營業時間要確認"]},
 egg:{t:"Djúpivogur 蛋雕塑（Eggin í Gleðivík）",park:"港口旁海邊停車處，免費",d:"34 個花崗岩雕成的大蛋，每一個代表一種在附近繁殖的雀鳥，沿海邊排成一行。",stay:"20 分鐘",hours:"全日",closed:"無",ticket:"免費",book:"不用",when:"下午",photo:"沿蛋排成一行斜角影，背景是海",w:["不要爬上雕塑"]},
 hvaln:{t:"Hvalnes 燈塔・Eystrahorn 山",park:"橙色燈塔旁碎石停車場（1 號公路無指示牌，見到燈塔就轉入，碎石路幾百米），免費",d:"1954 年啟用的橙色燈塔，前面是黑色卵石灘和潟湖，背後是由輝長岩構成的 Eystrahorn 山；遊客比 Vestrahorn 少。",stay:"30 分鐘",hours:"全日",closed:"無",ticket:"免費",book:"不用",when:"下午至傍晚，光線最漂亮",photo:"燈塔旁的黑沙灘望 Eystrahorn",w:["海浪會打上岩石，不要行近水邊","Eystrahorn 不安全，不要爬"]},
 petra:{t:"Petra 石頭博物館（Steinasafn Petru）",park:"博物館門口（Fjarðarbraut 21），免費",d:"一位本地女士收集了一生的石頭和礦物，屋內和花園都放滿。",stay:"30–40 分鐘",hours:"網上資料：星期一至六 10:00–17:00",closed:"星期日；9 月時間要確認",ticket:"小額入場費（現場確認）",book:"不用",when:"下午",photo:"花園入面的石頭和小放設",w:["屋內小小，7 個人分批入去較舒服"]},
 seydt:{t:"Seyðisfjörður 塞濟斯菲厄澤",park:"鎮中心路邊或港口停車場，免費",d:"東部峽灣盡頭的小鎮，四周雪山和瀑布；彩色木屋、藝術小店和咖啡店集中在藍色教堂一帶，港口是 Norröna 渡輪碼頭。",stay:"約 1 小時",hours:"全日；商店和咖啡店按各自時間",closed:"—",ticket:"免費",book:"不用",when:"上午",photo:"港口望峽灣和雪山",w:["93 號公路翻 Fjarðarheiði 山口，常有霧，慢駛"]},
osland:{t:"Ósland 小山（赫本）",park:"Ósland 路盡頭小停車場，免費",d:"赫本港口出口旁的小半島，有短步道和海員紀念碑；天晴可以看到瓦特納冰川的冰舌，是鎮上看日落的地方。",stay:"約 30 分鐘",hours:"全日",closed:"—",ticket:"免費",book:"不用",when:"日落前 20 分鐘到",photo:"小山頂望港口和冰川",w:["只走步道，風大帶外套"]},
vikf:{t:"Víkurfjara 維克黑沙灘",park:"Vík 鎮海邊停車場，免費",d:"Vík 鎮前面的黑沙灘，可以看到 Reynisdrangar 海蝕柱，人比 Reynisfjara 少。",stay:"30–45 分鐘",hours:"全日",closed:"—",ticket:"免費",book:"不用",when:"傍晚",photo:"沙灘西端望 Reynisdrangar 海蝕柱",w:["同 Reynisfjara 一樣會有突發大浪，遠離水邊、不要背向大海"]},
husah:{t:"胡薩維克港口",park:"港口公眾停車場",d:"北部漁港小鎮，港口有彩色木屋、Húsavíkurkirkja 木教堂和鯨魚博物館，望 Skjálfandi 海灣。",stay:"約 30 分鐘",hours:"全日",closed:"—",ticket:"免費",book:"不用",when:"GeoSea 開門前",photo:"港口望木教堂",w:["海邊風大，帶外套"]},
trollb:{t:"Troll Expeditions 斯卡夫塔山基地",park:"基地旁停車場（斯卡夫塔山遊客中心附近；Google Maps 搜「Troll Expeditions Skaftafell」）",d:"冰川健行＋攀冰在這裡集合，派冰爪、安全帶和頭盔，導遊講安全須知後出發。",stay:"報到約 20 分鐘",hours:"按確認信時間",closed:"天氣差會取消",ticket:"已包括在團費",book:"已預約",when:"開團前 20 分鐘到",photo:"—",w:["著防水外套褲、行山鞋，帶手套"]},
skool:{t:"Skool Beans 校巴咖啡店",park:"店旁停車場，免費",d:"Vík 鎮上開在舊校巴裡面的精品咖啡店，有熱朱古力、湯和蛋糕。",stay:"約 30–40 分鐘",hours:"星期三至五 09:00–15:00；星期六、日 09:00–17:00；星期一、二休息（Google Maps，現時時間）",closed:"星期一、二",ticket:"—",book:"不用",when:"D8（9/19 星期日）到 Vík 之後",photo:"校巴外面",w:["9 月時間可能不同，出發前再看 Google Maps"]},
seyd:{t:"藍色教堂（Seyðisfjörður）",park:"教堂旁路邊或鎮中心停車場，免費",d:"淺藍色的木教堂，彩虹地磚路由主街一直鋪到教堂門口，是鎮上最多人拍照的位置。",stay:"45–60 分鐘",hours:"教堂內部星期一至五 13:00–16:00 開放，週末不開（Google Maps）；外觀和彩虹街隨時可看",closed:"星期六、日內部不開放",ticket:"免費",book:"不用",when:"任何時間；不用等教堂開門",photo:"站在彩虹步道起點，正面對住教堂",w:["要翻過 Fjarðarheiði 山口，常有霧，慢駛"],alt:"Hengifoss 瀑布（要行山約 1.5–2 小時）"},
 hofn:{t:"赫本",park:"港口附近；Pakkhús 旁有停車位",d:"以挪威海螯蝦（當地叫龍蝦）聞名的漁港，天晴時在港口可以看到瓦特納冰川的冰舌；小鎮不大，步行可以走完。",stay:"過夜",hours:"—",closed:"—",ticket:"—",book:"熱門餐廳要早一點去",when:"傍晚港口散步",photo:"港口望瓦特納冰川",w:["7 人一桌，Pakkhús 不接受訂位，要早一點排"]},
 vest:{t:"蝙蝠山 Batman Mountain（Vestrahorn／Stokksnes）",park:"Viking Café 停車場；付款後駛過小閘門",d:"輝長岩構成的鋸齒狀山峰，前面是長滿草的黑沙丘；潮退後的濕沙會映出山的倒影。屬私人土地，要先在 Viking Café 付入場費。",stay:"約 1 小時",hours:"Viking Café 週一至六 09:00–20:00，週日 09:00–18:00；半島 24 小時開放",closed:"無",ticket:"每人 800 ISK（Viking Café 櫃檯付款；café 關門後用門外機器，可用信用卡）",book:"不用",when:"日落前後金色時段最好；冬季和春季有機會見到北極光",photo:"沙丘、淺水位的倒影；帶三腳架（風大），建議廣角鏡頭",dress:"風大，穿防風外套；建議行山鞋（Viking Village 和沙丘）",w:["私人土地，入場要先繳費","風大時小心站立，帶好相機","不要下水：有 sneaker waves 危險"],alt:"由高處望沙丘，或在 Viking Café 附近拍照"},
 jok:{t:"冰河湖獨木舟",park:"冰河湖大停車場（1 號公路橋旁），收費約 1,000–1,100 ISK（Parka app），當日有效到午夜；和鑽石沙灘是同一個收費區，D7 給一次就夠",d:"冰川融水和海水形成的潟湖，湖面滿佈由 Breiðamerkurjökull 冰川斷出的浮冰；划獨木舟可以貼近冰山，常見海豹。",stay:"連換裝約 2 小時（水上約 1.5 小時）",hours:"按團時間；列明 5–9 月",closed:"天氣差、風大會取消",ticket:"每人 18,400 ISK",book:"必須預約；確認 9/18 有團",when:"9/18 上午，目標 09:00–09:30 開始（未預約；要 11:15 左右完，14:00 Troll 集合）",photo:"由獨木舟低角度影浮冰",dress:"公司提供乾式衣、救生衣和防水鞋；裡面穿保暖衣物，帶手套",bag:"身上不可以帶袋，手機用防水袋；行李留在車上",w:["不要爬上浮冰"],alt:"冰河湖岸邊散步，或 Fjallsárlón 小冰河湖"},
 diam:{t:"鑽石沙灘",park:"1 號公路橋另一邊的海灘停車場；和冰河湖是同一個收費區，D7 在冰河湖付了就不用再給",d:"冰河湖的浮冰經出海口被海浪推回岸上，散落在黑沙上，大小形狀每天不同；1 號公路兩邊都有停車場。",stay:"45 分鐘",hours:"全日",closed:"無",ticket:"停車可能收費",book:"不用",when:"下午，逆光時冰塊最通透",photo:"蹲低用冰塊做前景",w:["有瘋狗浪，不要背向大海","不要爬上冰塊"]},
 skaf:{t:"斯卡夫塔山 Troll 冰川健行＋攀冰",park:"Troll Expeditions Skaftafell 基地（斯卡夫塔山遊客中心附近；Google Maps 搜「Troll Expeditions Skaftafell」）",d:"冰川健行和攀冰的出發地；導遊帶隊行上冰川舌，先學用冰爪行冰面，再用冰斧試攀冰壁。",stay:"4 小時（冰上約 3 小時）",hours:"全年有團；按預訂時間",closed:"天氣、路況差會取消：Troll 改期或全數退款",ticket:"每人 ISK 31,290＋國家公園費 ISK 439",book:"必須預約；14:00 集合，遲到不保留位、不退款",when:"14:00 集合",photo:"冰川裂縫和藍冰",dress:"保暖底層、防水外套和褲、手套、帽；不要著牛仔褲。冰爪、冰斧、安全帶、頭盔由公司提供，鞋可以租",bag:"小背囊，帶小吃和水",w:["12 歲以上","24 小時前書面取消（info@troll.is）全數退款，扣 3% 卡手續費；24 小時內不退"],alt:"如果取消：D8 補做同一個團；再取消就改去 Sólheimajökull 攀冰（Troll）"},
 svart:{t:"Svartifoss 黑瀑布步道",park:"斯卡夫塔山遊客中心停車場，收費，步道由這裡出發",d:"約 20 米高的瀑布，從六角形玄武岩柱圍成的崖壁落下；由遊客中心上斜行約 1.5 公里，來回連拍照約 1.5 小時。",stay:"1.5–2 小時來回",hours:"全日",closed:"無",ticket:"免費；停車收費（約 1,000 ISK 以內）",book:"不用",when:"上午",photo:"瀑布正前方的小橋",dress:"登山鞋",w:["上斜路段要慢行"],alt:"Skaftafellsjökull 冰川舌觀景步道（較短）"},
 eld:{t:"埃爾德熔岩原",park:"1 號公路旁 Eldhraun 指定停車處，免費；不要隨意停路邊",d:"1783 年 Laki 火山噴發流出的熔岩，至今鋪滿厚苔蘚，延綿數十公里；苔蘚生長很慢，只可以走指定小徑。",stay:"20 分鐘",hours:"全日",closed:"無",ticket:"免費",book:"不用",when:"任何時間",photo:"指定停車處旁的步道",w:["不要踩苔蘚，踩壞要幾十年才恢復","只在指定停車處停車"]},
perlan:{t:"Perlan 博物館",park:"Perlan 門口停車場；沒有車就坐巴士或的士",d:"建在熱水儲存缸上面的玻璃圓頂建築，有人造冰洞、冰川和火山展覽、天文館，頂樓觀景台可以 360 度望雷克雅維克。",stay:"2 小時",hours:"以官網為準（perlan.is）",closed:"—",ticket:"展覽要收費，以官網為準；觀景台可以分開買",book:"建議網上買",when:"上午",photo:"頂樓觀景台望市區和哈爾格林姆大教堂",w:["冰洞入面很冷，帶件外套"]},
 lavash:{t:"Lava Show 熔岩秀",park:"Grandi 舊港口一帶（Fiskislóð），步行",d:"在室內將攝氏 1,100 度的真熔岩倒出來，可以近距離看熔岩流動、聽到爆裂聲和感受熱力，再看它冷卻變成岩石。",stay:"約 1 小時",hours:"按場次，以官網為準（icelandiclavashow.com）",closed:"—",ticket:"以官網為準",book:"要預約場次",when:"午餐後",photo:"熔岩流出那一刻；沒有得用閃光燈",w:["前排比較熱，可以選位"]},
 laugd:{t:"Laugardalslaug 地熱泳池",park:"泳池門口停車場；沒有車就坐巴士或的士",d:"雷克雅維克最大的公共泳池，有室內外泳池、多個熱水池、海水池、蒸氣室、冷水池和滑水梯。",stay:"最少 2 小時（換衫、沖身、浸、休息）",hours:"星期一至五 06:30–22:00；星期六 08:00–22:00；星期日 06:30–12:00、14:00–22:00（Google Maps）",closed:"—",ticket:"成人約 1,400 ISK（和市內其他泳池一樣）",book:"不用",when:"下晝",w:["入池前要赤身淋浴","毛巾可以租或者自備"]},
 grotta:{t:"Grótta 燈塔・Kvika 浸腳池",park:"Seltjarnarnes 停車場；沒有車就坐巴士或的士",d:"市區西邊海角的燈塔和雀鳥保護區，有小小的 Kvika 地熱浸腳池，可以一邊浸腳一邊看日落。",stay:"1 小時",hours:"全日",closed:"燈塔所在的小島漲潮時會被水浸斷",ticket:"免費",book:"不用",when:"日落前（約 20:10）",photo:"浸腳池望燈塔和日落",w:["看清楚潮汐先行過去燈塔，不要給潮水困住","風大，帶外套和毛巾抹腳"]},
 polar:{t:"Polar Hestar 騎馬農場",map:"Grýtubakki II, Grenivík",park:"待確認",d:"集合地點：Grýtubakki II 農場，在 83 號公路往 Grenivík 方向，由 Akureyri 開車約 30 分鐘。",hours:"出發前 30 分鐘到",closed:"—",ticket:"待確認",book:"要預訂",w:["出發前 30 分鐘到農場集合"]},k16:{t:"Old farm – Íslandsbærinn（Akureyri 附近）",map:"Old farm Íslandsbærinn Akureyri",park:"待確認（訂房後問清楚停車位）",d:"Agoda 預訂，不可退款。9/14 一晚（D3 入住、D4 退房）；地址、房間和其他資料待確認。",stay:"9/14 一晚（D3 入住、D4 退房）",hours:"入住 17:00 起；退房 12:00 前",closed:"—",ticket:"總價 HKD 6,475（Agoda）",book:"已訂（Agoda，不可退款）",when:"17:30 到；夜晚在市區吃或者自己煮",w:["不可退款，改期要自己跟 Agoda 聯絡","入住前確認房間同車位"]},
 midh:{t:"Miðhraun - Lava Resort（已確定）",map:"Miðhraun Lava Resort, Snæfellsnes",park:"網上列明沒有酒店停車場；訂房時問清楚兩部車泊邊",d:"斯奈山半島南岸熔岩原上的家庭農莊酒店（Miðhraun 2, 342），4 房 apartment（約 94 平方米，可住 8 人：6 張單人床＋1 張雙人床），有廚房、洗衣機和露台；酒店有 Hlaðan 餐廳、地熱溫泉池、桑拿和冷水池，農場有羊。",stay:"9/13 一晚（D2 入住、D3 退房）",hours:"入住 16:00–22:00；退房 10:00；早餐 08:00–10:00",closed:"—",ticket:"住宿每人約 HKD 1,000（待確認）；早餐每人約 EUR 18，不包括；溫泉池另外收費",book:"已訂；Hlaðan 晚餐和溫泉池要預先講（+354 893 3333、info@lavaresort.is）",when:"19:05 到，19:45 晚餐，飯後浸溫泉",w:["D3 11:00 先出發，但是 10:00 要退房：問可不可以延遲退房，或者先將行李放上車","網上有住客話餐廳試過沒有預告休息，晚餐一定要預先確認","22:00 後入住要預先聯絡酒店拿鎖匙"]},
 husmal:{t:"Hús máls og menningar 書店酒吧",park:"步行（Laugavegur 18）",d:"老牌書店 Mál og menning 原址：下面兩層是書店（英文書、明信片、手信），樓上是咖啡店兼酒吧；夜晚差不多每晚都有本地樂隊現場演奏，有時有 open mic，可以一齊唱。",stay:"1–2 小時",hours:"每日 12:00–24:00（Google Maps）",closed:"—",ticket:"免費入場；飲品自費",book:"不用",when:"夜晚，21:00 後音樂最熱鬧",w:["第二天早上 07:30 要坐 Flybus 去機場，不要玩太夜"]},
 gear:{t:"徒步裝備補給（戶外用品店・氣罐）",park:"市中心步行；Fjallakofinn 坐巴士或的士約 10 分鐘",d:"Gangleri Outfitters（Hverfisgata 82，市中心步行可到）專做行山用品，有裝備出租和氣罐；Fjallakofinn（Hallarmúli 2）大型戶外用品店，有出租和維修；Bónus 超市氣罐最便宜但不一定有貨；Laugardalur 營地接待處 24 小時有氣罐，但最貴。",stay:"1.5–2 小時",hours:"Fjallakofinn（Hallarmúli 2）星期一至五 10:00–18:00、星期六 10:00–16:00、星期日休息（Google Maps）；Gangleri 以官網為準",closed:"Fjallakofinn 星期日（網上沒有列）",ticket:"450 g 螺紋氣罐約 2,000–2,500 ISK",book:"不用；想租裝備可以先上網預約",when:"9/6（星期一）中午",w:["氣罐不可以帶上機，回程前用完，或者放在營地的免費架","徒步團有提供煮吃的話就不用買","爐頭要配合氣罐接口（冰島多數是螺紋式）"]},
 sund:{t:"Sundhöllin 市中心泳池",park:"步行（Barónsstígur 45a）",d:"雷克雅維克最古老的公共泳池，有室內外 25 米泳池、38–44°C 熱水池、冷水池、桑拿和蒸氣室。",stay:"最少 2 小時（換衫、沖身、浸、休息）",hours:"星期一、三 06:30–22:00；星期二 06:30–10:00、12:00–22:00；星期四 06:30–08:30、15:00–22:00；星期五 06:30–10:00、15:00–22:00；星期六、日 08:00–22:00",closed:"偶爾維修，出發前看官網",ticket:"成人 1,430 ISK",book:"不用",when:"下晝",w:["入池前要赤身淋浴","毛巾可以租或者自備"]},
 grab:{t:"Grábrók 火山口",park:"1 號公路旁 Grábrók 停車場，免費",d:"約 3,400 年前形成的火山口，高出四周約 170 米；沿木樓梯上到火山口邊約 20–30 分鐘，可以俯瞰長滿苔蘚的熔岩原。",stay:"30–45 分鐘",hours:"全日",closed:"無",ticket:"免費",book:"不用",when:"任何時間",photo:"火山口邊望熔岩原和遠山",w:["梯級多，風大時要小心"]},
 glaum:{t:"Glaumbær 草皮屋博物館",park:"博物館門口停車場（75 號公路，Varmahlíð 轉入約 8 公里，柏油路），免費",d:"18–19 世紀的草皮屋農莊，屋頂長滿草，屋內保留當年的廚房、睡房和工具。",stay:"40–50 分鐘",hours:"夏季（5 月 20 日至 9 月 20 日）每日 10:00–18:00；Google Maps 現時顯示冬季時間：星期一至五 10:00–16:00、週末休息",closed:"9 月 21 日後只限平日",ticket:"2027 年成人 2,400 ISK（6 人以上團體 2,000 ISK）",book:"不用",when:"下午",photo:"草皮屋正面連教堂",w:["18:00 關門，最遲 17:15 要到"]},
 klaus:{t:"Kirkjubæjarklaustur：Systrafoss・Kirkjugólf",park:"鎮中心停車場（1 號公路轉入，柏油路），免費",d:"Systrafoss 姊妹瀑布由山崖落入鎮後；Kirkjugólf 是一片天然六角形玄武岩柱頂面，好像教堂地板。",stay:"40–50 分鐘",hours:"全日",closed:"無",ticket:"免費",book:"不用",when:"任何時間",photo:"Systrafoss 前面的草地；Kirkjugólf 由上面影六角形",w:["不要企上苔蘚"]},
 fjad:{t:"羽毛峽谷",park:"峽谷入口停車場（206 號公路），收費",d:"Fjaðrá 河在火山凝灰岩上切出約 2 公里長、100 米深的蜿蜒峽谷；只可以沿峽谷邊上方的步道走，有幾個觀景台，不准落峽谷。",stay:"45–60 分鐘",hours:"全日；植被受損時會臨時封閉",closed:"出發前查看有無封閉",ticket:"停車收費（約 1,000 ISK 以內）",book:"不用",when:"下午",photo:"步道盡頭的觀景台",w:["只走指定步道"],alt:"Stjórnarfoss 瀑布"},
 reyn:{t:"雷尼斯黑沙灘",park:"Reynisfjara 停車場收費：下層（Black Sand Beach 餐廳旁）約 1,000 ISK；上層約 750 ISK，便宜一點但要行遠一點到沙灘",d:"黑沙灘旁有玄武岩柱崖壁和洞穴，海上是 Reynisdrangar 海蝕柱；這裡的突發大浪曾造成死亡，要遠離水邊、不要背向海。",stay:"45 分鐘",hours:"全日；有時因危險封閉",closed:"2026 年初曾因侵蝕和山泥討論瀉局部封閉",ticket:"停車收費（約 1,000 ISK 以內）",book:"不用",when:"白天，潮水較低時",photo:"玄武岩柱旁，但要遠離海水",w:["冰島最危險的沙灘，瘋狗浪會突然沖上岸","永遠不要背向大海；警告燈紅色就不要到沙灘","出發當日先看 safetravel.is"],alt:"迪霍拉里（由高處望）"},
 dyr:{t:"迪霍拉里",park:"燈塔頂停車場（上山路陡）或下方海灘停車場；可能收費（約 750 ISK，Parka app，兩個停車場同一張票），以現場為準",d:"海蝕拱門大得小船可以穿過，上方有燈塔；向西可以看到黑沙灘和 Reynisdrangar 海蝕柱，是看南岸海岸線的高位。",stay:"30–40 分鐘",hours:"全日",closed:"上段道路有時封閉",ticket:"免費",book:"不用",when:"下午",photo:"燈塔旁望海蝕拱門",w:["上燈塔的路是陡峭碎石路，慢駛","崖邊風大，遠離邊緣"]},
 solh:{t:"Sólheimajökull 冰川觀景步道",park:"Sólheimajökull 停車場（221 號公路盡頭），收費",d:"由停車場步行約 15 分鐘到冰川舌，冰面夾雜黑色火山灰；冰川近年明顯後退，沒有導遊不要走上冰面。",stay:"45 分鐘",hours:"全日",closed:"無",ticket:"免費；停車可能收費",book:"不用",when:"上午",photo:"冰川前的湖邊",dress:"好行的鞋",w:["沒有導遊不要走上冰川，冰面有裂縫","冰川前的湖水很冷，不要靠近水邊"]},
 skog:{t:"斯科加爾瀑布",park:"瀑布正前方停車場，收費",d:"高約 60 米，晴天常見彩虹；旁邊約 500 級樓梯可以上頂部觀景台。",stay:"約 2 小時（連瀑布頂步道）",hours:"全日",closed:"無",ticket:"停車收費（約 1,000 ISK 以內）",book:"不用",when:"中午至下午有陽光時最易見彩虹",photo:"瀑布正前方遠一點，連人和瀑布全景",dress:"防水外套，靠近會全身濕",w:["樓梯頗累，量力而行"]},
 skal:{t:"Skálakot 騎馬（已取消）",park:"Skálakot 莊園門口停車場，免費",d:"冰島馬體型小但強壯，有獨特的「托爾特」步法，坐得平穩，初學者都可以騎；農場在 Eyjafjallajökull 山腳。",stay:"約 2 小時",hours:"按團時間",closed:"以馬場為準",ticket:"官網未列價錢（預算暫估 18,000 ISK）",book:"必須預約",when:"9/20 12:30 左右",photo:"騎馬時背景是 Eyjafjallajökull 冰川",dress:"保暖防水衣物、合腳的鞋；頭盔通常由馬場提供",bag:"背囊留在車上",alt:"Hveragerði 馬場（離塞爾福斯約 15 分鐘）"},
 selj:{t:"水簾洞瀑布",park:"水簾洞瀑布停車場，收費，同一張票可以去 Gljúfrabúi",d:"高約 60 米，可以走到瀑布後面。附近的 Gljúfrabúi 隱藏瀑布藏在峽谷內。",stay:"45–60 分鐘",hours:"全日；冬季瀑布後步道可能封閉",closed:"無",ticket:"停車收費（約 1,000 ISK 以內）",book:"不用",when:"下午，日落前後有逆光",photo:"瀑布後面向外影",dress:"防水外套和防水褲、防滑鞋",w:["瀑布後的路又濕又滑"]},
 gull:{t:"黃金瀑布",park:"上層停車場（遊客中心），免費",d:"Hvítá 河分兩級跌入深峽谷，總落差約 32 米；上下兩個觀景台都可以到，近瀑布的小徑水花大，要穿防水外套。",stay:"40 分鐘",hours:"全日",closed:"無",ticket:"免費",book:"不用",when:"上午",photo:"上層觀景台望兩級瀑布",w:["下層步道濕滑，水花很大"]},
 geys:{t:"間歇泉",park:"Geysir Center 對面停車場，收費約 1,000 ISK",d:"大間歇泉 Geysir 現在很少噴發；旁邊的 Strokkur 約每 8–10 分鐘噴一次，高 20–40 米，站在圍欄外等就看到。",stay:"30–45 分鐘",hours:"全日",closed:"無",ticket:"免費；停車 1,000 ISK",book:"不用",when:"上午",photo:"站在上風位置，用連拍影噴發一刻",w:["水溫接近 100°C，留在繩索外"]},
 silf:{t:"Silfra 浮潛",park:"Þingvellir P5 停車場（Silfra 團集合點），收費約 1,000 ISK，用 app 或機器繳費",d:"北美板塊和歐亞板塊之間的裂縫，水溫約 2–4°C，能見度可超過 100 米。",stay:"連講解和換裝約 3 小時",hours:"按團時間",closed:"強風或風暴會取消",ticket:"每人 22,900 ISK（現場集合）；Þingvellir 停車約 1,000 ISK",book:"必須預約，要先填健康聲明",when:"13:30 團",photo:"公司通常有水底相片可以買",dress:"乾式潛水衣裡面穿保暖衣物和厚襪",bag:"行李留在車上",w:["要會游泳"],alt:"Þingvellir 步道"},
 thing:{t:"Þingvellir 國家公園",park:"Þingvellir P1 遊客中心停車場，收費約 1,000 ISK；同一日內可以在其他停車場用",d:"北美板塊和歐亞板塊之間的裂谷，冰島國會在公元 930 年於這裡成立，是世界遺產。",stay:"2–3 小時",hours:"全日；遊客中心以官網為準",closed:"無",ticket:"免費；停車約 1,000 ISK",book:"不用",when:"下午",photo:"Almannagjá 裂谷步道兩邊岩壁之間",w:["步道大多平坦，來回約 1–1.5 小時"]},
 raufar:{t:"Raufarhólshellir 熔岩隧道",park:"隧道接待處門口停車場（39 號公路旁）",d:"約 5,200 年前火山噴發形成的熔岩隧道，最闊約 30 米、高約 10 米，岩壁有紅、黃等礦物顏色；跟導賞團沿架高步道行，路面平坦。",stay:"約 1 小時",hours:"每日 09:00–17:00（Google Maps）；導賞團每個鐘頭一班",closed:"以官網為準",ticket:"大約 8,900 ISK 起（網上資料，以官網為準）",book:"要預約時段",when:"選 12:00 班",photo:"隧道入口天窗透光那段",w:["地面濕滑，著防滑鞋；隧道入面比較冷，帶外套"]},
 hvera:{t:"Hveragerði 小鎮",park:"鎮中心免費停車",d:"溫室和地熱小鎮，在熔岩隧道回雷克雅維克順路，吃午餐方便。",stay:"1 小時",hours:"餐廳時間以各店為準",closed:"—",ticket:"免費",book:"不用"},
 skyl:{t:"Sky Lagoon",park:"Sky Lagoon 門口停車場，免費",d:"海邊 75 米長的無邊際溫泉，池邊直望大西洋；「七步」水療依次是溫泉、冷水池、海景桑拿、冷霧、磨砂、蒸氣室和飲品。",stay:"最少 2 小時（換衫、沖身、浸、休息）",hours:"以預約時段為準",closed:"以官網為準",ticket:"Saman 由 13,990 ISK 起（2026 年）",book:"必須預約時段",when:"17:30，19:00 前要離開以免日落後開車",photo:"無邊際池邊望海",dress:"入池前要赤身淋浴",bag:"有儲物櫃",alt:"Hvammsvík 溫泉"},
 costco:{t:"Costco（Garðabær）",park:"Costco 門口大停車場，免費；油站在停車場旁",d:"冰島油價最便宜的地方之一，也適合一次過買早餐材料、零食和飲品。",stay:"45–60 分鐘",hours:"網上查不到可靠資料，出發前上 costco.is 確認",closed:"要確認",ticket:"要 Costco 會員卡",book:"不用",when:"上午",w:["一般海外會員卡通用，出發前確認","以耐放的食物為主"]}
}),
/* 地點：景點關鍵字 */
SPKW:{hlad:/^晚餐：Hlaðan/,dirtyb:/^午餐：Dirty Burger/,strik:/^晚餐：Strikið/,rub:/^晚餐：Rub ?23/,brynja:/Brynja/,ketil:/^早午餐：Ketilkaffi/,hafn:/^晚餐：Hafnarbúðin/,frost:/^午餐：Frost/,mias:/^午餐：Mia/,hlemd:/^晚餐：Hlemmur/,zhu:/^晚餐：朱老闆/,fine:/^晚餐：Fine/,rainb:/^彩虹街/,laugv:/^Laugavegur 逛街/,roast:/Reykjavik Roasters/,harpa:/^Harpa/,sunv:/^Sun Voyager/,hvamm:/^Hvammsvík Hot Springs/,storm:/^午餐：Stormur/,hjag:/^午餐：Hjá Góðu/,akwalk:/^Akureyri (市區)?散步/,naust:/^午餐：Naustið/,fjkaf:/^午餐：Fjallakaffi/,aldan:/^午餐：Hotel Aldan/,pakk:/Pakkhús/,cvat:/^午餐：Cafe Vatnajökull/,gunna:/Gunna á Leiti/,skogl:/^午餐：Skógar/,vikk:/^Víkurkirkja/,bbp:/羊肉熱狗/,fridh:/^午餐：Friðheimar/,myvb:/^Mývatn Nature Baths/,dc3:/^DC-3 飛機殘骸（Eyvindarholt/,lyst:/^早午餐：Café Lyst/,seydt:/^Seyðisfjörður 塞濟斯菲厄澤：/,osland:/^日落：Ósland/,vikf:/^Víkurfjara/,husah:/^Húsavík 胡薩維克港口散步/,trollb:/Troll Expeditions Skaftafell 集合|^Troll 冰川健行/,skool:/^Skool Beans/,polar:/^Polar Hestar 騎馬（13:30/,k16:/入住 Old farm/,perlan:/^Perlan/,lavash:/^Lava Show/,laugd:/Laugardalslaug/,grotta:/^Grótta|^日出：Grótta/,midh:/入住 Miðhraun/,husmal:/書店酒吧/,gear:/買徒步補給/,sund:/Sundhöllin/,grab:/Grábrók/,glaum:/Glaumbær/,klaus:/Kirkjubæjarklaustur：/,fjall:/^Fjallsárlón/,hof:/Hofskirkja/,bl:/藍湖（預約/,graik:/Grái Kötturinn/,icemem:/Iceland Memories/,hall:/哈爾格林姆/,nauth:/Nauthólsvík/,volc:/Þríhnúkagígur/,ytri:/Ytri Tunga/,budir:/布迪爾/,djup:/Djúpalónssandur/,ingj:/Ingjaldshól/,kirk:/草帽山/,borg:/Settlement Center/,stykk:/Stykkishólmskirkja/,kolu:/Kolugljúfur/,husa:/^賞鯨/,geosea:/GeoSea/,viti:/^(第二部車：)?Víti/,grjo:/^(第二部車：)?Grjótagjá/,leir:/Leirhnjúkur/,goda:/^(Goðafoss )?眾神瀑布|^Goðafoss/,hver:/Hverir 地熱區/,dett:/黛提瀑布/,seyd:/藍色教堂/,gufu:/^Gufufoss/,fask:/Fáskrúðsfjörður 法國/,egg:/蛋雕塑/,hvaln:/^Hvalnes/,hofn:/到赫本|^赫本 Höfn 港口/,vest:/蝙蝠山/,jok:/冰河湖獨木舟/,diam:/鑽石沙灘/,skaf:/冰川健行/,svart:/Svartifoss/,eld:/埃爾德熔岩原/,fjad:/羽毛峽谷/,reyn:/雷尼斯黑沙灘/,dyr:/^迪霍拉里|^Dyrhólaey/,solh:/Sólheimajökull/,skog:/斯科加爾瀑布/,skal:/Skálakot/,selj:/水簾洞瀑布/,gull:/黃金瀑布/,geys:/間歇泉/,silf:/Silfra 浮潛/,thing:/Þingvellir/,skyl:/^Sky Lagoon/,raufar:/熔岩隧道|Raufarhólshellir/,hvera:/Hveragerði/,costco:/Costco/},
/* 地點：停車場導航 */
PQ:{grab:"Grábrók parking",glaum:"Glaumbær museum parking",klaus:"63.784868,-18.050026",gufu:"Gufufoss parking Seyðisfjörður",fask:"64.926500,-14.000790",egg:"Eggin í Gleðivík parking",hvaln:"Hvalnes lighthouse parking",petra:"Steinasafn Petru",bl:"Blue Lagoon parking",hall:"Hallgrímskirkja parking",nauth:"Nauthólsvík geothermal beach parking",ytri:"Ytri Tunga parking",budir:"Búðakirkja parking",djup:"Djúpalónssandur parking",ingj:"Ingjaldshólskirkja",kirk:"Kirkjufellsfoss parking",borg:"Landnámssetur Íslands Borgarnes",stykk:"Stykkishólmskirkja parking",kolu:"Kolugljúfur parking",husa:"Húsavík harbour parking",geosea:"GeoSea Húsavík",leir:"Leirhnjúkur parking",goda:"Goðafoss parking",hver:"Hverir parking",dett:"Dettifoss west parking",seyd:"Seyðisfjarðarkirkja",hofn:"Pakkhús Höfn",vest:"Viking Café Stokksnes",jok:"64.04801,-16.17969",diam:"64.045372,-16.177231",skaf:"Skaftafell Visitor Centre parking",svart:"Skaftafell Visitor Centre parking",eld:"Eldhraun parking",fjad:"Fjaðrárgljúfur parking",reyn:"Reynisfjara parking",dyr:"Dyrhólaey lighthouse parking",solh:"Sólheimajökull parking",skog:"Skógafoss parking",skal:"Skálakot Manor",selj:"Seljalandsfoss parking",gull:"Gullfoss parking",geys:"Geysir parking",silf:"Silfra P5 parking Þingvellir",thing:"Þingvellir Visitor Centre P1 parking",skyl:"Sky Lagoon Kópavogur",raufar:"Raufarhólshellir",hvera:"Hveragerði",costco:"Costco Kauptún Garðabær",fjall:"Fjallsárlón parking",hof:"63.907022,-16.707289"},
/* 地點：日出 */
SUNRISE:{
},
/* 地點：景點資料欄位 */
SPF:[["park","停車"],["wc","廁所"],["stay","建議停留"],["hours","營業時間"],["closed","休館日"],["ticket","門票／收費"],["book","預約"],["when","建議時段"],["photo","最佳拍照"],["dress","服裝／規定"],["bag","行李"],["alt","替代景點"]],
/* 餐廳資料庫（單一資料來源）：每間餐廳一個穩定 ID；有景點詳情嘅沿用 SP 嘅 key。
   n＝名；type＝self（自己煮／自理）、tbd（待訂）；ll＝[經度,緯度]（只放已核對或使用者提供嘅座標）；q＝導航；must＝必點；
   mk＝必點用嘅顯示名（唔同於 n 先寫）；my＝「自己揀、唔係 AI 建議」嘅配對字；rvk＝Reykjavík 共用庫 {m:適合邊餐,t:簡介} */
REST:{
 hjag:{n:"Hjá Góðu Fólki",ll:[-22.74126,64.84925],q:"https://maps.app.goo.gl/MsmUnSDgggchUMQKA",must:"魚湯、深盤薄餅、自家蛋糕"},
 hlad:{n:"Hlaðan Veitingahús（Miðhraun 酒店餐廳）",ll:[-22.667,64.861],q:"Hlaðan Restaurant, Miðhraun Lava Resort"},
 borg:{n:"Settlement Center 餐廳（博爾加內斯）",ll:[-21.925,64.536],q:"Settlement Center Borgarnes",must:"自助午餐、冰島羊肉湯",my:["Settlement Center"]},
 dirtyb:{n:"Dirty Burger and Ribs（博爾加內斯）",ll:[-21.90853,64.54369],q:"Brúartorg 6, Borgarnes",must:"漢堡、豬肋骨"},
 strik:{n:"Strikið",ll:[-18.089404,65.681658],q:"Strikið, Skipagata 14, Akureyri"},
 rub:{n:"Rub23",ll:[-18.090654,65.68075],q:"Rub23, Kaupvangsstræti 6, Akureyri"},
 cook:{n:"自己煮",type:"self"},
 lyst:{n:"Café Lyst",ll:[-18.0907,65.6788],q:"LYST Lystigarðurinn, Akureyri",my:["Café Lyst"]},
 ketil:{n:"Ketilkaffi",ll:[-18.09185,65.68044],q:"Ketilkaffi, Kaupvangsstræti 8, Akureyri"},
 h4:{n:"酒店餐廳（米湖住處）",type:"tbd"},
 fjkaf:{n:"Fjallakaffi（Möðrudalur 農場）",ll:[-15.88,65.37],q:"Fjallakaffi Möðrudalur",must:"冰島羊肉湯 kjötsúpa、炸麵包 kleinur",my:["Fjallakaffi"]},
 aldan:{n:"Hotel Aldan 餐廳（Seyðisfjörður）",ll:[-14.009,65.26],q:"Hotel Aldan Seyðisfjörður"},
 eg6:{n:"Egilsstaðir 簡單午餐",type:"self",q:"Bónus Egilsstaðir"},
 pakk:{n:"Pakkhús（赫本）",ll:[-15.209,64.252],q:"Pakkhús Höfn",must:"挪威海螯蝦：烤蝦尾、龍蝦湯",my:["Pakkhús"]},
 hafn:{n:"Hafnarbúðin（赫本）",ll:[-15.20711,64.24988],q:"Hafnarbúðin, Ránarslóð 12, Höfn",must:"龍蝦包"},
 gunna:{n:"Gunna á Leiti（Hótel Jökulsárlón 酒店餐廳）",ll:[-16.074,64.122],q:"Hótel Jökulsárlón"},
 frost:{n:"Frost 餐廳（Fjallsárlón）",ll:[-16.37,64.01],q:"Fjallsárlón Frost Restaurant"},
 mias:{n:"Mia's Country Grill（Skógar）",ll:[-19.5,63.527],q:"Mia’s Country Van - Local Fish & Chips",must:"炸魚薯條",my:["Mia's"]},
 fridh:{n:"Friðheimar 番茄溫室餐廳",ll:[-20.4454,64.178],q:"Friðheimar",must:"番茄湯任添配自家麵包、番茄啤酒",my:["Friðheimar"]},
 graik:{n:"Grái Kötturinn 灰貓餐廳",ll:[-21.9333,64.1468],q:"Grái Kötturinn Reykjavík",my:["Grái Kötturinn","灰貓"],rvk:{"m":["早餐"],"t":"Hverfisgata 16；地下室小咖啡店，份量大嘅冰島式早餐，位少"}},
 sandholt:{n:"Sandholt",ll:[-21.9264,64.145],must:"酸種麵包、牛角包、早餐盤",rvk:{"m":["早餐","午餐"],"t":"Laugavegur 36；麵包店，早餐或早午餐"}},
 braud:{n:"Brauð & Co 烘焙店",ll:[-21.92607,64.14399],must:"肉桂卷",mk:["Brauð & Co","Brauð & Co 烘焙店"],rvk:{"m":["早餐"],"t":"號稱全冰島最好吃的麵包店"}},
 baboo:{n:"BabooTea 珍珠奶茶",ll:[-21.93,64.1457],q:"BabooTea Skólavörðustígur 6, 101 Reykjavík",must:"珍珠奶茶"},
 yocha:{n:"YOCHA 有茶",ll:[-21.9159346,64.1432403],q:"YOCHA Laugavegur 101, 105 Reykjavík",must:"唔好叫冰沙"},
 roast:{n:"Reykjavik Roasters",ll:[-21.92662,64.14357],rvk:{"m":["早餐"],"t":"Kárastígur 1；咖啡站，flat white 或手沖 V60"}},
 svarta:{n:"Svarta Kaffið",ll:[-21.9234525,64.1444816],q:"https://maps.app.goo.gl/1ak649yCnJGLo3sL6",must:"麵包碗湯",rvk:{"m":["午餐","晚餐"],"t":"花少同款麵包碗湯"}},
 bbp:{n:"Bæjarins Beztu 熱狗",ll:[-21.9378844,64.1481942],must:"全配料熱狗（eina með öllu）",rvk:{"m":["午餐","晚餐"],"t":"Tryggvagata 1；Harpa 附近，企喺度食，好快"}},
 messinn:{n:"Messinn",ll:[-21.937745,64.1465917],q:"https://maps.app.goo.gl/K5RcCt4HiJtgw9We8",must:"冰島燉魚 Plokkfiskur、北極紅點鮭、龍蝦湯",rvk:{"m":["午餐","晚餐"],"t":"小紅書推薦：冰島燉魚 Plokkfiskur（熱辣辣魚肉鋪滿薯蓉，配黑麥麵包）、北極紅點鮭（冰島特色，味似三文魚，魚皮煎得香脆）、龍蝦湯"}},
 zhu:{n:"朱老闆中菜館",ll:[-21.9429983,64.1505079],q:"https://maps.app.goo.gl/k1yFXWvXYjt1cjP28",rvk:{"m":["晚餐"],"t":"華人老闆中菜館；營業時間同訂位出發前核實"}},
 fine:{n:"Fine Restaurant 飯（川菜）",ll:[-21.914756,64.140746],rvk:{"m":["晚餐"],"t":"Rauðarárstígur 33，近 Hlemmur；自家包餃子、手拉麵，推介牛肉麵、辣子雞、水煮魚（出發前核實營業時間）"}},
 brynja:{n:"Brynja 冰淇淋店",ll:[-18.0868539,65.6722718]},
 storm:{n:"Stormur Bistro（Hvammsvík）",ll:[-21.53,64.36],q:"Hvammsvík Hot Springs"},
 hlemd:{n:"Hlemmur Mathöll 美食廣場",must:"冰島魚肉薯蓉 plokkfiskur、各攤招牌菜"},
 saegr:{n:"Sægreifinn",must:"龍蝦湯、烤魚串",mk:["Sægreifinn（Sea Baron）","Sægreifinn"]},
 grandi:{n:"Grandi Mathöll 美食廣場",must:"海鮮攤的挪威海螯蝦"},
 naust:{n:"Naustið（胡薩維克）",must:"魚湯、烤魚串"},
 gamli:{n:"Gamli Baukur（胡薩維克）",must:"海鮮湯、羊肉"},
 vogaf:{n:"Vogafjós Cowshed Café（米湖）",must:"煙燻鱒魚、羊膝、地熱焗黑麥麵包"},
 daddi:{n:"Daddi's Pizza（米湖）",must:"薄餅"},
 askur:{n:"Askur Pizzeria（埃伊爾斯塔濟）",must:"自選配料薄餅"},
 salt:{n:"Salt Café & Bistro（埃伊爾斯塔濟）",must:"薄餅、咖喱"},
 glod:{n:"Glóð（Hotel Valaskjálf）",must:"薄餅、當日魚"},
 sumarl:{n:"Café Sumarlína（Fáskrúðsfjörður）",must:"湯、當日魚"},
 langab:{n:"Langabúð（Djúpivogur）",must:"自家蛋糕"},
 jcafe:{n:"The Café（冰河湖）",must:"海鮮湯"},
 freys:{n:"Freysnes 油站餐廳（斯卡夫塔山）",must:"當日湯"},
 sudurv:{n:"Suður Vík（維克）",must:"薄餅、羊肉"},
 smidj:{n:"Smiðjan Brugghús（維克）",must:"厚漢堡、黑啤醬豬肋骨、自家啤酒"},
 halld:{n:"Halldórs Kaffi（維克）",must:"湯、漢堡"},
 trygg:{n:"Tryggvaskáli（塞爾福斯）",must:"當日魚、冰島羊肉"},
 krus:{n:"Kaffi Krús（塞爾福斯）",must:"漢堡、自家蛋糕"},
 geysc:{n:"Geysir 遊客中心",must:"冰島羊肉湯"},
 lamb:{n:"Lamb Street Food",must:"羊肉卷",mk:["划算・Lamb Street Food 羊肉街頭小吃","Lamb Street Food"]},
 cvat:{n:"Cafe Vatnajökull",my:["Cafe Vatnajökull"]}},
/* 行程用餐安排：每日只放餐廳 ID 同當日資料，唔放餐廳本身資料。
   map＝地圖標記 [餐, ID, 顯示名?, 導航?]；eat＝推薦 [餐, ID 或 null, 顯示名?, 簡介, 必點?]（null＝唔係單一餐廳）；
   mo＝揀餐廳選項 {餐:{def:預設選項 ID, o:[{id:選項 ID（儲存揀選狀態用，唔可以改）, r:餐廳 ID, k:1＝有景點詳情, n?, s:簡介, q?}]}}
   顯示名／導航留空＝用 REST 嘅 n／q */
DINE:{
 1:{map:[["早","graik"],["午","storm"]]},
 2:{map:[["午","hjag"],["晚","hlad","Hlaðan Veitingahús（Miðhraun）"]],
   eat:[["午餐","hjag",null,"Ytri Tunga 附近小咖啡店，魚湯、溫室菜湯、深盤薄餅；+354 892 5667"],["晚餐","hlad",null,"住處餐廳，不用再開車"]],
   mo:{"午餐":{"def":"hjag","o":[{"id":"hjag","r":"hjag","k":1,"s":"農場小餐廳；季節性營業，出發前確認營業時間"}]},"晚餐":{"def":"hlad","o":[{"id":"hlad","r":"hlad","k":1,"n":"Hlaðan（Miðhraun 酒店餐廳）","s":"住處餐廳，舊穀倉改建"}]}}},
 3:{map:[["午","borg","Settlement Center 移民中心"]],
   eat:[["午餐","dirtyb",null,"漢堡、豬肋骨；博爾加內斯分店的地址和營業時間要先確認"],["午餐","borg",null,"Brákarbraut 13–15；有自助午餐；餐廳 10:00–21:00（第三方資料，2027 年待確認），展覽每日 10:00–16:00（官方網站）"],["晚餐",null,"阿克雷里市區：Strikið 或 Rub 23","Strikið：Skipagata 14（5 樓），海鮮、望峽灣；Rub 23：Kaupvangsstræti 6，壽司和燒烤；住市區，可以步行去","Strikið 海鮮湯、羊肉；Rub 23 壽司"],["晚餐","cook",null,"阿克雷里有 Bónus、Krónan，營業時間出發前看清楚"],["甜品","brynja","Brynja 冰淇淋店（可選）","Aðalstræti 3；星期一至五 14:00–23:00，星期六、日 12:00–23:00（網上資料）"]],
   mo:{"午餐":{"def":"borg","o":[{"id":"borg","r":"borg","k":1,"n":"Settlement Center 移民中心","s":"博物館餐廳，有自助午餐"},{"id":"dirtyb","r":"dirtyb","k":1,"s":"漢堡、豬肋骨"}]},"晚餐":{"def":"","o":[{"id":"strik","r":"strik","k":1,"s":"5 樓望峽灣，海鮮"},{"id":"rub","r":"rub","k":1,"s":"壽司、海鮮配香料"},{"id":"自己煮","r":"cook","s":"Akureyri 有 Bónus、Krónan"}]}}},
 4:{map:[["午","lyst","Café Lyst（阿克雷里）"]],
   eat:[["晚餐","h4",null,"住宿待訂；訂房時問清楚有冇餐廳"]],
   mo:{"早午餐":{"def":"lyst","o":[{"id":"lyst","r":"lyst","k":1,"n":"Café Lyst（植物公園內）","s":"植物公園入面嘅咖啡店"},{"id":"ketil","r":"ketil","k":1,"n":"Ketilkaffi（後備）","s":"美術館入面，精品咖啡、早午餐"}]},"晚餐":{"def":"h4","o":[{"id":"h4","r":"h4","n":"酒店餐廳（米湖住處，待訂）","s":"訂房時問清楚有冇餐廳"}]}}},
 5:{map:[["午","fjkaf","Fjallakaffi（Möðrudalur）"]],
   eat:[["午餐","fjkaf",null,"去 Egilsstaðir 途中"]],
   mo:{"午餐":{"def":"fjkaf","o":[{"id":"fjkaf","r":"fjkaf","k":1,"s":"高原農場咖啡店"}]}}},
 6:{map:[["午","aldan"],["晚","pakk","Pakkhús 小龍蝦"]],
   eat:[["午餐","aldan",null,"Norðurgata 2，鎮中心；用東部峽灣本地食材；9 月午餐時間要先確認；預先問：+354 472 1277／info@hotelaldan.is"],["午餐","eg6",null,"鎮上超市（Bónus、Nettó）買三文治和補給，或者油站餐廳；營業時間出發前核實"],["晚餐","pakk",null,"Krosseyjarvegur 3，港口旁；每日 12:00–22:00；不接受訂位，建議提早到場排隊；電話 +354 478-2280；官方網站未列價錢，到場前可致電查詢（Krosseyjarvegur 3, by the harbour）"],["晚餐","hafn",null,"港口小小快餐店，龍蝦包較便宜；營業時間要確認"]],
   mo:{"午餐":{"def":"aldan","o":[{"id":"aldan","r":"aldan","k":1,"s":"東部峽灣本地食材"},{"id":"eg6","r":"eg6","s":"超市（Bónus、Nettó）或油站"}]},"晚餐":{"def":"pakk","o":[{"id":"pakk","r":"pakk","k":1,"s":"港口小龍蝦餐廳"},{"id":"hafn","r":"hafn","k":1,"s":"港口小快餐店，龍蝦包"}]}}},
 7:{map:[["晚","gunna","Hótel Jökulsárlón 餐廳"]],
   eat:[["晚餐","gunna","Hótel Jökulsárlón 餐廳","住處餐廳，吃完不用再開車"]],
   mo:{"晚餐":{"def":"gunna","o":[{"id":"gunna","r":"gunna","k":1,"s":"住處餐廳，食完唔使再揸車"}]}}},
 8:{map:[["午","frost","Frost（Fjallsárlón）"]],
   eat:[],
   mo:{"午餐":{"def":"frost","o":[{"id":"frost","r":"frost","k":1,"n":"Frost 餐廳（Fjallsárlón 湖邊）","s":"自助形式，望冰川"}]}}},
 9:{map:[["午","mias"]],
   eat:[["午餐","mias",null,"炸魚薯條餐車，每日 12:00–16:00，室外座位"]],
   mo:{"午餐":{"def":"mias","o":[{"id":"mias","r":"mias","k":1,"s":"紅色餐車炸魚薯條"}]}}},
 10:{map:[["午","fridh","Friðheimar 番茄溫室"]],
   eat:[["午餐","fridh",null,"在溫室入面吃任添番茄湯；廚房每日 11:30–16:00，一定要預約；離間歇泉約 20 分鐘"],["午餐",null,"不吃番茄的人","Friðheimar 幾乎每樣東西都有番茄（連甜品和啤酒都有），訂位時講明有人不吃番茄，問有沒有其他選擇；或者去附近 Reykholt 的 Mika 餐廳（Skólabraut 4，約 1 公里；薄餅、海螯蝦、手工朱古力），吃完再會合"]],
   mo:{"午餐":{"def":"fridh","o":[{"id":"fridh","r":"fridh","k":1,"n":"Friðheimar 番茄農場（12:00，要提前訂位）","s":"溫室入面食番茄湯"}]}}},
 11:{eat:[]},
 12:{eat:[]}},
/* Reykjavík 共用餐廳庫（H0、D0、D1）：次序＝顯示次序 */
RVK:["graik","sandholt","braud","roast","svarta","bbp","messinn","zhu","fine"],
/* MYFOOD 額外配對字（唔係單一餐廳） */
MYKW:["小龍蝦","langoustine","humar","番茄","書店酒吧","Hús máls og menningar","bookshop"],
/* 未核實資料（來自舊 GFOOD，冇功能使用）：地址、營業時間、價錢、訂位都未核實，唔可以當正確資料 */
UNV:[
 {"id":null,"n":"藍湖 Blue Café／Lava 餐廳","a":"藍湖 Blue Lagoon 入面","h":"跟藍湖開放時間","m":"Blue Café：輕食、三文治；Lava：坐低食嘅餐廳","b":"價錢偏貴，以餐牌為準","r":"Lava 建議預約；Blue Café 不用","alt":[["KEF 機場","落機買定三文治"]]},
 {"id":"messinn","n":"Messinn","a":"Lækjargata 6b, Reykjavík","h":"每日約 11:30–22:00（週末 12:00 起）","m":"北極紅點鮭煎鍋（Arctic char pan）、冰島魚肉薯蓉 plokkfiskur","b":"約 5,000–6,000 ISK／人","r":"7 人一定要訂：官網網上訂位或打電話；19:00–20:00 最多人","alt":[["Hlemmur Mathöll 美食廣場","Laugavegur 107；約 10 個攤檔，不用訂，各自選"],["Grandi Mathöll 美食廣場","Grandagarður 16；舊港口，有海鮮攤"]]},
 {"id":"hjag","n":"Hjá Góðu Fólki","a":"Eyja- og Miklaholtshreppur（Ytri Tunga 附近，約 15 分鐘車程）","h":"以 Google Maps 為準，出發前再看一次","m":"魚湯、溫室蔬菜湯、深盤薄餅、自家蛋糕","b":"約 3,000–4,500 ISK／人","r":"7 人可以打 +354 892 5667 預先通知","alt":[["Hótel Búðir 餐廳","布迪爾黑教堂旁，下一站就到；午餐時間要確認"],["Hotel Snæfellsnes 咖啡餐廳","Vegamót 一帶（前稱 Rjúkandi）；湯、漢堡"]]},
 {"id":"hlad","n":"Hlaðan Veitingahús","a":"Miðhraun 2, 342（Miðhraun - Lava Resort 酒店內）","h":"晚餐時間要向酒店確認","m":"冰島本地菜（餐牌以酒店為準）","b":"約 6,000–8,000 ISK／人（估計）","r":"訂房時一齊訂 7 人晚餐：+354 893 3333 或 info@lavaresort.is","alt":[["住處自己煮","4 房 apartment 如有廚房，可以在雷克雅維克或 Costco 預先買好材料"]]},
 {"id":"borg","n":"Settlement Center 移民中心餐廳","a":"Brákarbraut 13–15, Borgarnes","h":"開門時間出發前確認（10:30 食午餐可能太早）","m":"湯、魚、自助午餐（以餐廳為準）","b":"以餐牌為準","r":"7 人建議先問","alt":[["Borgarnes N1 油站","快餐，最快"]]},
 {"id":"strik","n":"Strikið","a":"Skipagata 14（5 樓），Akureyri","h":"約 11:30–22:00","m":"海鮮湯、羊肉、北極紅點鮭；望峽灣","b":"約 6,000–8,000 ISK／人","r":"建議網上訂 18:00；吃完要在日落前回到住處","alt":[["Rub23","Kaupvangsstræti 6, Akureyri；壽司和燒烤"],["住處自己煮","阿克雷里 Akureyri Bónus／Krónan 買材料；Hjalteyri 本身選擇很少"]]},
 {"id":"lyst","n":"LYST（Café Lyst）","a":"Eyrarlandsvegur 30, Akureyri（植物公園 Lystigarðurinn 內）","h":"約 10:00 開（網上資料唔一致，有寫 08:00）；午餐 11:30–13:30","m":"蛋類早餐、酸種麵包、牛油果多士、魚配蔬菜、檸檬蛋糕","b":"以餐牌為準","r":"午餐建議預先訂：lyst@lystak.is","alt":[["Akureyri 市區咖啡店","散步途中隨便揀"]]},
 {"id":"vogaf","n":"Vogafjós 牛棚餐廳","a":"Vogafjós Farm Resort，米湖 Mývatn 東岸（1 號公路旁）","h":"全年開；晚餐時間要預先問","m":"煙燻鱒魚、羊膝、自家芝士、地熱焗黑麥麵包","b":"約 6,000–8,000 ISK／人","r":"建議預約：+354 464 3800","alt":[["Daddi's Pizza","Vogar 營地；薄餅，較便宜"],["住處自己煮","米湖區只有小超市，阿克雷里先預先買好"]]},
 {"id":"naust","n":"Naustið","a":"Ásgarðsvegur 1, Húsavík","h":"星期三 12:00–15:00（Google Maps）","m":"魚湯、烤魚串","b":"以餐牌為準","r":"不用訂；7 人可以先打電話","alt":[["Gamli Baukur","Hafnarstétt 9；港口木屋，本地魚和羊；星期三 11:30–15:00（Google Maps）"],["Fjallakaffi（J&J）","Möðrudalur 農場；羊肉湯、自家蛋糕"]]},
 {"id":"salt","n":"Salt Café & Bistro","a":"Egilsstaðir 鎮中心","h":"出發前用 Google Maps 查","m":"薄餅、咖喱","b":"以餐牌為準","r":"7 人建議先打電話","alt":[["Glóð（Hotel Valaskjálf）","薄餅、當日魚"],["住處自己煮","Egilsstaðir Bónus／Nettó 買材料"]]},
 {"id":"aldan","n":"Hotel Aldan 餐廳","a":"Norðurgata 2, Seyðisfjörður（藍色教堂附近）","h":"9 月午餐時間要先確認","m":"東部峽灣本地食材（餐牌以餐廳為準）","b":"價錢未查到，到時以餐牌為準","r":"7 人建議預先問：+354 472 1277／info@hotelaldan.is","alt":[["Seyðisfjörður 鎮上咖啡店","彩虹街一帶；9 月營業時間要確認"],["自備午餐","Egilsstaðir Bónus 預先買好"]]},
 {"id":"pakk","n":"Pakkhús","a":"Krosseyjarvegur 3, Höfn","h":"約 12:00–22:00","m":"挪威海螯蝦（langoustine）：烤蝦尾、龍蝦湯","b":"官方未列價錢（到場前可致電 +354 478-2280 查詢）","r":"每日 12:00–22:00；不接受訂位，建議提早到場排隊","alt":[["Hafnarbúðin","Ránarslóð 2；港口快餐店，龍蝦包較便宜"],["Kaffi Hornið","Hafnarbraut 42；木屋餐廳，龍蝦和漢堡"]]},
 {"id":"cvat","n":"Cafe Vatnajökull","a":"赫本往 Skaftafell 1 號公路沿途（位置以 Google Maps 為準）","h":"出發前用 Google Maps 查 9 月時間","m":"午餐輕食（以餐牌為準）","b":"以餐牌為準","r":"不用訂；12:00–13:00 食完去 13:40 報到","alt":[["Freysnes 油站餐廳","Skaftafell 以東約 5 km；湯、主菜，快"],["斯卡夫塔山遊客中心 Glacier Café","湯、三文治"]]},
 {"id":"gunna","n":"Hótel Jökulsárlón 酒店餐廳（Gunna á Leiti）","a":"Hótel Jökulsárlón（住處）","h":"晚餐時間要向酒店確認","m":"冰島本地菜（以餐牌為準）","b":"以餐牌為準","r":"7 人預先同酒店講","alt":[["住處附近","附近選擇好少，食酒店最方便"]]},
 {"id":"gunna","n":"Gunna á Leiti（Hótel Jökulsárlón 酒店餐廳）","a":"Hótel Jökulsárlón","h":"午餐時間要向酒店確認","m":"以餐牌為準","b":"以餐牌為準","r":"7 人預先同酒店講；13:45 要出發","alt":[["The Café（冰河湖）","冰河湖停車場；海鮮湯、三文治，最快"]]},
 {"id":"smidj","n":"Smiðjan Brugghús","a":"Sunnubraut 15, Vík","h":"以官網為準","m":"厚漢堡、黑啤醬豬肋骨、自家釀啤酒","b":"約 4,000–5,500 ISK／人","r":"訂位方式要確認；7 人 18:30 前去","alt":[["Suður Vík","Suðurvíkurvegur 1；每日 12:00–21:00，有薄餅；7 人建議預約"],["Halldórs Kaffi","Víkurbraut 28；每日 12:00–21:00"]]},
 {"id":"mias","n":"Mia's Country Grill","a":"斯科加爾瀑布 Skógafoss 停車場旁（餐車）","h":"約 12:00–16:00","m":"炸魚薯條","b":"約 3,000–3,500 ISK／人","r":"不用訂；室外座位","alt":[["Hótel Skógafoss Bistro","瀑布旁；非住客都可以吃"]]},
 {"id":"fridh","n":"Friðheimar 番茄溫室","a":"Reykholt（間歇泉 Geysir 以南約 20 分鐘）","h":"每日 12:00–16:00","m":"番茄湯任添配自家麵包、番茄啤酒","b":"約 3,000–4,500 ISK／人（網上舊資料湯約 2,600 ISK）","r":"一定要訂：+354 486 8894 或官網","alt":[["Geysir Center 餐廳","間歇泉對面；湯、漢堡，最方便"]]},
 {"id":"hlemd","n":"Hlemmur Mathöll 美食廣場","a":"Laugavegur 107, Reykjavík","h":"以官網為準","m":"約 10 個攤檔，各自選","b":"約 3,000–4,500 ISK／人","r":"不用訂","alt":[["Grandi Mathöll 美食廣場","Grandagarður 16；舊港口，有海鮮攤"]]},
 {"id":"messinn","n":"Messinn","a":"Lækjargata 6b, Reykjavík","h":"每日約 11:30–22:00（週末 12:00 起）","m":"北極紅點鮭煎鍋（Arctic char pan）、冰島魚肉薯蓉 plokkfiskur","b":"約 5,000–6,000 ISK／人","r":"7 人一定要訂：官網網上訂位或打電話；19:00–20:00 最多人","alt":[["Hlemmur Mathöll 美食廣場","Laugavegur 107"],["Sægreifinn","Geirsgata 8；龍蝦湯"]]},
 {"id":"braud","n":"Brauð & Co","a":"Frakkastígur 16, Reykjavík","h":"約 08:00 前後開","m":"肉桂卷、酸種麵包","b":"約 800–1,200 ISK／人","r":"不用訂","alt":[["Sandholt","Laugavegur 36；麵包店兼早餐"]]},
 {"id":"bbp","n":"Bæjarins Beztu Pylsur","a":"Tryggvagata 1, Reykjavík","h":"每日 09:00 開","m":"全配料羊肉熱狗（eina með öllu）","b":"約 800–1,000 ISK／人","r":"不用訂","alt":[["Sægreifinn","Geirsgata 8；龍蝦湯約 2,500–3,000 ISK"]]}],
/* 準備：出發前檢查 */
PRECHK:[
 ["旅遊保險","包醫療、行程取消、租車自負額"],
 ["駕駛執照","開車的人帶實體車牌；香港／澳洲車牌有英文就用得，租車公司要國際車牌（IDP）的話先申請"],
 ["Parka app","登記兩部車車牌，開月費"],
 ["離線地圖","Google Maps 下載冰島離線區域（要分幾塊下載）；山區和東部峽灣有路段沒有訊號"],
 ["112 Iceland app＋safetravel.is","裝 app（遇事可以一鍵傳送位置）；在 safetravel.is 登記行程"],
 ["eSIM／數據","出發前裝好、測試"],
 ["8 月尾再確認","冰河湖獨木舟（9/18 上午有沒有團）、冰川健行（9/18）的天氣取消安排"],
 ["溫泉用品","泳衣、快乾毛巾（Hvammsvík、Sky Lagoon 有得租，其他未必）"],
 ["轉插和充電","歐洲兩腳圓插（Type C／F，230V）；車用 USB 充電線"],
 ["預訂確認","截圖或離線儲存所有確認信"],["Hjá Góðu Fólki 營業時間","D2 午餐：季節性營業，出發前確認營業時間（未能確認星期一有冇開）"]],
/* 預算／訂位資料 */
BOOK:[
 ["景點和體驗（必須預約）",[
  ["Hvammsvík Hot Springs","D1 9/12 12:00 入場","hvammsvik.com","2–4 星期","12:00 入場先食 Stormur Bistro（門票包 Full access to Stormur Bistro），13:00 開始浸"],
  ["冰河湖 Jökulsárlón 獨木舟","D8 9/19 11:00（健行補做版改 09:00 早場）","Nonni Travel 頁面列出的冰河湖獨木舟團（預算用那個價）","1–2 個月","未預約；訂 9/19 11:00 班次（補做版要 09:00）；確認有團（列明 5–9 月）"],
  ["Troll 冰川健行＋攀冰（斯卡夫塔山）","D7 9/18 14:00 集合","troll.is/tour/skaftafell-ice-climbing-glacier-hike","1–2 個月","訂 9/18；天氣取消 Troll 會改期（改 9/19）或全數退款；後備：Sólheimajökull 攀冰（troll.is）"],
  ["Polar Hestar 騎馬","D4 9/15 14:00–16:00（全團，13:30 報到）","官網待確認","1–2 星期","訂 9/15 14:00 開始；要確認有位"],
  ["Silfra 浮潛","D11 9/22 12:00","Nonni Travel 頁面列出的 Silfra 浮潛團（現場集合，不含接送）","1–2 個月","訂 9/22 12:00；要填健康聲明、會游泳"],
  ["Sky Lagoon","D10 9/21 15:00","skylagoon.com","2–4 星期","選 15:00 時段（14:50 前到達報到）"],
  ["Mývatn Nature Baths（可選）","D4 9/15 20:00–21:45（如揀）","官網","1–2 星期","可選行程；9 月 22:00 關門、21:45 前上水；建議網上預約時段"]]],
 ["建議預約",[
  ]],
 ["餐廳訂位",[
  ["Messinn","D1、D11 晚餐（如揀 Messinn）","官網網上訂位或電話","1–2 星期","熱門 19:00–20:00"],
  ["Friðheimar 番茄溫室","D10 午餐 12:00（7 人，預留 80 分鐘）","+354 486 8894 或官網","2–4 星期","12:00–13:00 最多人；講明有人不吃番茄"],
  ["Hjá Góðu Fólki","D2 午餐","+354 892 5667","前幾日","7 人預先通知"],
  ["Hlaðan Veitingahús（Miðhraun 酒店）","D2 晚餐","訂房時一齊訂（info@lavaresort.is）","—",""],
  ["Settlement Center","D3 午餐","電話","前一兩日","通知 7 人"],
  ["Strikið","D3 晚餐（如出去吃）","官網","1 星期","入住後 19:30 或之後"],
  ["米湖酒店餐廳","D4 晚餐","—","訂房時一齊問","19:00 前後"],
  ["Hótel Jökulsárlón 酒店餐廳","D7 晚餐","訂房時一齊問","—","Troll 完團約 19:30 到酒店，20:00 晚餐"],
  ["不接受訂位","Pakkhús、Sægreifinn、Bæjarins Beztu、美食廣場","早一點去","—","Pakkhús：D6 約 20:00 晚餐"]]],
 ["其他要預先訂",[
  ["租車 2 部（Zero Car）","9/12 雷克雅維克市區取車、9/22 市區還車（18:00 前）","Zero Car（zerocar.is）","越早越好","保險要包 SCDW＋碎石 GP＋沙塵 SAAP；第二司機；7 人行李空間；停車繳費系統；比較報價要看包不包括每公里道路費"],
  ["住宿","全程","Airbnb／酒店","越早越好","冰河湖一帶要連住兩晚"],
  ["旅遊保險","出發前","—","訂機票後","包取消、醫療、租車自負額"],
  ["safetravel.is 行程登記","出發前","safetravel.is","出發前一星期","免費"],
  ["再確認：冰河湖獨木舟、冰川健行","2027 年 8 月尾","電郵或官網","—","確認有團、集合時間、天氣取消安排","2027-08-25"],
  ["Parka 月費＋登記車牌","取車後（9/12）","Parka app","—","兩部車都要登記；用完取消續訂","2027-09-12"],
  ["離線地圖＋112 Iceland app","出發前","Google Maps 離線區域、App Store／Google Play","出發前一星期","山區和東部峽灣有路段沒有訊號"],
  ["eSIM／數據","出發前","Síminn、Nova 或 eSIM 網站","出發前一星期",""]]]
],
/* 訂位資料欄位 */
BKINFO:{"9/13（D2）":{name:"Miðhraun - Lava Resort（Snæfellsnes）",addr:"網站未列地址，待確認",room:"4 房 apartment（已選）",checkin:"網站未列明，待確認",checkout:"網站未列明，待確認",contact:"網站未列明，請經 west.is 查",extra:"酒店餐廳 Hlaðan：早餐自助、晚餐餐牌；早餐另外收費（預算按自己解決）",policy:"待填",booking:"待填：訂單號、已付金額、付款日期"},"9/14（D3）":{name:"Old farm – Íslandsbærinn（Akureyri 附近）",addr:"待確認",room:"待填",checkin:"17:00 起",checkout:"12:00 前",contact:"待填",extra:"待確認：地址、房間、聯絡資料",policy:"Agoda 預訂，不可退款",booking:"Agoda 預訂；總價 HKD 6,475"},"9/20（D9）":{name:"Brún（Laugarás）",addr:"Austurbyggð 3, Laugarás",room:"待填",checkin:"待確認",checkout:"待確認",contact:"待填",extra:"晚餐住處自己煮",policy:"待填",booking:"待填：訂單號、已付金額、付款日期"}},
/* 住宿資料欄位 */
STAYINFO_FIELDS:[["name","名稱"],["addr","地址"],["room","房間"],["checkin","入住"],["checkout","退房"],["contact","聯絡"],["extra","其他安排"],["policy","取消／付款"],["booking","訂單資料"]],
/* 準備：行李清單 */
PACK:[
 ["證件和錢",[["護照","有效期要超過回程後 3 個月"],["實體駕駛執照","開車的人"],["信用卡","主司機名義（押金）＋一張後備卡；記得 PIN"],["旅遊保險單","電子版＋截圖"],["預訂確認","離線儲存"]]],
 ["衣服（洋蔥式）",[["排汗底層衫褲","美利奴羊毛最好，2–3 套"],["中層保暖","抓毛衫或輕羽絨"],["防風防水外套","有帽"],["防水褲","瀑布水花、下雨"],["防水行山鞋","高筒、硬底；冰川健行要用"],["羊毛襪","4 對或以上"],["冷帽、手套、頸巾","手套最好防水"],["日常衫褲","市區、晚餐"]]],
 ["溫泉",[["泳衣",""],["快乾毛巾","Hvammsvík、Sky Lagoon 有得租，其他未必"],["拖鞋",""],["防水袋","裝濕泳衣"],["護髮素","地熱水會令頭髮乾"]]],
 ["活動",[["太陽眼鏡和防曬","冰川反光好勁"],["Silfra 浮潛：厚底層衫褲和羊毛襪","著在乾衣入面"],["頭燈","夜晚行停車場"],["小背囊","冰川健行、行山用"]]],
 ["電子",[["歐洲兩腳插（Type C／F）","230V"],["尿袋",""],["車用 USB 充電線","兩部車各一條"],["相機和後備電池","冷天耗電快"]]],
 ["藥物和日用",[["個人藥物","放手提行李"],["暈浪藥","長途車程"],["潤唇膏、潤膚霜","天氣好乾"],["膠布、止痛藥",""]]],
 ["車上",[["保冷袋","每部車一個"],["水瓶","水喉水可以直接喝"],["零食",""],["垃圾袋、濕紙巾",""]]]]
};
/* 自駕路線途經點（Diamond Beach、Fáskrúðsfjörður）：用 PQ 停車場座標（唯一來源） */
(()=>{const D=window.DATA;D.VQ["Diamond Beach"]=D.PQ.diam;D.VQ["Fáskrúðsfjörður"]=D.PQ.fask})();
/* 景點導航（Q）：呢幾間餐廳嘅導航統一用 REST 嘅 q */
(()=>{const D=window.DATA;["hlad","lyst","frost","mias"].forEach(id=>{D.Q[id]=D.REST[id].q})})();
/* Reykjavík 市中心共用餐廳庫：H0、D0、D1 共用（改一次，三日一齊更新）；餐廳資料喺 REST（rvk 欄），次序喺 RVK */
(()=>{const D=window.DATA;
 /* 每日引用：預設全部共用；要某日唔顯示某間，喺 RVK_DAY 寫返想要嘅 id */
 D.RVK_DAY=D.RVK_DAY||{};
 /* 每日只配返有嘅餐：D1 午餐喺 Hvammsvík，唔用市中心餐廳 */
 const ML={"-5":["早餐","午餐","晚餐"],0:["早餐","午餐","晚餐"],1:["早餐","晚餐"]};
 D.RVK_ML=ML;
})();
