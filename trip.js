/* 行程資料：地點（pts）、地點短名（N）、每日車程（ROUTES）、每日行程（days）。改行程只需要改這個檔。 */
/* lk：固定時間嘅行（預約、航班、還車等），自動計時唔會郁，趕唔切就出提示。寫該行喺 plan 入面嘅原本時間；改咗該行時間要同時改 lk。冇 lk 嘅日子（或者改動過嘅行）照舊用關鍵字判斷 */
window.TRIP=(L=>{
const pts={lmlg:["Landmannalaugar（H1 起點，海拔約 600 米）",-19.0600,63.9893,"spot","r"],hrafn:["Hrafntinnusker（H2 最高點，約 1,100 米）",-19.1685,63.9336,"spot","r"],alft:["Álftavatn（H2 營地）",-19.228,63.857,"spot","r"],emst:["Emstrur（H3 營地）",-19.375,63.766,"spot","r"],thor:["Þórsmörk（H4 營地，海拔約 200 米）",-19.5300,63.6833,"spot","r"],
 kef:["KEF 機場",-22.62,63.98,"spot","b"], grotta:["Grótta 燈塔",-22.0222,64.1644,"opt","b"], bl:["藍湖",-22.45,63.88,"spot","r"],
 rvk:["雷克雅維克（D1・D10・D11）",-21.9,64.14,"stay","l"],
 ytri:["Ytri Tunga 海豹",-23.08,64.80,"spot","b"], budir:["布迪爾黑教堂",-23.38,64.82,"spot","l"],
 ingj:["Ingjaldshóll 教堂",-23.86,64.91,"spot","t"], kirk:["草帽山與瀑布",-23.3089,64.9416,"spot","t"],
 grund:["格倫達菲厄澤（D2）",-23.25,64.925,"stay","r"],
 borg:["博爾加內斯（午餐）",-21.92,64.54,"spot","r"], grab:["Grábrók 火山口",-21.53,64.77,"spot","r"], kolu:["巨人峽谷 Kolugljúfur",-20.5727,65.3351,"spot","t"], glaum:["Glaumbær 草皮屋",-19.50,65.61,"spot","t"], stykk:["Stykkishólmur 教堂",-22.73,65.075,"spot","t",1], hvit:["Hvítserkur 海蝕岩",-20.64,65.61,"opt"],
 hjal:["Hjalteyri（D3）",-18.22,65.85,"stay","l"], husa:["胡薩維克 賞鯨",-17.34,66.04,"spot","t"],
 goda:["眾神瀑布",-17.55,65.68,"spot","b",1],
 hver:["Hverir 地熱區",-16.80,65.63,"spot","r"],
 myv:["米湖（D4）",-16.92,65.645,"stay","b"], dett:["黛提瀑布",-16.38,65.81,"spot","r"], myvb:["米湖溫泉 Earth Lagoon",-16.8478,65.6307,"spot","l"], hallg:["哈爾格林姆大教堂",-21.9266,64.1417,"spot","r"], tjor:["Tjörnin 池塘",-21.9335,64.1464,"spot","r"],

 egil:["埃伊爾斯塔濟（D5）",-14.4,65.27,"stay","b"], fjad:["羽毛峽谷",-18.17,63.77,"spot","t"], viti:["Víti 火山口湖（Krafla）",-16.755,65.717,"spot","t"], rjuk:["Rjúkandi 瀑布",-15.0811,65.3344,"spot","t"], djst:["Djúpivogur",-14.2917,64.6567252,"spot","l"], seyd:["藍色教堂",-14.01,65.26,"spot","t",1],
 gufu:["Gufufoss 瀑布",-14.0575,65.2400,"spot",null,1], fask:["Fáskrúðsfjörður",-14.0,64.93,"spot","l"],
 egg:["Djúpivogur 蛋雕塑",-14.28,64.66,"spot","r"], hvaln:["Hvalnes 燈塔・Eystrahorn",-14.54,64.40,"spot","r"], petra:["Petra 石頭博物館",-13.88,64.84,"opt"], perlan:["Perlan 博物館",-21.919,64.129,"opt"], lavash:["Lava Show 熔岩秀",-21.951,64.157,"opt"], laugd:["Laugardalslaug 地熱泳池",-21.878,64.146,"opt"], nauth:["Nauthólsvík 地熱海灘",-21.931,64.122,"opt"], geosea:["GeoSea 海水溫泉",-17.330,66.054,"opt"], leir:["Leirhnjúkur 熔岩原",-16.793,65.715,"opt"], dimmu:["Dimmuborgir 熔岩迷宮",-16.913,65.591,"opt"], skutu:["Skútustaðagígar 假火山口",-17.036,65.571,"opt"],
 akur:["阿克雷里 Akureyri（D3）",-18.09,65.68,"stay","l"],
 midh:["Miðhraun（D2）",-22.667,64.861,"stay","b"],
 hofn:["赫本・小龍蝦（D6）",-15.21,64.25,"stay","t"],
 vest:["蝙蝠山（Vestrahorn）",-14.9686,64.2475,"spot","r"], jok:["冰河湖・鑽石沙灘",-16.2,64.05,"spot","t"],
 hjok:["Hótel Jökulsárlón（D7）",-16.074,64.122,"stay","b",1], skaf:["斯卡夫塔山 冰川攀冰",-16.97,64.02,"spot","t"],
 eld:["埃爾德熔岩原",-17.95,63.74,"spot","b"], klaus:["Kirkjubæjarklaustur",-18.06,63.79,"spot","t"],
 vik:["維克（D8）",-19.006,63.4186,"stay",null,0,"r"],
 reyn:["雷尼斯黑沙灘",-19.045,63.4044,"spot",null,0,"r"], dyr:["迪霍拉里",-19.1302,63.4025,"spot",null,0,"l"],
 solh:["Sólheimajökull 冰川",-19.33,63.55,"spot",null,1,"t"],
 skog:["斯科加爾瀑布",-19.5114,63.5321,"spot",null,0,"b"], skal:["Skálakot 騎馬",-19.7971,63.5718,"spot",null,1,"t"],
 selj:["水簾洞瀑布",-19.99,63.62,"spot",null,1,"t"],
 fjkaf:["Fjallakaffi（Möðrudalur）",-15.88,65.37,"spot","r"], self:["Brún（Laugarás，D9）",-20.493,64.123,"stay","b"], fridh:["Friðheimar 番茄農場",-20.4454,64.1780,"spot","r"],
 gull:["黃金瀑布",-20.12,64.33,"spot","r"],
 geys:["間歇泉",-20.30,64.31,"spot","t"], wreck:["Sólheimasandur 飛機殘骸",-19.3647,63.4591,"spot","r"], dc3:["Eyvindarholt DC-3 飛機殘骸",-19.9336202,63.6487968,"spot","r"], vikk:["Víkurkirkja 紅屋頂教堂",-19.0028366,63.4205562,"spot","l"], silf:["Silfra 浮潛",-21.12,64.26,"spot","t",1],
 costco:["Costco",-21.93,64.07,"spot","r",1], fuelk:["機場附近油站",-22.53,63.99,"spot","r"], skyl:["Sky Lagoon",-21.95,64.11,"spot",null,1], raufar:["Raufarhólshellir 熔岩隧道",-21.40,63.94,"spot","r"], hvera:["Hveragerði 小鎮",-21.19,64.00,"spot","r"],
 djup:["Djúpalónssandur 黑沙灘",-23.900,64.753,"spot",null,1], grjo:["Grjótagjá 溫泉洞",-16.8835,65.6262,"opt"], stud:["Stuðlagil 玄武岩峽谷",-15.31,65.16,"opt"], brynja:["Brynja 冰淇淋店",-18.0868539,65.6722718,"opt"],
 fjall:["Fjallsárlón 小冰河湖",-16.37,64.01,"spot","l"], hofsk:["Hofskirkja 草皮教堂",-16.70,63.90,"opt"], skool:["Skool Beans 校巴咖啡店",-18.9813,63.4203,"opt"], svart:["Svartifoss 黑瀑布",-16.975,64.028,"opt"], stjo:["Stjórnarfoss 瀑布",-18.05,63.80,"opt"], hvamm:["Hvammsvík 溫泉",-21.53,64.36,"spot","r"], hverf:["Hverfjall 火山口",-16.87,65.605,"opt"], geosea:["GeoSea 海水溫泉",-17.335,66.056,"spot","r"], thingv:["Þingvellir 國家公園",-21.13,64.256,"spot","t"], almg:["大裂谷 Almannagjá",-21.126,64.259,"opt"], oxar:["Öxarárfoss 瀑布",-21.118,64.266,"opt"]
};
const N={dc3:"DC-3 殘骸",skyl:"Sky Lagoon",borg:"博爾加內斯",hver:"Hverir 地熱區",rvk:"雷克雅維克",seyd:"藍色教堂",hjok:"冰河湖",skal:"Skálakot 馬場",solh:"Sólheimajökull 冰川",vik:"維克",skaf:"斯卡夫塔山",husa:"胡薩維克",hofn:"赫本",jok:"冰河湖",silf:"Silfra"};
const ROUTES={
  "d1":[L("kef","rvk",45,{ride:"Flybus 機場巴士",c:1}),L("rvk","hvamm",50,{c:1}),L("hvamm","rvk",50,{c:1})],
  "d2":[L("rvk","ytri",115,{c:1,via:["Hvalfjörður 隧道","博爾加內斯"]}),L("ytri","budir",45,{c:1,via:["Hjá Góðu Fólki（午餐）"]}),L("budir","ingj",40,{c:1}),L("ingj","kirk",30,{dy:-16,c:1}),L("kirk","midh",45,{c:1,via:["54、56 號公路"]})],
  "d3":[L("midh","borg",60,{c:1,via:["54 號公路"]}),L("borg","kolu",115,{c:1}),L("kolu","akur",160,{c:1})],
  "d4":[L("akur","goda",35,{c:1}),L("goda","myv",40,{c:1})],
  "d4.view.opts.myvatn":[L("akur","goda",35,{c:1}),L("goda","grjo",35,{c:1}),L("grjo","myv",5,{c:1})],
  "d5":[L("myv","dett",45,{c:1}),L("dett","fjkaf",50,{c:1}),L("fjkaf","egil",80,{c:1})],
  "d6":[L("egil","seyd",30,{c:1}),L("seyd","egil",30,{c:1}),L("egil","djst",135,{c:1,via:["Fáskrúðsfjörður"]}),L("djst","vest",95,{c:1}),L("vest","hofn",20,{c:1})],
  "d7.v.redo":[L("hofn","jok",70,{c:1}),L("jok","hjok",15,{c:1})],
  "d7":[L("hofn","skaf",110,{c:1}),L("skaf","hjok",70,{c:1})],
  "d7.v.ok":[L("hofn","jok",70,{c:1}),L("jok","skaf",50,{c:1}),L("skaf","hjok",60,{c:1})],
  "d8.v.redo":[L("hjok","skaf",60,{c:1}),L("skaf","vik",120,{c:1})],
  "d8":[L("hjok","jok",10,{c:1}),L("jok","fjall",10,{c:1,via:["Diamond Beach"]}),L("fjall","fjad",100,{c:1}),L("fjad","vik",55,{c:1})],
  "d8.view.opts.nofloat":[L("hjok","fjall",20,{c:1}),L("fjall","skaf",40,{c:1}),L("skaf","fjad",70,{c:1}),L("fjad","vik",60,{c:1})],
  "d8.v.ok":[L("hjok","fjall",20,{c:1}),L("fjall","skaf",40,{c:1}),L("skaf","fjad",70,{c:1}),L("fjad","vik",60,{c:1})],
  "d9":[L("vik","reyn",15,{c:1}),L("reyn","skog",30,{c:1}),L("skog","selj",30,{c:1}),L("selj","dc3",10,{c:1}),L("dc3","self",85,{c:1})],
  "d10.view.opts.nosilfra":[L("self","gull",40,{c:1}),L("gull","geys",10),L("geys","fridh",20,{c:1}),L("fridh","thingv",50,{dx:8,dy:8,c:1}),L("thingv","rvk",50,{dx:-4,dy:-8,c:1})],
  "d10":[L("self","gull",30,{c:1}),L("gull","geys",10),L("geys","fridh",20,{c:1}),L("fridh","rvk",80,{c:1,via:["Selfoss","Hellisheiði"]}),L("rvk","skyl",15,{c:1}),L("skyl","rvk",15,{c:1})],
  "d11s":[L("rvk","silf",50,{c:1}),L("silf","rvk",50,{c:1,via:["入油","市區還車"]})],
  "d11.view.opts.lava":[L("rvk","raufar",30,{c:1}),L("raufar","hvera",15,{c:1}),L("hvera","rvk",40,{c:1}),L("rvk","skyl",10,{c:1}),L("skyl","rvk",10,{c:1})],
  "d11":[L("rvk","skyl",10,{c:1}),L("skyl","rvk",10,{c:1})],
  "d12":[L("rvk","kef",45,{c:1})]
};
const days=[
 {d:0,dt:1,theme:"市中心散步・雷克雅維克",only:"只限Dorcas 和 Tebe・無車",wx:"泳池下雨照浸；市區散步下雨就改去國家博物館或者咖啡店。",date:"9/11（六）",stay:"雷克雅維克（自行預訂）",legs:[],summary:"市中心 City Walk（教堂 → 彩虹街 → Laugavegur → 咖啡 → Harpa → Sun Voyager）→（可選）Sundhöllin 泳池 → 書店酒吧",opt:[{id:"zhu0",t:"晚餐可選：朱老闆中菜館",add:"約 1 小時",d:"華人老闆中菜館；營業時間同訂位出發前核實。<a href='https://maps.app.goo.gl/3bMcjyP71gDwTtPJ8' target='_blank' rel='noopener'>Google Map ↗</a>"},{id:"fine0",t:"晚餐可選：Fine Restaurant 飯（川菜）",add:"約 1 小時",d:"Rauðarárstígur 33，近 Hlemmur；中國老闆同廚師，自家包餃子、手拉麵，推介牛肉麵、辣子雞、水煮魚。網上時間：每日 11:00 起，星期日至四到 21:00，星期五、六到 22:00（出發前核實）。<a href='https://www.google.com/maps/search/?api=1&query=Fine+Restaurant+Rau%C3%B0ar%C3%A1rst%C3%ADgur+33+Reykjav%C3%ADk' target='_blank' rel='noopener'>Google Map ↗</a>"},{id:"sund0",t:"Sundhöllin 市中心泳池（可選）",add:"約 2 小時",d:"地熱熱水池（星期六 08:00–22:00）；連換衫、沖身、浸和休息約 2 小時。",ins:{anchor:/^Hús máls og menningar/,before:true,at:"19:15–21:15",shift:0,row:"Sundhöllin 市中心泳池（可選）：地熱熱水池（星期六 08:00–22:00；連換衫、沖身、浸和休息約 2 小時）"}}],
  plan:[["10:00–14:15", "市中心 City Walk（全程約 3 公里，先上山到教堂，之後一路落斜去海邊）"], ["", "哈爾格林姆大教堂登塔（塔票即日在教堂商店買）"], ["", "彩虹街 Rainbow Street（Skólavörðustígur 落山）"], ["", "BabooTea 珍珠奶茶（Skólavörðustígur 6）"], ["", "Laugavegur 逛街"], ["", "Reykjavik Roasters 咖啡站（Kárastígur 1；叫 flat white，或者手沖 V60 試自家烘焙單品豆；後備 Mokka Kaffi，1958 年開業，鬆餅配果醬忌廉＋熱朱古力；星期六營業時間出發前核實）"], ["", "Harpa 音樂廳（免費入去行）"], ["", "Sun Voyager 太陽航海者雕塑（由 Harpa 沿海邊行約 10 分鐘）"], ["14:15–17:30", "回住處休息／自由活動"], ["17:45–19:00", "晚餐：市中心", "m"], ["21:30", "Hús máls og menningar 書店酒吧", "c"]],notes:[["沒有車：Strætó 巴士（Klappið app）或的士"], ["City Card（24 小時 6,100 ISK）不划算，除非一日也去兩間博物館"], ["藍湖、Sky Lagoon、賞鯨、騎馬其他日已有；9 月沒有海鸚"]],recT:"",recHint:"",rec:[]},
 {d:1,lk:["08:00","12:00–15:15"],theme:"抵達・峽灣溫泉",wx:"Hvammsvík 下雨照浸；大風取車後慢慢開，Hvalfjörður 峽灣沿岸風大；Flybus 班次上 re.is 看；市區下雨改室內：Perlan、國家博物館。",date:"9/12（日）",stay:"雷克雅維克",legs:ROUTES["d1"],
  plan:[["08:00","大隊下機 KEF；過關、取行李","c"],["08:30","早餐：去 Grái Kötturinn 灰貓餐廳（Hverfisgata 16）","m"],["09:00","大隊坐 Flybus 去雷克雅維克 BSÍ 巴士站（約 45 分鐘；班次上 re.is 查）","c"],["10:00–10:45","Zero Car 市區取車（Reykjavík City office，Fiskislóð 22）","c"],["10:45","開車去 Hvammsvík Hot Springs（導航約 50 分鐘，經 1 號公路轉 47 號公路入 Hvalfjörður）；行李同貴重物品不要放在車內顯眼位置","c"],["12:00–15:15","Hvammsvík Hot Springs 溫泉＋午餐：Stormur Bistro（預約 12:00 入場，門票包 Full access to Stormur Bistro；食完午餐先浸）","c"],["15:15","開車返雷克雅維克（導航約 50 分鐘）","c"],["16:15–17:00","到雷克雅維克住處 check-in、休息","c"],["19:30","晚餐（可選） ▾","m"]],
  opt:[{id:"bonus1",t:"超市補給：Bónus／Krónan（可選）",add:"約 30 分鐘",d:"住處前順路買幾日早餐、零食同飲品；星期日營業時間出發前確認。",ins:{anchor:/^到雷克雅維克住處/,before:true,at:"16:15–17:00",shift:45,row:"超市補給：Bónus／Krónan（可選；星期日營業時間要確認）"}}],
  notes:[]},
 {d:2,theme:"斯奈山半島",opt:[{id:"arn2",t:"Arnarstapi 至 Hellnar 海岸步道",add:"約 30–60 分鐘",d:"Snæfellsnes 南岸，海蝕拱門和玄武岩海岸；可以只行 Arnarstapi 一段。資料由 AI 整理，未核實：出發前再查開放時間、路況和收費。"},{id:"djup2",k:"djup",t:"Djúpalónssandur 黑石灘",add:"約 30–40 分鐘",d:"半島西端的黑石灘，有舊船難殘骸；時間夠先去。資料由 AI 整理，未核實：出發前再查開放時間、路況和收費。"}],wx:"黃色風警告：54 號公路沿海風大，開車門駕駛實；Ytri Tunga、布迪爾停短一點。",date:"9/13（一）",stay:"Miðhraun - Lava Resort",arrive:"19:30",legs:ROUTES["d2"],
  plan:[["07:45–08:30","早餐：住處自己解決（用 D1 預先買好的材料）","m"],["09:30","退房出發，經 Hvalfjörður 海底隧道，沿 1 號轉 54 號公路進入斯奈山半島｜AI 建議提早 30 分鐘：09:30 退房出發（原本 10:00）。預估 11:20 潮退，需要在潮退一小時以內（約 11:20–12:20）到 Ytri Tunga；連路上停留約 2 小時 25 分鐘，09:30 出發，約 11:55 到，仍然喺潮退後一小時內；出發前查潮汐表再決定","c"],["11:55–12:45","Ytri Tunga 海豹沙灘（Reykjavík 開過嚟導航約 1 小時 55 分鐘；預估 11:20 潮退 low tide，之後一個小時內都還合適）"],["13:10–14:25","午餐：Hjá Góðu Fólki（Ytri Tunga 開過去導航約 15 分鐘；7 人預留 1 小時 15 分鐘）","m"],["15:05–15:35","布迪爾黑教堂：影座落在金黃秋季苔原和黑色熔岩原之間的木教堂（午餐地方開過去導航約 30 分鐘；主要影相，停 30 分鐘）"],["16:25–16:55","因亞爾茲霍爾教堂 Ingjaldshólskirkja（布迪爾開過去導航約 40 分鐘，直接行 54 號公路過 Fróðárheiði；停 30 分鐘）"],["17:35–18:35","草帽山與瀑布（導航約 30 分鐘）"],["19:30","入住 Miðhraun - Lava Resort（4 房 apartment；草帽山開過嚟導航約 45 分鐘）","c"],["20:15","晚餐：Hlaðan Veitingahús（酒店餐廳）","m"]]},
 {d:3,theme:"北上・巨人峽谷",wx:"Holtavörðuheiði 山口可能下雪或大風，出發前看 umferdin.is；下雨就不去 Kolugljúfur，改去 Akureyri 泳池。",date:"9/14（二）",stay:"Old farm – Íslandsbærinn（Akureyri 附近）",arrive:"17:30",legs:ROUTES["d3"],
  plan:[["07:00","T&D出發去 Stykkishólmur（約 45 分鐘；唔追日出；前一晚先執好行李）","y"],["07:45–08:05","Súgandisey 燈塔小山","y"],["08:05–08:20","Stykkishólmur 教堂（外觀）","y"],["08:20","T&D返酒店（約 45 分鐘）","y"],["08:40–09:20","早餐：酒店自己解決","m"],["09:05–09:35","T&D約 09:05 返到住處：短暫休息或小睡 20–30 分鐘","y"],
   ["10:00","退房出發⟦#0⟧","c"],["11:00–12:00","午餐：Settlement Center 移民中心（博爾加內斯；開門時間出發前確認）","m"],["13:55–14:40","巨人峽谷 Kolugljúfur"],["17:30","入住 Old farm – Íslandsbærinn（Akureyri 附近，17:00 起）","c"],["19:00","晚餐：市區吃或者自己煮","m"]],
  opt:[{id:"brynja3",k:"brynja",t:"甜品：Brynja 冰淇淋店（可選）",add:"約 20–30 分鐘",d:"Akureyri 老字號雪糕店（Aðalstræti 3），軟雪糕用牛奶做，比較清；招牌係雲呢拿軟雪糕＋朱古力脆皮，有純素椰子味。網上時間：星期一至五 14:00–23:00，星期六、日 12:00–23:00（出發前核實）。<a href='https://www.google.com/maps/search/?api=1&query=Brynja+A%C3%B0alstr%C3%A6ti+3+Akureyri' target='_blank' rel='noopener'>Google Map ↗</a>"},{id:"bonus3",t:"Bónus 補給（Borgarnes）",add:"+約 45 分鐘",d:"Borgarnes Bónus（Google Maps：每日 09:00–20:00）買兩日食材和零食；Akureyri 都有 Bónus，可以去到先買。",ins:{anchor:/^午餐：Settlement Center/,before:true,at:"11:00–11:45",shift:45,row:"超市補給：Bónus（Borgarnes；可選）買兩日食材和零食"}},{id:"hvit3",k:"hvit",t:"Hvítserkur 海蝕柱（後備）",add:"來回約 1.5 小時（碎石路）",d:"形似犀牛飲水的海蝕柱；D3 已經長途，只在時間有餘時考慮。資料由 AI 整理，未核實：出發前再查開放時間、路況和收費。"},{id:"early3",sun:1,dt:1,early:1,lab:"早起",k:"stykk",t:"早起行程：Stykkishólmur 燈塔＋教堂（07:00–09:05；唔追日出）"}]},
 {d:4,theme:"眾神瀑布與米湖",wx:"天氣差 Goðafoss 照去；騎馬天氣差會改期或取消，出發前問 Polar Hestar。",date:"9/15（三）",stay:"米湖 Mývatn（待訂）",arrive:"18:00",legs:ROUTES["d4"],
  opt:[{id:"myvb4",k:"myvb",t:"Mývatn Nature Baths 地熱溫泉（晚上）",add:"約 1 小時 45 分鐘",d:"晚飯後去浸，住處開車約 5 分鐘；9 月天黑，運氣好可能見到北極光。9 月開放時間 12:00–22:00（官網；而家叫 Earth Lagoon Mývatn），21:45 前要上水；要預約時段，出發前再核實時間。",ins:{anchor:/^晚餐：酒店餐廳/,at:"20:00–21:45",shift:0,row:"Mývatn Nature Baths 地熱溫泉（晚上；22:00 關門，要預約時段）"}}],
  plan:[["10:00","退房（Old farm）出發去 Akureyri 市區（唔食早餐）","c"],["10:15–11:15","Akureyri 散步（教堂階梯、Hearts of Akureyri、Strandgata 海濱街、植物公園 Lystigarðurinn）",""],["11:15–12:30","早午餐：Café Lyst（LYST，植物公園內）","m"],["12:45","開去 Polar Hestar 騎馬（約 30 分鐘）","c"],["13:30–16:00","Polar Hestar 騎馬（13:30 到 Grýtubakki II 農場集合，即出發前 30 分鐘；14:00–16:00 騎馬 2 小時，要預訂）","c"],["16:10","開去 Goðafoss 眾神瀑布（約 30 分鐘）","c"],["16:40–17:10","Goðafoss 眾神瀑布",""],["17:20","開去米湖區（約 40 分鐘）","c"],["18:00","到米湖住處、入住（日落約 19:30）","c"],["19:00","晚餐：酒店餐廳","m"]],
  notes:[["全團去騎馬（Polar Hestar 14:00–16:00，13:30 報到），騎馬要預先訂",1],["⚠ 隧道費：如果經 Vaðlaheiðargöng 隧道（1 號公路，Akureyri 以東；冰島唯一收費隧道），冇收費亭，要喺過隧道前後 24 小時內上 tunnel.is 用車牌網上付款；唔付租車公司會追收另加手續費。唔想付可以行 84 號公路 Víkurskarð 舊山路（免費，較遠）",1]]},
 {d:5,theme:"黛提瀑布與荒原",wx:"Möðrudalsöræfi 高原可能大風雪，出發前看 umferdin.is；Dettifoss 862 號路況同樣出發前睇。",date:"9/16（四）",stay:"埃伊爾斯塔濟 Egilsstaðir",arrive:"17:00",legs:ROUTES["d5"],
  plan:[["10:30","退房出發","c"],["11:00–12:00","開去 Dettifoss 黛提瀑布（約 1 小時）","c"],["12:00–13:00","Dettifoss 黛提瀑布",""],["13:00–14:00","開去 Fjallakaffi（Möðrudalur 農場，約 1 小時）","c"],["14:00–15:30","午餐：Fjallakaffi（Möðrudalur 農場）","m"],["15:30–17:00","開去 Egilsstaðir 埃伊爾斯塔濟（約 1 小時 30 分鐘）","c"],["17:00","到 Egilsstaðir 埃伊爾斯塔濟，直接入住","c"],["20:00","晚餐：待定","m"]],
  notes:[["車程係估計，出發前用 Google Maps 再確認",1]],
  opt:[{id:"stud5t",k:"stud",dt:1,t:"Stuðlagil 玄武岩峽谷（西岸 Grund 觀景台；Fjallakaffi 午餐後順路）",add:"停留 60 分鐘；全日多約 2 小時 35 分鐘",d:"Fjallakaffi 之後經 1 號公路轉 923 號公路（Jökuldalsvegur，約 19 公里碎石路，一般車可行）去 Grund 農場停車場，有洗手間，平路行上觀景台望玄武岩柱峽谷；再經 923 號公路返 1 號公路去 Egilsstaðir。導航時間：Fjallakaffi → Grund 約 1 小時 10 分鐘；Grund → Egilsstaðir 約 1 小時 5 分鐘（估計，出發前用 Google Maps 再確認）。",leg:{a:"fjkaf",b:"egil",to:"stud",m1:70,m2:65,via1:["923"]},ins:{anchor:/^開去 Egilsstaðir/,replace:true,shift:155,rows:[["15:30–17:05","開去 Stuðlagil 西岸 Grund 觀景台（經 1 號公路轉 923 號公路；導航約 1 小時 10 分鐘，最後約 19 公里碎石路）","c"],["17:05–18:05","Stuðlagil 玄武岩峽谷（西岸 Grund 觀景台；可選）","pk"],["18:05–19:35","開去 Egilsstaðir 埃伊爾斯塔濟（經 923 號公路返 1 號公路；導航約 1 小時 5 分鐘）","c"]]}},{id:"stud5",nodt:1,k:"stud",t:"Stuðlagil 玄武岩峽谷",add:"由 Egilsstaðir 來回約 2–2.5 小時",d:"玄武岩柱峽谷；可以 17:50 到 Egilsstaðir 之後去，日落約 19:20 前回程。資料由 AI 整理，未核實：出發前再查開放時間、路況和收費。"}]},
 {d:6,theme:"東部峽灣",noEat:["午餐","晚餐"],wx:"天氣差就不要翻 Fjarðarheiði 山口入 Seyðisfjörður；大風開車門要駕駛實。",date:"9/17（五）",stay:"赫本 Höfn",arrive:"19:30",legs:ROUTES["d6"],
  plan:[["09:00–09:45","早餐：Egilsstaðir 住處自理","m"],["10:00","退房出發，前往 Seyðisfjörður 塞濟斯菲厄澤（93 號公路翻越 Fjarðarheiði 山口，導航約 30 分鐘；出發前確認天氣及路況）｜AI 建議提早 1 小時：10:00 退房出發（原本 11:00），13:00 南下（原本 14:00）。南下車程約 4–4.5 小時，咁樣 7 人午餐仍然有 1 小時 15 分鐘，又夠時間停 Vestrahorn 影相","c"],["10:50–11:35","Blue Church 藍色教堂 Seyðisfjarðarkirkja＋Rainbow Street 彩虹街（教堂外觀隨時可看；內部星期一至五 13:00–16:00 先開）",""],["11:40–12:55","午餐：Hotel Aldan 餐廳（Seyðisfjörður；11:40 前開唔開門要先確認）","m"],["13:00","南下 Vestrahorn 蝙蝠山（經 Egilsstaðir、Fáskrúðsfjörður 沿 1 號公路，約 4–4.5 小時）","c"],["17:15–18:15","Vestrahorn 蝙蝠山、Stokksnes 黑沙灘（入場先在 Viking Café 繳費）",""],["18:15","開去赫本 Höfn（約 20 分鐘）","c"],["18:35","赫本 Höfn 港口",""],["19:30","赫本 Höfn 入住","c"],["20:00","晚餐：Pakkhús（赫本）","m"]],
  notes:[["跟 J&J 行程：10:00 退房即刻出發",1],["去赫本行 1 號公路沿海，不要跟導航行 939 號 Öxi 碎石路"]],
  opt:[{id:"osland6",sp:"osland",sun:1,nobtn:1,lab:"日落",t:"日落：Ósland 小山（Höfn 赫本港口出口，開車 3 分鐘；日落約 19:25）",add:"約 35 分鐘",d:"赫本港口出口嘅小山，望港口同冰川；日落時間出發前用 vedur.is 核實。",ins:{anchor:/^赫本 Höfn 入住/,before:true,at:"19:00–19:35",shift:10,row:"日落：Ósland 小山（Höfn 赫本港口出口，開車 3 分鐘；日落約 19:25）"}},{id:"bonus5",t:"Bónus 補給（Egilsstaðir，D6 晚餐／D7 早餐）",add:"約 15 分鐘",d:"經 Egilsstaðir 南下時順路買 D6 晚餐、D7 早餐及零食；Google Maps：每日 10:00–20:00。<a href='https://www.google.com/maps/search/?api=1&query=Bonus+Egilsstadir+Iceland' target='_blank' rel='noopener'>Google Map ↗</a>",ins:{anchor:/^午餐：Hotel Aldan/,gap:40,dur:15,shift:15,row:"超市補給：Bónus（Egilsstaðir，買 D6 晚餐、D7 早餐及零食）"}},{id:"netto6",t:"Nettó 超市（Höfn 港口附近）",add:"約 30 分鐘",d:"買 D7 早餐和零食；Höfn 未確認有 Bónus，所以用 Nettó；Google Maps：每日 08:00–20:00。<a href='https://www.google.com/maps/search/?api=1&query=Netto+Hofn+Iceland' target='_blank' rel='noopener'>Google Map ↗</a>",ins:{anchor:/^赫本 Höfn 入住/,gap:5,dur:25,shift:30,row:"超市補給：Nettó（Höfn 港口附近）"}}]},
 {d:7,lk:["14:00–18:00"],theme:"冰川攀冰",wx:"大風或者下雨：冰川健行取消，改去 9/19 14:00 補做（見 9/19）；鑽石沙灘大浪不要行近海邊。",date:"9/18（六）",stay:"Hótel Jökulsárlón",arrive:"19:30",legs:ROUTES["d7"],
  plan:[["09:00–09:45","早餐：赫本住處自理","m"],["10:00","退房出發去斯卡夫塔山 Troll 基地（約 1 小時 45 分鐘–2 小時）｜AI 建議提早到 10:00 出發：原本 11:00 先出發，實際車程要 1 小時 45 分鐘–2 小時，會冇時間食午餐、趕唔切 14:00 集合","c"],["12:00–13:00","午餐：待定","m"],["14:00–18:00","Troll 冰川健行＋攀冰（14:00 Troll Expeditions Skaftafell 集合，遲到不保留位、不退款；4 小時，冰上約 3 小時；帶小吃和水，完團有咖啡和朱古力）","c"],["18:00","開去 Hótel Jökulsárlón（約 1 小時）","c"],["19:30","到 Hótel Jökulsárlón 入住","c"],["20:00","晚餐：酒店餐廳","m"]],
  opt:[{id:"dusk7",sp:"diam",sun:1,dt:1,lab:"日落",t:"Diamond Beach 鑽石沙灘（19:05–19:35）",add:"約 30 分鐘",d:"Jökulsárlón 冰河湖對面嘅黑沙灘，冰塊喺沙灘上；日落約 19:35（出發前用 vedur.is 核實）。健行完去酒店途中順路。",ins:{anchor:/^到 Hótel Jökulsárlón/,before:true,at:"19:05–19:35",shift:30,row:"Diamond Beach 鑽石沙灘（日落約 19:35）"}}],
  notes:[["Troll 14:00 集合；遲到不保留位、不退款",1],["健行取消：9/19 14:00 補做（見 9/19）",1]]},

 {d:8,lk:["11:00–13:00"],opt:[{id:"mula8",t:"Múlagljúfur 峽谷・Hangandifoss 秘境瀑布",add:"來回約 2.5–3 小時",d:"Fjallsárlón 以西約 10 分鐘車程，1 號公路轉入碎石路去停車場；沿峽谷邊上山，盡頭望 Hangandifoss 同峽谷。路窄、有斜坡同懸崖邊，著登山鞋。⚠ D8 已排滿，加入要刪走其他站（例如羽毛峽谷），否則會日落後揸車。資料由 AI 整理，未核實：出發前再查路況。<a href='https://www.google.com/maps/search/?api=1&query=M%C3%BAlaglj%C3%BAfur+Canyon+Iceland' target='_blank' rel='noopener'>Google Map ↗</a>"}],theme:"冰河與鑽石沙灘",wx:"Svartifoss 步道濕滑，著防滑鞋；Mýrdalssandur 沙原小心側風。",date:"9/19（日）",stay:"Vík（Vík Apartments／Hotel Vík í Mýrdal）",arrive:"19:20",legs:ROUTES["d8"],
  plan:[["09:30–10:15","早餐＋收拾行李（Hótel Jökulsárlón）","m"],["10:30","退房，前往冰河湖獨木舟集合（約 10 分鐘）","c"],["11:00–13:00","冰河湖獨木舟（11:00 開始；未預約，要預約；連換裝及講解約 2 小時）",""],["13:05–13:35","Diamond Beach 鑽石沙灘（冰河湖對面，行過去或者開車 2 分鐘）",""],["13:35","開去 Fjallsárlón 小冰河湖（向西，導航約 10 分鐘）","c"],["13:50–14:50","午餐：Frost 餐廳（Fjallsárlón 湖邊）","m"],["14:50–15:35","Fjallsárlón 小冰河湖湖邊（唔做冰浮）",""],["15:35","開去 Fjaðrárgljúfur 羽毛峽谷（導航約 1 小時 40 分鐘，經 Skaftafell、Kirkjubæjarklaustur）","c"],["17:30–18:10","Fjaðrárgljúfur 羽毛峽谷（行峽谷上方步道到觀景台）",""],["18:10","出發去 Vík 維克（導航約 55 分鐘）","c"],["19:20","到 Vík、入住（Vík Apartments／Hotel Vík í Mýrdal；日落約 19:35 前到）","c"],["19:45","晚餐：待定","m"]],
  notes:[["9/18 健行順利：獨木舟 → Diamond Beach → Fjallsárlón（Frost 午餐＋湖邊，唔做冰浮）→ Fjaðrárgljúfur → Vík",1],["9/18 健行取消：改 redo 版本，14:00 補做 Troll（會日落後揸車去 Vík，要改住宿）",1]],
  v:{ok:{tag:"健行順利版",arrive:"19:20",legs:ROUTES["d8"],plan:[["09:30–10:15","早餐＋收拾行李（Hótel Jökulsárlón）","m"],["10:30","退房，前往冰河湖獨木舟集合（約 10 分鐘）","c"],["11:00–13:00","冰河湖獨木舟（11:00 開始；未預約，要預約；連換裝及講解約 2 小時）",""],["13:05–13:35","Diamond Beach 鑽石沙灘（冰河湖對面，行過去或者開車 2 分鐘）",""],["13:35","開去 Fjallsárlón 小冰河湖（向西，導航約 10 分鐘）","c"],["13:50–14:50","午餐：Frost 餐廳（Fjallsárlón 湖邊）","m"],["14:50–15:35","Fjallsárlón 小冰河湖湖邊（唔做冰浮）",""],["15:35","開去 Fjaðrárgljúfur 羽毛峽谷（導航約 1 小時 40 分鐘，經 Skaftafell、Kirkjubæjarklaustur）","c"],["17:30–18:10","Fjaðrárgljúfur 羽毛峽谷（行峽谷上方步道到觀景台）",""],["18:10","出發去 Vík 維克（導航約 55 分鐘）","c"],["19:20","到 Vík、入住（Vík Apartments／Hotel Vík í Mýrdal；日落約 19:35 前到）","c"],["19:45","晚餐：待定","m"]]},
   redo:{tag:"健行補做版",arrive:"19:55",legs:ROUTES["d8.v.redo"],plan:[["07:45–08:30","早餐＋收拾行李（Hótel Jökulsárlón）","m"],["08:30","退房，前往冰河湖獨木舟集合（約 10 分鐘）","c"],["09:00–11:00","冰河湖獨木舟（補做版另訂早場 09:00；未預約，要預約）｜AI 建議補做版另訂早場獨木舟：原本 11:00 場 13:00 先完，再開去斯卡夫塔山約 1 小時 10 分鐘，約 14:10 先到，趕唔切 Troll 14:00 集合；改 09:00 場就趕得切",""],["11:10–12:10","午餐：Hótel Jökulsárlón 酒店餐廳 Gunna á Leiti","m"],["12:20","開去斯卡夫塔山 Troll 基地（約 1 小時 10 分鐘；13:30 前到）","c"],["14:00–18:00","補做 Troll 冰川健行＋攀冰（14:00 集合；4 小時）",""],["18:00","開去 Vík 維克（約 1 小時 55 分鐘）","c"],["19:55","到 Vík、入住（日落約 19:35，已經日落後揸車，要改住宿或安排）","c"]],
     notes:[["⚠ 補做版會日落後揸車去 Vík，建議改住 Jökulsárlón 或斯卡夫塔山附近一晚",1],["Troll 14:00 集合前要到，12:20 出發",1],["補做版：獨木舟要另外改訂 09:00 早場（11:00 場趕唔切 13:40 Troll 報到）",1]]}}}, {d:9,theme:"南岸瀑布與黑沙灘",wx:"黑沙灘有黃色或紅色警告就不要到沙灘。",date:"9/20（一）",stay:"Brún（Austurbyggð 3, Laugarás）",arrive:"16:35",legs:ROUTES["d9"],
  plan:[["08:30–09:10","早餐：Vík 住處自理","m"],["09:15","退房出發，前往 Reynisfjara 雷尼斯黑沙灘（約 15 分鐘）","c"],["09:30–10:15","Reynisfjara 雷尼斯黑沙灘（先看 safetravel.is）","c"],["10:15","開去 Skógar（約 30 分鐘）","c"],["10:45–12:00","Skógafoss 斯科加爾瀑布＋瀑布頂（行 500 幾級樓梯上頂；河步道行一段就折返）",""],["12:00–13:00","午餐：Mia's Country Grill（Skógar）","m"],["13:00","開去 Seljalandsfoss（約 30 分鐘）","c"],["13:30–14:30","Seljalandsfoss 水簾洞瀑布＋Gljúfrabúi 隱藏瀑布（可以行到瀑布後面，著防水衫褲）",""],["14:30","開去 Eyvindarholt DC-3 飛機殘骸（約 10 分鐘）","c"],["14:40–15:10","DC-3 飛機殘骸（Eyvindarholt；停車場行幾分鐘，打卡）",""],["15:10","開去 Brún（Laugarás，約 1 小時 25 分鐘）","c"],["16:35","到 Brún（Austurbyggð 3, Laugarás）、入住","c"],["19:00","晚餐：住處自己煮","m"]],
  notes:[],
  opt:[{id:"loft9",t:"Loftsalahellir 洞穴",add:"約 30 分鐘",d:"Dyrhólaey 附近（218 號公路旁），停車後行上山坡約 5–10 分鐘入洞，由洞口望海同 Reynisfjara 方向；舊時當地人開會嘅地方。可以同 Dyrhólaey 一齊去。資料由 AI 整理，未核實：出發前再查路況。<a href='https://www.google.com/maps/search/?api=1&query=Loftsalahellir+Iceland' target='_blank' rel='noopener'>Google Map ↗</a>"},{id:"vikk9",k:"vikk",t:"Víkurkirkja 紅屋頂教堂（Vík）",add:"約 25 分鐘",d:"Vík 鎮後面小山上嘅白色紅屋頂教堂，可以望到 Vík 鎮同海蝕柱；車可以開上教堂門口。內部開放時間以現場為準。<a href='https://www.google.com/maps/search/?api=1&query=Vikurkirkja+Vik+Iceland' target='_blank' rel='noopener'>Google Map ↗</a>",ins:{anchor:/^退房出發/,at:"09:20–09:40",shift:25,row:"Víkurkirkja 紅屋頂教堂（外觀；之後去 Reynisfjara）"}},{id:"solh9",k:"solh",t:"Sólheimajökull 冰川步行觀景",add:"約 1 小時",d:"冰川舌就在停車場附近，不跟團也可以行近看（不要自行上冰）；攀冰取消時的平價替代。資料由 AI 整理，未核實：出發前再查開放時間、路況和收費。"},{id:"selj9",k:"selj",t:"Seljavallalaug 山谷舊泳池（後備）",add:"來回行路約 1 小時",d:"山谷中的戶外舊泳池，水溫偏涼。資料由 AI 整理，未核實：出發前再查開放時間、路況和收費。"},{id:"dyr",k:"dyr",t:"Dyrhólaey 迪霍拉里",add:"+約 50 分鐘",d:"巨大海蝕拱門和燈塔，可以由高處望黑沙灘。只去下層停車場；上燈塔條路是碎石，不上。",leg:{a:"reyn",b:"skog",to:"dyr",m1:25,m2:25},ins:{anchor:/^Reynisfjara/,gap:20,dur:30,row:"Dyrhólaey 迪霍拉里（只去下層停車場）",shift:50}},{id:"laug9",t:"Laugarás Lagoon 溫泉（J 原本行程，可選）",add:"約 1 小時",d:"Brún 住處附近（Laugarás）嘅地熱溫泉；J 嘅 Excel 原本排 18:00–19:00。開放時間、價錢、要唔要預約：資料未核實，出發前上官網查。",ins:{anchor:/^到 Brún/,at:"18:00–19:00",shift:0,row:"可選：Laugarás Lagoon 溫泉（Brún 附近；之後返住處煮晚餐）"}}]},
 {d:10,lk:["17:30–19:30"],theme:"黃金圈",opt:[{id:"kerid10",t:"Kerið 火山口湖",add:"約 30 分鐘",d:"35 號公路旁，紅色火山口配藍色湖水；要買入場票。資料由 AI 整理，未核實：出發前再查開放時間、路況和收費。"},{id:"fontana10",t:"Laugarvatn Fontana 地熱黑麥麵包體驗",add:"約 30 分鐘（10:15–10:45）",d:"Fontana 湖邊嘅黑麥麵包，可以看麵包出爐，溫熱配牛油試食；成人 ISK 3,500；夏季 10:15 開始，網上訂票。來源：fontana.is（2026 年資料，出發前再核實）。"},{id:"thingv10",k:"thingv",t:"Þingvellir 國家公園",add:"約 45–60 分鐘",d:"美洲和歐亞板塊之間的裂谷；Silfra 就在公園內，可能已經包括在 Silfra 行程。資料由 AI 整理，未核實：出發前再查開放時間、路況和收費。"}],wx:"大風黃金瀑布下層步道會封，只去上層；Hellisheiði 山路大風或下雪改行 Þrengsli；Sky Lagoon 下雨照浸；日落約 19:20（出發前用 vedur.is 核實）。",date:"9/21（二）",stay:"雷克雅維克",arrive:"14:50",legs:ROUTES["d10"],
  plan:[["08:30–09:15", "早餐：Brún 住處自理", "m"], ["09:25", "退房出發，前往 Gullfoss 黃金瀑布（導航約 30 分鐘，連泊車約 40 分鐘）", "c"], ["10:05–10:45", "Gullfoss 黃金瀑布（40 分鐘）", ""], ["10:55–11:40", "Geysir 間歇泉（Gullfoss 開過去導航約 10 分鐘；停 45 分鐘）", ""], ["12:00–13:20", "午餐：Friðheimar 番茄農場（Geysir 開過去導航約 20 分鐘；預留 80 分鐘；7 人要提前訂位 12:00）", "m"], ["13:20", "開回 Reykjavík 雷克雅維克（導航約 1 小時 20 分鐘，經 Selfoss、Hellisheiði）", "c"], ["14:50–16:45", "到 Reykjavík 雷克雅維克住處：入住、休息、自由活動（入住時間要再確認）", "c"], ["16:45", "出發去 Sky Lagoon（導航約 15 分鐘）", "c"], ["17:30–19:30", "Sky Lagoon 天空溫泉（預約 17:30 入場；17:15 前到達泊車、報到；日落約 19:20）", "c"], ["19:30", "更衣，之後返 Reykjavík 雷克雅維克住處（導航約 15 分鐘）", "c"], ["20:15", "晚餐：待定", "m"]],
  notes:[["Friðheimar 7 人一定要提前訂位（12:00）；不吃番茄訂位時講明",1],["Sky Lagoon 17:30 入場：16:45 出發，預留泊車同報到時間",1]]},
 {d:11,lk:["16:00–16:30","16:30–17:00"],theme:"裂縫浮潛",wx:"大風 Silfra 可能取消；著防風外套。",
  date:"9/22（三）",stay:"雷克雅維克（第 2 晚）",arrive:"19:00",legs:ROUTES["d11s"],
  plan:[["10:30","出發去 Silfra（Þingvellir P5 停車場，約 50 分鐘；11:30 前報到）","c"],["12:00–15:00","Silfra 浮潛（12:00 開始；連講解和換裝，預留到 15:00）","c"],["15:00–16:00","開回 Reykjavík 雷克雅維克（導航約 45–50 分鐘）","c"],["16:00–16:30","入油（還車前入滿）、整理車輛、拎走自己嘢","c"],["16:30–17:00","雷克雅維克市區還車（⚠ 最遲 18:00 要還車）","c"],["19:00","晚餐：待定","m"]],
   notes:[["⚠ 還車最遲 18:00",1],["Silfra 沒有後備日；取消就自由活動"],["Silfra 預約要先填健康聲明"]]},
 {d:12,lk:["14:20","17:15"],theme:"雷克雅維克・回程",wx:"日出約 07:20、日落約 19:10（出發前用 vedur.is 核實）；成日喺市區，天氣差就留喺咖啡店；預早約 3 小時到機場。",date:"9/23（四）",stay:null,legs:ROUTES["d12"],
  opt:[{id:"sun12",sun:1,dt:1,k:"grotta",t:"日出：Grótta 燈塔",add:"約 1 小時",d:"Seltjarnarnes，市中心車程約 15 分鐘，不用入燈塔；日出估計約 07:15（出發前用 vedur.is 核實），天未光要帶頭燈。",ins:{anchor:/^慢慢起床/,before:true,at:"06:45–07:45",row:"日出：Grótta 燈塔（Seltjarnarnes，市中心車程約 15 分鐘，不用入燈塔；天未光要帶頭燈）"}}],
  plan:[["09:30–10:00","慢慢起床、整理行李",""],["10:00–10:15","退房、寄存行李（住處；唔得就 BSÍ 巴士站行李寄存）","c"],["10:15–11:45","早午餐：待定","m"],["11:45–12:30","市中心逛街、買手信（Laugavegur、Skólavörðustígur 一帶）",""],["12:30–12:50","返住處取行李（市中心步行約 10–15 分鐘）","c"],["12:50–13:10","前往 BSÍ 巴士站（市中心拖住行李步行約 15–20 分鐘；或者叫的士約 5 分鐘）","c"],["13:10–13:30","BSÍ 等候 Flybus","c"],["13:30–14:20","Flybus 由 BSÍ 去 KEF（約 45–50 分鐘；⚠ 2027 年班次待確認，上 re.is 查，預先買票）","c"],["14:20","到 KEF，辦理登機（起飛前約 3 小時）","c"],["17:15","航班起飛","c"]],
  notes:[["⚠ 13:30 Flybus：2027 年班次待確認（re.is）；預先買票",1],["住處地址未定：取行李同去 BSÍ 時間按市中心住處估計，訂咗住宿再核實",1]]}
];
/* 來源標籤：只列 AI 原本提出的項目（你核實過的名單）。key＝日子號碼，值＝行名稱的 regex */
const AI={5:"^Gufufoss",7:"^Svartifoss",8:"^午餐：Frost",12:"羊肉熱狗"};
/* 延誤 20–40 分鐘：每日後備建議（只係建議，唔會自動改行程）。m＝必去／已訂，o＝可彈性／可選，s＝做法（先重排、減等候，最後先刪），i＝對到達時間影響 */
const DLY={
2:{m:["Ytri Tunga 海豹（潮退後約一個鐘最好）","Kirkjufell 草帽山","Hlaðan 晚餐 19:45"],o:["因亞爾茲霍爾教堂","可選：Arnarstapi 步道、Djúpalónssandur"],
 s:["遲咗：教堂停短啲，或者唔去因亞爾茲霍爾教堂"],
 i:"照原路線：約 19:25–19:45 到 Miðhraun，19:45 晚餐要通知酒店可能遲少少。取消因亞爾茲霍爾教堂：約 18:15 前到。"},
3:{m:["Kolugljúfur 巨人峽谷","安全到 Akureyri"],o:["可選：Borgarnes Bónus 補給（Akureyri 都有 Bónus）"],
 s:["J&J 10:00 出發（T&D 07:00 出發，約 09:05 返到酒店）","減等候：如果有揀 Bónus，只買今晚同明早要用嘅，其餘喺 Akureyri Bónus 補；或者乾脆唔去 Borgarnes Bónus","午餐揀即叫即食，不要等位","Kolugljúfur 照去","仍然遲：取消晚上市區散步，改喺 D4 早上散步時一齊行"],
 i:"冇揀 Bónus：約 17:30 到 Old farm（入住 17:00 起），19:00 晚餐。有揀 Bónus 再加約 45 分鐘。"},
4:{m:["騎馬 14:00–16:00（Polar Hestar，13:30 報到）","Goðafoss 眾神瀑布","酒店晚餐"],o:["Akureyri 早上散步","可選：Mývatn Nature Baths"],
 s:["騎馬遲咗：直接順延，Goðafoss 可以縮短","騎馬前午餐要食快啲"],
 i:"約 18:00 到米湖住處，日落約 19:30 前到。"},
5:{m:["Dettifoss 黛提瀑布","Fjallakaffi 午餐"],o:["可選：Stuðlagil 西岸 Grund 觀景台"],
 s:["遲咗：Stuðlagil 唔去"],
 i:"冇去 Stuðlagil：約 17:00 到 Egilsstaðir 直接入住；有去 Stuðlagil：約 19:35 到，日落約 19:20，最後一段日落後揸車。"},
8:{m:["獨木舟 11:00（冰河湖，未預約）","Diamond Beach 鑽石沙灘","Fjallsárlón 湖邊","Fjaðrárgljúfur 羽毛峽谷","Vík 住宿"],o:["可選：Svartifoss"],
 s:["獨木舟要 11:00 準時；遲咗打電話通知營運商","遲咗：羽毛峽谷停短啲或者唔去","健行補做版：14:00 前到斯卡夫塔山，日落後揸車要改住宿"],
 i:"約 19:20 到 Vík，日落約 19:35 前到。"},
9:{m:["Reynisfjara 黑沙灘","Skógafoss","Seljalandsfoss＋Gljúfrabúi","Eyvindarholt DC-3 飛機殘骸"],o:["Skógá 河步道（原本已寫明隨時可以折返）","可選：Dyrhólaey、Sólheimajökull、Seljavallalaug、Laugarás Lagoon"],
 s:["你自己決定：Skógá 河步道早一點折返，可以拉返 20–40 分鐘（瀑布同上頂樓梯照去）","遲咗：DC-3 飛機殘骸停短啲"],
 i:"約 16:35 到 Brún（Laugarás）；有揀 Laugarás Lagoon 就 18:00–19:00 去。"},
10:{m:["Gullfoss 黃金瀑布","Geysir 間歇泉","Friðheimar 午餐 12:00（7 人，要提前訂位）","Sky Lagoon 17:30（已訂）"],o:["Friðheimar 等候時間","可選：Kerið、Þingvellir"],s:["遲咗：Geysir 停短啲，12:00 Friðheimar 唔好遲"],i:"約 14:50 到雷克雅維克住處；16:45 出發去 Sky Lagoon，17:00–17:15 泊車報到。日落約 19:20，浸緊溫泉見到日落，返程已經天黑。"},
 11:{m:["Silfra 浮潛 12:00（11:30 前報到）","18:00 前市區還車"],o:[],
 s:["18:00 前要還車，Silfra 之後直接返市區入油"],
 i:"約 17:00 還完車；遲咗都仲有 1 個鐘緩衝到 18:00。"}};
/* 行程調整原因（只喺真實版／管理者版顯示，預設摺埋）。每項 [活動, 原本安排, 現時安排, 原因標題, 原因]。原因標題：有記錄先寫「AI建議原因」，冇記錄寫「可能考慮（冇記錄）」 */
const WHY={


10:[["金圈次序","Gullfoss 11:00 → Friðheimar 午餐 12:30 → Geysir 14:00 → 16:00 返雷克雅維克","Gullfoss 10:05 → Geysir 10:55 → Friðheimar 12:00 → 14:50 返雷克雅維克；17:30 Sky Lagoon","AI建議","Geysir 喺 Gullfoss 同 Friðheimar 中間，改次序唔使行回頭路；早啲返市區預留 Sky Lagoon。Friðheimar 時間要跟實際訂位。"]],};
const AIOPT=["early3","bonus5","netto6","dyr","sun12","arn2","djup2","hvit3","myvb4","stud5","solh9","selj9","kerid10","thingv10"];
/* Excel 版行程（Iceland.xlsx）。每行 [時間, 內容, 類型, 比較用關鍵字]；關鍵字唔喺原版嗰日出現就標示為不同 */
const XLS={
1:[["全日","待定","",""]],
4:[["08:30–09:00","早餐：自己煮","m"],["09:00","退房","c"],["10:00","開車約 0.5 小時","c"],["10:30–12:00","Polar Hestar 騎馬（11:00 開始）","","Polar Hestar"],["12:00","開車約 0.5 小時","c"],["12:30–13:30","眾神瀑布 Goðafoss","","Goðafoss"],["13:30–14:30","開車約 1 小時","c"],["14:30–15:30","午餐 Vogafjós Cowshed Café","m","Vogafjós"],["15:30–16:30","洞穴溫泉","","溫泉"],["16:30","開車約 0.5 小時","c"],["17:00–18:00","Víti 火口湖","","Víti"],["19:30","入住米湖住宿","c"],["20:00","晚餐：酒店餐廳","m","酒店餐廳"]],
9:[["09:30","退房","c"],["10:30","開車約 0.5 小時","c"],["11:00–12:00","黑沙灘 Reynisfjara","","Reynisfjara"],["12:00","開車約 0.5 小時","c"],["12:30–13:30","飛機殘骸 Sólheimasandur Plane Wreck","","Sólheimasandur"],["13:30–14:30","午餐：Mia's Country Van（Fish & Chips）","m","Mia"],["14:30–16:00","斯科加爾瀑布 Skógafoss","","Skógafoss"],["16:00–17:30","開車約 1.5 小時","c"],["17:30","入住 Brún（Austurbyggð 3, Laugarás）","c","Brún"],["18:00–19:00","可選：Laugarás Lagoon","","Laugarás Lagoon"]],
10:[["11:00–12:00","黃金瀑布 Gullfoss","","Gullfoss"],["12:00","開車約 0.5 小時","c"],["12:30–13:30","午餐：Friðheimar 番茄農場","m","Friðheimar"],["13:30","開車約 0.5 小時","c"],["14:00–14:30","蓋錫爾與斯特羅柯間歇泉 Geysir／Strokkur","","Geysir"],["14:30–16:00","開車約 1.5 小時","c"],["16:00","雷克雅維克","c"]],
12:[["全日","雷克雅維克市區","",""]]};
for(const k in XLS){const d=days.find(x=>x.d===+k);if(d)d.xls={plan:XLS[k]}}
return {pts,N,ROUTES,days,AI,AIOPT,DLY,WHY}})((a,b,m,o={})=>({a,b,m,...o}));
