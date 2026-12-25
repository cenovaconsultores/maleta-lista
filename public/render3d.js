/* Original procedural travel-object renderer: local WebGL, no library or network assets. */
const Maleta3D=(()=>{
'use strict';
const LEGACY={'☀':'sol','✈':'despegue','♡':'postal','✿':'flor','★':'destino','☾':'luna','△':'montana','✦':'destello','♫':'ritmo','♧':'suerte','☁':'nubes','⚓':'caribe'};
const ART=[
 ['sol','Ruta del sol','#F6AE57','#24484A','SUNSET'],['despegue','Despegue','#D76558','#F9EAD0','VUELO'],['postal','De corazón','#D55761','#F8DCC0','CON AMOR'],['flor','Florece','#D4A5BA','#355B50','BLOOM'],['destino','Destino 2027','#2A5A6B','#F2CE78','2027'],['luna','Luna viajera','#283B64','#EFD69B','NOCHE'],['montana','Cumbre','#557F71','#F4D9A2','CUMBRE'],['destello','Nuevas rutas','#DB8F54','#244C53','RUTA 27'],['ritmo','Buen ritmo','#C46842','#F1D6A7','PLAY'],['suerte','Buena suerte','#77A077','#F9E5BA','SUERTE'],['nubes','Entre nubes','#82B5C4','#FCF4D8','SKY'],['caribe','Caribe','#41A3A0','#F7D282','CARIBE'],['hn','Honduras','#4A8FB7','#FFF7D8','HONDURAS'],['pasaporte','Pasaporte','#84586D','#F8D6A4','TRAVEL'],['cafe','Café y camino','#976848','#F2DCB1','CAFÉ'],['estrella27','Estrella del viajero','#E4BE50','#284958','NUEVO AÑO'],['corazon','Recuerdos','#B47260','#EDDABE','MEMORIES'],['brujula','Brújula','#5A8891','#F7E6C3','NORTE']
];
// Original illustrated luggage patches: food, places, professions, hobbies and music.
const ORIGINAL_COLLECTION=[
 ['taco','Tacos','#F4C65C','#314E50','TACOS','Comida'],['pizza','Pizza','#D96754','#FFF4D8','PIZZA','Comida'],['coffee','Café','#966748','#F9E5BC','CAFÉ','Comida'],['burger','Hamburguesa','#F0AE60','#355D50','BURGER','Comida'],['sushi','Sushi','#E3A3AD','#284F55','SUSHI','Comida'],
 ['paris','Francia','#A6BECE','#304F67','PARÍS','Viajes'],['ny','Estados Unidos','#EBC16B','#344E63','NEW YORK','Viajes'],['mexico','México','#E59D61','#254F57','MÉXICO','Viajes'],['peru','Perú','#8AAD8C','#F8E8C9','PERÚ','Viajes'],['honduras','Honduras','#5DAEBB','#FFF5D4','HONDURAS','Viajes'],
 ['med','Medicina','#79AFA3','#F9EACA','MEDICINA','Carreras'],['law','Derecho','#A47E91','#F9E7BF','DERECHO','Carreras'],['engineer','Ingeniería','#577F8C','#F7E3A9','INGENIERÍA','Carreras'],['psych','Psicología','#D49CAA','#304A50','PSICOLOGÍA','Carreras'],['business','Negocios','#EEC579','#314F5D','NEGOCIOS','Carreras'],
 ['photo','Fotografía','#9D9BAE','#FFF2D1','PHOTO','Hobbies'],['gaming','Videojuegos','#6F9E9A','#FFF0BE','PLAY','Hobbies'],['books','Lectura','#CF8169','#FBECCB','LEER','Hobbies'],['sport','Deporte','#79A6C0','#FBE8B7','SPORT','Hobbies'],['art','Arte','#E3B85D','#344E62','ARTE','Hobbies'],
 ['vinyl','Vinilo','#6D879D','#F9E5B8','VINYL','Música'],['guitar','Guitarra','#E0A66E','#4B4149','GUITARRA','Música'],['headphones','Audífonos','#CA8CA8','#F8E7C4','MUSIC','Música'],['mic','Micrófono','#D86F59','#FFF0C8','LIVE','Música'],['piano','Piano','#87A5B0','#334850','PIANO','Música']
];
// International collection: Latin American destinations first, then other destinations.
// The flag medallions are simplified travel illustrations rather than official flag replicas.
const DESTINATIONS=[
 ['guatemala','Guatemala','#79B6D7','#F8EED3','GUATEMALA','Viajes','v',['#69AACF','#FFF5E1','#69AACF'],'quetzal'],
 ['belize','Belice','#5C7EA9','#F7E5CD','BELICE','Viajes','h',['#C84B55','#375F9D','#C84B55'],'circle'],
 ['elsalvador','El Salvador','#7998D4','#F6E9D1','EL SALVADOR','Viajes','h',['#4267A9','#FFF5E3','#4267A9'],'mountain'],
 ['nicaragua','Nicaragua','#80B4D2','#F7E5CA','NICARAGUA','Viajes','h',['#4F8CC9','#FFF7E5','#4F8CC9'],'mountain'],
 ['costarica','Costa Rica','#CE7867','#F7E9CF','COSTA RICA','Viajes','h',['#345A91','#FFF6E4','#C95657','#FFF6E4','#345A91'],''],
 ['panama','Panamá','#86A6B8','#F7E9CE','PANAMÁ','Viajes','panama',[],''],
 ['cuba','Cuba','#85A4C5','#F7EAD5','CUBA','Viajes','triangle',['#4267A0','#FFF5E4','#4267A0','#FFF5E4','#4267A0'],'star'],
 ['dominicana','Rep. Dominicana','#C98280','#F9E9D2','DOMINICANA','Viajes','dominicana',[],''],
 ['haiti','Haití','#6A8EBC','#F7EAD4','HAITÍ','Viajes','h',['#315EA0','#C75458'],'circle'],
 ['puertorico','Puerto Rico','#D28376','#F8EBD6','PUERTO RICO','Viajes','triangle',['#C45459','#FFF5E4','#C45459','#FFF5E4','#C45459'],'blue'],
 ['colombia','Colombia','#E2BC61','#254F56','COLOMBIA','Viajes','h',['#F1C65A','#345D9F','#C85051'],''],
 ['venezuela','Venezuela','#E3B76A','#315263','VENEZUELA','Viajes','h',['#EEC657','#345E9C','#C85458'],'stars'],
 ['ecuador','Ecuador','#DAB35E','#36546A','ECUADOR','Viajes','h',['#F0C650','#426AA3','#CB5358'],'mountain'],
 ['bolivia','Bolivia','#8EAC81','#F8E8C5','BOLIVIA','Viajes','h',['#C75253','#EAC65A','#5E9469'],''],
 ['brasil','Brasil','#82AD80','#FBE9CB','BRASIL','Viajes','brasil',[],''],
 ['paraguay','Paraguay','#CC8380','#F8E9D1','PARAGUAY','Viajes','h',['#C95358','#FFF2D9','#4069AA'],'star'],
 ['uruguay','Uruguay','#83ACCB','#F8E9D1','URUGUAY','Viajes','uruguay',[],''],
 ['argentina','Argentina','#90BDDB','#FCEDD0','ARGENTINA','Viajes','h',['#73B2D2','#FFF6E4','#73B2D2'],'sun'],
 ['chile','Chile','#C47775','#F8E9D1','CHILE','Viajes','chile',[],''],
 ['guyana','Guyana','#79AC82','#F8E9D1','GUYANA','Viajes','guyana',[],''],
 ['suriname','Surinam','#76A890','#F8E9D1','SURINAM','Viajes','h',['#548B61','#FFF1D9','#BF5359','#FFF1D9','#548B61'],'star'],
 ['spain','España','#D68B65','#F8E9D1','ESPAÑA','Viajes','h',['#C65353','#ECC052','#C65353'],''],
 ['italy','Italia','#98B79A','#F9E8C9','ITALIA','Viajes','v',['#57936B','#FFF5DE','#C75A58'],''],
 ['uk','Reino Unido','#8298B7','#F8E9D1','REINO UNIDO','Viajes','uk',[],''],
 ['japan','Japón','#DCA19D','#F8E9D1','JAPÓN','Viajes','japan',[],''],
 ['canada','Canadá','#CF837D','#F8E9D1','CANADÁ','Viajes','v',['#C85057','#FFF5DE','#C85057'],'maple']
];
const EXTRA=[
 ['baleada','Baleadas','#E8BE73','#39595B','BALEADAS','Comida'],['pupusa','Pupusas','#CE9D67','#FFF1D0','PUPUSAS','Comida'],['ramen','Ramen','#D58B70','#F9E8D3','RAMEN','Comida'],['pasta','Pasta','#A7B68C','#3E5952','PASTA','Comida'],['icecream','Helado','#D8A5B3','#FCEFCE','HELADO','Comida'],
 ['nursing','Enfermería','#92B8B1','#F9E8D4','ENFERMERÍA','Carreras'],['teaching','Educación','#E3BA73','#35565B','EDUCACIÓN','Carreras'],['architecture','Arquitectura','#829BB2','#F5E9D0','ARQUITECTURA','Carreras'],['accounting','Contabilidad','#A7B58C','#345D55','CONTABILIDAD','Carreras'],['computing','Informática','#8996BA','#F7E6C6','INFORMÁTICA','Carreras'],
 ['cooking','Cocina','#D79B76','#F9E8D3','COCINA','Hobbies'],['hiking','Senderismo','#8FAE91','#FBE7C8','SENDERISMO','Hobbies'],['dance','Baile','#D69C9E','#F7E6D2','BAILE','Hobbies'],['gardening','Jardinería','#A3BD94','#36554A','JARDINERÍA','Hobbies'],['cinema','Cine','#839AB1','#FBE8CA','CINE','Hobbies'],
 ['genre_pop','Pop','#DCA9B7','#4C526A','POP','Música'],['genre_rock','Rock','#A96C63','#FBDEAD','ROCK','Música'],['genre_reggaeton','Reggaetón','#D4A96E','#335B59','REGGAETÓN','Música'],['genre_salsa','Salsa','#D57D69','#FFF0C9','SALSA','Música'],['genre_bachata','Bachata','#A89AC0','#F9E7CC','BACHATA','Música'],['genre_merengue','Merengue','#E0B96B','#395D5D','MERENGUE','Música'],['genre_electronic','Electrónica','#80A6B9','#F7E7CA','ELECTRÓNICA','Música'],['genre_hiphop','Hip-hop','#8EAEA0','#38555A','HIP-HOP','Música'],['genre_regional','Regional mexicano','#C79A75','#F7E4C2','REGIONAL','Música'],['genre_jazz','Jazz','#8196B8','#F5DEAE','JAZZ','Música']
];
const original=(id)=>ORIGINAL_COLLECTION.find(d=>d[0]===id);
const originals=cat=>ORIGINAL_COLLECTION.filter(d=>d[5]===cat);
const extras=cat=>EXTRA.filter(d=>d[5]===cat);
const COLLECTION=[
 ...originals('Comida'),...extras('Comida'),
 original('honduras'),original('mexico'),...DESTINATIONS.slice(0,13),original('peru'),...DESTINATIONS.slice(13,21),
 original('paris'),original('ny'),...DESTINATIONS.slice(21),
 ...originals('Carreras'),...extras('Carreras'),
 ...originals('Hobbies'),...extras('Hobbies'),
 ...extras('Música')
];
const countryArt=new Map(DESTINATIONS.map(d=>[d[0],d]));
function drawCountryEmblem(c,d){
 const [,,,,, ,style,colors,symbol]=d;
 const x=-76,y=-46,w=152,h=92,cream='#FFF5E4',navy='#35546A',red='#C65359',gold='#EAC45F',green='#4D8C65';
 c.save();round(c,x,y,w,h,11);c.clip();c.fillStyle=cream;c.fillRect(x,y,w,h);
 const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 if(style==='h'||style==='triangle'){colors.forEach((color,i)=>fill(x,y+h*i/colors.length,w,h/colors.length+.5,color))}
 if(style==='v')colors.forEach((color,i)=>fill(x+w*i/colors.length,y,w/colors.length+.5,h,color));
 if(style==='triangle'){poly(c,[[x,y],[x+w*.49,0],[x,y+h]],symbol==='blue'?navy:red);star(c,x+25,0,15,cream)}
 if(style==='panama'||style==='dominicana'){fill(x,y,w/2,h/2,style==='panama'?cream:navy);fill(0,y,w/2,h/2,red);fill(x,0,w/2,h/2,style==='panama'?navy:red);fill(0,0,w/2,h/2,style==='panama'?cream:navy);if(style==='panama'){star(c,-38,-23,12,navy);star(c,38,23,12,red)}else{fill(-6,y,12,h,cream);fill(x,-6,w,12,cream)}}
 if(style==='brasil'){fill(x,y,w,h,green);poly(c,[[0,y+6],[68,0],[0,40],[-68,0]],gold);circle(c,0,0,25,navy);line(c,[[-22,-5],[0,2],[22,9]],cream,4)}
 if(style==='uruguay'){for(let i=1;i<9;i+=2)fill(x,y+i*h/9,w,h/9,'#528CC1');fill(x,y,58,51,cream);circle(c,x+28,y+25,10,gold);star(c,x+28,y+25,17,gold)}
 if(style==='chile'){fill(x,0,w,h/2,red);fill(x,y,51,h/2,navy);star(c,x+25,-23,15,cream)}
 if(style==='guyana'){fill(x,y,w,h,green);poly(c,[[x,y],[x+w,0],[x,y+h]],cream);poly(c,[[x,y+5],[x+w-10,0],[x,y+h-5]],gold);poly(c,[[x,y],[x+76,0],[x,y+h]],navy);poly(c,[[x,y+6],[x+65,0],[x,y+h-6]],red)}
 if(style==='uk'){fill(x,y,w,h,navy);line(c,[[x,y],[x+w,y+h]],cream,17);line(c,[[x,y+h],[x+w,y]],cream,17);line(c,[[x,y],[x+w,y+h]],red,7);line(c,[[x,y+h],[x+w,y]],red,7);fill(-12,y,24,h,cream);fill(x,-12,w,24,cream);fill(-7,y,14,h,red);fill(x,-7,w,14,red)}
 if(style==='japan')circle(c,0,0,25,red);
 if(symbol==='sun'){star(c,0,0,19,gold);circle(c,0,0,11,gold)}
 if(symbol==='mountain'){circle(c,0,0,16,cream);poly(c,[[-12,9],[0,-10],[12,9]],green);line(c,[[-11,10],[11,10]],navy,2)}
 if(symbol==='circle'){circle(c,0,0,17,cream);circle(c,0,0,10,green)}
 if(symbol==='quetzal'){circle(c,0,0,16,cream);poly(c,[[-7,-10],[10,-4],[2,5],[-6,16],[-4,0]],green)}
 if(symbol==='stars')for(let i=0;i<8;i++)star(c,-24+i*7,-3-Math.sin(i*Math.PI/7)*8,3.5,cream);
 if(symbol==='star'&&style==='h')star(c,0,0,16,gold);
 if(symbol==='maple')poly(c,[[0,-28],[8,-13],[18,-18],[15,-4],[32,-7],[24,7],[12,13],[15,20],[3,17],[3,28],[-3,28],[-3,17],[-15,20],[-12,13],[-24,7],[-32,-7],[-15,-4],[-18,-18],[-8,-13]],red);
 c.restore();round(c,x,y,w,h,11);c.strokeStyle=cream;c.lineWidth=4;c.stroke();star(c,-73,-62,9,cream);star(c,73,59,9,cream);
}
function drawCollectionSticker(canvas,d){
 canvas.width=256;canvas.height=256;const c=canvas.getContext('2d');if(!c)return;const [k,title,bg,fg,label,cat]=d;const old=ORIGINAL_COLLECTION.indexOf(d),n=old>=0?old:ORIGINAL_COLLECTION.length+COLLECTION.indexOf(d);c.clearRect(0,0,256,256);c.save();c.translate(128,128);const kind=n%5;
 const shape=(s)=>{if(kind===0){c.beginPath();c.arc(0,0,115*s,0,Math.PI*2);c.closePath()}else if(kind===1)round(c,-111*s,-103*s,222*s,206*s,17*s);else if(kind===2)path(c,[[0,-121*s],[104*s,-64*s],[111*s,46*s],[0,119*s],[-111*s,46*s],[-104*s,-64*s]]);else if(kind===3){round(c,-99*s,-116*s,198*s,232*s,32*s)}else{path(c,[[-93*s,-87*s],[0,-116*s],[97*s,-87*s],[111*s,28*s],[62*s,105*s],[-62*s,105*s],[-111*s,28*s]])}};
 shape(1);c.fillStyle='#FFF9EC';c.fill();c.strokeStyle='#FFF9EC';c.lineWidth=5;c.stroke();c.save();shape(.90);c.clip();c.fillStyle=bg;c.fillRect(-130,-130,260,260);
 // offset sunburst and subtle printed registration marks
 c.save();c.globalAlpha=.14;for(let i=0;i<12;i++){c.rotate(Math.PI/6);poly(c,[[0,-20],[-12,-138],[12,-138]],'#fff6df')}c.restore();
 const cream='#FFF1CF',ink='#2F4D52',red='#B64E4A',green='#55845D',gold='#F5D47B',teal='#398A85';
 const rr=(x,y,w,h,r,fill)=>{round(c,x,y,w,h,r);c.fillStyle=fill;c.fill()};
 const ellipse=(x,y,rx,ry,col)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill()};
 const stroke=(pts,col,width=5)=>line(c,pts,col,width);
 c.save();c.translate(0,-15);
 if(countryArt.has(k)){drawCountryEmblem(c,countryArt.get(k))}
 else if(k==='taco'){c.save();c.rotate(-.12);c.beginPath();c.arc(0,8,65,Math.PI,0);c.lineTo(66,37);c.lineTo(-66,37);c.closePath();c.fillStyle=cream;c.fill();for(let i=0;i<9;i++)circle(c,-55+i*13,-12+Math.sin(i*2)*10,11,i%3===0?red:i%3===1?green:'#815139');c.beginPath();c.arc(0,9,62,Math.PI,0);c.lineTo(59,39);c.lineTo(-60,39);c.closePath();c.fillStyle='#E7A643';c.fill();for(let i=0;i<15;i++)circle(c,-42+(i*23)%84,3+(i*19)%32,1.8,'#A96D31');c.restore()}
 else if(k==='pizza'){poly(c,[[-51,-53],[57,-38],[0,59]],'#C87C35');poly(c,[[-42,-43],[49,-30],[1,47]],gold);stroke([[-53,-52],[-10,-59],[58,-39]],cream,12);for(const [x,y] of [[-19,-22],[22,-19],[2,10]]){circle(c,x,y,10,red);circle(c,x-3,y-3,2,'#EBB38A')}for(const [x,y] of [[-10,21],[30,-26],[-32,-39]])stroke([[x-4,y+5],[x+7,y-6]],green,5)}
 else if(k==='coffee'){ellipse(0,38,68,12,cream);rr(-49,-35,98,69,15,cream);c.beginPath();c.arc(48,0,25,-Math.PI/2,Math.PI/2);c.strokeStyle=cream;c.lineWidth=11;c.stroke();ellipse(0,-31,44,12,'#62412D');miniHeart(c,0,-30,14,gold);for(let x of [-22,22])stroke([[x,-50],[x-7,-62],[x+2,-72]],cream,5)}
 else if(k==='burger'){c.beginPath();c.arc(0,-9,61,Math.PI,0);c.closePath();c.fillStyle='#D69945';c.fill();for(let i=0;i<7;i++)stroke([[-42+i*14,-25-(i%2)*8],[-35+i*14,-22-(i%2)*8]],cream,3);rr(-64,-4,128,12,5,green);rr(-60,8,120,18,8,'#764B35');poly(c,[[-54,24],[54,24],[17,37],[-11,28]],gold);rr(-61,31,122,20,10,'#D99C50')}
 else if(k==='sushi'){for(let j=0;j<2;j++){let x=j*58-30;rr(x-37,-34+j*18,70,77,17,ink);ellipse(x,-30+j*18,34,20,cream);ellipse(x,-30+j*18,19,12,j?'#ECA16F':'#D96F70');circle(c,x+5,-31+j*18,6,green)}stroke([[-55,54],[59,-12]],'#8D5C43',5);stroke([[-44,61],[70,-5]],'#8D5C43',5)}
 else if(k==='paris'){circle(c,40,-40,25,cream);poly(c,[[0,-72],[-46,49],[-26,49],[0,-31],[26,49],[46,49]],ink);stroke([[-30,2],[30,2]],ink,6);stroke([[-40,27],[40,27]],ink,7);stroke([[0,-72],[0,-86]],ink,4);stroke([[-70,50],[70,50]],cream,4)}
 else if(k==='ny'){circle(c,44,-48,26,cream);for(const [x,h,w] of [[-63,38,27],[-35,62,25],[-8,90,32],[25,52,31],[59,43,23]]){rr(x-w/2,48-h,w,h,2,ink);for(let y=48-h+11;y<37;y+=14)rr(x-5,y,10,5,1,gold)}stroke([[-8,-43],[-8,-74]],ink,5);stroke([[-75,49],[75,49]],cream,4)}
 else if(k==='mexico'){circle(c,42,-45,29,cream);poly(c,[[-73,43],[-73,26],[-55,26],[-55,9],[-37,9],[-37,-10],[-19,-10],[-19,-30],[18,-30],[18,-10],[37,-10],[37,9],[55,9],[55,26],[73,26],[73,43]],ink);rr(-10,-38,20,10,2,ink);for(let i=0;i<4;i++)stroke([[-8+i*5,-3],[-8+i*5,42]],gold,2);palm(c,-63,8,green)}
 else if(k==='peru'){circle(c,40,-45,25,cream);mountains(c,-8,1,ink,cream);poly(c,[[-77,42],[-77,29],[-46,29],[-46,15],[-12,15],[-12,6],[22,6],[22,19],[55,19],[55,31],[81,31],[81,45]],'#D6BC81');for(let i=0;i<3;i++)stroke([[-60+i*45,28],[-60+i*45,44]],green,4)}
 else if(k==='honduras'){circle(c,41,-41,25,cream);palm(c,-28,-9,ink);ellipse(25,23,54,14,'#2D8391');poly(c,[[-78,37],[-39,15],[-15,25],[30,16],[78,40],[78,51],[-78,51]],gold);for(let i=0;i<5;i++)star(c,-52+i*26,-53+(i%2)*12,5,cream)}
 else if(k==='med'){rr(-43,-56,86,107,20,cream);rr(-11,-36,22,63,4,red);rr(-31,-16,62,22,4,red);stroke([[-65,35],[-42,35],[-31,15],[-19,47],[-9,28],[5,28]],ink,4)}
 else if(k==='law'){stroke([[0,-61],[0,43]],cream,8);stroke([[-52,-39],[52,-39]],cream,6);for(let s of [-1,1]){stroke([[s*45,-39],[s*66,11],[s*23,11],[s*45,-39]],cream,4);ellipse(s*45,12,25,10,gold)}stroke([[-29,43],[29,43]],cream,8)}
 else if(k==='engineer'){for(let i=0;i<8;i++){c.save();c.rotate(i*Math.PI/4);rr(-11,-64,22,26,3,gold);c.restore()}circle(c,0,0,47,gold);circle(c,0,0,20,bg);stroke([[-75,44],[-22,44],[38,-16],[63,-16]],cream,5);circle(c,63,-16,7,cream)}
 else if(k==='psych'){for(const [x,y,r] of [[-24,-23,24],[3,-33,23],[28,-15,26],[-38,4,24],[-7,8,25],[29,14,23],[-17,32,23],[8,37,18]])circle(c,x,y,r,cream);stroke([[0,-47],[-7,-21],[12,-10],[-4,8],[2,28],[0,52]],red,4);for(const [x,y] of [[-22,-26],[28,-11],[-34,9],[24,25]])stroke([[x-10,y-5],[x,y+3],[x+11,y-3]],red,4)}
 else if(k==='business'){rr(-60,-38,120,87,10,ink);rr(-24,-55,48,25,8,cream);rr(-17,-48,34,17,5,bg);rr(-60,-12,120,12,3,cream);rr(-9,-17,18,22,3,gold);stroke([[-37,30],[-16,13],[3,22],[38,-12]],gold,5)}
 else if(k==='photo'){rr(-67,-33,134,86,12,ink);rr(-33,-49,50,22,5,ink);circle(c,0,8,37,cream);circle(c,0,8,29,'#5B91A6');circle(c,0,8,16,ink);circle(c,9,-1,7,'#D6E8E5');rr(37,-22,18,10,2,gold)}
 else if(k==='gaming'){rr(-67,-37,134,79,30,cream);circle(c,-43,32,25,cream);circle(c,43,32,25,cream);rr(-48,-16,34,12,4,ink);rr(-37,-27,12,34,4,ink);for(const [x,y,col] of [[36,-21,red],[51,-6,gold],[36,9,green],[21,-6,'#7AA7CE']])circle(c,x,y,6,col);stroke([[-8,3],[8,3]],ink,3)}
 else if(k==='books'){for(let i=0;i<3;i++){let x=-57+i*14,y=25-i*35;rr(x,y,111-i*10,25,3,[ink,green,gold][i]);rr(x+8,y+4,101-i*10,17,3,cream);stroke([[x+18,y+12],[x+76-i*10,y+12]],'#AE9B80',2)}star(c,53,-51,10,cream)}
 else if(k==='sport'){circle(c,0,-3,59,cream);c.save();c.beginPath();c.arc(0,-3,56,0,Math.PI*2);c.clip();poly(c,[[0,-24],[22,-8],[14,18],[-14,18],[-22,-8]],ink);for(let i=0;i<5;i++){c.save();c.rotate(i*Math.PI*2/5);poly(c,[[-13,-65],[14,-65],[17,-41],[0,-32],[-17,-41]],ink);stroke([[0,-30],[0,-24]],ink,3);c.restore()}c.restore()}
 else if(k==='art'){ellipse(-6,4,57,45,cream);circle(c,33,-11,14,bg);for(let i=0;i<5;i++){let a=2.05+i*.7;circle(c,-7+Math.cos(a)*36,Math.sin(a)*26,8,[red,green,'#3E88AC','#97599A',gold][i])}stroke([[12,47],[62,-50]],ink,8);poly(c,[[56,-48],[66,-72],[72,-65],[67,-42]],red)}
 else if(k==='vinyl'){circle(c,0,0,63,ink);for(let r=24;r<61;r+=8){c.beginPath();c.arc(0,0,r,.2,4.7);c.strokeStyle='#A2ABB393';c.lineWidth=2;c.stroke()}circle(c,0,0,19,gold);circle(c,0,0,5,ink);star(c,63,-50,9,cream)}
 else if(k==='guitar'){c.save();c.rotate(-.58);ellipse(0,22,36,40,cream);ellipse(0,-6,27,30,cream);circle(c,0,5,13,ink);rr(-7,-72,14,80,3,ink);rr(-12,-76,24,24,3,red);stroke([[-18,31],[18,31]],red,6);for(let i=-3;i<=3;i+=3)stroke([[i,32],[i,-65]],'#E8CDA8',1.5);c.restore()}
 else if(k==='headphones'){c.beginPath();c.arc(0,-7,52,Math.PI,0);c.strokeStyle=ink;c.lineWidth=15;c.stroke();stroke([[-52,-7],[-52,32]],ink,10);stroke([[52,-7],[52,32]],ink,10);rr(-66,4,31,49,10,cream);rr(35,4,31,49,10,cream);for(let x of [-50,50])rr(x-7,10,14,35,5,gold)}
 else if(k==='mic'){rr(-25,-61,50,82,24,cream);for(let y=-49;y<0;y+=11)stroke([[-19,y],[19,y]],ink,3);c.beginPath();c.arc(0,-8,40,0,Math.PI);c.strokeStyle=cream;c.lineWidth=7;c.stroke();stroke([[0,32],[0,48]],cream,7);stroke([[-23,48],[23,48]],cream,7);star(c,61,-50,11,gold)}
 else if(k==='baleada'||k==='pupusa'){ellipse(0,24,71,34,cream);ellipse(0,13,65,29,'#D8A45F');if(k==='baleada'){c.beginPath();c.arc(0,11,60,Math.PI,0);c.closePath();c.fillStyle='#F0CE8E';c.fill();for(let i=0;i<8;i++)circle(c,-45+i*13,6+(i%2)*7,6,i%2?green:'#83563F');poly(c,[[-59,12],[57,12],[35,34],[-38,34]],gold)}else{for(let i=0;i<15;i++)circle(c,-45+(i*17)%91,-2+(i*13)%28,2.5,'#AD784C');stroke([[12,-16],[44,-32],[58,-22]],green,7)}}
 else if(k==='ramen'||k==='pasta'){ellipse(0,8,69,31,cream);ellipse(0,7,55,21,'#D7A74A');for(let i=0;i<6;i++)stroke([[-46+i*13,1],[-37+i*13,-12],[-28+i*13,10]],gold,7);if(k==='ramen'){poly(c,[[-67,11],[-45,48],[45,48],[67,11]],ink);stroke([[-57,-44],[64,-5]],cream,6);stroke([[-51,-56],[69,-13]],cream,6);circle(c,-16,3,12,'#F7E5CC');circle(c,-16,3,6,red)}else{for(let i=0;i<5;i++)circle(c,-40+i*18,10+(i%2)*9,6,red);stroke([[-15,-16],[7,-23],[16,-7]],green,6)}}
 else if(k==='icecream'){poly(c,[[-35,7],[35,7],[0,65]],'#B7854E');for(let i=0;i<4;i++)stroke([[-27+i*10,16],[5+i*4,43]],gold,2);circle(c,-20,-10,31,'#F8DBA4');circle(c,20,-10,31,'#F5B5B0');circle(c,0,-39,29,cream);circle(c,0,-68,8,red)}
 else if(k==='nursing'){rr(-58,-43,116,89,15,cream);rr(-22,-57,44,25,6,cream);rr(-9,-24,18,49,4,red);rr(-26,-8,52,18,4,red);stroke([[-65,44],[-35,44],[-23,29],[-11,61],[1,44],[58,44]],ink,4)}
 else if(k==='teaching'){poly(c,[[-66,-40],[-7,-24],[-7,46],[-66,26]],cream);poly(c,[[7,-24],[66,-40],[66,26],[7,46]],cream);for(let i=0;i<4;i++){stroke([[-54,-17+i*11],[-19,-7+i*11]],ink,3);stroke([[19,-7+i*11],[54,-17+i*11]],ink,3)}star(c,0,-59,15,gold)}
 else if(k==='architecture'){poly(c,[[-65,47],[-65,-35],[24,-35],[24,-67],[65,-48],[65,47]],cream);for(let i=0;i<4;i++)for(let j=0;j<3;j++)rr(-54+i*27,-22+j*24,14,13,2,ink);stroke([[-75,48],[77,48]],gold,6)}
 else if(k==='accounting'||k==='computing'){rr(-62,-47,124,86,9,ink);rr(-54,-38,108,63,4,cream);if(k==='accounting'){for(let i=0;i<4;i++)rr(-43+i*23,15-i*11,17,11+i*11,2,teal);stroke([[-44,3],[-12,-9],[8,-3],[46,-30]],red,4)}else{stroke([[-14,-25],[-38,-7],[-14,12]],teal,6);stroke([[14,-25],[38,-7],[14,12]],teal,6);stroke([[8,-30],[-8,17]],red,5)}rr(-16,40,32,9,2,ink);rr(-40,50,80,7,2,ink)}
 else if(k==='cooking'){ellipse(-7,27,57,11,cream);rr(-48,-5,82,41,12,ink);stroke([[33,7],[67,-13]],ink,11);for(let j=0;j<3;j++)stroke([[-31+j*24,-15],[-39+j*24,-34],[-29+j*24,-54]],cream,5)}
 else if(k==='hiking'){circle(c,43,-43,25,gold);mountains(c,0,6,ink,cream);stroke([[-67,47],[-20,29],[5,42],[60,11]],gold,7);star(c,-61,-52,8,cream)}
 else if(k==='dance'){for(let i=0;i<2;i++){let x=i?23:-26,y=i?-12:9;c.save();c.translate(x,y);c.rotate(i?-.5:.4);rr(-13,-48,26,63,10,cream);ellipse(0,16,24,17,red);c.restore()}star(c,-65,-45,10,gold);star(c,66,28,10,gold)}
 else if(k==='gardening'){poly(c,[[-38,14],[38,14],[26,53],[-26,53]],'#AE7659');rr(-42,8,84,14,4,cream);stroke([[0,9],[0,-48]],green,7);ellipse(-22,-25,25,13,ink);ellipse(21,-43,25,12,green);circle(c,0,-51,13,gold)}
 else if(k==='cinema'){rr(-64,-22,128,72,6,ink);rr(-65,-49,130,25,4,cream);for(let i=0;i<6;i++)poly(c,[[-60+i*24,-49],[-48+i*24,-49],[-63+i*24,-24],[-75+i*24,-24]],ink);poly(c,[[-13,-9],[24,13],[-13,34]],gold)}
 else if(k==='genre_pop'){circle(c,0,0,50,cream);star(c,0,-5,44,red);star(c,-61,-46,12,gold);star(c,63,34,12,gold)}
 else if(k==='genre_rock'){poly(c,[[-13,-76],[45,-67],[6,-9],[48,-9],[-35,67],[-2,8],[-48,8]],gold);star(c,-63,-45,12,cream);star(c,64,37,10,cream)}
 else if(k==='genre_reggaeton'||k==='genre_hiphop'){rr(-58,-50,116,101,10,ink);circle(c,-25,4,26,cream);circle(c,25,4,26,cream);circle(c,-25,4,14,teal);circle(c,25,4,14,red);rr(-45,-40,90,10,3,gold);for(let i=0;i<3;i++)stroke([[48+i*7,-66],[58+i*7,-57]],cream,3)}
 else if(k==='genre_salsa'||k==='genre_merengue'){for(let i=0;i<2;i++){const x=i?30:-37;poly(c,[[x-29,-28],[x+29,-28],[x+20,48],[x-20,48]],i?gold:cream);ellipse(x,-28,30,10,ink);for(let j=0;j<3;j++)stroke([[x-19+j*19,-15],[x-13+j*13,38]],red,3)}star(c,-66,-58,10,gold);star(c,62,-54,10,cream)}
 else if(k==='genre_bachata'||k==='genre_regional'){c.save();c.rotate(-.55);ellipse(0,24,35,38,cream);ellipse(0,-4,24,28,cream);circle(c,0,5,12,ink);rr(-7,-64,14,70,3,ink);rr(-12,-74,24,24,4,gold);stroke([[-16,30],[16,30]],red,5);c.restore();if(k==='genre_regional'){ellipse(35,-49,35,11,gold);rr(18,-69,35,19,7,gold)}else miniHeart(c,55,-50,12,red)}
 else if(k==='genre_electronic'){rr(-68,-39,136,78,9,ink);for(let i=0;i<7;i++)rr(-58+i*17,-14,14,43,2,cream);for(let i=0;i<6;i++)circle(c,-52+i*20,-26,4,i%2?red:gold);star(c,63,-59,10,cream)}
 else if(k==='genre_jazz'){c.beginPath();c.moveTo(14,-62);c.bezierCurveTo(-16,-56,8,17,-18,34);c.bezierCurveTo(-55,57,-64,8,-38,-3);c.strokeStyle=gold;c.lineWidth=16;c.lineCap='round';c.stroke();poly(c,[[-56,-5],[-25,-18],[-23,14],[-53,16]],gold);for(let i=0;i<4;i++)circle(c,5-i*4,-31+i*13,4,ink);star(c,50,-38,10,cream)}
 else if(k==='piano'){rr(-73,-38,146,81,7,cream);for(let i=1;i<8;i++)stroke([[-73+i*18,-36],[-73+i*18,42]],ink,2.5);for(let i of [1,2,4,5,6])rr(-73+i*18-6,-38,12,48,2,ink);star(c,59,-58,10,cream)}
 c.restore();c.fillStyle='#FFF3D8';c.fillRect(-130,55,260,42);caption(c,label,0,82,label.length>11?13:label.length>8?16:21,ink);c.restore();shape(1);c.strokeStyle='#CBB185';c.lineWidth=1.8;c.stroke();c.restore();
}

ART.push(...ORIGINAL_COLLECTION,...EXTRA,...DESTINATIONS);
const id=s=>{const k=typeof s==='object'&&s?s.id:s;return LEGACY[k]||k};
const artInfo=s=>ART.find(a=>a[0]===id(s))||ART[0];
function path(c,pts,closed=true){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));if(closed)c.closePath()}
function line(c,pts,color,width=3){path(c,pts,false);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke()}
function poly(c,pts,color){path(c,pts);c.fillStyle=color;c.fill()}
function circle(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill()}
function caption(c,t,x,y,size,color,f='system-ui'){c.fillStyle=color;c.textAlign='center';c.font='800 '+size+'px '+f;c.fillText(t,x,y)}
function round(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function star(c,x,y,r,fill){const p=[];for(let i=0;i<10;i++){let a=-Math.PI/2+i*Math.PI/5,k=i%2?r*.43:r;p.push([x+Math.cos(a)*k,y+Math.sin(a)*k])}poly(c,p,fill)}
function plane(c,x,y,s,fill){c.save();c.translate(x,y);c.scale(s,s);poly(c,[[0,-43],[8,-10],[40,10],[40,17],[11,11],[9,29],[19,39],[19,44],[0,37],[-19,44],[-19,39],[-9,29],[-11,11],[-40,17],[-40,10],[-8,-10]],fill);c.restore()}
function mountains(c,x,y,fill,highlight){poly(c,[[x-72,y+23],[x-32,y-33],[x-8,y+2],[x+22,y-53],[x+71,y+23]],fill);poly(c,[[x-43,y-18],[x-32,y-33],[x-20,y-14],[x-32,y-20],[x-40,y-12]],highlight);poly(c,[[x+4,y-19],[x+22,y-53],[x+43,y-21],[x+24,y-29],[x+15,y-19]],highlight)}
function palm(c,x,y,fill){line(c,[[x-10,y+40],[x,y+8],[x-2,y-25]],fill,8);for(let i=0;i<5;i++){let a=-2.7+i*.64,px=x+Math.cos(a)*42,py=y-25+Math.sin(a)*30;line(c,[[x-2,y-25],[x+Math.cos(a)*22,y-41],[px,py]],fill,7)}}
function miniHeart(c,x,y,size,fill){c.beginPath();c.moveTo(x,y+size*.72);c.bezierCurveTo(x-size*1.35,y-size*.1,x-size*.75,y-size*.9,x,y-size*.35);c.bezierCurveTo(x+size*.75,y-size*.9,x+size*1.35,y-size*.1,x,y+size*.72);c.fillStyle=fill;c.fill()}
function drawSticker(canvas,raw){const k=id(raw),d=artInfo(k);if(d[5])return drawCollectionSticker(canvas,d);canvas.width=256;canvas.height=256;const c=canvas.getContext('2d');if(!c)return;const bg=d[2],fg=d[3];c.clearRect(0,0,256,256);c.save();c.translate(128,128);const stamp=['montana','nubes','despegue','caribe','hn','sol'].includes(k),diamond=['destello','brujula','estrella27'].includes(k);
if(stamp){round(c,-113,-104,226,208,14);c.fillStyle='#FFF8E7';c.fill();c.save();round(c,-101,-92,202,184,8);c.clip()}else if(diamond){path(c,[[0,-122],[115,-10],[90,87],[0,119],[-94,85],[-115,-10]]);c.fillStyle='#FFF6E0';c.fill();c.save();path(c,[[0,-105],[101,-8],[77,75],[0,101],[-79,73],[-100,-8]]);c.clip()}else{circle(c,0,0,116,'#FFF6E0');c.save();c.beginPath();c.arc(0,0,104,0,Math.PI*2);c.clip()}
c.fillStyle=bg;c.fillRect(-125,-115,250,230);
const bandY=44;
if(['sol','montana','nubes','caribe','hn'].includes(k)){
 circle(c,k==='sol'?26:37,-43,k==='sol'?33:23,fg);
 if(k==='caribe'){c.fillStyle='#F4D08C';c.fillRect(-110,19,220,42);c.fillStyle='#177F8F';c.fillRect(-110,-3,220,25);for(let i=0;i<3;i++)line(c,[[-85,-3+i*9],[-47,1+i*9],[-10,-3+i*9],[28,2+i*9],[82,-3+i*9]],'#F0E6CD',2);palm(c,-35,-17,'#244F4F')}
 else if(k==='nubes'){for(let i=0;i<4;i++){circle(c,-70+i*35,7-i%2*26,24,'#FBF0D9');circle(c,-42+i*35,12-i%2*26,19,'#FBF0D9')}plane(c,12,-34,.63,'#2B5972')}
 else{mountains(c,0,11,k==='sol'?'#224B4B':'#264F56','#FFF2C7');poly(c,[[-105,43],[-62,5],[-23,25],[12,13],[58,35],[110,16],[110,54],[-110,54]],k==='hn'?'#87AB77':'#D99562');if(k==='hn'){for(let x=-53;x<70;x+=27)star(c,x,-69,7,'#FFF2D4')}}
}else if(k==='despegue'){c.save();c.rotate(-.55);plane(c,0,-12,1.5,fg);c.restore();line(c,[[-76,19],[-58,6],[-32,1]],'#F3BCA6',4);star(c,67,-65,12,'#FFF8E2')}
else if(k==='postal'||k==='corazon'){round(c,-67,-48,134,87,7);c.fillStyle=fg;c.fill();line(c,[[-67,-48],[0,3],[67,-48]],'#A96257',3);miniHeart(c,0,-7,29,'#C34C59');star(c,-78,-64,8,fg);star(c,78,26,9,fg)}
else if(k==='flor'||k==='suerte'){for(let i=0;i<5;i++){let a=(i*2*Math.PI/5)-Math.PI/2;circle(c,Math.cos(a)*27,-8+Math.sin(a)*27,26,k==='flor'?'#F5DFA5':'#DCE7AF')}circle(c,0,-8,19,k==='flor'?'#9B5F48':'#3D6F52');line(c,[[0,11],[0,40]],fg,5)}
else if(k==='luna'||k==='destino'||k==='estrella27'){circle(c,0,-10,46,fg);if(k==='luna'){circle(c,18,-20,40,bg);star(c,55,-47,12,fg)}else {star(c,0,-13,42,k==='destino'?'#2B6675':'#BA783D');star(c,-64,-42,10,fg);star(c,73,9,11,fg)}}
else if(k==='ritmo'){circle(c,0,-7,46,'#263D41');circle(c,0,-7,14,fg);circle(c,0,-7,6,bg);c.strokeStyle='#F5D6A276';c.lineWidth=2;for(let i=22;i<45;i+=7){c.beginPath();c.arc(0,-7,i,0.3,2.6);c.stroke()}}
else if(k==='cafe'){round(c,-52,-24,103,59,10);c.fillStyle='#F3D8AA';c.fill();c.beginPath();c.arc(52,4,24,-Math.PI/2,Math.PI/2);c.lineWidth=9;c.strokeStyle='#F3D8AA';c.stroke();line(c,[[-38,-36],[-39,-49],[-26,-58]],fg,4);line(c,[[0,-33],[-2,-51],[10,-63]],fg,4);line(c,[[-66,41],[70,41]],fg,5)}
else if(k==='pasaporte'){round(c,-48,-53,96,98,7);c.fillStyle='#4E3954';c.fill();circle(c,0,-9,28,fg);for(let a=-20;a<25;a+=20)line(c,[[-25,a-7],[25,a-7]],'#4E3954',2);caption(c,'27',0,29,18,'#4E3954')}
else{circle(c,0,-11,47,fg);poly(c,[[0,-58],[14,-23],[49,-11],[14,2],[0,37],[-14,2],[-49,-11],[-14,-23]],'#315969');poly(c,[[0,-58],[14,-23],[0,-11],[-14,-23]],'#B9634E');star(c,0,-11,8,'#FCEDD2')}
c.fillStyle='#FFF2D6';c.fillRect(-125,bandY,250,41);caption(c,d[4],0,bandY+29,d[4].length>8?17:23,'#27474B');c.restore();
// print-style edge and small registration dots
c.strokeStyle='#B99D6B';c.lineWidth=1.5;if(stamp){round(c,-114,-104,228,208,14);c.stroke()}else if(!diamond){c.beginPath();c.arc(0,0,116,0,Math.PI*2);c.stroke()}
c.restore()}
function drawGift(c,type,color){c.width=256;c.height=256;const x=c.getContext('2d');if(!x)return;x.clearRect(0,0,256,256);const ink='#345A54',safe=/^#[0-9a-f]{6}$/i.test(color||'')?color:'#F4D7A4';x.fillStyle=safe;x.fillRect(0,0,256,256);
if(type==='postal'||type==='recuerdo'){x.fillStyle='#FFF7E5';x.fillRect(8,8,240,240);x.fillStyle='#75B0BB';x.fillRect(18,18,220,181);circle(x,185,58,26,'#FFDC96');mountains(x,127,150,'#547D72','#FFEDD0');x.fillStyle='#F2C38F';x.fillRect(18,160,220,39);caption(x,type==='postal'?'POSTAL':'RECUERDO',128,233,17,ink)}
else if(type==='carta'){x.fillStyle=safe;x.fillRect(4,4,248,248);line(x,[[4,4],[128,120],[252,4]],'#9F775B',3);line(x,[[4,252],[98,142],[128,120],[161,142],[252,252]],'#A98668',3);circle(x,128,120,27,'#AC6657');miniHeart(x,128,120,17,'#F7CBB1')}
else if(type==='boleto'){x.fillStyle=safe;x.fillRect(0,0,256,256);x.setLineDash([5,8]);line(x,[[0,54],[256,54]],'#9F8A6C',3);x.setLineDash([]);caption(x,'VIAJE 2027',128,102,25,ink);plane(x,128,154,.85,ink);for(let i=0;i<22;i++){x.fillStyle=ink;x.fillRect(22+i*9,211,2+(i%3),22)}}
else if(type==='frase'){x.fillStyle='#FFF7E5';x.fillRect(12,12,232,232);x.fillStyle=ink;x.font='bold 106px Georgia';x.textAlign='center';x.fillText('“',128,130);line(x,[[45,150],[211,150]],ink,6);line(x,[[65,180],[191,180]],ink,6)}
else if(type==='regalito'){x.fillStyle='#FFF7E5';x.fillRect(12,12,232,232);x.fillStyle=safe;x.fillRect(43,90,170,121);x.fillStyle='#B76467';x.fillRect(118,79,20,132);x.fillRect(36,77,184,36);x.strokeStyle='#B76467';x.lineWidth=10;x.beginPath();x.ellipse(105,59,27,15,.4,0,Math.PI*2);x.ellipse(151,59,27,15,-.4,0,Math.PI*2);x.stroke()}
else {x.fillStyle=safe;x.fillRect(0,0,256,256);circle(x,128,30,12,'#ECE6D7');x.strokeStyle='#B98F67';x.lineWidth=4;x.strokeRect(13,13,230,230);caption(x,'DESTINO',128,107,23,ink);caption(x,'2027',128,166,50,ink)}
}
// Welcome-step illustrations: original die-cut travel patches. Separate from the selectable sticker collection.
function drawStepArt(canvas,kind){
 canvas.width=256;canvas.height=256;const c=canvas.getContext('2d');if(!c)return;
 const cream='#FFF3D8',ink='#36546A',gold='#F6C56E',coral='#DB776B',teal='#398A85';
 const bg={personaliza:'#E6B45F',comparte:'#DB8C83',abre:'#75ADA3'}[kind];if(!bg)return;
 c.clearRect(0,0,256,256);c.save();c.translate(128,128);
 const shape=s=>{if(kind==='personaliza')round(c,-110*s,-110*s,220*s,220*s,23*s);else if(kind==='comparte'){c.beginPath();c.arc(0,0,113*s,0,Math.PI*2);c.closePath()}else path(c,[[0,-120*s],[109*s,-64*s],[109*s,61*s],[0,120*s],[-109*s,61*s],[-109*s,-64*s]])};
 const rr=(x,y,w,h,r,fill)=>{round(c,x,y,w,h,r);c.fillStyle=fill;c.fill()};
 shape(1);c.fillStyle='#FFF9EC';c.fill();c.strokeStyle='#CCB58B';c.lineWidth=2.5;c.stroke();
 c.save();shape(.9);c.clip();c.fillStyle=bg;c.fillRect(-130,-130,260,260);
 c.save();c.globalAlpha=.18;for(let i=0;i<12;i++){c.rotate(Math.PI/6);poly(c,[[0,-8],[-16,-153],[16,-153]],cream)}c.restore();
 c.save();
 if(kind==='personaliza'){
   // Little travel case with contrasting trim, tag and stamped travel motifs.
   rr(-26,-77,52,31,8,ink);rr(-17,-68,34,20,4,gold);
   rr(-64,-52,128,145,15,ink);rr(-57,-47,107,132,12,gold);
   rr(-46,-40,91,117,9,'#F2CD80');for(const x of [-28,4,36])line(c,[[x,-31],[x,64]],'#D6A24D',3);
   rr(-46,82,22,10,5,ink);rr(28,82,22,10,5,ink);rr(30,-30,17,32,4,teal);
   c.save();c.translate(-25,2);c.rotate(-.22);circle(c,0,0,20,cream);circle(c,0,0,15,teal);star(c,0,0,12,cream);c.restore();
   c.save();c.translate(20,41);c.rotate(.22);rr(-18,-14,36,28,5,cream);miniHeart(c,0,0,12,coral);c.restore();
   star(c,-82,-67,13,cream);star(c,80,51,10,cream);
 }else if(kind==='comparte'){
   // Two overlapping vintage postcards and a heart wax seal.
   c.save();c.translate(-15,-15);c.rotate(-.23);rr(-65,-48,132,98,7,cream);rr(-55,-38,112,67,3,'#7EB1C2');circle(c,29,-21,13,gold);mountains(c,0,-2,teal,cream);c.restore();
   c.save();c.translate(15,21);c.rotate(.19);rr(-67,-44,134,88,7,'#9E6459');rr(-66,-48,131,85,7,cream);line(c,[[-65,-46],[0,1],[65,-46]],'#B78068',3);line(c,[[-64,35],[-20,-7]],'#C69C83',2.5);line(c,[[64,35],[20,-7]],'#C69C83',2.5);circle(c,0,0,23,coral);miniHeart(c,0,-2,16,cream);c.restore();
   star(c,-78,53,10,cream);star(c,66,-55,13,cream);
 }else{
   // An opened envelope with a New Year keepsake card and festival sparkles.
   poly(c,[[-69,4],[0,-58],[69,4],[69,67],[-69,67]],'#315D63');
   c.save();c.translate(0,-17);c.rotate(-.09);rr(-47,-56,94,108,7,cream);rr(-39,-48,78,27,4,coral);caption(c,'2027',0,-29,22,cream);star(c,0,12,22,gold);c.restore();
   poly(c,[[-70,0],[0,38],[70,0],[70,69],[-70,69]],cream);poly(c,[[-70,69],[0,22],[70,69]],'#E7C9A0');line(c,[[-69,1],[0,37],[69,1]],'#BC9870',3);
   star(c,-73,-52,13,cream);star(c,76,-42,14,gold);star(c,67,77,8,cream);
 }
 c.restore();c.restore();c.restore();
}
function renderArt(root){if(!root?.querySelectorAll)return;root.querySelectorAll('canvas[data-step-art]').forEach(c=>{if(!c.dataset.artReady){drawStepArt(c,c.dataset.stepArt);c.dataset.artReady='1'}});root.querySelectorAll('canvas[data-sticker-art]').forEach(c=>{if(!c.dataset.artReady){drawSticker(c,c.dataset.stickerArt);c.dataset.artReady='1'}});root.querySelectorAll('canvas[data-gift-art]').forEach(c=>{if(!c.dataset.artReady){drawGift(c,c.dataset.giftArt,c.dataset.giftColor);c.dataset.artReady='1'}})}
const M={
 I:()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],
 mul:(a,b)=>{let out=new Array(16).fill(0);for(let col=0;col<4;col++)for(let row=0;row<4;row++)for(let k=0;k<4;k++)out[col*4+row]+=a[k*4+row]*b[col*4+k];return out},
 T:(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],
 Rx:a=>[1,0,0,0,0,Math.cos(a),Math.sin(a),0,0,-Math.sin(a),Math.cos(a),0,0,0,0,1],
 Ry:a=>[Math.cos(a),0,-Math.sin(a),0,0,1,0,0,Math.sin(a),0,Math.cos(a),0,0,0,0,1],
 Rz:a=>[Math.cos(a),Math.sin(a),0,0,-Math.sin(a),Math.cos(a),0,0,0,0,1,0,0,0,0,1],
 ortho:(l,r,b,t,n,f)=>[2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1]
};
const norm=v=>{const d=Math.hypot(...v)||1;return v.map(x=>x/d)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
M.look=(eye,target)=>{const z=norm(eye.map((a,i)=>a-target[i])),x=norm(cross([0,1,0],z)),y=cross(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]};
const compose=(...ms)=>ms.reduce(M.mul),rad=n=>n*Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
function rgb(hex){let s=/^#[0-9a-f]{6}$/i.test(hex||'')?hex:'#315d56';return[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255)}
function shade(hex,m){const r=rgb(hex);return'#'+r.map(x=>Math.round(clamp(x*m,0,1)*255).toString(16).padStart(2,'0')).join('')}
function rounded(w,h,d,r){const e=[w/2,h/2,d/2],rad=Math.min(r,...e.map(x=>x*.9)),ine=e.map(x=>x-rad),out=[],n=10;for(let axis=0;axis<3;axis++)for(let sign of [-1,1]){const u=(axis+1)%3,v=(axis+2)%3;
function p(i,j){let a=[0,0,0];a[axis]=sign*e[axis];a[u]=(i/n*2-1)*e[u];a[v]=(j/n*2-1)*e[v];const q=a.map((x,k)=>clamp(x,-ine[k],ine[k]));const nn=norm(a.map((x,k)=>x-q[k]));return [...q.map((x,k)=>x+nn[k]*rad),...nn,i/n,j/n]}
for(let i=0;i<n;i++)for(let j=0;j<n;j++)out.push(...p(i,j),...p(i+1,j),...p(i+1,j+1),...p(i,j),...p(i+1,j+1),...p(i,j+1))}return new Float32Array(out)}
function wheel(r,length){const o=[],segments=28;for(let i=0;i<segments;i++){let a=i/segments*Math.PI*2,b=(i+1)/segments*Math.PI*2;let p=(x,t)=>[x,Math.cos(t)*r,Math.sin(t)*r,0,Math.cos(t),Math.sin(t),0,0];o.push(...p(-length/2,a),...p(length/2,a),...p(length/2,b),...p(-length/2,a),...p(length/2,b),...p(-length/2,b));for(let s of [-1,1])o.push(s*length/2,0,0,s,0,0,.5,.5,s*length/2,Math.cos(a)*r,Math.sin(a)*r,s,0,0,0,0,s*length/2,Math.cos(b)*r,Math.sin(b)*r,s,0,0,1,1)}return new Float32Array(o)}
function quad(w,h){return new Float32Array([-w/2,-h/2,0,0,0,1,0,0,w/2,-h/2,0,0,0,1,1,0,w/2,h/2,0,0,0,1,1,1,-w/2,-h/2,0,0,0,1,0,0,w/2,h/2,0,0,0,1,1,1,-w/2,h/2,0,0,0,1,0,1])}
const vertex='attribute vec3 aPos;attribute vec3 aNormal;attribute vec2 aUV;uniform mat4 uMVP;uniform mat4 uModel;varying vec3 n;varying vec3 pos;varying vec2 tex;void main(){n=normalize(mat3(uModel)*aNormal);pos=(uModel*vec4(aPos,1.0)).xyz;tex=aUV;gl_Position=uMVP*vec4(aPos,1.0);}';
const fragment='precision mediump float;varying vec3 n;varying vec3 pos;varying vec2 tex;uniform vec4 uColor;uniform float uUseTex;uniform float uGloss;uniform sampler2D uTex;void main(){vec4 c=uColor;if(uUseTex>0.5){c*=texture2D(uTex,tex);if(c.a<0.035)discard;}vec3 normal=normalize(n);vec3 l=normalize(vec3(-3.2,5.5,5.0));vec3 f=normalize(vec3(3.0,0.8,-2.5));vec3 eye=normalize(vec3(0.0,2.7,6.0)-pos);float key=max(dot(normal,l),0.0);float fill=max(dot(normal,f),0.0);float spec=pow(max(dot(normal,normalize(l+eye)),0.0),45.0)*uGloss;float rim=pow(1.0-max(dot(normal,eye),0.0),3.0)*0.12;vec3 col=c.rgb*(0.60+0.42*key+0.16*fill)+vec3(1.0,0.93,0.77)*(spec*0.30+rim*0.16);gl_FragColor=vec4(col,c.a);}';
const dims={classic:[1.78,2.27,.91],modern:[2.10,2.63,1.02],adventure:[1.86,2.29,1.03],elegant:[2.94,1.63,1.25]};
const capacities={classic:7,modern:10,adventure:5,elegant:6};
const defaultPositions=[[-.35,.57,-12],[.32,.29,11],[-.31,-.32,13],[.32,-.18,-8],[-.32,-.70,-5],[.33,.73,12],[0,.10,-10],[.35,-.66,9],[0,.55,-5],[-.03,-.35,10]];
const validFaces=['front','back','right','left','top','bottom'];
function normalizeStickers(list,model='classic'){const seen=new Set();return (Array.isArray(list)?list:[]).flatMap((s,i)=>{let k=id(s);if(!ART.some(a=>a[0]===k)||seen.has(k))return[];seen.add(k);let p=defaultPositions[i%10],a=typeof s==='object'&&s?s:{};return[{id:k,face:validFaces.includes(a.face)?a.face:'front',x:Number.isFinite(a.x)?clamp(a.x,-1,1):p[0],y:Number.isFinite(a.y)?clamp(a.y,-1,1):p[1],rotation:Number.isFinite(a.rotation)?a.rotation:p[2],size:Number.isFinite(a.size)?clamp(a.size,.65,1.25):1}] }).slice(0,capacities[model]||7)}
function decalSize(f,st){return Math.min(.60,Math.min(f.w,f.h)*.47)*st.size}
function faceVisible(r,m){const v=M.mul(r.view,m);return v[10]<-.004}
function projectPlace(cx,cy,st){if(!renderer||!renderer.surfaces||!container)return null;const rect=renderer.canvas.getBoundingClientRect(),x=(cx-rect.left)/rect.width,y=(cy-rect.top)/rect.height;if(x<0||x>1||y<0||y>1)return null;let hits=[];for(let f of renderer.surfaces){if(!faceVisible(renderer,f.m))continue;const a=renderer.project(f.m,[0,0,0]),b=renderer.project(f.m,[f.w/2,0,0]),c=renderer.project(f.m,[0,f.h/2,0]);let ax=b[0]-a[0],ay=b[1]-a[1],bx=c[0]-a[0],by=c[1]-a[1],dx=x-a[0],dy=y-a[1],det=ax*by-ay*bx;if(Math.abs(det)<.0005)continue;let u=(dx*by-dy*bx)/det,v=(ax*dy-ay*dx)/det;if(Math.abs(u)>1||Math.abs(v)>1)continue;const sz=decalSize(f,st),p=renderer.project(f.m,[u*f.w/2,v*f.h/2,0]);hits.push({face:f.id,x:clamp(u,-1+sz*1.2/f.w,1-sz*1.2/f.w),y:clamp(v,-1+sz*1.2/f.h,1-sz*1.2/f.h),z:p[2]})}hits.sort((a,b)=>a.z-b.z);if(!hits.length)return null;const {z,...pos}=hits[0];return pos}
function pickSticker(cx,cy){if(!renderer)return null;const r=renderer.canvas.getBoundingClientRect(),x=(cx-r.left)/r.width,y=(cy-r.top)/r.height;return (renderer.stickerHits||[]).filter(h=>Math.abs(x-h.x)<h.rx&&Math.abs(y-h.y)<h.ry).sort((a,b)=>a.z-b.z)[0]?.id||null}

let renderer=null,container=null,config={},pendingFrame=0,xray=false,forcedOpen=0,angle={yaw:-26,pitch:-5},spinDrag=null,animation=null,clickHandler=null,stickerPlace=null,stickerSelect=null,stickerPending=null;
function R3(canvas){const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:false});if(!gl)throw Error('WebGL unavailable');this.gl=gl;this.canvas=canvas;const sh=(type,source)=>{const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));return shader};const program=gl.createProgram();gl.attachShader(program,sh(gl.VERTEX_SHADER,vertex));gl.attachShader(program,sh(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);this.program=program;this.loc={};for(let a of ['aPos','aNormal','aUV'])this.loc[a]=gl.getAttribLocation(program,a);for(let u of ['uMVP','uModel','uColor','uUseTex','uGloss','uTex'])this.loc[u]=gl.getUniformLocation(program,u);this.meshes=new Map();this.textures=new Map();this.view=M.I();this.hits=[];gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1i(this.loc.uTex,0)}
R3.prototype.mesh=function(key,data){if(this.meshes.has(key))return this.meshes.get(key);const gl=this.gl,b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);const v={b,n:data.length/8};this.meshes.set(key,v);return v}
// WebGL 1 requires power-of-two dimensions for mipmaps and repeating textures.
R3.prototype.texture=function(key,draw){
 if(this.textures.has(key))return this.textures.get(key);
 const gl=this.gl,c=document.createElement('canvas');draw(c);
 const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
 const isPOT=n=>n>0&&(n&(n-1))===0,pot=isPOT(c.width)&&isPOT(c.height);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,pot?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 if(pot)gl.generateMipmap(gl.TEXTURE_2D);
 this.textures.set(key,tex);return tex;
}
R3.prototype.draw=function(m,model,color,gloss=.25,tex=null,opacity=1){let gl=this.gl,l=this.loc;gl.useProgram(this.program);gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.enableVertexAttribArray(l.aPos);gl.vertexAttribPointer(l.aPos,3,gl.FLOAT,false,32,0);gl.enableVertexAttribArray(l.aNormal);gl.vertexAttribPointer(l.aNormal,3,gl.FLOAT,false,32,12);gl.enableVertexAttribArray(l.aUV);gl.vertexAttribPointer(l.aUV,2,gl.FLOAT,false,32,24);gl.uniformMatrix4fv(l.uMVP,false,new Float32Array(M.mul(this.view,model)));gl.uniformMatrix4fv(l.uModel,false,new Float32Array(model));gl.uniform4fv(l.uColor,new Float32Array([...rgb(color),opacity]));gl.uniform1f(l.uGloss,gloss);gl.uniform1f(l.uUseTex,tex?1:0);if(tex){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex)}gl.depthMask(opacity>=.99);gl.drawArrays(gl.TRIANGLES,0,m.n);gl.depthMask(true)}
R3.prototype.box=function(w,h,d,r,mat,col,gloss=.25,opacity=1){let key=['b',w,h,d,r].join(':');let mesh=this.meshes.get(key)||this.mesh(key,rounded(w,h,d,r));this.draw(mesh,mat,col,gloss,null,opacity)}
R3.prototype.cylinder=function(r,d,mat,col,gloss=.25){let key=['w',r,d].join(':');this.draw(this.meshes.get(key)||this.mesh(key,wheel(r,d)),mat,col,gloss)}
R3.prototype.plane=function(w,h,mat,key,painter,opacity=1){let n='q:'+w+':'+h;this.draw(this.meshes.get(n)||this.mesh(n,quad(w,h)),mat,'#FFFFFF',.05,this.texture(key,painter),opacity)}
R3.prototype.project=function(mat,xyz){let a=M.mul(this.view,mat),[x,y,z]=xyz;let p=[a[0]*x+a[4]*y+a[8]*z+a[12],a[1]*x+a[5]*y+a[9]*z+a[13],a[2]*x+a[6]*y+a[10]*z+a[14],a[3]*x+a[7]*y+a[11]*z+a[15]];return[(p[0]/p[3]+1)*.5,(1-p[1]/p[3])*.5,p[2]/p[3]]}
// Software projection uses the same animated 3D scene when WebGL is unavailable.
function S3(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');if(!this.ctx)throw Error('Canvas unavailable');this.textures=new Map();this.view=M.I();this.hits=[];this.faces=[]}
S3.prototype.project=R3.prototype.project;
S3.prototype.face=function(mat,pts,n,col,opacity=1,texture=null,r=0){const v=M.mul(this.view,mat),nz=v[2]*n[0]+v[6]*n[1]+v[10]*n[2];if(nz>=0)return;const p=pts.map(q=>this.project(mat,q));const world=[mat[0]*n[0]+mat[4]*n[1]+mat[8]*n[2],mat[1]*n[0]+mat[5]*n[1]+mat[9]*n[2],mat[2]*n[0]+mat[6]*n[1]+mat[10]*n[2]];const light=.73+.31*Math.max(0,dot(world,norm([-3,5,5])))+.1*Math.max(0,dot(world,norm([3,1,-2])));this.faces.push({p,z:p.reduce((a,q)=>a+q[2],0)/p.length,col:shade(col,light),opacity,texture,r,light})};
S3.prototype.box=function(w,h,d,r,mat,col,gloss=.25,opacity=1){const e=[w/2,h/2,d/2];for(let a=0;a<3;a++)for(let sign of [-1,1]){const u=(a+1)%3,v=(a+2)%3,pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>{let p=[0,0,0];p[a]=sign*e[a];p[u]=x*e[u];p[v]=y*e[v];return p}),n=[0,0,0];n[a]=sign;this.face(mat,pts,n,col,opacity,null,Math.min(.20,r/Math.min(e[u]*2,e[v]*2)))}};
S3.prototype.cylinder=function(r,d,mat,col){let pts=[];for(let i=0;i<20;i++){let a=i/20*Math.PI*2;pts.push([Math.cos(a)*r,Math.sin(a)*r])}for(let i=0;i<20;i++){let q=pts[i],p=pts[(i+1)%20];this.face(mat,[[-d/2,...q],[d/2,...q],[d/2,...p],[-d/2,...p]],norm([0,(q[0]+p[0])/2,(q[1]+p[1])/2]),col)}for(let s of [-1,1])this.face(mat,pts.map(p=>[s*d/2,...p]),[s,0,0],col)};
S3.prototype.plane=function(w,h,mat,key,painter,opacity=1){if(!this.textures.has(key)){let c=document.createElement('canvas');painter(c);this.textures.set(key,c)}this.face(mat,[[-w/2,h/2,0],[w/2,h/2,0],[w/2,-h/2,0],[-w/2,-h/2,0]],[0,0,1],'#FFFFFF',opacity,this.textures.get(key))};
S3.prototype.flush=function(){let c=this.ctx,W=this.canvas.width,H=this.canvas.height;c.clearRect(0,0,W,H);this.faces.sort((a,b)=>{const layer=f=>f.opacity<.99?2:f.texture?1:0;return layer(a)-layer(b)||b.z-a.z});for(let f of this.faces){let pts=f.p.map(p=>[p[0]*W,p[1]*H]);c.save();c.globalAlpha=f.opacity;if(f.texture){const [a,b,,d]=pts;c.setTransform((b[0]-a[0])/f.texture.width,(b[1]-a[1])/f.texture.width,(d[0]-a[0])/f.texture.height,(d[1]-a[1])/f.texture.height,a[0],a[1]);c.drawImage(f.texture,0,0);c.restore();continue}c.beginPath();if(f.r&&pts.length===4){for(let i=0;i<4;i++){let p=pts[i],prev=pts[(i+3)%4],next=pts[(i+1)%4],a=p.map((v,j)=>v+(prev[j]-v)*f.r),b=p.map((v,j)=>v+(next[j]-v)*f.r);if(!i)c.moveTo(...a);else c.lineTo(...a);c.quadraticCurveTo(...p,...b)}}else{c.moveTo(...pts[0]);for(let p of pts.slice(1))c.lineTo(...p)}c.closePath();if(f.r>.03&&pts.length===4){const y0=Math.min(...pts.map(p=>p[1])),y1=Math.max(...pts.map(p=>p[1]));const g=c.createLinearGradient(0,y0,0,Math.max(y0+1,y1));g.addColorStop(0,shade(f.col,1.08));g.addColorStop(.58,f.col);g.addColorStop(1,shade(f.col,.91));c.fillStyle=g}else c.fillStyle=f.col;c.fill();c.strokeStyle=f.col;c.lineWidth=.7;c.stroke();c.restore()}this.faces.length=0};
R3.prototype.render=function(cfg,rot,isXray,open){const gl=this.gl,canvas=this.canvas,rect=canvas.getBoundingClientRect();if(rect.width<2||rect.height<2)return;const dpr=Math.min(devicePixelRatio||1,1.8);const wpx=Math.round(rect.width*dpr),hpx=Math.round(rect.height*dpr);if(canvas.width!==wpx||canvas.height!==hpx){canvas.width=wpx;canvas.height=hpx}if(gl){gl.viewport(0,0,wpx,hpx);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)}else this.faces.length=0;this.hits=[];
const aspect=wpx/hpx,laid=ease(clamp(open/.42,0,1)),lidOpen=ease(clamp((open-.32)/.68,0,1));let wh=dims[cfg.model]||dims.classic,[w,h,d]=wh;let half=Math.max(1.70,h*.58+.25,(w*.61+.22)/aspect)*(1+laid*.10);if(lidOpen>.07)half*=1+.16*lidOpen+((cfg.model==='elegant')?.15:0)*lidOpen;let look=M.look([-.30*laid,2.45+laid*3.5,6.6],[-.30*laid,.10-laid*.09,0]);this.view=M.mul(M.ortho(-half*aspect,half*aspect,-half,half,.1,30),look);const yaw=rad(lerp(rot.yaw,-12,laid)),pitch=rad(lerp(rot.pitch,-89,laid));const root=compose(M.Ry(yaw),M.Rx(pitch),M.Rz(0));const base=cfg.color||'#F5BF60',metal=cfg.model==='modern'?'#9BA6A4':'#B6A481',dark=shade(base,.57),edge=shade(base,.78),lining=cfg.model==='elegant'?'#C3AB8D':'#C8B69B',mat=(p,...v)=>compose(p,M.T(...v)),box=(...args)=>this.box(...args);const tray=isXray||lidOpen>.001;
function shellDepth(z,dir,parent,outerOnly=false){let t=d/2-.018,center=dir*t/2;if(!tray&&!outerOnly){box(w,h,t,(cfg.model==='adventure'||cfg.model==='elegant')?.23:.16,mat(parent,0,0,center),base,(cfg.model==='adventure'||cfg.model==='elegant')?.13:.57)}else{
box(w,h,.095,.13,mat(parent,0,0,dir*(t-.047)),base,.5);box(w-.16,h-.16,.032,.07,mat(parent,0,0,dir*(t-.103)),lining,.1);
for(let s of [-1,1]){box(.10,h-.12,t-.055,.045,mat(parent,s*(w/2-.055),0,center-dir*.018),base,.35);box(w-.11,.105,t-.055,.046,mat(parent,0,s*(h/2-.053),center-dir*.018),base,.35)}
}
const lipZ=dir*.018;box(w-.015,.055,.061,.022,mat(parent,0,h/2-.04,lipZ),edge,.35);box(w-.015,.055,.061,.022,mat(parent,0,-h/2+.04,lipZ),edge,.35);for(let s of [-1,1])box(.05,h-.09,.061,.02,mat(parent,s*(w/2-.03),0,lipZ),edge,.35)}
const self=this;
shellDepth(-d/4,-1,root);
// Rear details and handles differ by actual kind of luggage.
const soft=cfg.model==='adventure'||cfg.model==='elegant',backZ=-d/2-.006;
const strap=(p,a,b,thick,dep,col)=>{const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);box(thick,len+thick*.16,dep,.026,compose(p,M.T((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),M.Rz(-Math.atan2(dx,dy))),col,.23)};
if(!soft){
 for(let i=0;i<(cfg.model==='modern'?8:5);i++){let xx=(i-(cfg.model==='modern'?3.5:2))*w*.12;box(.042,h*.80,.045,.018,mat(root,xx,0,backZ),shade(base,.86),.4)}
 const wheelY=-h/2-.10;for(let sx of [-1,1])for(let sz of [-1,1]){let p=mat(root,sx*w*.37,wheelY,sz*d*.30);box(.24,.16,.25,.05,mat(root,sx*w*.37,wheelY+.15,sz*d*.30),dark,.22);this.cylinder(.135,.14,p,'#343A3A',.2);this.cylinder(.087,.152,p,metal,.6);this.cylinder(.038,.162,p,'#4D5251',.3)}
 for(let sx of [-1,1]){box(.075,.46,.078,.022,mat(root,sx*.27,h/2+.16,-d*.21),'#BAC5C5',.82);box(.116,.12,.14,.04,mat(root,sx*.27,h/2+.015,-d*.21),dark,.22)}
 box(.80,.12,.15,.045,mat(root,0,h/2+.42,-d*.21),'#38545C',.35);box(.61,.06,.10,.025,mat(root,0,h/2+.47,-d*.21),metal,.6);
 box(.055,.48,.09,.023,mat(root,w/2+.04,.16,-d*.05),dark,.3);for(let sy of [-1,1])box(.16,.09,.12,.03,mat(root,w/2+.02,.16+sy*.26,-d*.05),metal,.6);
}else if(cfg.model==='adventure'){
 // padded back, pair of shoulder straps and top grab loop
 box(w*.8,h*.82,.12,.15,mat(root,0,0,backZ-.035),shade(base,.76),.12);
 for(let x of [-w*.29,w*.29]){strap(root,[x*.75,h*.38,backZ-.10],[x*1.14,h*.1,backZ-.16],.17,.10,dark);strap(root,[x*1.14,h*.1,backZ-.16],[x*.91,-h*.36,backZ-.11],.15,.09,dark);box(.19,.14,.035,.033,mat(root,x,-h*.31,backZ-.17),metal,.4)}
 for(let x of [-.23,.23])box(.09,.30,.09,.035,mat(root,x,h*.5+.09,0),dark,.15);
 box(.54,.11,.12,.043,mat(root,0,h*.5+.24,0),dark,.25);
 for(let x of [-w*.48,w*.48])box(.10,h*.42,d*.68,.12,mat(root,x,-h*.23,0),shade(base,.77),.22);
}else{
 // soft weekender: two real handle loops, piping, straps and protective feet
 for(let z of [-d*.34,d*.34]){const p=z<0?root:root;
 let a=[-w*.28,h*.28,z],b=[-w*.17,h*.72,z],cc=[w*.17,h*.72,z],dd=[w*.28,h*.28,z];strap(p,a,b,.13,.11,'#604638');strap(p,b,cc,.13,.11,'#604638');strap(p,cc,dd,.13,.11,'#604638');for(let x of [-w*.28,w*.28])box(.16,.32,.08,.035,mat(root,x,h*.19,z),dark,.3)}
 for(let x of [-w*.36,w*.36])for(let z of [-d*.28,d*.28])box(.18,.088,.16,.03,mat(root,x,-h*.5-.02,z),dark,.3);
 box(.06,h*.60,d*.7,.10,mat(root,w*.49,0,0),shade(base,.77),.2);box(.06,h*.60,d*.7,.10,mat(root,-w*.49,0,0),shade(base,.77),.2);
}
let lidRoot=lidOpen>0?compose(root,M.T(-w/2,0,0),M.Ry(rad(-111*lidOpen)),M.T(w/2,0,0)):root;
const frontZ=d/2+.006;
if(!isXray||open>0){
 shellDepth(d/4,1,lidRoot);
 if(cfg.model==='modern'){for(let i=0;i<8;i++)box(.055,h*.85,.046,.02,mat(lidRoot,(i-3.5)*w*.105,0,frontZ),shade(base,.92),.65)}
 else if(cfg.model==='classic'){for(let i=0;i<4;i++)box(w*.82,.037,.032,.015,mat(lidRoot,0,(i-1.5)*h*.18,frontZ),shade(base,.83),.52);for(let s of [-1,1])box(.08,h*.88,.025,.018,mat(lidRoot,s*w*.4,0,frontZ+.005),shade(base,.8),.5)}
 else if(cfg.model==='adventure'){box(w*.84,h*.38,.15,.16,mat(lidRoot,0,-h*.24,frontZ+.045),shade(base,1.07),.18);box(w*.77,.04,.045,.018,mat(lidRoot,0,-h*.1,frontZ+.135),dark,.24);box(.14,.06,.06,.015,mat(lidRoot,w*.24,-h*.1,frontZ+.15),metal,.4);box(w*.70,.055,.042,.02,mat(lidRoot,0,h*.28,frontZ+.02),dark,.23);box(.14,.07,.06,.014,mat(lidRoot,-w*.26,h*.28,frontZ+.05),metal,.4)}
 else{for(let s of [-1,1])box(.155,h*.91,.07,.033,mat(lidRoot,s*w*.28,0,frontZ+.02),'#694A39',.23);box(w*.81,.053,.07,.022,mat(lidRoot,0,h*.32,frontZ+.025),dark,.3);box(.16,.07,.065,.02,mat(lidRoot,w*.22,h*.32,frontZ+.1),metal,.5)}
 if(!soft){
 for(let sx of [-1,1])for(let sy of [-1,1]){box(.245,.24,.05,.045,mat(lidRoot,sx*(w/2-.158),sy*(h/2-.158),frontZ+.007),cfg.model==='modern'?'#9BACAB':metal,.65);for(let r of [-1,1])box(.044,.044,.03,.018,mat(lidRoot,sx*(w/2-.16)+r*.057,sy*(h/2-.16),frontZ+.035),'#D3C5A5',.75)}
 for(let sy of [-1,1]){box(.18,.15,.063,.025,mat(lidRoot,w/2-.045,sy*h*.25,.025),metal,.68);box(.095,.047,.02,.009,mat(lidRoot,w/2-.045,sy*h*.25,.064),dark,.2)}
 }
 const tagMat=compose(lidRoot,M.T(w*.31,-h*.35,frontZ+(soft?.16:.045)),M.Rz(rad(13)));box(.24,.34,.025,.032,tagMat,cfg.tag||'#E2B76A',.3);this.plane(.23,.33,mat(tagMat,0,0,.014),'tag:'+cfg.tag,c=>{c.width=128;c.height=180;const x=c.getContext('2d');x.fillStyle=cfg.tag||'#E2B76A';x.beginPath();x.roundRect(0,0,128,180,17);x.fill();x.fillStyle='#6D543A';x.beginPath();x.arc(64,20,6,0,Math.PI*2);x.fill();x.font='bold 33px Georgia';x.textAlign='center';x.fillText('2027',64,105)});
}
// Each decal lives in local coordinates on one of six faces, not on the screen.
const faceOffset=soft?.15:.046, surfaces=[
 {id:'front',m:mat(lidRoot,0,0,d/2+faceOffset),w,h},
 {id:'back',m:compose(root,M.T(0,0,-d/2-(soft?.20:.05)),M.Ry(Math.PI)),w,h},
 {id:'right',m:compose(root,M.T(w/2+.07,0,0),M.Ry(Math.PI/2)),w:d,h},
 {id:'left',m:compose(root,M.T(-w/2-.07,0,0),M.Ry(-Math.PI/2)),w:d,h},
 {id:'top',m:compose(root,M.T(0,h/2+.045,0),M.Rx(-Math.PI/2)),w,h:d},
 {id:'bottom',m:compose(root,M.T(0,-h/2-.045,0),M.Rx(Math.PI/2)),w,h:d}
];
this.surfaces=surfaces;this.stickerHits=[];
if(!isXray){for(let [i,st] of normalizeStickers(cfg.stickers,cfg.model).entries()){const f=surfaces.find(s=>s.id===st.face)||surfaces[0];const sized=decalSize(f,st),margin=sized*.60;let xx=clamp(st.x*f.w/2,-f.w/2+margin,f.w/2-margin),yy=clamp(st.y*f.h/2,-f.h/2+margin,f.h/2-margin);const sm=compose(f.m,M.T(xx,yy,.01+i*.0008),M.Rz(rad(st.rotation)));const front=faceVisible(this,sm);if(!front)continue;
 if(cfg.editable&&cfg.selectedSticker===st.id) {this.plane(sized*1.13,sized*1.13,mat(sm,0,0,-.004),'selectedRing',c=>{c.width=128;c.height=128;const x=c.getContext('2d');x.strokeStyle='#F8F5D7';x.lineWidth=7;x.setLineDash([8,5]);x.strokeRect(5,5,118,118)})}
 this.plane(sized,sized,sm,'s:'+st.id,c=>drawSticker(c,st.id));
 const p=this.project(sm,[0,0,0]),q=this.project(sm,[sized*.5,0,0]),r=this.project(sm,[0,sized*.5,0]);this.stickerHits.push({id:st.id,x:p[0],y:p[1],rx:Math.max(.019,Math.abs(q[0]-p[0])+Math.abs(r[0]-p[0])),ry:Math.max(.022,Math.abs(q[1]-p[1])+Math.abs(r[1]-p[1])),z:p[2]});
}}
// Contents: no sender, message or identifying artwork is stored in render configuration.
if(tray){const items=cfg.items||[],show=items.slice(0,24),cols=show.length<=4?2:show.length>10?4:3,rows=Math.ceil(Math.min(show.length,16)/cols)||1;for(let i=0;i<show.length;i++){const g=show[i],j=i%16,x=(j%cols-(cols-1)/2)*(w-.26)/cols,y=(Math.floor(j/cols)-(rows-1)/2)*(h-.37)/rows,z=-d/2+.17+Math.floor(i/16)*.055+((i%3)*.014),gw=Math.min(.61,(w-.33)/cols*.89),gh=Math.min(.54,(h-.38)/rows*.87);const itemMat=compose(root,M.T(x,y,z),M.Rz(rad((i*17%27)-13)));const color=/^#[0-9a-f]{6}$/i.test(g.color||'')?g.color:'#E8C68D';box(gw,gh,.042,.026,itemMat,color,.14);this.plane(gw*.96,gh*.96,mat(itemMat,0,0,.023),'g:'+g.type+':'+color,c=>drawGift(c,g.type,color));if(open>=.98&&g.id){const p=this.project(itemMat,[0,0,.025]);this.hits.push({id:g.id,x:p[0],y:p[1],r:Math.max(.039,gw/(half*aspect*2)*.65)})}}
if(isXray&&!open){box(w,h,.035,.11,mat(root,0,0,d/2+.003),'#8CC9C8',.5,.13);for(let s of [-1,1]){box(.04,h,.05,.013,mat(root,s*(w/2-.012),0,d/2+.018),'#B4E8DB',.5,.72);box(w,.04,.05,.013,mat(root,0,s*(h/2-.015),d/2+.018),'#B4E8DB',.5,.72)}}
}
if(!gl)this.flush();
};
S3.prototype.render=R3.prototype.render;
function update(){if(!renderer||!container||!container.isConnected)return;if(pendingFrame)return;pendingFrame=requestAnimationFrame(()=>{pendingFrame=0;if(!container?.isConnected)return;try{renderer.render(config,angle,xray,forcedOpen)}catch(e){container.classList.remove('has-real3d');console.warn('Mi Maleta 3D fallback',e)}})}
function mount(root=document){renderArt(root);const c=root.querySelector?.('.case3d');if(!c){container=null;spinDrag=null;return}let next;try{next=JSON.parse(c.dataset.caseConfig)}catch(e){return}const same=container===c;container=c;config=next;if(!same){spinDrag=null;angle={yaw:-26,pitch:-5};forcedOpen=next.opened?1:0;xray=false;container.classList.toggle('is-open',!!next.opened);container.classList.remove('is-xray')}
if(!renderer){try{let canvas=document.createElement('canvas');try{renderer=new R3(canvas)}catch(e){canvas=document.createElement('canvas');renderer=new S3(canvas)}canvas.className='case-canvas';canvas.setAttribute('aria-label','Modelo tridimensional interactivo de la maleta');canvas.setAttribute('role','img');canvas.tabIndex=0;canvas.setAttribute('aria-label','Equipaje 3D. Arrastra a izquierda o derecha para girarlo sin inclinarlo. Usa las flechas izquierda y derecha o selecciona un sticker para colocarlo.');
canvas.addEventListener('pointerdown',e=>{if(e.isPrimary===false||e.button>0||forcedOpen>0&&forcedOpen<1)return;let selected=config.editable&&!stickerPending?.()?pickSticker(e.clientX,e.clientY):null;spinDrag={x:e.clientX,y:e.clientY,yaw:angle.yaw,id:e.pointerId,moved:false,selected};if(selected)stickerSelect?.(selected);canvas.setPointerCapture?.(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!spinDrag||spinDrag.id!==e.pointerId)return;const dx=e.clientX-spinDrag.x,dy=e.clientY-spinDrag.y;if(Math.abs(dx)+Math.abs(dy)>5)spinDrag.moved=true;if(forcedOpen>=.98)return;
 if(spinDrag.selected&&spinDrag.moved){const st=normalizeStickers(config.stickers,config.model).find(s=>s.id===spinDrag.selected),place=st&&projectPlace(e.clientX,e.clientY,st);if(place)stickerPlace?.(st.id,place,true);return}
 if(spinDrag.moved){angle.yaw=spinDrag.yaw+dx*.48;update()}
});
canvas.addEventListener('pointerup',e=>{if(!spinDrag||spinDrag.id!==e.pointerId)return;let moved=spinDrag.moved,selected=spinDrag.selected;spinDrag=null;
 if(config.editable&&!forcedOpen){const pending=stickerPending?.();if(!moved&&pending){const st=normalizeStickers(config.stickers,config.model).find(s=>s.id===pending)||{id:pending,size:1,rotation:0};const pos=projectPlace(e.clientX,e.clientY,st);if(pos)stickerPlace?.(pending,pos,false)}else if(selected){if(moved){const st=normalizeStickers(config.stickers,config.model).find(s=>s.id===selected),pos=st&&projectPlace(e.clientX,e.clientY,st);if(pos)stickerPlace?.(selected,pos,false)}else stickerSelect?.(selected)}return}
 if(!moved&&forcedOpen>=.98&&clickHandler){const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height,hits=renderer.hits.map(h=>({...h,d:Math.hypot(h.x-x,h.y-y)})).filter(h=>h.d<h.r).sort((a,b)=>a.d-b.d);if(hits.length)clickHandler(hits[0].id)}});
canvas.addEventListener('pointercancel',()=>{spinDrag=null});canvas.addEventListener('lostpointercapture',()=>{spinDrag=null});window.addEventListener('blur',()=>{spinDrag=null});canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key)||forcedOpen)return;e.preventDefault();angle.yaw+=e.key==='ArrowLeft'?-18:18;update()});canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();container?.classList.remove('has-real3d')});canvas.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&config.xrayAllowed&&!forcedOpen&&!container?.dataset.xrayPinned)setXray(true)});canvas.addEventListener('pointerleave',()=>{if(!container?.dataset.xrayPinned)setXray(false)});if(typeof ResizeObserver==='function'){let resize=new ResizeObserver(update);resize.observe(canvas)}window.addEventListener('resize',update)}catch(e){console.warn('WebGL not available, using CSS fallback',e);return}}
if(renderer.canvas.parentNode!==container)container.appendChild(renderer.canvas);container.classList.add('has-real3d');container.dataset.renderMode=renderer.gl?'webgl':'canvas3d';update()}
function patch(next){if(!container)return;config={...config,...next};container.dataset.caseConfig=JSON.stringify(config);update()}
function rotate(delta){angle.yaw+=delta;update()}
function setXray(on){if(!container||!config.xrayAllowed||forcedOpen)return;xray=!!on;container.classList.toggle('is-xray',xray);const b=container.closest('.stage')?.querySelector('[data-xray]');if(b){b.setAttribute('aria-pressed',String(xray));b.textContent=xray?'Cerrar rayos X':'Ver interior · rayos X'}update()}
function toggleXray(){if(!container||!config.xrayAllowed)return;if(xray&&container.dataset.xrayPinned){delete container.dataset.xrayPinned;setXray(false)}else{container.dataset.xrayPinned='1';setXray(true)}}
function animateOpen(onDone){if(!container||!renderer){container?.classList.add('is-open');onDone?.();return}if(animation)cancelAnimationFrame(animation);forcedOpen=0;xray=false;container.classList.remove('is-xray');container.classList.add('opening');let then=performance.now();function frame(now){forcedOpen=clamp((now-then)/2550,0,1);update();if(forcedOpen<1){animation=requestAnimationFrame(frame)}else{animation=null;container?.classList.remove('opening');container?.classList.add('is-open');onDone?.()}}animation=requestAnimationFrame(frame)}
function snapshot(cfg,options={}){const c=document.createElement('canvas');c.style.cssText='position:fixed;left:-9999px;top:0;width:800px;height:650px';document.body.appendChild(c);try{const r=new S3(c);r.render({...cfg,editable:false,items:[],opened:!!options.opened},{yaw:-23,pitch:-5},false,options.opened?1:0);return c}finally{c.remove()}}
return{snapshot,ART,COLLECTION,capacities,normalizeStickers,projectPlace,editHandlers:(place,select,pending)=>{stickerPlace=place;stickerSelect=select;stickerPending=pending},id,artInfo,drawSticker,drawGift,renderArt,mount,patch,rotate,toggleXray,setXray,animateOpen,onPick:fn=>{clickHandler=fn},getConfig:()=>({...config})};
})();
