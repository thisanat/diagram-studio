{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,8);
const TYPES={
context:{name:'Context Diagram',short:'Context',desc:'ภาพรวมระบบ 1 กระบวนการ กับบุคคลหรือหน่วยงานภายนอก',kinds:['system','external'],add:['external','system'],
 parts:'ขอบเขตและชื่อระบบ, External Entity ทุกตัว, ข้อมูลที่แต่ละตัวส่งเข้าระบบ, ข้อมูลที่ระบบส่งกลับ',
 rules:['มีกระบวนการเดียวคือ "ระบบ" หมายเลข 0','ระบุ External Entity ทุกตัว (บุคคล หน่วยงาน หรือระบบอื่นที่ส่งหรือรับข้อมูล)','ทุกเส้นมีชื่อเป็นคำนาม ถ้าเป็นคำกริยาให้เติม "ข้อมูล" (เข้า) หรือ "รายละเอียด" (ออก) เช่น ข้อมูลการลงทะเบียนเรียน และเชื่อมระหว่างระบบกับ External Entity เท่านั้น','ไม่แสดง Data Store และ External Entity ห้ามเชื่อมกันเอง']},
dfd0:{name:'DFD Level 0',short:'DFD 0',desc:'แตกระบบเป็นกระบวนการหลัก พร้อมแหล่งเก็บข้อมูล',kinds:['process','external','datastore'],add:['process','external','datastore'],
 parts:'กระบวนการหลัก, External Entity, Data Store (แหล่งเก็บข้อมูล/ตาราง), ข้อมูลเข้าและออกของแต่ละกระบวนการ',
 rules:['แตกเป็นกระบวนการหลัก 3–9 กระบวนการ หมายเลข 1.0, 2.0, …','ชื่อกระบวนการขึ้นต้นด้วยคำกริยา เช่น "รับคำสั่งซื้อ"','Data Store หมายเลข D1, D2, … ชื่อเป็นคำนาม','ชื่อเส้นข้อมูลเป็นคำนาม เช่น ข้อมูลการสั่งซื้อ, รายละเอียดการจอง (ไม่ใช่ "สั่งซื้อ")','ทุกกระบวนการต้องมีทั้งข้อมูลเข้าและข้อมูลออก','ห้ามข้อมูลไหลตรงระหว่าง External↔External, External↔Data Store, Data Store↔Data Store','External Entity และข้อมูลเข้าออกต้องสมดุลกับ Context Diagram']},
dfd1:{name:'DFD Level 1',short:'DFD 1',desc:'แตกกระบวนการหนึ่งของ Level 0 ให้ละเอียดขึ้น',kinds:['process','external','datastore'],add:['process','external','datastore'],
 parts:'กระบวนการแม่ที่จะแตก, กระบวนการย่อย, Data Store ที่ใช้, ข้อมูลเข้าและออก',
 rules:['เลือกกระบวนการจาก Level 0 หนึ่งตัวมาแตกย่อย เช่น 2.0 → 2.1, 2.2, …','ข้อมูลเข้าและออกต้องสมดุลกับกระบวนการแม่','ใช้ Data Store ชุดเดียวกับ Level 0','ทุกกระบวนการมีข้อมูลเข้าและออก ชื่อขึ้นต้นด้วยคำกริยา ส่วนชื่อเส้นข้อมูลเป็นคำนาม','ห้ามข้อมูลไหลตรงระหว่าง External↔External, External↔Data Store, Data Store↔Data Store']},
er:{name:'ER Diagram',short:'ER',desc:'โครงสร้างฐานข้อมูล: Entity, Attribute และความสัมพันธ์',kinds:['entity'],add:['entity'],
 parts:'Entity, Attribute, Primary Key, Foreign Key, ความสัมพันธ์, Cardinality, Optionality',
 rules:['Entity เป็นคำนาม และทุก Entity มี Primary Key (PK)','ระบุ Attribute ที่จำเป็น และ Foreign Key (FK) ฝั่ง "many"','ทุกความสัมพันธ์มีชื่อ และระบุ Cardinality (1:1, 1:N, M:N) กับ Optionality (บังคับ/ไม่บังคับ)','ความสัมพันธ์ M:N ให้แตกเป็น Entity เชื่อม (Associative Entity)','ออกแบบให้อยู่ในรูป 3NF ไม่มีข้อมูลซ้ำซ้อน']},
flow:{name:'Flowchart',short:'Flow',desc:'ลำดับขั้นตอนการทำงาน เงื่อนไข และผลลัพธ์',kinds:['start','end','io','step','decision','connector','doc'],add:['start','io','step','decision','connector','doc','end'],
 parts:'จุดเริ่มต้นและสิ้นสุด, การรับและแสดงผลข้อมูล, ขั้นตอนการปฏิบัติงาน, การตัดสินใจและทางเลือก ใช่/ไม่ใช่, จุดที่เส้นทางมารวมกัน, เอกสารที่เกี่ยวข้อง',
 rules:['มีจุดเริ่มต้น (Start) 1 จุด และจุดสิ้นสุด (Stop) อย่างน้อย 1 จุด ใช้สัญลักษณ์แคปซูล','สัญลักษณ์: รับ/แสดงผลข้อมูล = สี่เหลี่ยมด้านขนาน, ปฏิบัติงาน (Process) = สี่เหลี่ยมผืนผ้า, ตัดสินใจ (Decision) = ข้าวหลามตัด, จุดเชื่อมต่อ = วงกลมเล็ก, เอกสาร (Document) = สี่เหลี่ยมขอบล่างหยัก, ลูกศร (Flow Line) = ทิศทางการทำงาน','ทิศทางจากบนลงล่าง การตัดสินใจแยกทาง "ใช่" และ "ไม่ใช่" ออกด้านซ้ายและขวา พร้อมป้ายบนเส้น','เส้นทางที่แยกออกไปต้องกลับมารวมกันที่จุดเชื่อมต่อ (วงกลม) ก่อนไปขั้นตอนถัดไป','ทุกเส้นทางต้องไปถึงจุดสิ้นสุด ไม่มีขั้นตอนลอย']}
,seq:{name:'Sequence Diagram',short:'Seq',desc:'ลำดับการโต้ตอบระหว่างผู้ใช้กับส่วนต่างๆ ของระบบตามเวลา (รูปแบบ Mermaid)',kinds:['actor','participant','database'],add:[],
 parts:'Actor ผู้เริ่มเหตุการณ์, Participant (ส่วนของระบบ เช่น หน้าเว็บ เซิร์ฟเวอร์ ฐานข้อมูล ระบบภายนอก) และลำดับจากซ้ายไปขวา, เหตุการณ์ที่เริ่มต้น, ข้อความเรียก (request) และข้อความตอบกลับ (response) ตามลำดับเวลา, ช่วงที่แต่ละส่วนทำงาน (activation), เงื่อนไขและทางเลือก (alt/else, opt), การวนซ้ำ (loop), งานคู่ขนาน (par), หมายเหตุ (note)',
 rules:['เขียนตามรูปแบบ Mermaid sequenceDiagram: actor/participant ประกาศก่อน เรียงจากซ้ายไปขวา ผู้เริ่มเหตุการณ์อยู่ซ้ายสุด','เวลาไหลจากบนลงล่าง ข้อความแต่ละเส้นคือการเรียกหรือการตอบกลับหนึ่งครั้ง','ลูกศร: ->> เรียกแบบรอผล (sync), -->> ตอบกลับ (reply), -) ส่งแบบไม่รอ (async), -x ข้อความที่ล้มเหลว/ยกเลิก','ชื่อข้อความเรียกขึ้นต้นด้วยคำกริยา เช่น "ตรวจสอบรหัสผ่าน(user, pass)" ส่วนข้อความตอบกลับเป็นผลลัพธ์ (คำนาม) เช่น "ผลการตรวจสอบ"','ทุกการเรียกแบบ sync ต้องมีการตอบกลับ และแสดงช่วงทำงาน (activation) ด้วย + / - หรือ activate / deactivate ให้ครบคู่','ใช้กรอบ alt/else สำหรับทางเลือก, opt สำหรับเงื่อนไขทางเดียว, loop สำหรับการวนซ้ำ, par/and สำหรับงานคู่ขนาน ทุกกรอบปิดด้วย end และมีเงื่อนไขกำกับ','ใช้ autonumber เพื่อให้อ้างอิงลำดับข้อความได้ และใช้ Note อธิบายสิ่งที่ลูกศรสื่อไม่ได้']}
};
const KTH={system:'ระบบ',actor:'Actor',participant:'Participant',database:'ฐานข้อมูล',process:'กระบวนการ',external:'External Entity',datastore:'Data Store',entity:'Entity',start:'เริ่มต้น',end:'สิ้นสุด',step:'ปฏิบัติงาน',decision:'ตัดสินใจ',io:'รับ/แสดงผลข้อมูล',connector:'จุดเชื่อมต่อ',doc:'เอกสาร',db:'ฐานข้อมูล'};
const SHAPES={rect:'สี่เหลี่ยม',rounded:'สี่เหลี่ยมมุมมน',circle:'วงกลม',ellipse:'วงรี',diamond:'ข้าวหลามตัด',pill:'แคปซูล',para:'สี่เหลี่ยมด้านขนาน',cyl:'ทรงกระบอก',openrect:'Data Store (Gane)',lines:'Data Store (เส้นคู่)',gsprocess:'Process (Gane)',table:'ตาราง Entity',doc:'เอกสาร'};
const FONTS=['IBM Plex Sans Thai','Sarabun','Noto Sans Thai','Prompt','Kanit','Mitr'];
const CARDS=[['1','หนึ่งเท่านั้น (1)'],['0..1','ศูนย์หรือหนึ่ง (0..1)'],['1..N','หนึ่งหรือมากกว่า (1..N)'],['0..N','ศูนย์หรือมากกว่า (0..N)']];
const THEMES={
 pastel:{name:'พาสเทล',bg:'#fbfaf6',grid:'#ece7dc',line:'#4a5160',text:'#1d2430',def:['#ffffff','#4a5160'],body:['#ffffff','#1d2430'],k:{system:['#dbe7ff','#2b5fb3'],process:['#dbe7ff','#2b5fb3'],external:['#ffe2d3','#c4532a'],datastore:['#dff3e2','#2f7d43'],entity:['#ece3ff','#6b43b8'],attr:['#ffffff','#6b43b8'],rel:['#fff0c4','#a77a00'],start:['#d6f1e7','#1f7a5c'],end:['#ffdcdc','#b42b2b'],step:['#e3ecfb','#2b5fb3'],decision:['#fff0c4','#a77a00'],io:['#f1e4ff','#7a3fb0'],connector:['#ff6b6b','#c42b2b'],doc:['#fff3d6','#a77a00'],db:['#dff3e2','#2f7d43']}},
 classic:{name:'ขาวดำ',bg:'#ffffff',grid:'#eceff3',line:'#1b1f27',text:'#1b1f27',def:['#ffffff','#1b1f27'],body:['#ffffff','#1b1f27'],k:{}},
 blueprint:{name:'บลูพริ้นท์',bg:'#0f3a63',grid:'#1a4b7a',line:'#d6e6ff',text:'#ffffff',def:['#0f3a63','#ffffff'],body:['#123f6b','#ffffff'],k:{}},
 vivid:{name:'สีสด',bg:'#ffffff',grid:'#eef0f4',line:'#2a2f3a',text:'#ffffff',def:['#2a2f3a','#2a2f3a'],body:['#ffffff','#1b1f27'],k:{system:['#1f5fbf','#1f5fbf'],process:['#1f5fbf','#1f5fbf'],external:['#e2572b','#e2572b'],datastore:['#1f8a4c','#1f8a4c'],entity:['#6b3fc4','#6b3fc4'],attr:['#ffffff','#6b3fc4','#1b1f27'],rel:['#e0a400','#e0a400','#1b1f27'],start:['#1f8a4c','#1f8a4c'],end:['#c42b2b','#c42b2b'],step:['#1f5fbf','#1f5fbf'],decision:['#e0a400','#e0a400','#1b1f27'],io:['#7a3fb0','#7a3fb0'],connector:['#e5484d','#e5484d'],doc:['#e0a400','#e0a400','#1b1f27'],db:['#1f8a4c','#1f8a4c']}}
};
const theme=d=>THEMES[d.style.theme]||THEMES.pastel;

/* ---------- state ---------- */
let S={docs:[],cur:0},undo=[],redo=[],sel=null,view={x:0,y:0,k:1},itab='style',connect=null,pending=null,lastBox=null;
const wiz={step:1,type:'context',idea:'',files:[],qs:null,answers:[],summary:'',notes:[]};
const D=()=>S.docs[S.cur];
function newDoc(type,title){return{id:uid(),type,title:title||TYPES[type].name,mmd:type==='seq'?'sequenceDiagram\n    autonumber\n':undefined,notation:type==='er'?'crow':(type==='flow'?'':'yourdon'),style:{theme:'pastel',font:'IBM Plex Sans Thai',fontSize:14,line:type==='flow'?'ortho':'straight',bundle:true,lineWidth:1.6,grid:true},nodes:[],edges:[],pos:{}}}
function save(){try{localStorage.setItem('diagram-studio-v1',JSON.stringify(S))}catch(e){}}
function pre(){undo.push(JSON.stringify(S));if(undo.length>80)undo.shift();redo=[]}
function doUndo(){if(!undo.length)return;redo.push(JSON.stringify(S));S=JSON.parse(undo.pop());sel=null;save();renderAll()}
function doRedo(){if(!redo.length)return;undo.push(JSON.stringify(S));S=JSON.parse(redo.pop());sel=null;save();renderAll()}
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>el.classList.remove('show'),3200)}

/* ---------- examples (sample: coffee shop) ---------- */
function N(id,kind,label,num,attrs){return{id,kind,label,num:num||'',attrs:attrs?attrs.map(parseAttr):undefined,style:{}}}
function Ed(from,to,label,fc,tc){return{id:'e'+uid(),from,to,label,fromCard:fc||'',toCard:tc||'',style:{}}}
function examples(){
 const c=newDoc('context','ตัวอย่าง: ระบบสั่งกาแฟออนไลน์');
 c.nodes=[N('s','system','ระบบสั่งกาแฟออนไลน์','0'),N('cu','external','ลูกค้า'),N('st','external','พนักงานร้าน'),N('mg','external','ผู้จัดการ'),N('pg','external','ระบบชำระเงิน')];
 c.edges=[Ed('cu','s','ข้อมูลการสั่งซื้อ'),Ed('s','cu','ใบเสร็จ/สถานะคำสั่งซื้อ'),Ed('s','st','รายการออเดอร์'),Ed('st','s','สถานะการทำเครื่องดื่ม'),Ed('mg','s','ข้อมูลเมนูและราคา'),Ed('s','mg','รายงานยอดขาย'),Ed('s','pg','คำขอชำระเงิน'),Ed('pg','s','ผลการชำระเงิน')];
 const f=newDoc('dfd0','ตัวอย่าง: DFD ระบบสั่งกาแฟ');
 f.nodes=[N('cu','external','ลูกค้า'),N('mg','external','ผู้จัดการ'),N('p1','process','จัดการเมนู','1.0'),N('p2','process','รับคำสั่งซื้อ','2.0'),N('p3','process','ชำระเงิน','3.0'),N('p4','process','จัดเตรียมเครื่องดื่ม','4.0'),N('p5','process','ออกรายงานยอดขาย','5.0'),N('d1','datastore','เมนู','D1'),N('d2','datastore','คำสั่งซื้อ','D2'),N('d3','datastore','การชำระเงิน','D3'),N('pg','external','ระบบชำระเงิน'),N('st','external','พนักงานร้าน')];
 f.edges=[Ed('mg','p1','ข้อมูลเมนูและราคา'),Ed('p1','d1','ข้อมูลเมนู'),Ed('d1','p2','รายการเมนู'),Ed('cu','p2','ข้อมูลการสั่งซื้อ'),Ed('p2','d2','คำสั่งซื้อ'),Ed('p2','p3','ยอดที่ต้องชำระ'),Ed('p3','pg','คำขอชำระเงิน'),Ed('pg','p3','ผลการชำระเงิน'),Ed('p3','d3','ข้อมูลการชำระ'),Ed('p3','cu','ใบเสร็จ'),Ed('d2','p4','ออเดอร์ที่ชำระแล้ว'),Ed('p4','st','รายการออเดอร์'),Ed('st','p4','สถานะการทำเครื่องดื่ม'),Ed('p4','d2','สถานะคำสั่งซื้อ'),Ed('p4','cu','สถานะคำสั่งซื้อ'),Ed('d2','p5','ข้อมูลคำสั่งซื้อ'),Ed('d3','p5','ข้อมูลการชำระ'),Ed('p5','mg','รายงานยอดขาย')];
 const e=newDoc('er','ตัวอย่าง: ฐานข้อมูลร้านกาแฟ');
 e.nodes=[N('cu','entity','CUSTOMER',0,['PK customer_id','name','phone']),N('or','entity','ORDER',0,['PK order_id','FK customer_id','order_date','status','total']),N('oi','entity','ORDER_ITEM',0,['PK item_id','FK order_id','FK menu_id','qty','price']),N('me','entity','MENU',0,['PK menu_id','name','price','category']),N('pa','entity','PAYMENT',0,['PK payment_id','FK order_id','method','amount','paid_at'])];
 e.edges=[Ed('cu','or','สั่ง','1','0..N'),Ed('or','oi','ประกอบด้วย','1','1..N'),Ed('me','oi','ถูกสั่งใน','1','0..N'),Ed('or','pa','ชำระด้วย','1','0..1')];
 return [c,f,e,seqExample()];
}
function parseAttr(a){if(a&&typeof a==='object')return{name:String(a.name||''),key:String(a.key||'').toUpperCase()};const m=String(a).trim().match(/^((?:PK|FK)(?:\s*[,/]\s*(?:PK|FK))?)\s+(.+)$/i);return m?{key:m[1].toUpperCase().replace(/\s/g,''),name:m[2]}:{key:'',name:String(a).trim()}}

/* ---------- measuring ---------- */
const mctx=document.createElement('canvas').getContext('2d');
const tw=(t,f)=>{mctx.font=f;return mctx.measureText(t).width};
const fontStr=(d,s,w)=>`${w||500} ${s}px "${d.style.font}", "IBM Plex Sans Thai", sans-serif`;
const segr=window.Intl&&Intl.Segmenter?new Intl.Segmenter('th',{granularity:'word'}):null;
function wrap(t,max,f){const out=[];for(const para of String(t||'').split('\n')){const words=segr?[...segr.segment(para)].map(s=>s.segment):para.split(/(\s+)/);let line='';for(const w of words){const test=line+w;if(line.trim()&&tw(test,f)>max){out.push(line.trim());line=w.trimStart()}else line=test}out.push(line.trim())}return out.length?out:['']}

/* ---------- graph build ---------- */
function defShape(kind,d){const g=d.notation==='gane';return{system:g?'gsprocess':'circle',process:g?'gsprocess':'circle',external:'rect',datastore:g?'openrect':'lines',entity:d.notation==='chen'?'rect':'table',attr:'ellipse',rel:'diamond',start:'pill',end:'pill',decision:'diamond',io:'para',db:'cyl',connector:'circle',doc:'doc',step:'rect'}[kind]||'rect'}
function colors(d,kind,st){const T=theme(d),k=T.k[kind]||[];return{f:st.fill||k[0]||T.def[0],s:st.stroke||k[1]||T.def[1],t:st.text||k[2]||T.text,b:T.body}}
function mkNode(d,rid,src,kind,label,n,x={}){
 const st=(n&&n.style)||{},fs=st.fontSize||d.style.fontSize,font=fontStr(d,fs,st.bold?700:500),lh=fs*1.32;
 let shape=x.shape||st.shape||defShape(kind,d);if(shape==='table'&&kind!=='entity')shape='rect';
 const lines=wrap(label,st.wrap||(shape==='circle'?118:170),font),lw=Math.max(24,...lines.map(l=>tw(l,font))),th=lines.length*lh;
 const num=(n&&n.num)||'',attrs=shape==='table'?(n.attrs||[]):[];let w,h;
 switch(shape){
  case'circle':{if(kind==='connector'){w=h=String(label||'').trim()?Math.max(30,lw+14):28;break}const nh=num?lh:0;w=h=Math.max(104,lw+40,th+nh+44);break}
  case'doc':w=Math.max(110,lw+32);h=Math.max(54,th+32);break;
  case'ellipse':w=Math.max(80,lw*1.25+26);h=Math.max(40,th*1.3+16);break;
  case'diamond':w=Math.max(110,lw*1.55+40);h=Math.max(72,th*1.7+34);break;
  case'para':w=Math.max(120,lw+60);h=Math.max(48,th+24);break;
  case'cyl':w=Math.max(100,lw+40);h=Math.max(64,th+44);break;
  case'openrect':case'lines':w=Math.max(140,48+lw+28);h=Math.max(42,th+18);break;
  case'gsprocess':w=Math.max(124,lw+30);h=26+Math.max(44,th+22);break;
  case'table':{const af=fontStr(d,fs-1,400);w=Math.max(150,tw(label,fontStr(d,fs,700))+32,...attrs.map(a=>tw(a.name,af)+66));h=fs*2.3+Math.max(1,attrs.length)*fs*1.6+8;break}
  default:w=Math.max(shape==='pill'?100:110,lw+32);h=Math.max(46,th+24)}
 if(st.w)w=Math.max(w,st.w);if(st.h)h=Math.max(h,st.h);
 return{rid,src,kind,shape,lines,num,fs,lh,font,w,h,attrs,st,c:colors(d,kind,st),under:x.under}
}
const isRows=d=>(d.type==='dfd0'||d.type==='dfd1')&&d.style.dfdLayout==='rows';
const isSep=(d,e)=>d.type!=='er'&&(e.sep!=null?e.sep:d.style.bundle===false);
const sepGap=d=>Math.round((d.style.fontSize-1)*1.3+12);
function cardLbl(c,other){return /N/.test(c||'')?(/N/.test(other||'')?'M':'N'):'1'}
function build(d){
 const nodes=[],edges=[];
 if(d.type==='er'&&d.notation==='chen'){
  d.nodes.forEach(n=>{nodes.push(mkNode(d,n.id,n.id,n.kind,n.label,n));(n.attrs||[]).forEach((a,i)=>{const r='a:'+n.id+':'+i;nodes.push(mkNode(d,r,n.id,'attr',a.name,{style:n.style.attrStyle||{}},{shape:'ellipse',under:/PK/.test(a.key)}));edges.push({id:r,src:null,a:n.id,b:r,label:'',plain:true})})});
  d.edges.forEach(e=>{const r='r:'+e.id;nodes.push(mkNode(d,r,e.id,'rel',e.label||'สัมพันธ์',{style:e.style.relStyle||{}},{shape:'diamond'}));
   edges.push({id:e.id+':a',src:e.id,a:e.from,b:r,label:'',plain:true,cardB:cardLbl(e.fromCard,e.toCard),e});
   edges.push({id:e.id+':b',src:e.id,a:r,b:e.to,label:'',plain:true,cardB:cardLbl(e.toCard,e.fromCard),e,atEnd:true})});
 }else{
  const rows=isRows(d),rid={};
  if(!rows)d.nodes.forEach(n=>nodes.push(mkNode(d,n.id,n.id,n.kind,n.label,n)));
  if(rows){const isP=id=>{const n=d.nodes.find(x=>x.id===id);return n&&(n.kind==='process'||n.kind==='system')};
   d.nodes.forEach(n=>{if(n.kind==='process'||n.kind==='system'){nodes.push(mkNode(d,n.id,n.id,n.kind,n.label,n));return}
    const ps=[];d.edges.forEach(e=>{const o=e.from===n.id?e.to:e.to===n.id?e.from:null;if(o&&isP(o)&&!ps.includes(o))ps.push(o)});
    const keys=ps.length?ps.map(p2=>n.id+'@'+p2):[n.id];keys.forEach(k=>{const m=mkNode(d,k,n.id,n.kind,n.label,n);m.dup=keys.length>1;nodes.push(m)});rid[n.id]=keys});
  }
  const R2=(id,other)=>{const ks=rid[id];if(!ks)return id;return ks.includes(id+'@'+other)?id+'@'+other:ks[0]};
  const grp={};
  d.edges.forEach(e0=>{const sp=isSep(d,e0);const e={...e0,from:R2(e0.from,e0.to),to:R2(e0.to,e0.from)};if(d.type==='er'||sp){edges.push({id:e.id,src:e.id,a:e.from,b:e.to,label:e.label,e:e0,sep:sp});return}
   const k=e.from+'>'+e.to,g=grp[k];if(g){if(e.label)g.label+=(g.label?'\n':'')+e.label;g.n++;return}
   grp[k]={id:e.id,src:e.id,a:e.from,b:e.to,label:e.label||'',e:e0,n:1};edges.push(grp[k])});
 }
 const map={};nodes.forEach(n=>map[n.rid]=n);
 if(edges.some(e=>e.sep)){const cnt={},sp=sepGap(d);edges.forEach(e=>{if(!e.sep||e.a===e.b)return;cnt[e.a]=(cnt[e.a]||0)+1;cnt[e.b]=(cnt[e.b]||0)+1});
  nodes.forEach(n=>{const c=cnt[n.rid]||0;if(c<2)return;let h=Math.max(n.h,Math.min(c,8)*sp*.55+26),w=Math.max(n.w,Math.min(c,36)*13*.55+40);if(n.shape==='circle'){w=h=Math.max(w,h)*1.08}n.w=w;n.h=h})}
 return{nodes,edges,map};
}

/* ---------- layout ---------- */
function spread(items,gap){if(!items.length)return;const mean=items.reduce((s,i)=>s+i.x,0)/items.length;items.sort((a,b)=>a.x-b.x);
 for(let i=1;i<items.length;i++){const m=items[i-1].x+(items[i-1].w+items[i].w)/2+gap;if(items[i].x<m)items[i].x=m}
 const m2=items.reduce((s,i)=>s+i.x,0)/items.length;items.forEach(i=>i.x+=mean-m2)}
function segX(a,b,c,d){const o=(p,q,r)=>Math.sign((q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x));return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0}
function segBox(a,b,n,pad){const x0=n.x-n.w/2-pad,x1=n.x+n.w/2+pad,y0=n.y-n.h/2-pad,y1=n.y+n.h/2+pad,dx=b.x-a.x,dy=b.y-a.y;let t0=0,t1=1;
 for(const[p,q]of[[-dx,a.x-x0],[dx,x1-a.x],[-dy,a.y-y0],[dy,y1-a.y]]){if(!p){if(q<0)return false;continue}const r=q/p;if(p<0){if(r>t1)return false;if(r>t0)t0=r}else{if(r<t0)return false;if(r<t1)t1=r}}return t0<t1}
/* cost of a layout: line crossings, lines running through other shapes, overlapping shapes, plus a little length */
function layoutCost(G,pos){const seen={},L=[];G.edges.forEach(e=>{if(e.a===e.b||!pos[e.a]||!pos[e.b])return;const k=[e.a,e.b].sort().join('|');if(seen[k])return;seen[k]=1;L.push([e.a,e.b])});
 let c=0;const ns=G.nodes.filter(n=>pos[n.rid]);
 for(let i=0;i<L.length;i++){const[a,b]=L[i],A=pos[a],B=pos[b];c+=Math.hypot(A.x-B.x,A.y-B.y)/4000;
  for(let j=i+1;j<L.length;j++){const[x,y]=L[j];if(x===a||x===b||y===a||y===b)continue;if(segX(A,B,pos[x],pos[y]))c+=1}
  for(const n of ns){if(n.rid===a||n.rid===b)continue;const P2=pos[n.rid];if(segBox(A,B,{x:P2.x,y:P2.y,w:n.w,h:n.h},14))c+=4}}
 for(let i=0;i<ns.length;i++)for(let j=i+1;j<ns.length;j++){const a=ns[i],b=ns[j],p=pos[a.rid],q=pos[b.rid];if(Math.abs(p.x-q.x)<(a.w+b.w)/2+20&&Math.abs(p.y-q.y)<(a.h+b.h)/2+20)c+=10}
 return c}
/* place shapes on a tidy grid and search for the arrangement with the fewest crossings */
function annealGrid(G,init,initCost){
 const ids=G.nodes.map(n=>n.rid).filter(r=>init[r]),n=ids.length;if(n<3)return init;
 const cw=Math.max(...ids.map(r=>G.map[r].w))+120,rh=Math.max(...ids.map(r=>G.map[r].h))+130;
 const cols=Math.max(3,Math.ceil(Math.sqrt(n*1.6))+1),rows=Math.max(3,Math.ceil(n/cols)+2),occ=new Array(cols*rows).fill(null),slot={};
 const xy=k=>({x:(k%cols-(cols-1)/2)*cw,y:(Math.floor(k/cols)-(rows-1)/2)*rh});
 const xs=ids.map(r=>init[r].x),ys=ids.map(r=>init[r].y),mx=Math.min(...xs),Mx=Math.max(...xs),my=Math.min(...ys),My=Math.max(...ys);
 ids.forEach(r=>{const c=Math.round((init[r].x-mx)/((Mx-mx)||1)*(cols-1)),w=Math.round((init[r].y-my)/((My-my)||1)*(rows-1));let best=-1,bd=1e9;
  occ.forEach((o,k)=>{if(o)return;const dd=Math.abs(k%cols-c)+Math.abs(Math.floor(k/cols)-w);if(dd<bd){bd=dd;best=k}});occ[best]=r;slot[r]=best});
 const toPos=()=>{const p={};ids.forEach(r=>p[r]=xy(slot[r]));return p};
 let cur=layoutCost(G,toPos()),best=toPos(),bc=cur,seed=12345,T=1.5;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 for(let it=0;it<5000;it++){const r=ids[Math.floor(rnd()*n)],k=Math.floor(rnd()*occ.length),a=slot[r],o=occ[k];if(k===a)continue;
  occ[a]=o;occ[k]=r;slot[r]=k;if(o)slot[o]=a;const c=layoutCost(G,toPos());
  if(c<=cur||rnd()<Math.exp((cur-c)/T)){cur=c;if(c<bc-1e-6){bc=c;best=toPos()}}else{occ[k]=o;occ[a]=r;slot[r]=a;if(o)slot[o]=k}
  T=Math.max(.02,T*.9992)}
 return bc<initCost-1e-6?best:init;
}
function layoutDFD(G,pos){
 const ns=G.nodes,E=G.edges,isP=n=>n.kind==='process'||n.kind==='system',nb={};
 ns.forEach(n=>nb[n.rid]=[]);E.forEach(e=>{if(nb[e.a]&&nb[e.b]){nb[e.a].push(e.b);nb[e.b].push(e.a)}});
 const procs=ns.filter(isP).sort((a,b)=>String(a.num).localeCompare(String(b.num),undefined,{numeric:true})).map(n=>n.rid);
 const step=Math.max(240,...procs.map(r=>G.map[r].w+130)),ph=Math.max(60,...procs.map(r=>G.map[r].h));
 const ext=ns.filter(n=>!isP(n)&&n.kind!=='datastore'),ds=ns.filter(n=>n.kind==='datastore'),side={};
 ext.forEach(n=>{const outs=E.filter(e=>e.a===n.rid).length,ins=E.filter(e=>e.b===n.rid).length;side[n.rid]=outs>=ins?'T':'B'});
 ds.forEach(n=>side[n.rid]='B');
 const place=()=>{const p={};procs.forEach((r,i)=>p[r]={x:(i-(procs.length-1)/2)*step,y:0});
  const avgx=r=>{const ps=nb[r].filter(x=>p[x]);return ps.length?ps.reduce((s,x)=>s+p[x].x,0)/ps.length:(procs.length/2+1)*step};
  const rows={TE:[],TD:[],BD:[],BE:[]};
  ext.forEach(n=>rows[side[n.rid]+'E'].push({rid:n.rid,x:avgx(n.rid),w:n.w}));ds.forEach(n=>rows[side[n.rid]+'D'].push({rid:n.rid,x:avgx(n.rid),w:n.w}));
  for(const k in rows)spread(rows[k],60);
  const yTD=-(ph/2+130),yTE=rows.TD.length?yTD-160:-(ph/2+190),yBD=ph/2+130,yBE=rows.BD.length?yBD+160:ph/2+190;
  rows.TE.forEach(i=>p[i.rid]={x:i.x,y:yTE});rows.TD.forEach(i=>p[i.rid]={x:i.x,y:yTD});rows.BD.forEach(i=>p[i.rid]={x:i.x,y:yBD});rows.BE.forEach(i=>p[i.rid]={x:i.x,y:yBE});return p};
 let best=place(),bc=layoutCost(G,best);
 const tryIt=fn=>{fn();const p=place(),c=layoutCost(G,p);if(c<bc-1e-6){best=p;bc=c;return true}fn();return false};
 for(let pass=0;pass<8;pass++){let imp=false;
  for(let i=0;i<procs.length;i++)for(let j=i+1;j<procs.length;j++)if(tryIt(()=>{[procs[i],procs[j]]=[procs[j],procs[i]]}))imp=true;
  for(const n of[...ext,...ds])if(tryIt(()=>{side[n.rid]=side[n.rid]==='T'?'B':'T'}))imp=true;
  if(!imp)break}
 Object.assign(pos,annealGrid(G,best,bc));
}
/* textbook DFD: one process per row, its externals on the left and its data stores on the right */
function layoutRows(d,G,pos){
 const isP=n=>n.kind==='process'||n.kind==='system',procs=G.nodes.filter(isP).sort((a,b)=>String(a.num).localeCompare(String(b.num),undefined,{numeric:true}));
 const lf=fontStr(d,d.style.fontSize-1,400),lw=e=>Math.max(0,...wrap(e.label||'',300,lf).map(l=>tw(l,lf)));
 const side=n=>G.edges.filter(e=>e.a===n.rid||e.b===n.rid);
 const L=G.nodes.filter(n=>n.kind==='external'),Rr=G.nodes.filter(n=>n.kind==='datastore');
 const gapL=Math.max(130,...L.flatMap(n=>side(n).map(lw)))+90,gapR=Math.max(110,...Rr.flatMap(n=>side(n).map(lw)))+120;
 const wL=Math.max(0,...L.map(n=>n.w)),wP=Math.max(0,...procs.map(n=>n.w)),xL=0,xP=wL/2+gapL+wP/2,xR=xP+wP/2+gapR;
 const owner=n=>n.rid.includes('@')?n.rid.split('@').pop():null;let y=0;const used=new Set();
 const rowOf=p=>{const ex=G.nodes.filter(n=>n.kind==='external'&&owner(n)===p.rid),ds=G.nodes.filter(n=>n.kind==='datastore'&&owner(n)===p.rid);return{ex,ds}};
 const stack=(arr,x,cy,gap)=>{const tot=arr.reduce((s2,n)=>s2+n.h,0)+gap*Math.max(0,arr.length-1);let yy=cy-tot/2;arr.forEach(n=>{pos[n.rid]={x:x+(n.kind==='datastore'?(n.w-Math.max(...arr.map(m=>m.w)))/2:0),y:yy+n.h/2};yy+=n.h+gap;used.add(n.rid)});return tot};
 procs.forEach(p=>{const{ex,ds}=rowOf(p),hx=ex.reduce((s2,n)=>s2+n.h,0)+36*Math.max(0,ex.length-1),hd=ds.reduce((s2,n)=>s2+n.h,0)+22*Math.max(0,ds.length-1),h=Math.max(p.h,hx,hd);
  const cy=y+h/2;pos[p.rid]={x:xP,y:cy};stack(ex,xL,cy,36);stack(ds,xR,cy,22);y+=h+60});
 const rest=G.nodes.filter(n=>!pos[n.rid]);let xx=0;rest.forEach(n=>{pos[n.rid]={x:xx+n.w/2,y:y+n.h/2};xx+=n.w+60});
}
function layoutChen(d,G,pos){
 const tmp=JSON.parse(JSON.stringify(d));tmp.notation='crow';layout(tmp);
 d.nodes.forEach(n=>{const p=tmp.pos[n.id];if(p)pos[n.id]={x:p.x*1.9,y:p.y*1.7}});
 const pair={};d.edges.forEach(e=>{const k=[e.from,e.to].sort().join('|');(pair[k]=pair[k]||[]).push(e)});
 Object.values(pair).forEach(g=>g.forEach((e,i)=>{const a=pos[e.from],b=pos[e.to];if(!a||!b)return;const off=(i-(g.length-1)/2)*90,dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;
  pos['r:'+e.id]=e.from===e.to?{x:a.x+150,y:a.y-120-i*80}:{x:(a.x+b.x)/2-dy/L*off,y:(a.y+b.y)/2+dx/L*off}}));
 d.nodes.forEach(n=>{const at=n.attrs||[],c=pos[n.id];if(!at.length||!c)return;
  const nbs=d.edges.filter(e=>e.from===n.id||e.to===n.id).map(e=>pos['r:'+e.id]).filter(Boolean);
  let vx=0,vy=0;nbs.forEach(p=>{const L=Math.hypot(p.x-c.x,p.y-c.y)||1;vx+=(p.x-c.x)/L;vy+=(p.y-c.y)/L});
  const base=nbs.length&&Math.hypot(vx,vy)>.01?Math.atan2(-vy,-vx):-Math.PI/2,arc=Math.min(Math.PI*1.5,Math.max(Math.PI*.6,at.length*.45));
  const en=G.map[n.id],R=Math.max(en.w,en.h)/2+(at.length>5?95:75);
  at.forEach((a,i)=>{const t=at.length===1?base:base-arc/2+arc*i/(at.length-1);pos['a:'+n.id+':'+i]={x:c.x+Math.cos(t)*R*1.25,y:c.y+Math.sin(t)*R}})});
}
function layout(d){if(d.type==='seq')return;
 const G=build(d),pos={},ns=G.nodes;if(!ns.length){d.pos={};return}
 if(d.type==='context'){
  const sys=ns.find(n=>n.kind==='system'||n.kind==='process')||null,oth=ns.filter(n=>n!==sys);
  const lf=fontStr(d,d.style.fontSize-1,400),need=Math.max(0,...G.edges.map(e=>{const ls=wrap(e.label||'',e.sep?300:150,lf);return Math.max(...ls.map(l=>tw(l,lf)),ls.length*(d.style.fontSize-1)*1.25)}));
  const R=Math.max(230,(sys?sys.w/2:0)+60+oth.reduce((s,n)=>s+n.w,0)/(2*Math.PI)*0.9,(sys?sys.w/2:0)+need+150);
  if(sys)pos[sys.rid]={x:0,y:0};
  if(G.edges.some(e=>e.sep)){ // textbook style: externals in a left and a right column, flows run horizontally
   const cnt=n=>G.edges.filter(e=>e.a===n.rid||e.b===n.rid).length,cols=[[],[]],load=[0,0];
   [...oth].sort((a,b)=>cnt(b)-cnt(a)).forEach(n=>{const k=load[0]<=load[1]?0:1;cols[k].push(n);load[k]+=cnt(n)+n.h/40});
   cols.forEach((col,k)=>{const tot=col.reduce((s2,n)=>s2+n.h,0)+70*(col.length-1);let y=-tot/2;const wmax=Math.max(0,...col.map(n=>n.w));
    // biggest external sits level with the system so most of its flows are straight
    const ord=[...col];ord.sort((a,b)=>cnt(b)-cnt(a));const arranged=[];ord.forEach((n,i)=>i%2?arranged.push(n):arranged.unshift(n));
    arranged.forEach(n=>{pos[n.rid]={x:(k?1:-1)*((sys?sys.w/2:0)+need+140+wmax/2),y:y+n.h/2};y+=n.h+70})});
   d.pos=pos;return;
  }
  oth.forEach((n,i)=>{const a=-Math.PI/2+i*2*Math.PI/oth.length;pos[n.rid]={x:Math.cos(a)*R*1.45,y:Math.sin(a)*R}});
  d.pos=pos;return;
 }
 if(isRows(d)){layoutRows(d,G,pos);d.pos=pos;return}
 if(d.type==='dfd0'||d.type==='dfd1'){layoutDFD(G,pos);d.pos=pos;return}
 if(d.type==='er'&&d.notation==='chen'){layoutChen(d,G,pos);d.pos=pos;return}
 const ids=ns.map(n=>n.rid),adj={},rank={};ids.forEach(i=>adj[i]=[]);
 const E=G.edges.filter(e=>e.a!==e.b&&G.map[e.a]&&G.map[e.b]);
 E.forEach(e=>{adj[e.a].push(e.b);adj[e.b].push(e.a)});
 if(d.type==='er'){
  // BFS from most connected, undirected
  const order=[...ids].sort((a,b)=>adj[b].length-adj[a].length);
  for(const s of order){if(rank[s]!=null)continue;rank[s]=0;const q=[s];while(q.length){const v=q.shift();for(const w of adj[v])if(rank[w]==null){rank[w]=rank[v]+1;q.push(w)}}}
  if(d.notation==='chen'){ns.forEach(n=>{if(n.kind==='attr'){const owner=n.src;rank[n.rid]=rank[owner]}})}
 }else{
  // longest path on DAG after removing back edges
  const out={};ids.forEach(i=>out[i]=[]);const st={},keep=[];
  const indeg={};ids.forEach(i=>indeg[i]=0);E.forEach(e=>indeg[e.b]++);
  const roots=[...ids].sort((a,b)=>{const ka=G.map[a].kind,kb=G.map[b].kind;const pr=k=>k==='start'?0:k==='external'?1:2;return pr(ka)-pr(kb)||indeg[a]-indeg[b]});
  E.forEach(e=>out[e.a].push(e));
  const dfs=v=>{st[v]=1;for(const e of out[v]){if(st[e.b]===1)continue;keep.push(e);if(!st[e.b])dfs(e.b)}st[v]=2};
  roots.forEach(r=>{if(!st[r])dfs(r)});
  const inn={};ids.forEach(i=>inn[i]=[]);keep.forEach(e=>inn[e.b].push(e.a));
  const memo={};const rk=v=>memo[v]!=null?memo[v]:(memo[v]=0,memo[v]=inn[v].length?Math.max(...inn[v].map(u=>rk(u)+1)):0);
  ids.forEach(i=>rank[i]=rk(i));
  if(d.type!=='flow'){ // DFD: datastores sit beside their processes, externals at edges
   ns.forEach(n=>{if(n.kind==='datastore'){const nb=adj[n.rid].filter(x=>G.map[x].kind==='process');if(nb.length)rank[n.rid]=Math.round(nb.reduce((s,x)=>s+rank[x],0)/nb.length)}});
  }
 }
 const R=[];ids.forEach(i=>{const r=rank[i]||0;(R[r]=R[r]||[]).push(i)});
 const layers=R.filter(Boolean);const idx={};
 const setIdx=()=>layers.forEach(L=>L.forEach((v,i)=>idx[v]=i));setIdx();
 const lay={};layers.forEach((L,li)=>L.forEach(v=>lay[v]=li));
 for(let it=0;it<6;it++){
  const dir=it%2?-1:1,seq=dir>0?layers.map((_,i)=>i):layers.map((_,i)=>layers.length-1-i);
  for(const li of seq){const L=layers[li];const bc=v=>{const nb=adj[v].filter(w=>lay[w]!==li);return nb.length?nb.reduce((s,w)=>s+idx[w],0)/nb.length:idx[v]};L.sort((a,b)=>bc(a)-bc(b));L.forEach((v,i)=>idx[v]=i)}
 }
 if(d.type==='flow'){const yes=/^(ใช่|yes|y|จริง|true|ผ่าน|ถูกต้อง|มี)$/i;G.nodes.filter(n=>n.kind==='decision').forEach(n=>{const out=G.edges.filter(e=>e.a===n.rid&&e.b!==n.rid);const Y=out.find(e=>yes.test(String(e.label).trim())),No=out.find(e=>e!==Y);if(!Y||!No)return;
  const L=layers.find(L2=>L2.includes(Y.b)&&L2.includes(No.b));if(L){const i=L.indexOf(Y.b),j=L.indexOf(No.b);if(i>j){L[i]=No.b;L[j]=Y.b}}})}
 const TB=d.type==='flow',gap=d.type==='er'?(d.notation==='chen'?70:130):TB?70:130,ngap=d.type==='er'?60:TB?70:50;
 const placeL=()=>{const p={};let off=0;layers.forEach(L=>{const along=L.map(v=>TB?G.map[v].w:G.map[v].h),thick=Math.max(...L.map(v=>TB?G.map[v].h:G.map[v].w));const total=along.reduce((s,a)=>s+a,0)+ngap*(L.length-1);let c=-total/2;
  L.forEach((v,i)=>{const q=c+along[i]/2;p[v]=TB?{x:q,y:off+thick/2}:{x:off+thick/2,y:q};c+=along[i]+ngap});off+=thick+gap});return p};
 let best=placeL(),bc=layoutCost(G,best);
 for(let pass=0;pass<6;pass++){let imp=false;for(const L of layers)for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){[L[i],L[j]]=[L[j],L[i]];const p=placeL(),c=layoutCost(G,p);if(c<bc-1e-6){best=p;bc=c;imp=true}else[L[i],L[j]]=[L[j],L[i]]}if(!imp)break}
 Object.assign(pos,d.type==='er'?annealGrid(G,best,bc):best);
 d.pos=pos;
}
function ensurePos(d,G){
 const has=G.nodes.filter(n=>d.pos[n.rid]);
 if(!has.length&&G.nodes.length){layout(d);return}
 G.nodes.forEach(n=>{if(d.pos[n.rid])return;
  const nb=G.edges.filter(e=>e.a===n.rid||e.b===n.rid).map(e=>e.a===n.rid?e.b:e.a).filter(x=>d.pos[x]);
  if(nb.length){const cx=nb.reduce((s,x)=>s+d.pos[x].x,0)/nb.length,cy=nb.reduce((s,x)=>s+d.pos[x].y,0)/nb.length;const a=Math.random()*Math.PI*2;d.pos[n.rid]={x:cx+Math.cos(a)*120,y:cy+Math.sin(a)*90}}
  else{const b=lastBox||{x:0,y:0,w:0,h:0};d.pos[n.rid]={x:b.x+b.w+120,y:b.y+40+Math.random()*80}}})
}

/* ---------- drawing ---------- */
const P=(p)=>`${p.x.toFixed(1)},${p.y.toFixed(1)}`;
function clip(n,tx,ty){const dx=tx-n.x,dy=ty-n.y;if(!dx&&!dy)return{x:n.x,y:n.y};const hw=n.w/2+2,hh=n.h/2+2;let t;
 if(n.shape==='circle'||n.shape==='ellipse')t=1/Math.sqrt((dx/hw)**2+(dy/hh)**2);
 else if(n.shape==='diamond')t=1/(Math.abs(dx)/hw+Math.abs(dy)/hh);
 else t=Math.min(dx?hw/Math.abs(dx):1e9,dy?hh/Math.abs(dy):1e9);
 return{x:n.x+dx*t,y:n.y+dy*t}}
function textBlock(lines,cx,cy,lh,fill,fs,w,anchor,under){const y0=cy-(lines.length-1)*lh/2;return `<text text-anchor="${anchor||'middle'}" font-size="${fs}" font-weight="${w}" fill="${fill}"${under?' text-decoration="underline"':''}>`+lines.map((l,i)=>`<tspan x="${cx}" y="${(y0+i*lh).toFixed(1)}" dominant-baseline="central">${esc(l)}</tspan>`).join('')+'</text>'}
function drawNode(d,r){
 const{w,h,c}=r,sw=r.st.strokeWidth||1.6,X=-w/2,Y=-h/2,wt=r.st.bold?700:500;
 const F=`fill="${c.f}" stroke="${c.s}" stroke-width="${sw}"`;let s='',lines=r.lines,cx=0,cy=0;
 switch(r.shape){
  case'rect':s=`<rect x="${X}" y="${Y}" width="${w}" height="${h}" ${F}/>`;break;
  case'rounded':s=`<rect x="${X}" y="${Y}" width="${w}" height="${h}" rx="10" ${F}/>`;break;
  case'pill':s=`<rect x="${X}" y="${Y}" width="${w}" height="${h}" rx="${h/2}" ${F}/>`;break;
  case'circle':s=`<circle r="${w/2}" ${F}/>`;if(r.num){s+=`<line x1="${-w*.3}" x2="${w*.3}" y1="${-(lines.length*r.lh)/2-2}" y2="${-(lines.length*r.lh)/2-2}" stroke="${c.s}" stroke-width="1"/>`+textBlock([r.num],0,-(lines.length*r.lh)/2-r.lh*.62,r.lh,c.t,r.fs-1,700);cy=r.lh*.25}break;
  case'ellipse':s=`<ellipse rx="${w/2}" ry="${h/2}" ${F}/>`;break;
  case'diamond':s=`<polygon points="0,${Y} ${w/2},0 0,${h/2} ${X},0" ${F}/>`;break;
  case'para':s=`<polygon points="${X+16},${Y} ${w/2},${Y} ${w/2-16},${h/2} ${X},${h/2}" ${F}/>`;break;
  case'doc':s=`<path d="M${X},${Y} H${w/2} V${h/2-8} C${w/4},${h/2-20} ${-w/4},${h/2+6} ${X},${h/2-6} Z" ${F}/>`;cy=-5;break;
  case'cyl':{const ry=9;s=`<path d="M${X},${Y+ry} A${w/2},${ry} 0 0 1 ${w/2},${Y+ry} V${h/2-ry} A${w/2},${ry} 0 0 1 ${X},${h/2-ry} Z" ${F}/><path d="M${X},${Y+ry} A${w/2},${ry} 0 0 0 ${w/2},${Y+ry}" fill="none" stroke="${c.s}" stroke-width="${sw}"/>`;cy=ry/2;break}
  case'openrect':case'lines':{const iw=48;s=`<rect x="${X}" y="${Y}" width="${w}" height="${h}" fill="${c.f}"/>`+(r.shape==='openrect'?`<path d="M${w/2},${Y} H${X} V${h/2} H${w/2}" fill="none" stroke="${c.s}" stroke-width="${sw}"/>`:`<path d="M${X},${Y} H${w/2} M${X},${h/2} H${w/2}" stroke="${c.s}" stroke-width="${sw}"/>`)+`<line x1="${X+iw}" x2="${X+iw}" y1="${Y}" y2="${h/2}" stroke="${c.s}" stroke-width="${sw}"/>`+textBlock([r.num||'D'],X+iw/2,0,r.lh,c.t,r.fs,700);cx=iw/2;break}
  case'gsprocess':{const bh=26;s=`<rect x="${X}" y="${Y}" width="${w}" height="${h}" rx="10" ${F}/><line x1="${X}" x2="${w/2}" y1="${Y+bh}" y2="${Y+bh}" stroke="${c.s}" stroke-width="${sw}"/>`+textBlock([r.num||''],0,Y+bh/2,r.lh,c.t,r.fs-1,700);cy=bh/2;break}
  case'table':{const hh=r.fs*2.3,rh=r.fs*1.6;s=`<rect x="${X}" y="${Y}" width="${w}" height="${h}" rx="6" fill="${c.b[0]}" stroke="${c.s}" stroke-width="${sw}"/><path d="M${X},${Y+hh} V${Y+6} Q${X},${Y} ${X+6},${Y} H${w/2-6} Q${w/2},${Y} ${w/2},${Y+6} V${Y+hh} Z" fill="${c.f}" stroke="${c.s}" stroke-width="${sw}"/>`+textBlock([lines.join(' ')],0,Y+hh/2,r.lh,c.t,r.fs,700);
   r.attrs.forEach((a,i)=>{const yy=Y+hh+4+rh*(i+.5);if(a.key)s+=`<text x="${X+10}" y="${yy}" dominant-baseline="central" font-size="${r.fs-3}" font-weight="700" fill="${/PK/.test(a.key)?'#c1121f':c.s}">${esc(a.key.replace(',','/'))}</text>`;s+=textBlock([a.name],X+48,yy,rh,c.b[1],r.fs-1,/PK/.test(a.key)?600:400,'start',/PK/.test(a.key))});
   return s}
  default:s=`<rect x="${X}" y="${Y}" width="${w}" height="${h}" ${F}/>`}
 if(r.dup){if(r.kind==='datastore')s+=`<line x1="${X+7}" x2="${X+7}" y1="${Y}" y2="${h/2}" stroke="${c.s}" stroke-width="${sw}"/>`;else s+=`<line x1="${w/2-16}" y1="${h/2}" x2="${w/2}" y2="${h/2-16}" stroke="${c.s}" stroke-width="${sw}"/>`}
 return s+textBlock(lines,cx,cy,r.lh,c.t,r.fs,wt,'middle',r.under);
}
function geom(a,b,off,mode){
 if(a===b){const x=a.x,y=a.y-a.h/2;const p1={x:x-14,y},p2={x:x+14,y};return{d:`M${P(p1)} C${x-40},${y-60} ${x+40},${y-60} ${P(p2)}`,p1,p2,q1:{x:x+40,y:y-60},q2:{x:x-40,y:y-60},m:{x,y:y-48}}}
 if(mode==='ortho'){const dx=b.x-a.x,dy=b.y-a.y;
  if(Math.abs(dx)>=Math.abs(dy)){const sx=a.x+Math.sign(dx)*a.w/2,ex=b.x-Math.sign(dx)*b.w/2,y1=a.y+off*.5,y2=b.y+off*.5,mx=(sx+ex)/2+off*.3;return{d:`M${sx},${y1} H${mx} V${y2} H${ex}`,p1:{x:sx,y:y1},p2:{x:ex,y:y2},q1:{x:mx,y:y2},q2:{x:mx,y:y1},m:{x:mx,y:(y1+y2)/2},pts:[{x:sx,y:y1},{x:mx,y:y1},{x:mx,y:y2},{x:ex,y:y2}]}}
  const sy=a.y+Math.sign(dy)*a.h/2,ey=b.y-Math.sign(dy)*b.h/2,x1=a.x+off*.5,x2=b.x+off*.5,my=(sy+ey)/2+off*.3;return{d:`M${x1},${sy} V${my} H${x2} V${ey}`,p1:{x:x1,y:sy},p2:{x:x2,y:ey},q1:{x:x2,y:my},q2:{x:x1,y:my},m:{x:(x1+x2)/2,y:my},pts:[{x:x1,y:sy},{x:x1,y:my},{x:x2,y:my},{x:x2,y:ey}]}}
 const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;
 if(!off){const p1=clip(a,b.x,b.y),p2=clip(b,a.x,a.y);return{d:`M${P(p1)} L${P(p2)}`,p1,p2,q1:p1,q2:p2,m:{x:(p1.x+p2.x)/2,y:(p1.y+p2.y)/2}}}
 const c={x:(a.x+b.x)/2+nx*off*2,y:(a.y+b.y)/2+ny*off*2},p1=clip(a,c.x,c.y),p2=clip(b,c.x,c.y);
 return{d:`M${P(p1)} Q${P(c)} ${P(p2)}`,p1,p2,c,q1:c,q2:c,m:{x:.25*p1.x+.5*c.x+.25*p2.x,y:.25*p1.y+.5*c.y+.25*p2.y}}
}
function geomPar(a,b,off){const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,c1=clip(a,b.x,b.y),c2=clip(b,a.x,a.y);
 const p1={x:c1.x+nx*off,y:c1.y+ny*off},p2={x:c2.x+nx*off,y:c2.y+ny*off};return{d:`M${P(p1)} L${P(p2)}`,p1,p2,q1:p1,q2:p2,pts:[p1,p2]}}
function ptsOf(G2){if(G2.pts)return G2.pts;if(G2.c){const o=[];for(let i=0;i<=12;i++){const t=i/12,u=1-t;o.push({x:u*u*G2.p1.x+2*u*t*G2.c.x+t*t*G2.p2.x,y:u*u*G2.p1.y+2*u*t*G2.c.y+t*t*G2.p2.y})}return o}return[G2.p1,G2.m,G2.p2]}
function pointAt(pts,t){let tot=0;const seg=[];for(let i=1;i<pts.length;i++){const l=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);seg.push(l);tot+=l}
 let want=tot*t;for(let i=0;i<seg.length;i++){if(want<=seg[i]||i===seg.length-1){const k=seg[i]?Math.min(1,want/seg[i]):0;return{x:pts[i].x+(pts[i+1].x-pts[i].x)*k,y:pts[i].y+(pts[i+1].y-pts[i].y)*k}}want-=seg[i]}return pts[0]}
/* flowchart routing plan: every line gets its own exit, entry, horizontal level and loop lane, so no two lines share a segment */
function flowPlan(G){
 const pl={},M=G.map,E=G.edges.filter(e=>M[e.a]&&M[e.b]&&e.a!==e.b),back=e=>{const a=M[e.a],b=M[e.b];return!(b.y-b.h/2>=a.y+a.h/2-2)};
 const fw=E.filter(e=>!back(e)),bk=E.filter(back),used={};
 fw.forEach(e=>{const a=M[e.a],b=M[e.b],dx=b.x-a.x,p=pl[e.id]={};if(a.kind==='decision'&&Math.abs(dx)>=6){p.tip=Math.sign(dx);used[e.a+(dx>0?'R':'L')]=1}});
 const grp=(arr,key)=>{const o={};arr.forEach(e=>{const k=key(e);if(k!=null)(o[k]=o[k]||[]).push(e)});return o};
 const fixed=n=>n.shape==='diamond'||n.shape==='circle';
 Object.entries(grp(fw.filter(e=>!pl[e.id].tip),e=>e.a)).forEach(([k,L])=>{const a=M[k];L.sort((p,q)=>M[p.b].x-M[q.b].x);const st=fixed(a)?0:Math.min(18,(a.w-24)/Math.max(1,L.length-1));L.forEach((e,i)=>pl[e.id].sx=a.x+(i-(L.length-1)/2)*st)});
 Object.entries(grp(fw,e=>e.b)).forEach(([k,L])=>{const b=M[k];L.sort((p,q)=>M[p.a].x-M[q.a].x);
  if(b.kind==='connector'||fixed(b)){let top=false;L.forEach((e,i)=>{const p=pl[e.id],ax=p.tip?null:(p.sx!=null?p.sx:M[e.a].x);
    if(ax!=null&&ax<b.x-3&&i===0)p.cside=-1;else if(ax!=null&&ax>b.x+3&&i===L.length-1)p.cside=1;else if(!top){p.nx=b.x;top=true}else p.cside=ax!=null&&ax<b.x?-1:1})}
  else{const st=Math.min(18,(b.w-24)/Math.max(1,L.length-1));L.forEach((e,i)=>pl[e.id].nx=b.x+(i-(L.length-1)/2)*st)}});
 // horizontal levels: lines crossing the same gap get different heights
 const need=fw.filter(e=>{const p=pl[e.id];return!p.tip&&!p.cside&&Math.abs(p.sx-p.nx)>=3});
 Object.values(grp(need,e=>Math.round(M[e.b].y-M[e.b].h/2))).forEach(L=>{L.sort((p,q)=>pl[p.id].sx-pl[q.id].sx);const top=Math.max(...L.map(e=>M[e.a].y+M[e.a].h/2)),bot=M[L[0].b].y-M[L[0].b].h/2,c=(top+bot)/2,st=Math.min(12,(bot-top-16)/Math.max(1,L.length));L.forEach((e,i)=>pl[e.id].my=c+(i-(L.length-1)/2)*st)});
 // loop-back lines: outer lanes for longer spans, separate exit and entry points
 bk.sort((p,q)=>Math.abs(M[p.a].y-M[p.b].y)-Math.abs(M[q.a].y-M[q.b].y));const lanes={'1':[],'-1':[]};
 bk.forEach(e=>{const a=M[e.a],b=M[e.b],side=used[e.a+'R']&&!used[e.a+'L']?-1:1,y0=Math.min(a.y,b.y)-40,y1=Math.max(a.y,b.y)+40;
  const ns=G.nodes.filter(n=>n.y+n.h/2>y0&&n.y-n.h/2<y1),edge=side>0?Math.max(...ns.map(n=>n.x+n.w/2)):Math.min(...ns.map(n=>n.x-n.w/2));
  const busy=lanes[side].filter(l=>l.y0<y1&&l.y1>y0).length;const lane=edge+side*(30+busy*18);lanes[side].push({y0,y1});pl[e.id]={back:1,side,lane}});
 Object.values(grp(bk,e=>e.a+':'+pl[e.id].side)).forEach(L=>{const a=M[L[0].a],st=fixed(a)?0:Math.min(14,(a.h-12)/Math.max(1,L.length));L.forEach((e,i)=>pl[e.id].ey=a.y+(i-(L.length-1)/2)*st)});
 Object.values(grp(bk,e=>e.b+':'+pl[e.id].side)).forEach(L=>{const b=M[L[0].b],st=fixed(b)?0:Math.min(14,(b.h-12)/Math.max(1,L.length));L.sort((p,q)=>pl[q.id].lane*pl[q.id].side-pl[p.id].lane*pl[p.id].side);L.forEach((e,i)=>pl[e.id].ny=b.y+(i-(L.length-1)/2)*st)});
 return pl}
function flowGeom(a,b,p){const mk=pts=>({d:'M'+pts.map(P).join(' L'),p1:pts[0],p2:pts[pts.length-1],q1:pts[pts.length-2],q2:pts[1],pts,m:pointAt(pts,.5)});
 if(p.back){const s=p.side;return mk([{x:a.x+s*a.w/2,y:p.ey},{x:p.lane,y:p.ey},{x:p.lane,y:p.ny},{x:b.x+s*b.w/2,y:p.ny}])}
 const ty=b.y-b.h/2;
 if(p.tip){const tx=a.x+p.tip*a.w/2,nx=p.cside?null:(p.nx!=null?p.nx:b.x);if(p.cside)return mk([{x:tx,y:a.y},{x:b.x-p.cside*0+(b.x>tx?-b.w/2:b.w/2)*0+b.x-b.x,y:a.y}].length?[{x:tx,y:a.y},{x:b.x+p.cside*b.w/2+p.cside*20,y:a.y},{x:b.x+p.cside*b.w/2+p.cside*20,y:b.y},{x:b.x+p.cside*b.w/2,y:b.y}]:[]);return mk([{x:tx,y:a.y},{x:nx,y:a.y},{x:nx,y:ty}])}
 const sx=p.sx!=null?p.sx:a.x,sy=a.y+a.h/2;
 if(p.cside)return mk([{x:sx,y:sy},{x:sx,y:b.y},{x:b.x+p.cside*b.w/2,y:b.y}]);
 const nx=p.nx!=null?p.nx:b.x;if(Math.abs(sx-nx)<3)return mk([{x:sx,y:sy},{x:sx,y:ty}]);
 const my=p.my!=null?p.my:(sy+ty)/2;return mk([{x:sx,y:sy},{x:sx,y:my},{x:nx,y:my},{x:nx,y:ty}])}
function unit(p,q){const L=Math.hypot(p.x-q.x,p.y-q.y)||1;return{x:(p.x-q.x)/L,y:(p.y-q.y)/L}}
function arrow(p,q,col,lw){const u=unit(p,q),s=8+lw*2,px=-u.y,py=u.x;return `<polygon points="${P(p)} ${(p.x-u.x*s+px*s*.45).toFixed(1)},${(p.y-u.y*s+py*s*.45).toFixed(1)} ${(p.x-u.x*s-px*s*.45).toFixed(1)},${(p.y-u.y*s-py*s*.45).toFixed(1)}" fill="${col}"/>`}
function crow(p,q,card,col,lw,bg){const u=unit(p,q),px=-u.y,py=u.x,at=(k,o)=>({x:p.x-u.x*k+px*o,y:p.y-u.y*k+py*o}),ln=(a,b)=>`<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="${col}" stroke-width="${lw}"/>`;
 let s='';const many=/N/.test(card),zero=/^0/.test(card);
 if(many){const q0=at(15,0);s+=ln(q0,at(0,9))+ln(q0,at(0,0))+ln(q0,at(0,-9))}else s+=ln(at(9,8),at(9,-8));
 if(zero){const c=at(many?25:23,0);s+=`<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="5" fill="${bg}" stroke="${col}" stroke-width="${lw}"/>`}else s+=ln(at(many?21:16,8),at(many?21:16,-8));
 return s}
/* orthogonal routing: each flow its own line, ports spread along the sides */
function portPt(n,side,c){const hor=side==='t'||side==='b',s=(side==='t'||side==='l')?-1:1,round=n.shape==='circle'||n.shape==='ellipse';
 if(hor){const dx=c-n.x;let dy=n.h/2;if(round)dy=n.h/2*Math.sqrt(Math.max(0,1-(dx/(n.w/2))**2));else if(n.shape==='diamond')dy=n.h/2*(1-Math.abs(dx)/(n.w/2));return{x:c,y:n.y+s*dy}}
 const dy=c-n.y;let dx=n.w/2;if(round)dx=n.w/2*Math.sqrt(Math.max(0,1-(dy/(n.h/2))**2));else if(n.shape==='diamond')dx=n.w/2*(1-Math.abs(dy)/(n.h/2));else if(n.shape==='para')dx=n.w/2-8;return{x:n.x+s*dx,y:c}}
function routeSep(d,G,groups){
 const sp=sepGap(d),pp=13,M=10,sides={},routes=[];
 const reg=(n,side,key,fixed)=>{const o={n,side,key,fixed,c:fixed};(sides[n.rid+':'+side]=sides[n.rid+':'+side]||[]).push(o);return o};
 const bx=r=>({l:r.x-r.w/2,r:r.x+r.w/2,t:r.y-r.h/2,b:r.y+r.h/2});
 for(const g of groups){const A=G.map[g[0].a],B=G.map[g[0].b];if(!A||!B)continue;
  if(A===B){g.forEach(e=>routes.push({e,A,B,kind:'self'}));continue}
  const a=bx(A),b=bx(B),dx=B.x-A.x,dy=B.y-A.y,sx=Math.sign(dx)||1,sy=Math.sign(dy)||1;
  const gapx=Math.max(a.l,b.l)-Math.min(a.r,b.r),gapy=Math.max(a.t,b.t)-Math.min(a.b,b.b);
  const oy0=Math.max(a.t,b.t)+M,oy1=Math.min(a.b,b.b)-M,ox0=Math.max(a.l,b.l)+M,ox1=Math.min(a.r,b.r)-M;
  let rel=gapx>0&&oy1>=oy0&&(gapx>=gapy||ox1<ox0)?'H':gapy>0&&ox1>=ox0?'V':gapx>0&&oy1>=oy0?'H':(gapx>0||gapy>0)?'L':'X';
  if(rel==='H'||rel==='V'){const H=rel==='H',s1=H?sx:sy,aS=H?(s1>0?'r':'l'):(s1>0?'b':'t'),bS=H?(s1>0?'l':'r'):(s1>0?'t':'b'),lo=H?oy0:ox0,hi=H?oy1:ox1,len=hi-lo,gap=H?sp:Math.max(sp,40);
   const cor=H?{l:Math.min(a.r,b.r),r:Math.max(a.l,b.l),t:lo,b:hi}:{l:lo,r:hi,t:Math.min(a.b,b.b),b:Math.max(a.t,b.t)};
   const corB=G.nodes.some(o=>{if(o===A||o===B)return false;const q=bx(o);return q.l<cor.r&&q.r>cor.l&&q.t<cor.b&&q.b>cor.t});
   const cap=corB?0:Math.max(1,Math.floor(len/gap)+1),nb=Math.min(g.length,cap),st=nb>1?Math.min(gap,len/(nb-1)):0,c0=(lo+hi)/2;
   g.slice(0,nb).forEach((e,i)=>{const c=c0+(i-(nb-1)/2)*st;routes.push({e,A,B,kind:'band',ea:reg(A,aS,0,c),eb:reg(B,bS,0,c),aS,bS})});
   const sA=H?['t','b']:['l','r'],rest=g.slice(nb),o1=[],o2=[];
   // loops go round the side that has no other shape in the way
   const clear=w=>{let m=1e9;G.nodes.forEach(o=>{if(o===A||o===B)return;const q=bx(o);[a,b].forEach(z=>{if(H){if(q.r>z.l&&q.l<z.r){const dd=w?q.t-z.b:z.t-q.b;if(dd>=0)m=Math.min(m,dd)}}else if(q.b>z.t&&q.t<z.b){const dd=w?q.l-z.r:z.l-q.r;if(dd>=0)m=Math.min(m,dd)}})});return m};
   const c0b=clear(0),c1b=clear(1),b0=c0b<420,b1=c1b<420,pick=b0&&b1?(c1b>=c0b?1:0):null;
   rest.forEach((e,i)=>(pick!=null?(pick?o2:o1):(b0&&!b1)?o2:(b1&&!b0)?o1:(i%2?o2:o1)).push(e));
   [o1,o2].forEach((lst,w)=>lst.forEach((e,rank)=>{const side=sA[w],k1=s1>0?1e6-rank:-1e6+rank,k2=s1>0?-1e6+rank:1e6-rank;routes.push({e,A,B,kind:'U',side,rank,H,ea:reg(A,side,k1),eb:reg(B,side,k2)})}));
  }else if(rel==='L'){const pr=sx*sy<0?1:-1;
   g.forEach((e,i)=>{if(i%2===0){const aS=sx>0?'r':'l',bS=sy>0?'t':'b';routes.push({e,A,B,kind:'L1',aS,bS,ea:reg(A,aS,B.y+1e-3*i),eb:reg(B,bS,A.x+1e-3*i*pr)})}
    else{const aS=sy>0?'b':'t',bS=sx>0?'l':'r';routes.push({e,A,B,kind:'L2',aS,bS,ea:reg(A,aS,B.x+1e-3*i),eb:reg(B,bS,A.y+1e-3*i*pr)})}});
  }else g.forEach(e=>routes.push({e,A,B,kind:'X'}));
 }
 for(const k in sides){const arr=sides[k],n=arr[0].n,side=arr[0].side,hor=side==='t'||side==='b',gap=hor?pp:sp;
  const round=n.shape==='circle'||n.shape==='ellipse',half=(hor?n.w:n.h)/2,lim=Math.max(4,half*(round?.74:n.shape==='diamond'?.5:1)-M),ctr=hor?n.x:n.y,lo=ctr-lim,hi=ctr+lim;
  const fixed=arr.filter(o=>o.fixed!=null),free=arr.filter(o=>o.fixed==null).sort((p,q)=>p.key-q.key);if(!free.length)continue;
  let ivs=[[lo,hi]];if(fixed.length){const f0=Math.min(...fixed.map(o=>o.c))-gap*.8,f1=Math.max(...fixed.map(o=>o.c))+gap*.8;ivs=[[lo,f0],[f1,hi]].filter(([x,y])=>y-x>=0);if(!ivs.length)ivs=[[lo,hi]]}
  const tot=ivs.reduce((s2,[x,y])=>s2+(y-x),0)||1;let idx=0;
  ivs.forEach(([x,y],j)=>{const cnt=j===ivs.length-1?free.length-idx:Math.round(free.length*(y-x)/tot),part=free.slice(idx,idx+cnt);idx+=cnt;
   const st=part.length>1?Math.min(gap,(y-x)/(part.length-1)):0,mid=(x+y)/2;part.forEach((o,i)=>o.c=mid+(i-(part.length-1)/2)*st)})}
 return routes.map(r=>{const{A,B}=r;let pts;
  if(r.kind==='self'){const x=A.x,y=A.y-A.h/2;pts=[{x:x-14,y},{x:x-14,y:y-34},{x:x+14,y:y-34},{x:x+14,y}]}
  else if(r.kind==='band')pts=[portPt(A,r.aS,r.ea.c),portPt(B,r.bS,r.eb.c)];
  else if(r.kind==='U'){const pa=portPt(A,r.side,r.ea.c),pb=portPt(B,r.side,r.eb.c),a=bx(A),b=bx(B),off=22+r.rank*(r.H?sp:Math.max(sp,40));
   if(r.side==='t'){const lv=Math.min(a.t,b.t)-off;pts=[pa,{x:pa.x,y:lv},{x:pb.x,y:lv},pb]}else if(r.side==='b'){const lv=Math.max(a.b,b.b)+off;pts=[pa,{x:pa.x,y:lv},{x:pb.x,y:lv},pb]}
   else if(r.side==='l'){const lv=Math.min(a.l,b.l)-off;pts=[pa,{x:lv,y:pa.y},{x:lv,y:pb.y},pb]}else{const lv=Math.max(a.r,b.r)+off;pts=[pa,{x:lv,y:pa.y},{x:lv,y:pb.y},pb]}}
  else if(r.kind==='L1'){const pa=portPt(A,r.aS,r.ea.c),pb=portPt(B,r.bS,r.eb.c);pts=[pa,{x:pb.x,y:pa.y},pb]}
  else if(r.kind==='L2'){const pa=portPt(A,r.aS,r.ea.c),pb=portPt(B,r.bS,r.eb.c);pts=[pa,{x:pa.x,y:pb.y},pb]}
  else pts=[clip(A,B.x,B.y),clip(B,A.x,A.y)];
  if(r.e.a!==A.rid)pts=pts.slice().reverse();
  return{e:r.e,pts}})
}
/* overlap guard: checks every finished line, and re-routes any line that runs on top of another line or through a shape */
function inShape(n,x,y,sh){const dx=x-n.x,dy=y-n.y,hw=n.w/2-sh,hh=n.h/2-sh;if(hw<=0||hh<=0)return false;
 if(n.shape==='circle'||n.shape==='ellipse')return(dx/hw)**2+(dy/hh)**2<1;if(n.shape==='diamond')return Math.abs(dx)/hw+Math.abs(dy)/hh<1;return Math.abs(dx)<hw&&Math.abs(dy)<hh}
function segsOf(pts){const o=[];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];if(Math.hypot(a.x-b.x,a.y-b.y)<.5)continue;o.push({a,b,h:Math.abs(a.y-b.y)<.5,v:Math.abs(a.x-b.x)<.5})}return o}
function segOv(s,t){if(s.h&&t.h&&Math.abs(s.a.y-t.a.y)<6)return Math.min(Math.max(s.a.x,s.b.x),Math.max(t.a.x,t.b.x))-Math.max(Math.min(s.a.x,s.b.x),Math.min(t.a.x,t.b.x));
 if(s.v&&t.v&&Math.abs(s.a.x-t.a.x)<6)return Math.min(Math.max(s.a.y,s.b.y),Math.max(t.a.y,t.b.y))-Math.max(Math.min(s.a.y,s.b.y),Math.min(t.a.y,t.b.y));
 if(!s.h&&!s.v&&!t.h&&!t.v){const L=Math.hypot(s.b.x-s.a.x,s.b.y-s.a.y),cr=p=>Math.abs((s.b.x-s.a.x)*(p.y-s.a.y)-(s.b.y-s.a.y)*(p.x-s.a.x))/L;
  if(cr(t.a)<4&&cr(t.b)<4){const pr=p=>((p.x-s.a.x)*(s.b.x-s.a.x)+(p.y-s.a.y)*(s.b.y-s.a.y))/L,u=pr(t.a),v=pr(t.b);return Math.min(L,Math.max(u,v))-Math.max(0,Math.min(u,v))}}return 0}
function thruCount(G,pts){let c=0;const tot=pts.length;for(let i=1;i<tot;i++){const a=pts[i-1],b=pts[i],L=Math.hypot(b.x-a.x,b.y-a.y);
 for(let k=(i===1?4:0);k<=L-(i===tot-1?4:0);k+=4){const x=a.x+(b.x-a.x)*k/(L||1),y=a.y+(b.y-a.y)*k/(L||1);for(const n of G.nodes)if(inShape(n,x,y,2)){c++;break}}}return c}
function routeConf(r,others){let c=0;const S=segsOf(r.pts);for(const o of others){if(o===r)continue;for(const s of S)for(const t of o.S)if(segOv(s,t)>4)c++}return c}
function guardRoutes(G,list){
 list.forEach(r=>{r.S=segsOf(r.pts);r.ortho=r.S.every(s=>s.h||s.v)});
 list.forEach(r=>{r.bad=thruCount(G,r.pts)*10+routeConf(r,list)});
 const acc=list.filter(r=>!r.bad),todo=list.filter(r=>r.bad).sort((p,q)=>p.bad-q.bad);
 for(const r of todo){if(!thruCount(G,r.pts)&&!routeConf(r,acc)){acc.push(r);continue}
  const np=astarRoute(G,r.A,r.B,acc);
  if(np){const old=thruCount(G,r.pts)*10+routeConf(r,acc);r.pts=np;r.S=segsOf(np);const nw=thruCount(G,np)*10+routeConf(r,acc);r.moved=nw<old||old>0}
  acc.push(r)}
 return list}
function astarRoute(G,A,B,acc){
 const pad=8,R=G.nodes.map(n=>({l:n.x-n.w/2-pad,r:n.x+n.w/2+pad,t:n.y-n.h/2-pad,b:n.y+n.h/2+pad}));
 const blockedPt=(x,y)=>R.some(q=>x>q.l+.5&&x<q.r-.5&&y>q.t+.5&&y<q.b-.5);
 const ends=[];acc.forEach(o=>{ends.push(o.pts[0],o.pts[o.pts.length-1])});
 const N=[{x:1,y:0},{x:-1,y:0},{x:0,y:1},{x:0,y:-1}],SD={r:0,l:1,b:2,t:3};
 const ports=(n)=>{const o=[];for(const s of['r','l','b','t']){const hor=s==='t'||s==='b',round=n.shape==='circle'||n.shape==='ellipse',half=(hor?n.w:n.h)/2,lim=Math.max(2,half*(round?.7:n.shape==='diamond'?.3:1)-10),ctr=hor?n.x:n.y;
   for(const k of[0,1,-1,2,-2,3,-3,4,-4]){const c=ctr+k*14;if(Math.abs(c-ctr)>lim)continue;const p=portPt(n,s,c);if(ends.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<9))continue;
    const d=SD[s],st={x:hor?p.x:n.x+N[d].x*(n.w/2+18),y:hor?n.y+N[d].y*(n.h/2+18):p.y};if(blockedPt(st.x,st.y))continue;o.push({p,st,d});break}}return o};
 const PA=ports(A),PB=ports(B);if(!PA.length||!PB.length)return null;
 let xs=[],ys=[];G.nodes.forEach(n=>{xs.push(n.x,n.x-n.w/2-16,n.x+n.w/2+16,n.x-n.w/2-30,n.x+n.w/2+30);ys.push(n.y,n.y-n.h/2-16,n.y+n.h/2+16,n.y-n.h/2-30,n.y+n.h/2+30)});
 PA.concat(PB).forEach(q=>{xs.push(q.st.x);ys.push(q.st.y)});
 const uniq=a=>{a.sort((p,q)=>p-q);const o=[];a.forEach(v=>{if(!o.length||v-o[o.length-1]>1)o.push(v)});const m=[];for(let i=0;i<o.length;i++){m.push(o[i]);if(i<o.length-1&&o[i+1]-o[i]>24)m.push((o[i]+o[i+1])/2)}return m};
 xs=uniq(xs);ys=uniq(ys);const nx=xs.length,ny=ys.length,np=nx*ny;if(np>90000)return null;
 const bl=new Uint8Array(np);for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)bl[i*ny+j]=blockedPt(xs[i],ys[j])?1:0;
 const near=(a,v)=>{let k=0;for(let i=1;i<a.length;i++)if(Math.abs(a[i]-v)<Math.abs(a[k]-v))k=i;return k};
 const HS={},VS=[],HL=[],VL={};acc.forEach(o=>o.S.forEach(s=>{if(s.h){const k=Math.round(s.a.y);(HS[k]=HS[k]||[]).push([Math.min(s.a.x,s.b.x),Math.max(s.a.x,s.b.x)]);HL.push(s)}else if(s.v){const k=Math.round(s.a.x);(VL[k]=VL[k]||[]).push([Math.min(s.a.y,s.b.y),Math.max(s.a.y,s.b.y)]);VS.push(s)}}));
 const ovH=(y,x0,x1)=>{for(let k=Math.round(y)-6;k<=Math.round(y)+6;k++){const L=HS[k];if(L)for(const[a,b]of L)if(Math.min(b,x1)-Math.max(a,x0)>1)return true}return false};
 const ovV=(x,y0,y1)=>{for(let k=Math.round(x)-6;k<=Math.round(x)+6;k++){const L=VL[k];if(L)for(const[a,b]of L)if(Math.min(b,y1)-Math.max(a,y0)>1)return true}return false};
 const crossH=(y,x0,x1)=>{let c=0;for(const s of VS){const x=s.a.x;if(x>x0+1&&x<x1-1&&y>Math.min(s.a.y,s.b.y)+1&&y<Math.max(s.a.y,s.b.y)-1)c++}return c};
 const crossV=(x,y0,y1)=>{let c=0;for(const s of HL){const y=s.a.y;if(y>y0+1&&y<y1-1&&x>Math.min(s.a.x,s.b.x)+1&&x<Math.max(s.a.x,s.b.x)-1)c++}return c};
 const dist=new Float64Array(np*4).fill(Infinity),prev=new Int32Array(np*4).fill(-1),goal=new Map();
 PB.forEach(q=>goal.set(near(xs,q.st.x)*ny+near(ys,q.st.y),q));
 const heap=[];const push=(f,s)=>{heap.push([f,s]);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}};
 const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return top};
 const hx=Math.min(...PB.map(q=>q.st.x)),hy=Math.min(...PB.map(q=>q.st.y));const H=(i,j)=>Math.abs(xs[i]-B.x)+Math.abs(ys[j]-B.y)-(B.w+B.h)/2-40;
 const startOf=new Map();
 PA.forEach(q=>{const i=near(xs,q.st.x),j=near(ys,q.st.y),s=(i*ny+j)*4+q.d,c=18+(ovH(q.p.y,Math.min(q.p.x,q.st.x),Math.max(q.p.x,q.st.x))||ovV(q.p.x,Math.min(q.p.y,q.st.y),Math.max(q.p.y,q.st.y))?3000:0);if(c<dist[s]){dist[s]=c;startOf.set(s,q);push(c+Math.max(0,H(i,j)),s)}});
 let best=null,bestC=Infinity,iter=0;
 while(heap.length&&iter++<400000){const[f,s]=pop();const c=dist[s];if(f-Math.max(0,0)>bestC)break;const pid=s>>2,d=s&3,i=(pid/ny)|0,j=pid%ny;
  if(c+Math.max(0,H(i,j))>f+1e-6)continue;
  const g=goal.get(pid);if(g){const need=g.d^1;let fc=c+18+(d===need?0:25)+((g.d<2?ovH(g.p.y,Math.min(g.p.x,xs[i]),Math.max(g.p.x,xs[i])):ovV(g.p.x,Math.min(g.p.y,ys[j]),Math.max(g.p.y,ys[j])))?3000:0);
   if(d===g.d)fc+=500;if(fc<bestC){bestC=fc;best={s,g}}}
  for(let nd=0;nd<4;nd++){if(nd===(d^1))continue;const ni=i+(nd===0?1:nd===1?-1:0),nj=j+(nd===2?1:nd===3?-1:0);if(ni<0||nj<0||ni>=nx||nj>=ny)continue;const q=ni*ny+nj;if(bl[q])continue;
   const x0=xs[i],y0=ys[j],x1=xs[ni],y1=ys[nj];if(blockedPt((x0+x1)/2,(y0+y1)/2))continue;
   let w=Math.abs(x1-x0)+Math.abs(y1-y0)+(nd===d?0:25);
   if(nd<2){const a=Math.min(x0,x1),b=Math.max(x0,x1);if(ovH(y0,a,b))w+=3000;w+=crossH(y0,a,b)*120}else{const a=Math.min(y0,y1),b=Math.max(y0,y1);if(ovV(x0,a,b))w+=3000;w+=crossV(x0,a,b)*120}
   const ns=q*4+nd,nc=c+w;if(nc<dist[ns]){dist[ns]=nc;prev[ns]=s;push(nc+Math.max(0,H(ni,nj)),ns)}}}
 if(!best)return null;
 const path=[];let s=best.s;while(s>=0){const pid=s>>2;path.push({x:xs[(pid/ny)|0],y:ys[pid%ny]});if(prev[s]<0)break;s=prev[s]}
 const q0=startOf.get(s);if(!q0)return null;path.reverse();
 const pts=[q0.p].concat(path,[best.g.p]),o=[];
 pts.forEach(p=>{if(o.length&&Math.hypot(o[o.length-1].x-p.x,o[o.length-1].y-p.y)<.5)return;o.push({x:p.x,y:p.y});while(o.length>=3){const a=o[o.length-3],b=o[o.length-2],c=o[o.length-1];if((Math.abs(a.x-b.x)<.5&&Math.abs(b.x-c.x)<.5)||(Math.abs(a.y-b.y)<.5&&Math.abs(b.y-c.y)<.5))o.splice(o.length-2,1);else break}});
 return o}
function drawEdges(d,G){
 const T=theme(d),groups={},boxes=G.nodes.map(n=>({x:n.x-n.w/2-4,y:n.y-n.h/2-4,w:n.w+8,h:n.h+8}));let out='',labels='';
 const hit=b=>boxes.some(o=>b.x<o.x+o.w&&b.x+b.w>o.x&&b.y<o.y+o.h&&b.y+b.h>o.y);
 G.edges.forEach(e=>{const k=[e.a,e.b].sort().join('|');(groups[k]=groups[k]||[]).push(e)});
 const sepG=[];for(const k in groups)if(groups[k].some(e=>e.sep)){sepG.push(groups[k]);delete groups[k]}
 const FP=d.type==='flow'&&d.style.line!=='curved'?flowPlan(G):null,GEO=new Map(),mkG=pts=>({d:'M'+pts.map(P).join(' L'),p1:pts[0],p2:pts[pts.length-1],q1:pts[pts.length-2],q2:pts[1],pts,m:pointAt(pts,.5)});
 const SR=sepG.length?routeSep(d,G,sepG):[];
 for(const k in groups){const g=groups[k];g.forEach((e,i)=>{const a=G.map[e.a],b=G.map[e.b];if(!a||!b)return;const mode=d.style.line;
  let off=g.length>1?(i-(g.length-1)/2)*(mode==='curved'?46:24):(mode==='curved'?Math.min(60,Math.hypot(b.x-a.x,b.y-a.y)*.14):0);if(e.a>e.b)off=-off;
  GEO.set(e,{off,G2:FP&&FP[e.id]&&a!==b?flowGeom(a,b,FP[e.id]):a===b||mode!=='straight'?geom(a,b,off,mode):geomPar(a,b,off)})})}
 if(d.style.line!=='curved'){const L=[];SR.forEach(r=>{const A=G.map[r.e.a],B=G.map[r.e.b];if(A&&B&&A!==B)L.push({A,B,pts:r.pts,r})});
  GEO.forEach((v,e)=>{const A=G.map[e.a],B=G.map[e.b];if(A!==B&&v.G2.pts)L.push({A,B,pts:v.G2.pts,v})});
  guardRoutes(G,L).forEach(x=>{if(!x.moved)return;if(x.r)x.r.pts=x.pts;else{x.v.G2=mkG(x.pts);x.v.moved=1}})}
 if(SR.length){const T2=theme(d);SR.forEach(({e,pts})=>{
  const es=(e.e&&e.e.style)||{},col=es.color||T2.line,lw=es.width||d.style.lineWidth,dash=es.dash==='dash'?' stroke-dasharray="8 6"':es.dash==='dot'?' stroke-dasharray="2 5"':'',dd='M'+pts.map(P).join(' L');
  const isSel=sel&&sel.t==='edge'&&e.src===sel.id,n=pts.length,ar=(e.e&&e.e.arrow)||'end';
  out+=`<g class="ed" data-src="${esc(e.src||'')}">${isSel?`<path d="${dd}" fill="none" stroke="#2f80ed" stroke-opacity=".35" stroke-width="${lw+8}" stroke-linejoin="round"/>`:''}<path d="${dd}" fill="none" stroke="${col}" stroke-width="${lw}" stroke-linejoin="round"${dash}/><path d="${dd}" fill="none" stroke="transparent" stroke-width="14"/>${ar==='end'||ar==='both'?arrow(pts[n-1],pts[n-2],col,lw):''}${ar==='both'?arrow(pts[0],pts[1],col,lw):''}</g>`;
  if(!e.label)return;
  const fs=es.fontSize||d.style.fontSize-1,f=fontStr(d,fs,400),ls=wrap(e.label,300,f),lh=fs*1.25,tc=es.textColor||(d.style.theme==='vivid'?'#1b1f27':T2.text),bw=Math.max(...ls.map(l=>tw(l,f)))+6,bh=ls.length*lh+2;
  let si=0,bl=-1,hz=false;for(let i=1;i<n;i++){const h=Math.abs(pts[i].y-pts[i-1].y)<.5,l=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y)+(h?1e5:0);if(l>bl){bl=l;si=i;hz=h}}
  const p0=pts[si-1],p1=pts[si];let best=null;
  for(const side of[1,-1])for(const t of[.5,.35,.65,.22,.78]){if(best&&!best.bad)break;const q={x:p0.x+(p1.x-p0.x)*t,y:p0.y+(p1.y-p0.y)*t};
   const cx=hz?q.x:q.x+side*(bw/2+5),cy=hz?q.y-side*(bh/2+2):q.y,b={x:cx-bw/2,y:cy-bh/2,w:bw,h:bh};const bad=hit(b);if(!best||(best.bad&&!bad))best={...b,bad}}
  boxes.push(best);const cx=best.x+bw/2,cy=best.y+bh/2;
  labels+=`<g class="ed" data-src="${esc(e.src||'')}"><text text-anchor="middle" font-size="${fs}" fill="${tc}" stroke="${T2.bg}" stroke-width="4" stroke-linejoin="round" paint-order="stroke">`+ls.map((l,j)=>`<tspan x="${cx.toFixed(1)}" y="${(cy-(ls.length-1)*lh/2+j*lh).toFixed(1)}" dominant-baseline="central">${esc(l)}</tspan>`).join('')+'</text></g>'})}
 for(const k in groups){const g=groups[k];g.forEach((e,i)=>{
  const a=G.map[e.a],b=G.map[e.b];if(!a||!b)return;
  const es=(e.e&&e.e.style)||{},col=es.color||T.line,lw=es.width||d.style.lineWidth,mode=d.style.line;
  const gv=GEO.get(e),off=gv.moved?0:gv.off,G2=gv.G2,dash=es.dash==='dash'?' stroke-dasharray="8 6"':es.dash==='dot'?' stroke-dasharray="2 5"':'';
  const isSel=sel&&sel.t==='edge'&&e.src===sel.id;
  out+=`<g class="ed" data-src="${esc(e.src||'')}">`;
  if(isSel)out+=`<path d="${G2.d}" fill="none" stroke="#2f80ed" stroke-opacity=".35" stroke-width="${lw+8}" stroke-linecap="round"/>`;
  out+=`<path d="${G2.d}" fill="none" stroke="${col}" stroke-width="${lw}"${dash}/>`;
  if(e.src)out+=`<path d="${G2.d}" fill="none" stroke="transparent" stroke-width="16"/>`;
  if(d.type==='er'&&!e.plain){out+=crow(G2.p2,G2.q1,e.e.toCard||'',col,lw,T.bg)+crow(G2.p1,G2.q2,e.e.fromCard||'',col,lw,T.bg)}
  else if(!e.plain){const ar=(e.e&&e.e.arrow)||'end';if(ar==='end'||ar==='both')out+=arrow(G2.p2,G2.q1,col,lw);if(ar==='both')out+=arrow(G2.p1,G2.q2,col,lw)}
  if(e.cardB){const p=e.atEnd?G2.p2:G2.p1,q=e.atEnd?G2.q1:G2.q2,u=unit(p,q),pt={x:p.x-u.x*16-u.y*11,y:p.y-u.y*16+u.x*11};out+=`<text x="${pt.x.toFixed(1)}" y="${pt.y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="${d.style.fontSize}" font-weight="700" fill="${d.style.theme==='vivid'?'#1b1f27':T.text}" stroke="${T.bg}" stroke-width="4" paint-order="stroke">${esc(e.cardB)}</text>`}
  out+='</g>';
  if(e.label){const fs=es.fontSize||d.style.fontSize-1,f=fontStr(d,fs,400),ls=wrap(e.label,150,f),lh=fs*1.25,tc=es.textColor||(d.style.theme==='vivid'?'#1b1f27':T.text);
   const bw=Math.max(...ls.map(l=>tw(l,f)))+8,bh=ls.length*lh+4,pts=ptsOf(G2);
   // push the label to the outer side of its own line when two lines run side by side
   const dx=G2.p2.x-G2.p1.x,dy=G2.p2.y-G2.p1.y,L=Math.hypot(dx,dy)||1;let nx=0,ny=0;
   if(off&&mode==='straight'){nx=-dy/L*Math.sign(off);ny=dx/L*Math.sign(off)}
   const push=(Math.abs(nx)*bw/2+Math.abs(ny)*bh/2)+4;
   let best=null;if(a.kind==='decision'&&G2.pts&&G2.pts.length>1){const s0=G2.pts[0],s1=G2.pts[1],hz=Math.abs(s0.y-s1.y)<.5,mx=(s0.x+s1.x)/2,my2=(s0.y+s1.y)/2;const bx2=hz?{x:mx-bw/2,y:my2-bh-3,w:bw,h:bh}:{x:mx+6,y:my2-bh/2,w:bw,h:bh};if(!hit(bx2))best=bx2}
   if(!best)for(const t of[.5,.4,.6,.32,.68,.25,.75,.18,.82]){const q=pointAt(pts,t),cx=q.x+nx*push,cy=q.y+ny*push,bx={x:cx-bw/2,y:cy-bh/2,w:bw,h:bh};if(!hit(bx)){best=bx;break}if(!best)best=bx}
   boxes.push(best);const cx=best.x+bw/2,cy=best.y+bh/2;
   labels+=`<g class="ed" data-src="${esc(e.src||'')}"><text text-anchor="middle" font-size="${fs}" fill="${tc}" stroke="${T.bg}" stroke-width="5" stroke-linejoin="round" paint-order="stroke">`+ls.map((l,j)=>`<tspan x="${cx.toFixed(1)}" y="${(cy-(ls.length-1)*lh/2+j*lh).toFixed(1)}" dominant-baseline="central">${esc(l)}</tspan>`).join('')+'</text></g>'}
 })}
 return out+labels;
}
function drawDoc(d,live){
 if(d.type==='seq')return drawSeq(d,live);
 const G=build(d);ensurePos(d,G);G.nodes.forEach(n=>{const p=d.pos[n.rid];n.x=p.x;n.y=p.y});
 let x1=1e9,y1=1e9,x2=-1e9,y2=-1e9;G.nodes.forEach(n=>{x1=Math.min(x1,n.x-n.w/2);y1=Math.min(y1,n.y-n.h/2-(d.type==='context'?0:0));x2=Math.max(x2,n.x+n.w/2);y2=Math.max(y2,n.y+n.h/2)});
 if(!G.nodes.length){x1=y1=-100;x2=y2=100}
 const box={x:x1,y:y1,w:x2-x1,h:y2-y1};
 const edges=drawEdges(d,G);
 const nodes=G.nodes.map(n=>{const isSel=live&&sel&&((sel.t==='node'&&n.src===sel.id&&n.kind!=='attr')||(sel.t==='edge'&&n.kind==='rel'&&n.src===sel.id));const isCon=live&&connect&&connect.from===n.rid;
  return `<g class="nd" data-rid="${esc(n.rid)}" transform="translate(${n.x.toFixed(1)},${n.y.toFixed(1)})">${drawNode(d,n)}${isSel||isCon?`<rect x="${-n.w/2-6}" y="${-n.h/2-6}" width="${n.w+12}" height="${n.h+12}" rx="8" fill="none" stroke="${isCon?'#c1121f':'#2f80ed'}" stroke-width="2" stroke-dasharray="5 4"/>`:''}</g>`}).join('');
 return{html:`<g font-family="'${d.style.font}', 'IBM Plex Sans Thai', sans-serif">${edges}${nodes}</g>`,box,G};
}
function draw(){
 const d=D(),root=$('#root'),wrapEl=$('#wrap');if(!d){root.innerHTML='';return}
 let r;try{r=drawDoc(d,true)}catch(err){root.innerHTML='';$('#hint').textContent='วาดไดอะแกรมนี้ไม่สำเร็จ ลองกด จัดเรียงอัตโนมัติ หรือ ↶ ('+(err&&err.message||err)+')';console.error(err);return}
 if(d.nodes.length&&!r.G.nodes.length){$('#hint').textContent='วาดไดอะแกรมนี้ไม่สำเร็จ ลองกด จัดเรียงอัตโนมัติ';}
 root.innerHTML=r.html;lastBox=r.box;try{const q=root.getBBox(),b=r.box;if(q.width>0&&q.height>0){const x1=Math.min(b.x,q.x),y1=Math.min(b.y,q.y);lastBox={x:x1,y:y1,w:Math.max(b.x+b.w,q.x+q.width)-x1,h:Math.max(b.y+b.h,q.y+q.height)-y1}}}catch(e){}applyView();
 const T=theme(d);wrapEl.style.backgroundColor=T.bg;
 wrapEl.style.backgroundImage=d.style.grid?`linear-gradient(${T.grid} 1px,transparent 1px),linear-gradient(90deg,${T.grid} 1px,transparent 1px)`:'none';
 $('#hint').textContent=connect?(connect.from?'คลิกรูปทรงปลายทางเพื่อลากเส้น (กด Esc เพื่อยกเลิก)':'โหมดลากเส้น: คลิกรูปทรงต้นทาง'):(d.nodes.length?'':d.type==='seq'?'ยังว่างอยู่ พิมพ์โค้ด Mermaid ที่แผงด้านขวา กดปุ่มเพิ่มด้านบน หรือให้ AI สร้างจากไอเดียทางซ้าย':'ยังว่างอยู่ เพิ่มรูปทรงจากแถบด้านบน หรือให้ AI สร้างจากไอเดียทางซ้าย');
}
function applyView(){$('#root').setAttribute('transform',`translate(${view.x},${view.y}) scale(${view.k})`);const w=$('#wrap'),g=24*view.k;w.style.backgroundSize=`${g}px ${g}px`;w.style.backgroundPosition=`${view.x}px ${view.y}px`}
function fit(){const b=lastBox,el=$('#wrap');if(!b)return;const W=el.clientWidth,H=el.clientHeight;const k=Math.min(1.3,Math.max(.2,Math.min(W/(b.w+90),H/(b.h+90))));view={k,x:W/2-(b.x+b.w/2)*k,y:H/2-(b.y+b.h/2)*k};applyView()}

/* ---------- sequence diagram (Mermaid sequenceDiagram syntax) ---------- */
const SEQ_ARROWS=[['->>','เรียก (sync) เส้นทึบ หัวทึบ'],['-->>','ตอบกลับ (reply) เส้นประ หัวทึบ'],['-)','ส่งแบบไม่รอ (async) หัวเปิด'],['--)','async เส้นประ หัวเปิด'],['->','เส้นทึบ ไม่มีหัว'],['-->','เส้นประ ไม่มีหัว'],['-x','เส้นทึบ หัวกากบาท'],['--x','เส้นประ หัวกากบาท'],['<<->>','สองทาง เส้นทึบ'],['<<-->>','สองทาง เส้นประ']];
const SEQ_RE=/^([^\s:+\-<>()]+?)\s*(<<-->>|<<->>|-->>|->>|--x|-x|--\)|-\)|-->|->)\s*([+-]?)\s*([^\s:+\-<>()]+?)\s*(?::\s*(.*))?$/;
const seqTxt=s=>String(s||'').replace(/<br\s*\/?>/gi,'\n').replace(/#59;/g,';').replace(/#35;/g,'#');
function seqParse(src){
 const lines=String(src||'').split(/\r?\n/),P=[],pm={},items=[],errs=[];let title='',auto=false,depth=0,stack=[],boxes=[],box=null;
 const part=(id,kind,label,ln)=>{if(!pm[id]){pm[id]={id,kind:kind||'participant',label:label||id,line:ln,decl:kind!=null};P.push(pm[id])}else if(kind!=null){Object.assign(pm[id],{kind,label:label||pm[id].label,line:ln,decl:true})}if(box&&!box.ids.includes(id))box.ids.push(id);return pm[id]};
 lines.forEach((raw,ln)=>{let s=raw.replace(/%%.*$/,'').trim();if(!s)return;
  if(/^sequenceDiagram\b/i.test(s))return;
  let m;
  if((m=s.match(/^title\s*:?\s*(.*)$/i))){title=m[1];return}
  if(/^autonumber\b/i.test(s)){auto=true;return}
  s=s.replace(/^create\s+/i,'');
  if((m=s.match(/^(participant|actor)\s+(.+?)(?:\s+as\s+(.+))?$/i))){let id=m[2].trim(),kind=m[1].toLowerCase(),j=id.match(/^(\S+?)@\{.*"type"\s*:\s*"(\w+)".*\}$/);if(j){id=j[1];if(j[2]==='database')kind='database'}const lb=m[3]?seqTxt(m[3].trim()):id;if(kind==='participant'&&(SEQ_DB.test(id)||SEQ_DB.test(lb)))kind='database';part(id,kind,lb,ln);return}
  if((m=s.match(/^destroy\s+(\S+)/i))){items.push({t:'destroy',id:m[1],line:ln});return}
  if((m=s.match(/^box\b\s*(.*)$/i))){box={label:m[1].replace(/^(rgba?\([^)]*\)|#[0-9a-f]{3,8}|transparent|aqua|[a-z]+(?=\s))\s*/i,''),ids:[]};boxes.push(box);stack.push('box');return}
  if((m=s.match(/^(activate|deactivate)\s+(\S+)$/i))){part(m[2]);items.push({t:m[1].toLowerCase(),id:m[2],line:ln});return}
  if((m=s.match(/^note\s+(left of|right of|over)\s+([^:]+?)\s*:\s*(.*)$/i))){const ids=m[2].split(',').map(x=>x.trim()).filter(Boolean);ids.forEach(i=>part(i));items.push({t:'note',pos:m[1].toLowerCase(),ids,text:seqTxt(m[3]),line:ln});return}
  if((m=s.match(/^(loop|alt|opt|par|critical|break|rect)\b\s*(.*)$/i))){const k=m[1].toLowerCase();stack.push(k);items.push({t:'open',k,label:seqTxt(m[2]),line:ln});return}
  if((m=s.match(/^(else|and|option)\b\s*(.*)$/i))){const k=m[1].toLowerCase(),top=stack[stack.length-1],need={else:'alt',and:'par',option:'critical'}[k];if(top!==need)errs.push({line:ln,msg:`"${k}" ต้องอยู่ใน ${need} … end`});items.push({t:'sep',k,label:seqTxt(m[2]),line:ln});return}
  if(/^end$/i.test(s)){const k=stack.pop();if(!k){errs.push({line:ln,msg:'มี end เกินมา'});return}if(k==='box'){box=null;return}items.push({t:'close',line:ln});return}
  if((m=s.match(SEQ_RE))){const[,a,ar,act,b,l]=m;part(a);part(b);items.push({t:'msg',from:a,to:b,arrow:ar,act,label:seqTxt(l||''),line:ln,noColon:l==null});return}
  errs.push({line:ln,msg:'อ่านบรรทัดนี้ไม่ออก: '+s.slice(0,40)})});
 stack.forEach(k=>{if(k!=='box')items.push({t:'close',line:-1,auto:1})});if(stack.filter(k=>k!=='box').length)errs.push({line:lines.length-1,msg:`ยังไม่ได้ปิด ${stack.filter(k=>k!=='box').join(', ')} ด้วย end`});
 return{title,auto,parts:P,map:pm,items,errs,boxes,lines}}
function seqSet(d,src){d.mmd=src;d.nodes=seqParse(src).parts.map(p=>({id:p.id,kind:p.kind,label:p.label,num:'',style:{}}));d.edges=[]}
function seqEditLine(d,ln,text){const L=String(d.mmd||'').split('\n');if(text==null)L.splice(ln,1);else L[ln]=text;seqSet(d,L.join('\n'))}
function seqInsert(d,text,after){const L=String(d.mmd||'sequenceDiagram').split('\n');let at=after!=null?after+1:L.length;while(at>0&&at===L.length&&!L[at-1].trim())at--;L.splice(at,0,...text.split('\n'));seqSet(d,L.join('\n'));return at}
const seqMsgLine=(it,ind)=>`${ind||'    '}${it.from}${it.arrow}${it.act||''}${it.to}: ${String(it.label||'').replace(/\n/g,'<br>').replace(/;/g,'#59;')}`;
const SEQ_DB=/^(db|database)\d*$|ฐานข้อมูล|database/i;
const seqPartLine=(p,ind)=>{let id=p.id;if(p.kind==='database'&&!SEQ_DB.test(id)&&!SEQ_DB.test(p.label||''))id=id;return `${ind||'    '}${p.kind==='actor'?'actor':'participant'} ${id}${p.label&&p.label!==p.id?' as '+String(p.label).replace(/\n/g,'<br>'):''}`};
const indentOf=(d,ln)=>((String(d.mmd||'').split('\n')[ln]||'').match(/^\s*/)||[''])[0]||'    ';
function seqColors(d){const T=theme(d),c=k=>colors(d,k,{}),ink=d.style.theme==='vivid'?'#1b1f27':T.text;return{T,box:c('process'),actor:c('external'),db:c('datastore'),note:c('doc'),tab:c('decision'),ink,line:T.line,act:[T.theme==='blueprint'?'#1a4b7a':(T.body[0]),T.line]}}
function drawSeq(d,live){
 const Q=seqParse(d.mmd),C=seqColors(d),fs=d.style.fontSize,lw=d.style.lineWidth,F=`'${d.style.font}', 'IBM Plex Sans Thai', sans-serif`,f=fontStr(d,fs,400),fb=fontStr(d,fs,600),lh=fs*1.3;
 const P=Q.parts;if(!P.length)return{html:'',box:{x:-100,y:-100,w:200,h:200},G:{nodes:[]},Q};
 const idx={};P.forEach((p,i)=>idx[p.id]=i);
 const lab=t=>wrap(t,240,f),tW=ls=>Math.max(0,...ls.map(l=>tw(l,f)));
 P.forEach(p=>{p.ls=wrap(p.label,160,fb);p.w=Math.max(96,Math.max(...p.ls.map(l=>tw(l,fb)))+28);p.h=Math.max(40,p.ls.length*lh+18)});
 const gap=P.map((p,i)=>i<P.length-1?p.w/2+P[i+1].w/2+36:0),selfW=P.map(()=>0);
 Q.items.forEach(it=>{if(it.t==='msg'){const a=idx[it.from],b=idx[it.to],w=tW(lab(it.label))+(Q.auto?44:24);if(a===b)selfW[a]=Math.max(selfW[a],w+30);else{const lo=Math.min(a,b),hi=Math.max(a,b);let s=0;for(let i=lo;i<hi;i++)s+=gap[i];if(s<w){const add=(w-s)/(hi-lo);for(let i=lo;i<hi;i++)gap[i]+=add}}}
  if(it.t==='note'){const w=tW(wrap(it.text,220,f))+24,a=idx[it.ids[0]],b=idx[it.ids[it.ids.length-1]];if(it.pos==='right of'&&a<P.length-1)gap[a]=Math.max(gap[a],w+P[a].w/2*0+30);if(it.pos==='left of'&&a>0)gap[a-1]=Math.max(gap[a-1],w+30)}});
 selfW.forEach((w,i)=>{if(w&&i<P.length-1)gap[i]=Math.max(gap[i],w+40)});
 let x=0;P.forEach((p,i)=>{p.x=x;x+=gap[i]});
 const top=0,hy=Math.max(...P.map(p=>p.h))+(P.some(p=>p.kind==='actor')?34:0);let y=hy+28;
 const acts={},bars=[],arrows=[],notes=[],frames=[],fst=[],nums=[];let n=0;
 const actX=(id,dir)=>{const s=acts[id]||[];return P[idx[id]].x+(s.length?dir*5+(s.length-1)*5:0)};
 const touch=ids=>fst.forEach(fr=>ids.forEach(i=>{fr.lo=Math.min(fr.lo,idx[i]);fr.hi=Math.max(fr.hi,idx[i])}));
 const push=(id,yy)=>{(acts[id]=acts[id]||[]).push(yy)},pop=(id,yy,ln)=>{const s=acts[id];if(!s||!s.length)return;const y0=s.pop();bars.push({id,y0,y1:yy,lvl:s.length})};
 for(const it of Q.items){
  if(it.t==='msg'){const a=idx[it.from],b=idx[it.to],ls=lab(it.label),th=ls.length*lh;y+=th+6;
   const self=a===b,dir=b>a?1:-1;let x1=actX(it.from,self?1:dir),x2;
   if(it.act==='+'&&!self)push(it.to,y);
   x2=self?x1:actX(it.to,-dir);
   if(it.act==='+'&&self)push(it.to,y+8);
   arrows.push({it,a,b,self,x1,x2,y,ls,num:Q.auto?++n:0});touch([it.from,it.to]);
   if(it.act==='-')pop(it.act==='-'?it.from:it.to,y);
   y+=self?40:20}
  else if(it.t==='activate'){push(it.id,y-6);touch([it.id])}
  else if(it.t==='deactivate'){pop(it.id,y-6)}
  else if(it.t==='note'){const ls=wrap(it.text,220,f),w=tW(ls)+20,h=ls.length*lh+12,a=P[idx[it.ids[0]]],b=P[idx[it.ids[it.ids.length-1]]];
   let nx,nw=w;if(it.pos==='over'){const l=Math.min(a.x,b.x),r=Math.max(a.x,b.x);nw=Math.max(w,r-l+60);nx=(l+r)/2-nw/2}else if(it.pos==='right of')nx=a.x+12;else nx=a.x-12-w;
   notes.push({x:nx,y:y,w:nw,h,ls,it});touch(it.ids);y+=h+16}
  else if(it.t==='open'){fst.push({k:it.k,label:it.label,y0:y,lo:1e9,hi:-1e9,seps:[],depth:fst.length,it});y+=it.k==='rect'?10:lh+16}
  else if(it.t==='sep'){const fr=fst[fst.length-1];if(fr){fr.seps.push({y:y+4,label:it.label,it});y+=lh+14}}
  else if(it.t==='close'){const fr=fst.pop();if(fr){fr.y1=y+6;frames.push(fr);if(fst.length){const up=fst[fst.length-1];up.lo=Math.min(up.lo,fr.lo);up.hi=Math.max(up.hi,fr.hi)}y+=18}}
 }
 Object.keys(acts).forEach(id=>{while(acts[id].length){const y0=acts[id].pop();bars.push({id,y0,y1:y,lvl:acts[id].length})}});
 const yEnd=y+10,boxY2=yEnd+10;let h='';
 const selP=live&&sel&&sel.t==='seqp'?sel.id:null,selL=live&&sel&&sel.t==='seqm'?sel.line:null,HL='#2f80ed';
 // boxes (participant groups)
 Q.boxes.forEach(bx=>{if(!bx.ids.length)return;const ps=bx.ids.map(i=>P[idx[i]]).filter(Boolean),l=Math.min(...ps.map(p=>p.x-p.w/2))-12,r=Math.max(...ps.map(p=>p.x+p.w/2))+12;h+=`<rect x="${l}" y="${top-28}" width="${r-l}" height="${boxY2+hy+40}" rx="6" fill="${C.line}" fill-opacity=".06" stroke="${C.line}" stroke-opacity=".3"/>`+(bx.label?`<text x="${(l+r)/2}" y="${top-12}" text-anchor="middle" font-size="${fs-1}" fill="${C.ink}" font-weight="600">${esc(bx.label)}</text>`:'')});
 // lifelines
 P.forEach(p=>{h+=`<line x1="${p.x}" x2="${p.x}" y1="${hy}" y2="${boxY2}" stroke="${C.line}" stroke-width="1" stroke-dasharray="5 4" opacity=".75"/>`});
 // activation bars
 bars.forEach(b=>{const p=P[idx[b.id]];h+=`<rect x="${p.x-5+b.lvl*5}" y="${b.y0}" width="10" height="${Math.max(8,b.y1-b.y0)}" fill="${C.box.f}" stroke="${C.box.s}" stroke-width="1.2"/>`});
 // frames (loop/alt/opt/par…)
 frames.sort((p,q)=>p.depth-q.depth).forEach(fr=>{const lo=fr.lo<1e9?fr.lo:0,hi=fr.hi>-1e9?fr.hi:P.length-1,pad=18+(4-Math.min(4,fr.depth))*0+ (fr.depth*-6)+ 24;
  const l=P[lo].x-Math.max(P[lo].w/2,60)-6+fr.depth*8,r=P[hi].x+Math.max(P[hi].w/2,60)+6-fr.depth*8+(lo===hi?40:0),isSel=selL===fr.it.line||fr.seps.some(s=>s.it.line===selL);
  if(fr.k==='rect'){const m=fr.label.match(/(rgba?\([^)]*\)|#[0-9a-f]{3,8})/i);h+=`<rect class="ed" data-sm="${fr.it.line}" x="${l}" y="${fr.y0}" width="${r-l}" height="${fr.y1-fr.y0}" fill="${m?m[1]:C.tab.f}" fill-opacity="${m?1:.35}" stroke="${isSel?HL:'none'}"/>`;return}
  const tag=fr.k,tw2=tw(tag,fb)+16;
  h+=`<g class="ed" data-sm="${fr.it.line}"><rect x="${l}" y="${fr.y0}" width="${r-l}" height="${fr.y1-fr.y0}" fill="none" stroke="${isSel?HL:C.line}" stroke-width="${isSel?2:1.2}"/><path d="M${l},${fr.y0} h${tw2} v${lh*.6+6} l-8,8 H${l} Z" fill="${C.tab.f}" stroke="${C.line}" stroke-width="1"/><text x="${l+8}" y="${fr.y0+lh*.5+4}" dominant-baseline="central" font-size="${fs-1}" font-weight="700" fill="${C.tab.t}">${esc(tag)}</text>${fr.label?`<text x="${l+tw2+10}" y="${fr.y0+lh*.5+4}" dominant-baseline="central" font-size="${fs-1}" font-weight="600" fill="${C.ink}" stroke="${C.T.bg}" stroke-width="4" paint-order="stroke">[${esc(fr.label)}]</text>`:''}</g>`;
  fr.seps.forEach(s=>{h+=`<g class="ed" data-sm="${s.it.line}"><line x1="${l}" x2="${r}" y1="${s.y}" y2="${s.y}" stroke="${C.line}" stroke-dasharray="6 4"/>${s.label?`<text x="${(l+r)/2}" y="${s.y+lh*.5+3}" text-anchor="middle" dominant-baseline="central" font-size="${fs-1}" font-weight="600" fill="${C.ink}" stroke="${C.T.bg}" stroke-width="4" paint-order="stroke">[${esc(s.label)}]</text>`:''}</g>`})});
 // participant heads (top and mirrored bottom)
 const head=(p,yy,bottom)=>{const c=p.kind==='actor'?C.actor:p.kind==='database'?C.db:C.box,isS=selP===p.id,stroke=isS?HL:c.s,sw=isS?2.5:1.6;let s='';
  if(p.kind==='actor'){const by=bottom?yy+4:yy+hy-p.h-30,cx=p.x;s+=`<g fill="none" stroke="${stroke}" stroke-width="${sw}"><circle cx="${cx}" cy="${by+6}" r="6"/><path d="M${cx},${by+12} v12 M${cx-10},${by+16} h20 M${cx},${by+24} l-8,10 M${cx},${by+24} l8,10"/></g>`;const ty=by+38;s+=p.ls.map((l,j)=>`<text x="${cx}" y="${ty+lh*(j+.5)}" text-anchor="middle" dominant-baseline="central" font-size="${fs}" font-weight="600" fill="${C.ink}">${esc(l)}</text>`).join('');return s}
  const by=bottom?yy:yy+hy-p.h;
  if(p.kind==='database'){s+=`<path d="M${p.x-p.w/2},${by+6} v${p.h-12} a${p.w/2},6 0 0 0 ${p.w},0 v-${p.h-12} a${p.w/2},6 0 0 0 -${p.w},0 a${p.w/2},6 0 0 0 ${p.w},0" fill="${c.f}" stroke="${stroke}" stroke-width="${sw}"/>`}
  else s+=`<rect x="${p.x-p.w/2}" y="${by}" width="${p.w}" height="${p.h}" rx="4" fill="${c.f}" stroke="${stroke}" stroke-width="${sw}"/>`;
  s+=p.ls.map((l,j)=>`<text x="${p.x}" y="${by+p.h/2+(j-(p.ls.length-1)/2)*lh}" text-anchor="middle" dominant-baseline="central" font-size="${fs}" font-weight="600" fill="${c.t}">${esc(l)}</text>`).join('');return s};
 P.forEach(p=>{h+=`<g class="nd" data-sp="${esc(p.id)}">${head(p,top,false)}${head(p,boxY2,true)}</g>`});
 // notes
 notes.forEach(o=>{const isS=selL===o.it.line;h+=`<g class="ed" data-sm="${o.it.line}"><path d="M${o.x},${o.y} h${o.w-10} l10,10 v${o.h-10} h-${o.w} Z" fill="${C.note.f}" stroke="${isS?HL:C.note.s}" stroke-width="${isS?2:1.2}"/>${o.ls.map((l,j)=>`<text x="${o.x+o.w/2}" y="${o.y+6+lh*(j+.5)}" text-anchor="middle" dominant-baseline="central" font-size="${fs-1}" fill="${C.note.t}">${esc(l)}</text>`).join('')}</g>`});
 // messages
 const head2=(x,y,dir,kind,col)=>{if(kind==='>>')return `<path d="M${x},${y} l${-dir*10},-5 v10 Z" fill="${col}"/>`;if(kind===')')return `<path d="M${x-dir*10},${y-6} L${x},${y} L${x-dir*10},${y+6}" fill="none" stroke="${col}" stroke-width="${lw}"/>`;if(kind==='x')return `<path d="M${x-dir*12},${y-6} l10,10 M${x-dir*12},${y+4} l10,-10" stroke="${col}" stroke-width="${lw+.4}"/>`.replace(/l10,10/,`l${dir*10},10`).replace(/l10,-10/,`l${dir*10},-10`);return ''};
 arrows.forEach(A=>{const it=A.it,dash=it.arrow.includes('--')?' stroke-dasharray="6 4"':'',isS=selL===it.line,col=isS?HL:C.line,end=it.arrow.endsWith('>>')?'>>':it.arrow.endsWith(')')?')':it.arrow.endsWith('x')?'x':'',both=it.arrow.startsWith('<<');
  let s=`<g class="ed" data-sm="${it.line}">`;const tx=A.self?A.x1+14:(A.x1+A.x2)/2+(A.num?(A.x2>A.x1?10:-10):0),ty0=A.y-A.ls.length*lh-2;
  if(A.self){const x=A.x1,y0=A.y;s+=`<path d="M${x},${y0} h34 v22 H${x+2}" fill="none" stroke="${col}" stroke-width="${isS?lw+1:lw}"${dash}/>`+head2(x+2,y0+22,-1,end,col);s+=`<path d="M${x},${y0-12} h40 v46 H${x}" fill="none" stroke="transparent" stroke-width="12"/>`}
  else{const dir=A.x2>A.x1?1:-1;s+=`<line x1="${A.x1}" x2="${A.x2}" y1="${A.y}" y2="${A.y}" stroke="${col}" stroke-width="${isS?lw+1:lw}"${dash}/><line x1="${A.x1}" x2="${A.x2}" y1="${A.y}" y2="${A.y}" stroke="transparent" stroke-width="14"/>`+head2(A.x2,A.y,dir,end,col)+(both?head2(A.x1,A.y,-dir,'>>',col):'')}
  s+=A.ls.map((l,j)=>`<text x="${A.self?tx+30:tx}" y="${ty0+lh*(j+.5)}" text-anchor="${A.self?'start':'middle'}" dominant-baseline="central" font-size="${fs}" fill="${isS?HL:C.ink}" stroke="${C.T.bg}" stroke-width="4" paint-order="stroke">${esc(l)}</text>`).join('');
  if(A.num){const nx=A.x1+(A.self?0:(A.x2>A.x1?12:-12));s+=`<circle cx="${nx}" cy="${A.y}" r="9" fill="${C.line}"/><text x="${nx}" y="${A.y}" text-anchor="middle" dominant-baseline="central" font-size="10" font-weight="700" fill="${C.T.bg}">${A.num}</text>`}
  h+=s+'</g>'});
 if(Q.title)h=`<text x="${(P[0].x+P[P.length-1].x)/2}" y="${top-(Q.boxes.length?44:20)}" text-anchor="middle" font-size="${fs+3}" font-weight="700" fill="${C.ink}">${esc(Q.title)}</text>`+h;
 const L=Math.min(P[0].x-P[0].w/2,...notes.map(o=>o.x),...frames.map(fr=>P[fr.lo<1e9?fr.lo:0].x-80))-10,R=Math.max(P[P.length-1].x+P[P.length-1].w/2,...notes.map(o=>o.x+o.w),...arrows.filter(a=>a.self).map(a=>a.x1+60+tW(a.ls)),...frames.map(fr=>P[fr.hi>-1e9?fr.hi:P.length-1].x+120))+10,T0=top-(Q.title?50:0)-(Q.boxes.length?32:0),B=boxY2+hy+(P.some(p=>p.kind==='actor')?20:0);
 return{html:`<g font-family="${F}">${h}</g>`,box:{x:L,y:T0,w:R-L,h:B-T0},G:{nodes:P},Q}}
function seqValidate(d){const R=[],ok=(b,g,bad)=>R.push({ok:!!b,t:b?g:bad}),Q=seqParse(d.mmd),P=Q.parts,M=Q.items.filter(i=>i.t==='msg');
 if(!P.length&&!M.length)return R;
 ok(!Q.errs.length,'โค้ด Mermaid ถูกต้องทุกบรรทัด','โค้ดมีปัญหา: '+Q.errs.slice(0,3).map(e=>`บรรทัด ${e.line+1} ${e.msg}`).join(' · '));
 ok(P.length>=2,'มีผู้ร่วมอย่างน้อย 2 ฝ่าย','ควรมีผู้ร่วม (Actor/Participant) อย่างน้อย 2 ฝ่าย');
 ok(P.some(p=>p.kind==='actor'),'มี Actor (ผู้ใช้หรือระบบภายนอก) เป็นผู้เริ่มเหตุการณ์','ควรมี Actor อย่างน้อย 1 ตัวเป็นผู้เริ่มเหตุการณ์ (ใช้ actor แทน participant)');
 const unused=P.filter(p=>!M.some(m=>m.from===p.id||m.to===p.id));ok(!unused.length,'ทุกผู้ร่วมมีการรับหรือส่งข้อความ','ผู้ร่วมที่ไม่ได้ใช้: '+unused.map(p=>p.label).join(', '));
 const nolab=M.filter(m=>!String(m.label).trim());ok(!nolab.length,'ทุกข้อความมีชื่อ','ข้อความที่ยังไม่มีชื่อ '+nolab.length+' เส้น');
 const sync=M.filter(m=>m.arrow==='->>'&&m.from!==m.to),miss=sync.filter(m=>{const i=M.indexOf(m);return!M.slice(i+1).some(r=>r.from===m.to&&r.to===m.from&&r.arrow.startsWith('--'))});
 ok(!miss.length,'ทุกการเรียกแบบ sync (->>) มีข้อความตอบกลับ (-->>)','การเรียกที่ยังไม่มีการตอบกลับ: '+miss.slice(0,4).map(m=>m.label||m.from+'→'+m.to).join(', '));
 const st={};let badAct=0;Q.items.forEach(it=>{if(it.t==='activate')st[it.id]=(st[it.id]||0)+1;if(it.t==='deactivate'){if(!st[it.id])badAct++;else st[it.id]--}if(it.t==='msg'){if(it.act==='+')st[it.to]=(st[it.to]||0)+1;if(it.act==='-'){if(!st[it.from])badAct++;else st[it.from]--}}});
 const open=Object.values(st).reduce((a,b)=>a+b,0);ok(!badAct&&!open,'ช่วงทำงาน (activation) เปิดและปิดครบคู่',`ช่วงทำงานไม่ครบคู่: ${badAct?badAct+' จุดปิดโดยไม่ได้เปิด ':''}${open?open+' จุดเปิดแล้วไม่ได้ปิด':''}`);
 const fr=Q.items.filter(i=>i.t==='open'&&['alt','loop','opt','break'].includes(i.k)&&!i.label.trim());ok(!fr.length,'ทุกกรอบ alt/loop/opt มีเงื่อนไขกำกับ','กรอบที่ยังไม่มีเงื่อนไข: '+fr.map(i=>i.k).join(', '));
 const alts=Q.items.filter(i=>i.t==='open'&&i.k==='alt').length,els=Q.items.filter(i=>i.t==='sep'&&i.k==='else').length;if(alts)ok(els>=alts,'ทุกกรอบ alt มีทางเลือก else','กรอบ alt ควรมีอย่างน้อย 2 ทางเลือก (ใช้ else) ถ้ามีทางเดียวให้ใช้ opt');
 const first=M[0];if(first)ok(P[0]&&first.from===P[0].id,'เหตุการณ์เริ่มจากผู้ร่วมซ้ายสุด อ่านจากซ้ายไปขวา','ข้อความแรกควรเริ่มจากผู้ร่วมที่อยู่ซ้ายสุด (ย้ายผู้เริ่มเหตุการณ์ไปซ้ายสุด)');
 return R}
function seqExample(){const d=newDoc('seq','ตัวอย่าง: สั่งกาแฟออนไลน์ (Sequence)');seqSet(d,`sequenceDiagram
    autonumber
    actor C as ลูกค้า
    participant W as เว็บร้านกาแฟ
    participant O as ระบบคำสั่งซื้อ
    participant P as ระบบชำระเงิน
    C->>+W: เลือกเมนูและกดสั่งซื้อ
    W->>+O: สร้างคำสั่งซื้อ(รายการ, ยอดรวม)
    O-->>-W: เลขที่คำสั่งซื้อ
    W->>+P: ขอชำระเงิน(ยอดรวม)
    alt ชำระสำเร็จ
        P-->>W: ผลการชำระ: สำเร็จ
        W-)O: แจ้งชำระแล้ว
        W-->>C: ใบเสร็จและสถานะคำสั่งซื้อ
    else ชำระไม่สำเร็จ
        P-->>W: ผลการชำระ: ไม่สำเร็จ
        W-->>C: แจ้งให้ชำระใหม่
    end
    deactivate P
    deactivate W
    Note over C,W: ลูกค้ารอรับเครื่องดื่มที่ร้าน`);return d}
const SEQ_SCHEMA=`ส่งกลับเป็น JSON เท่านั้น รูปแบบ:
{"title":"ชื่อไดอะแกรม","mermaid":"sequenceDiagram\\n    autonumber\\n    actor U as ลูกค้า\\n    participant W as เว็บไซต์\\n    participant DB as ฐานข้อมูล\\n    U->>+W: เข้าสู่ระบบ(อีเมล, รหัสผ่าน)\\n    W->>+DB: ค้นหาผู้ใช้(อีเมล)\\n    DB-->>-W: ข้อมูลผู้ใช้\\n    alt รหัสผ่านถูกต้อง\\n        W-->>U: หน้าหลัก\\n    else รหัสผ่านผิด\\n        W-->>U: ข้อความแจ้งเตือน\\n    end\\n    deactivate W","notes":["สมมติฐานหรือข้อสังเกตสั้นๆ"]}
กติกาของโค้ด Mermaid: ใช้ไวยากรณ์ sequenceDiagram ของ Mermaid ให้ถูกต้องและแสดงผลใน Mermaid ได้จริง บรรทัดละหนึ่งคำสั่ง
- ประกาศ actor (คน/ระบบภายนอกที่เริ่มเหตุการณ์) และ participant ทุกตัวก่อน เรียงจากซ้ายไปขวาตามลำดับที่ข้อความไหล ผู้เริ่มเหตุการณ์อยู่ซ้ายสุด
- id เป็นอักษรอังกฤษสั้นๆ ไม่มีช่องว่าง แล้วใช้ "as" ตามด้วยชื่อภาษาเดียวกับผู้ใช้ ฐานข้อมูลเขียนแบบ participant DB as ฐานข้อมูล
- ลูกศร: ->> เรียกแบบรอผล, -->> ตอบกลับ, -) ส่งแบบไม่รอผล, -x ข้อความที่ล้มเหลว ใช้ + หลังลูกศรเพื่อเริ่มช่วงทำงานของผู้รับ และ - เพื่อจบช่วงทำงานของผู้ส่ง (เช่น A->>+B: … แล้ว B-->>-A: …) ให้เปิดปิดครบคู่
- ทุกการเรียกแบบ ->> ต้องมีการตอบกลับ -->> ชื่อข้อความเรียกขึ้นต้นด้วยคำกริยา ใส่พารามิเตอร์ในวงเล็บได้ ข้อความตอบกลับเป็นผลลัพธ์ (คำนาม)
- ใช้ alt/else, opt, loop, par/and, critical/option, break ตามความหมาย ทุกกรอบมีเงื่อนไขกำกับและปิดด้วย end ใช้ Note over A,B: … เมื่อจำเป็น
- ห้ามใช้เครื่องหมาย ; และ # ในข้อความ ขึ้นบรรทัดใหม่ในข้อความด้วย <br>
- ขึ้นต้นด้วย sequenceDiagram และใส่ autonumber`;
function seqFromAI(r){let src=String((r&&(r.mermaid||r.code||r.diagram))||'').replace(/^\s*```(?:mermaid)?\s*/i,'').replace(/```\s*$/,'').trim();if(!/^\s*(%%.*\n\s*)*sequenceDiagram/.test(src))src='sequenceDiagram\n'+src;if(!seqParse(src).parts.length)throw{code:'invalid_json'};return src}
function seqImport(txt,name){pre();const Q=seqParse(txt),d=newDoc('seq',Q.title||name||'Sequence Diagram'),prev=D();if(prev)d.style={...prev.style};seqSet(d,txt.trim());S.docs.push(d);S.cur=S.docs.length-1;sel=null;save();renderAll();fit();toast(Q.errs.length?`เปิดแล้ว แต่มี ${Q.errs.length} บรรทัดที่อ่านไม่ออก ดูที่แผงตรวจตามหลัก`:'เปิดโค้ด Mermaid แล้ว')}
async function seqCopy(){const t=D().mmd||'';try{await navigator.clipboard.writeText(t);toast('คัดลอกโค้ด Mermaid แล้ว')}catch(e){const a=$('#sCode');if(a){a.focus();a.select();toast('กด คัดลอก จากเมนูของเครื่องได้เลย')}else toast('คัดลอกไม่สำเร็จ')}}
function seqToolBtns(){return `<button class="btn sm" data-sq="actor">+ Actor</button><button class="btn sm" data-sq="participant">+ Participant</button><button class="btn sm" data-sq="database">+ ฐานข้อมูล</button><button class="btn sm" data-sq="msg">+ ข้อความเรียก</button><button class="btn sm" data-sq="reply">+ ตอบกลับ</button><button class="btn sm" data-sq="note">+ Note</button>
 <details class="menu"><summary class="btn sm">+ กรอบ</summary><div class="pop">${[['alt','alt / else (ทางเลือก)'],['opt','opt (ทำเมื่อเงื่อนไขจริง)'],['loop','loop (วนซ้ำ)'],['par','par / and (คู่ขนาน)'],['critical','critical / option'],['break','break (ออกจากลำดับ)']].map(([k,t])=>`<button class="btn sm" data-sq="f:${k}">${t}</button>`).join('')}</div></details>`}
// rewrite the declaration lines so the participants appear in this order
function seqSetParts(d,parts){const Q=seqParse(d.mmd),L=String(d.mmd||'').split('\n');
 if(Q.boxes.length){parts.forEach(p=>{const o=Q.map[p.id];if(o&&o.decl)L[o.line]=seqPartLine(p,indentOf(d,o.line))});const add=parts.filter(p=>!(Q.map[p.id]&&Q.map[p.id].decl));seqSet(d,L.join('\n'));if(add.length)seqInsert(d,add.map(p=>seqPartLine(p)).join('\n'),seqHeadEnd(d));return}
 const drop=new Set(Q.parts.filter(p=>p.decl).map(p=>p.line));const keep=L.filter((_,i)=>!drop.has(i));d.mmd=keep.join('\n');const at=seqHeadEnd(d);const K=d.mmd.split('\n');K.splice(at+1,0,...parts.map(p=>seqPartLine(p)));seqSet(d,K.join('\n'))}
function seqHeadEnd(d){const L=String(d.mmd||'').split('\n');let at=-1;for(let i=0;i<L.length;i++){const s=L[i].trim();if(!s||/^(sequenceDiagram|title\b|autonumber\b|%%)/i.test(s))at=i;else break}if(at<0){d.mmd='sequenceDiagram\n'+(d.mmd||'');return 0}return at}
function seqBlockEnd(L,ln){let dep=0;for(let i=ln;i<L.length;i++){const s=L[i].replace(/%%.*$/,'').trim();if(/^(loop|alt|opt|par|critical|break|rect|box)\b/i.test(s))dep++;else if(/^end$/i.test(s)){dep--;if(!dep)return i}}return ln}
function seqRename(d,oldId,newId){const Q=seqParse(d.mmd),L=String(d.mmd).split('\n'),r=x=>x===oldId?newId:x;
 Q.items.forEach(it=>{if(it.line<0)return;const ind=indentOf(d,it.line);if(it.t==='msg'&&(it.from===oldId||it.to===oldId))L[it.line]=seqMsgLine({...it,from:r(it.from),to:r(it.to)},ind);else if(it.t==='note'&&it.ids.includes(oldId))L[it.line]=`${ind}Note ${it.pos} ${it.ids.map(r).join(',')}: ${it.text.replace(/\n/g,'<br>')}`;else if((it.t==='activate'||it.t==='deactivate'||it.t==='destroy')&&it.id===oldId)L[it.line]=`${ind}${it.t} ${newId}`});
 const p=Q.map[oldId];if(p&&p.decl)L[p.line]=seqPartLine({...p,id:newId},indentOf(d,p.line));seqSet(d,L.join('\n'))}
function seqUid(Q,base){let i=1,id=base;while(Q.map[id])id=base+(++i);return id}
function seqTool(k){const d=D();pre();const Q=seqParse(d.mmd),P=Q.parts,after=sel&&sel.t==='seqm'?sel.line:null,ind=after!=null?indentOf(d,after):'    ';
 if(['actor','participant','database'].includes(k)){const id=seqUid(Q,k==='actor'?'U':k==='database'?'DB':'P');const p={id,kind:k,label:k==='actor'?'ผู้ใช้':k==='database'?'ฐานข้อมูล':'ส่วนของระบบ'};seqSetParts(d,P.map(x=>({...x})).concat([p]));save();select({t:'seqp',id});renderTools();setTimeout(()=>{const i=$('#sLabel');if(i){i.focus();i.select()}},0);return}
 if(!P.length){toast('เพิ่ม Actor หรือ Participant ก่อน');undo.pop();return}
 const M=Q.items.filter(i=>i.t==='msg'),last=after!=null?Q.items.filter(i=>i.t==='msg'&&i.line<=after).pop():M[M.length-1];
 let text;
 if(k==='msg'){const a=last?last.to:P[0].id,b=(P[(P.findIndex(p=>p.id===a)+1)%P.length]||P[0]).id;text=seqMsgLine({from:a,to:b,arrow:'->>',act:'',label:'เรียกใช้งาน'},ind)}
 else if(k==='reply'){const a=last?last.to:(P[1]||P[0]).id,b=last?last.from:P[0].id;text=seqMsgLine({from:a,to:b,arrow:'-->>',act:'',label:'ผลลัพธ์'},ind)}
 else if(k==='note')text=`${ind}Note over ${(last?[last.from,last.to]:[P[0].id]).filter((v,i,a)=>a.indexOf(v)===i).join(',')}: หมายเหตุ`;
 else if(k.startsWith('f:')){const f=k.slice(2),a=P[0].id,b=(P[1]||P[0]).id,sub=ind+'    ',m=seqMsgLine({from:a,to:b,arrow:'->>',act:'',label:'เรียกใช้งาน'},sub),sepK={alt:'else',par:'and',critical:'option'}[f];
  text=`${ind}${f} ${f==='loop'?'ทุกรายการ':f==='par'?'งานที่ 1':'เงื่อนไข'}\n${m}${sepK?`\n${ind}${sepK} ${f==='par'?'งานที่ 2':'กรณีอื่น'}\n${seqMsgLine({from:a,to:b,arrow:'->>',act:'',label:'เรียกใช้งาน'},sub)}`:''}\n${ind}end`}
 const lnEnd=after!=null&&Q.items.find(i=>i.line===after&&i.t==='open')?seqBlockEnd(String(d.mmd).split('\n'),after):after;
 const at=seqInsert(d,text,lnEnd);save();select({t:'seqm',line:at});setTimeout(()=>{const i=$('#sMLabel');if(i){i.focus();i.select()}},0)}
function seqDelete(d,s){const Q=seqParse(d.mmd),L=String(d.mmd||'').split('\n');
 if(s.t==='seqp'){const rm=new Set();Q.items.forEach(it=>{if((it.t==='msg'&&(it.from===s.id||it.to===s.id))||((it.t==='activate'||it.t==='deactivate'||it.t==='destroy')&&it.id===s.id)||(it.t==='note'&&it.ids.includes(s.id)))rm.add(it.line)});const p=Q.map[s.id];if(p&&p.decl)rm.add(p.line);seqSet(d,L.filter((_,i)=>!rm.has(i)).join('\n'));return}
 const it=Q.items.find(i=>i.line===s.line);if(!it)return;if(it.t==='open'){const e=seqBlockEnd(L,s.line);seqSet(d,L.filter((_,i)=>i!==s.line&&i!==e).map((l,i)=>i>s.line&&i<e-1?l.replace(/^    /,''):l).join('\n'));return}seqEditLine(d,s.line,null)}
function renderSeqInsp(el,d){
 const Q=seqParse(d.mmd),P=Q.parts,T=theme(d),opt=(arr,v)=>arr.map(([k,t])=>`<option value="${esc(k)}"${k===v?' selected':''}>${esc(t)}</option>`).join('');let h='';
 if(sel&&sel.t==='seqp'){const p=Q.map[sel.id];if(!p){sel=null;return renderSeqInsp(el,d)}const i=P.indexOf(p);
  h+=`<h2>${esc(KTH[p.kind]||'Participant')}</h2><label class="l" for="sLabel">ชื่อที่แสดง</label><input id="sLabel" value="${esc(p.label)}"><p class="note">รหัสในโค้ด: <code>${esc(p.id)}</code></p>
  <label class="l" for="sKind">ประเภท</label><select id="sKind">${opt([['actor','Actor (คน/ระบบภายนอก)'],['participant','Participant (ส่วนของระบบ)'],['database','ฐานข้อมูล']],p.kind)}</select>
  <div class="row"><button class="btn" id="sLeft"${i<=0?' disabled':''}>← ย้ายซ้าย</button><button class="btn" id="sRight"${i>=P.length-1?' disabled':''}>ย้ายขวา →</button></div><div class="row"><button class="btn danger" id="sDel">ลบ (และข้อความที่เกี่ยวข้อง)</button></div>`}
 else if(sel&&sel.t==='seqm'){const it=Q.items.find(x=>x.line===sel.line);if(!it){sel=null;return renderSeqInsp(el,d)}
  const pOpts=v=>opt(P.map(p=>[p.id,p.label+(p.label!==p.id?' ('+p.id+')':'')]),v);
  if(it.t==='msg')h+=`<h2>ข้อความ</h2><label class="l" for="sMLabel">ชื่อข้อความ</label><input id="sMLabel" value="${esc(it.label)}">
   <div class="f2"><label>จาก<select id="sFrom">${pOpts(it.from)}</select></label><label>ถึง<select id="sTo">${pOpts(it.to)}</select></label></div>
   <label class="l" for="sArrow">ชนิดลูกศร</label><select id="sArrow">${opt(SEQ_ARROWS.map(([k,t])=>[k,k+'  '+t]),it.arrow)}</select>
   <label class="l" for="sAct">ช่วงทำงาน (activation)</label><select id="sAct">${opt([['','ไม่เปลี่ยน'],['+','+ เริ่มช่วงทำงานของผู้รับ'],['-','- จบช่วงทำงานของผู้ส่ง']],it.act)}</select>`;
  else if(it.t==='note')h+=`<h2>Note</h2><label class="l" for="sNText">ข้อความ</label><textarea id="sNText" rows="3">${esc(it.text)}</textarea><label class="l" for="sNPos">ตำแหน่ง</label><select id="sNPos">${opt([['over','over (ทับเส้น)'],['right of','right of (ขวา)'],['left of','left of (ซ้าย)']],it.pos)}</select><label class="l" for="sNIds">ของผู้ร่วม (คั่นด้วย , ได้ 2 ตัวสำหรับ over)</label><input id="sNIds" value="${esc(it.ids.join(','))}">`;
  else if(it.t==='open'||it.t==='sep')h+=`<h2>กรอบ ${esc(it.k)}</h2><label class="l" for="sFLabel">เงื่อนไข / คำอธิบาย</label><input id="sFLabel" value="${esc(it.label)}">${it.t==='open'?'<p class="note">ลบกรอบจะเก็บข้อความข้างในไว้</p>':''}`;
  else h+=`<h2>${esc(it.t)} ${esc(it.id||'')}</h2>`;
  h+=`<div class="row"><button class="btn" id="sUp">↑ ขึ้น</button><button class="btn" id="sDown">↓ ลง</button><button class="btn danger" id="sDel">ลบ</button></div>`}
 else h+=`<p class="note">คลิกผู้ร่วม ข้อความ Note หรือกรอบในภาพเพื่อแก้ไข หรือแก้โค้ด Mermaid ด้านล่างได้โดยตรง ภาพจะเปลี่ยนตามทันที</p>`;
 h+=`<h3>โค้ด Mermaid</h3><textarea id="sCode" rows="14" spellcheck="false" style="font:13px/1.45 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;white-space:pre;overflow:auto">${esc(d.mmd||'')}</textarea>
 <div id="sErr">${Q.errs.length?`<ul class="chk">${Q.errs.slice(0,6).map(e=>`<li class="bad">บรรทัด ${e.line+1}: ${esc(e.msg)}</li>`).join('')}</ul>`:'<p class="note">โค้ดถูกต้อง ใช้กับ Mermaid ได้ (mermaid.live, GitHub, Notion)</p>'}</div>
 <label class="chk2"><input type="checkbox" id="sAuto"${Q.auto?' checked':''}> ใส่เลขลำดับข้อความ (autonumber)</label>
 <div class="row"><button class="btn" id="sCopy">คัดลอกโค้ด</button></div>
 <h3>ทั้งไดอะแกรม</h3><label class="l" for="dTitle">ชื่อไดอะแกรม</label><input id="dTitle" value="${esc(d.title)}">
 <label class="l">ธีมสี</label><div class="themes">${Object.entries(THEMES).map(([k,t])=>{const ks=Object.values(t.k);const sw=ks.length?[ks[0][0],ks[2]?ks[2][0]:t.def[0],ks[3]?ks[3][0]:t.def[0]]:[t.def[0],t.bg,t.def[1]];return `<button class="th${k===d.style.theme?' on':''}" data-th="${k}"><i style="background:${t.bg}">${sw.map(c=>`<b style="background:${c};border:1px solid ${t.line}"></b>`).join('')}</i>${t.name}</button>`}).join('')}</div>
 <label class="l" for="dFont">ฟอนต์</label><select id="dFont">${FONTS.map(f=>`<option${f===d.style.font?' selected':''}>${f}</option>`).join('')}</select>
 ${rng('dFs','ขนาดตัวอักษรพื้นฐาน',d.style.fontSize,10,26)}${rng('dLw','ความหนาเส้น',d.style.lineWidth,.5,5,.5)}
 <label class="chk2"><input type="checkbox" id="dGrid"${d.style.grid?' checked':''}> แสดงตารางกริด</label>`;
 el.innerHTML=h;
 const on=(id,ev,fn)=>{const x=document.getElementById(id);if(x)x.addEventListener(ev,fn)};
 const live=fn=>e=>{fn(e.target);save();draw();const o=document.getElementById(e.target.id+'o');if(o)o.textContent=e.target.value};
 const reCode=()=>{const c=$('#sCode');if(c&&document.activeElement!==c)c.value=d.mmd||'';const q=seqParse(d.mmd),er=$('#sErr');if(er)er.innerHTML=q.errs.length?`<ul class="chk">${q.errs.slice(0,6).map(e=>`<li class="bad">บรรทัด ${e.line+1}: ${esc(e.msg)}</li>`).join('')}</ul>`:'<p class="note">โค้ดถูกต้อง ใช้กับ Mermaid ได้ (mermaid.live, GitHub, Notion)</p>'};
 const cur=()=>seqParse(d.mmd);
 if(sel&&sel.t==='seqp'){const upd=f=>{const q=cur(),ps=q.parts.map(x=>({...x}));const p=ps.find(x=>x.id===sel.id);f(p,ps);seqSetParts(d,ps);save();draw();reCode()};
  on('sLabel','input',e=>upd(p=>p.label=e.target.value||p.id));on('sKind','change',e=>{pre();const v=e.target.value,q=cur(),p=q.map[sel.id];if(v==='database'&&!SEQ_DB.test(p.id)&&!SEQ_DB.test(p.label)){const nid=seqUid(q,'DB');seqRename(d,p.id,nid);sel.id=nid}upd(p2=>p2.kind=v);renderSeqInsp(el,d)});
  on('sLeft','click',()=>{pre();upd((p,ps)=>{const i=ps.indexOf(p);ps.splice(i,1);ps.splice(i-1,0,p)});renderSeqInsp(el,d)});on('sRight','click',()=>{pre();upd((p,ps)=>{const i=ps.indexOf(p);ps.splice(i,1);ps.splice(i+1,0,p)});renderSeqInsp(el,d)});
  on('sDel','click',delSel)}
 if(sel&&sel.t==='seqm'){const it=()=>cur().items.find(x=>x.line===sel.line),ln=sel.line,ind=indentOf(d,ln);
  const msg=f=>e=>{const m={...it()};f(m,e.target.value);seqEditLine(d,ln,seqMsgLine(m,ind));save();draw();reCode()};
  on('sMLabel','input',msg((m,v)=>m.label=v));on('sFrom','change',msg((m,v)=>m.from=v));on('sTo','change',msg((m,v)=>m.to=v));on('sArrow','change',msg((m,v)=>m.arrow=v));on('sAct','change',msg((m,v)=>m.act=v));
  const note=()=>{const t=$('#sNText').value.replace(/\n/g,'<br>'),p=$('#sNPos').value,ids=$('#sNIds').value.split(',').map(x=>x.trim()).filter(Boolean).slice(0,p==='over'?2:1).join(',');if(!ids)return;seqEditLine(d,ln,`${ind}Note ${p} ${ids}: ${t}`);save();draw();reCode()};
  on('sNText','input',note);on('sNPos','change',note);on('sNIds','input',note);
  on('sFLabel','input',e=>{const o=it();seqEditLine(d,ln,`${ind}${o.k} ${e.target.value}`.replace(/\s+$/,''));save();draw();reCode()});
  const move=dir=>{pre();const L=String(d.mmd).split('\n'),j=ln+dir;if(j<=seqHeadEnd(d)||j>=L.length)return;[L[ln],L[j]]=[L[j],L[ln]];seqSet(d,L.join('\n'));sel={t:'seqm',line:j};save();draw();renderSeqInsp(el,d)};
  on('sUp','click',()=>move(-1));on('sDown','click',()=>move(1));on('sDel','click',delSel)}
 on('sCode','input',e=>{seqSet(d,e.target.value);if(sel&&sel.t==='seqm'&&!cur().items.some(x=>x.line===sel.line))sel=null;save();draw();reCode()});
 on('sAuto','change',e=>{pre();const L=String(d.mmd).split('\n');if(e.target.checked){seqHeadEnd(d);const K=String(d.mmd).split('\n');K.splice(1,0,'    autonumber');seqSet(d,K.join('\n'))}else seqSet(d,L.filter(l=>!/^\s*autonumber\b/i.test(l)).join('\n'));save();draw();renderSeqInsp(el,d)});
 on('sCopy','click',seqCopy);
 on('dTitle','input',e=>{d.title=e.target.value;save();renderTabs()});
 el.querySelectorAll('[data-th]').forEach(b=>b.addEventListener('click',()=>{pre();d.style.theme=b.dataset.th;save();draw();renderSeqInsp(el,d)}));
 on('dFont','change',live(t=>d.style.font=t.value));on('dFs','input',live(t=>d.style.fontSize=+t.value));on('dLw','input',live(t=>d.style.lineWidth=+t.value));on('dGrid','change',live(t=>d.style.grid=t.checked));
}

/* ---------- canvas interaction ---------- */
const cv=$('#cv');let drag=null;
cv.addEventListener('pointerdown',e=>{
 const d=D();if(!d)return;const nd=e.target.closest('.nd'),ed=e.target.closest('.ed');
 if(d.type==='seq'){if(nd&&nd.dataset.sp!=null){select({t:'seqp',id:nd.dataset.sp});return}if(ed&&ed.dataset.sm!=null){select({t:'seqm',line:+ed.dataset.sm});return}drag={t:'pan',sx:e.clientX,sy:e.clientY,ox:view.x,oy:view.y,moved:false};cv.setPointerCapture(e.pointerId);return}
 if(nd){const rid=nd.dataset.rid;
  if(connect){doConnect(rid);return}
  const p=d.pos[rid],moveAlso={};
  const src=build(d).map[rid];
  if(d.notation==='chen'&&src&&src.kind==='entity')Object.keys(d.pos).forEach(k=>{if(k.startsWith('a:'+rid+':'))moveAlso[k]={...d.pos[k]}});
  drag={t:'node',rid,sx:e.clientX,sy:e.clientY,ox:p.x,oy:p.y,moved:false,snap:JSON.stringify(S),also:moveAlso,src:src};
 }else if(ed&&ed.dataset.src){select({t:'edge',id:ed.dataset.src});return}
 else drag={t:'pan',sx:e.clientX,sy:e.clientY,ox:view.x,oy:view.y,moved:false};
 cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;if(Math.abs(dx)+Math.abs(dy)>3)drag.moved=true;if(!drag.moved)return;
 if(drag.t==='node'){const d=D(),kx=dx/view.k,ky=dy/view.k;d.pos[drag.rid]={x:drag.ox+kx,y:drag.oy+ky};for(const k in drag.also)d.pos[k]={x:drag.also[k].x+kx,y:drag.also[k].y+ky};draw()}
 else{view.x=drag.ox+dx;view.y=drag.oy+dy;applyView()}});
cv.addEventListener('pointerup',()=>{if(!drag)return;const dr=drag;drag=null;
 if(dr.t==='node'){if(dr.moved){undo.push(dr.snap);redo=[];save()}else{const s=dr.src;if(s.kind==='rel')select({t:'edge',id:s.src});else select({t:'node',id:s.src})}}
 else if(!dr.moved&&sel){sel=null;draw();renderInsp()}});
cv.addEventListener('dblclick',e=>{if(e.target.closest('.nd')||e.target.closest('.ed')){itab='style';renderInsp();const i=$('#iLabel')||$('#iLabels');if(i){i.focus();i.select()}}});
cv.addEventListener('wheel',e=>{e.preventDefault();const r=cv.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top,k2=Math.min(3,Math.max(.2,view.k*Math.exp(-e.deltaY*.0015)));view.x=mx-(mx-view.x)*k2/view.k;view.y=my-(my-view.y)*k2/view.k;view.k=k2;applyView()},{passive:false});
function zoom(f){const el=$('#wrap'),mx=el.clientWidth/2,my=el.clientHeight/2,k2=Math.min(3,Math.max(.2,view.k*f));view.x=mx-(mx-view.x)*k2/view.k;view.y=my-(my-view.y)*k2/view.k;view.k=k2;applyView()}
function select(s){sel=s;itab='style';draw();renderInsp()}
function doConnect(rid){const d=D(),G=build(d),n=G.map[rid];let id=n.src;if(n.kind==='attr'||n.kind==='rel'){toast('เชื่อมได้เฉพาะ Entity');return}
 if(!connect.from){connect.from=id;draw();return}
 pre();const e=Ed(connect.from,id,d.type==='er'?'มี':(d.type==='flow'?'':'ข้อมูล'),d.type==='er'?'1':'',d.type==='er'?'0..N':'');d.edges.push(e);connect.from=null;save();select({t:'edge',id:e.id});renderTools();
 setTimeout(()=>{const i=$('#iLabel')||$('#iLabels');if(i){i.focus();i.select()}},0)}
document.addEventListener('keydown',e=>{const tag=(e.target.tagName||'').toLowerCase();if(tag==='input'||tag==='textarea'||tag==='select')return;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?doRedo():doUndo()}
 else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();doRedo()}
 else if((e.key==='Delete'||e.key==='Backspace')&&sel){e.preventDefault();delSel()}
 else if(e.key==='Escape'){connect=null;sel=null;renderTools();draw();renderInsp()}});
function delSel(){const d=D();if(!sel)return;pre();if(d.type==='seq'){seqDelete(d,sel);sel=null;save();draw();renderInsp();return}if(sel.t==='node'){d.edges=d.edges.filter(e=>e.from!==sel.id&&e.to!==sel.id);d.nodes=d.nodes.filter(n=>n.id!==sel.id)}else d.edges=d.edges.filter(e=>e.id!==sel.id);sel=null;save();draw();renderInsp()}
function addNode(kind){const d=D();if(!d)return;pre();const id='n'+uid();let num='';
 if(kind==='process'||kind==='system'){const c=d.nodes.filter(n=>n.kind==='process').length;num=kind==='system'?'0':(d.type==='dfd1'?'x.'+(c+1):(c+1)+'.0')}
 if(kind==='datastore')num='D'+(d.nodes.filter(n=>n.kind==='datastore').length+1);
 const n={id,kind,label:kind==='entity'?'ENTITY':KTH[kind],num,attrs:kind==='entity'?[{key:'PK',name:'id'}]:undefined,style:{}};d.nodes.push(n);
 const el=$('#wrap');d.pos[id]={x:(el.clientWidth/2-view.x)/view.k+(Math.random()*40-20),y:(el.clientHeight/2-view.y)/view.k+(Math.random()*40-20)};
 save();select({t:'node',id});setTimeout(()=>{const i=$('#iLabel');if(i){i.focus();i.select()}},0)}

/* ---------- tabs + toolbar ---------- */
let sureTab=null;
function renderTabs(){$('#tabs').innerHTML=S.docs.map((d,i)=>`<div class="tab${i===S.cur?' on':''}" data-i="${i}"><span class="ty">${esc(TYPES[d.type].short)}</span><span class="tt">${esc(d.title)}</span><button class="x${sureTab===i?' sure':''}" data-x="${i}" aria-label="ลบแท็บ">${sureTab===i?'ลบ?':'×'}</button></div>`).join('')+`<button class="btn sm" id="tabNew" style="margin:0 0 4px 6px">+ ไดอะแกรมใหม่</button>`}
$('#tabs').addEventListener('click',e=>{const x=e.target.closest('[data-x]');if(x){const i=+x.dataset.x;if(sureTab!==i){sureTab=i;renderTabs();setTimeout(()=>{if(sureTab===i){sureTab=null;renderTabs()}},3000);return}pre();S.docs.splice(i,1);sureTab=null;S.cur=Math.max(0,Math.min(S.cur,S.docs.length-1));sel=null;save();renderAll();fit();return}
 if(e.target.closest('#tabNew')){wiz.step=1;renderWiz();const t=$('#idea');t&&t.focus();$('#wiz').scrollIntoView({behavior:'smooth',block:'start'});return}
 const t=e.target.closest('.tab');if(t){S.cur=+t.dataset.i;sel=null;connect=null;save();renderAll();fit()}});
function renderTools(){const d=D();if(!d){$('#tools').innerHTML='';return}
 $('#tools').innerHTML=(d.type==='seq'?seqToolBtns():TYPES[d.type].add.map(k=>`<button class="btn sm" data-add="${k}">+ ${esc(KTH[k])}</button>`).join('')+`<button class="btn sm${connect?' on':''}" id="tConn">ลากเส้นเชื่อม</button>`)+
 `<span class="sep"></span>
 <button class="btn sm" id="tUndo" title="ย้อนกลับ (Ctrl+Z)">↶</button><button class="btn sm" id="tRedo" title="ทำซ้ำ (Ctrl+Y)">↷</button>
 <button class="btn sm" id="tLay">จัดเรียงอัตโนมัติ</button><button class="btn sm" id="tFit">พอดีจอ</button><button class="btn sm" id="tZo" aria-label="ซูมออก">−</button><button class="btn sm" id="tZi" aria-label="ซูมเข้า">+</button>
 <details class="menu"><summary class="btn sm pri">ส่งออก</summary><div class="pop"><button class="btn sm" id="xPng">ภาพ PNG</button><button class="btn sm" id="xSvg">ภาพ SVG</button><button class="btn sm" id="xJson">ไฟล์โปรเจกต์ (.json)</button>${d.type==='seq'?'<button class="btn sm" id="xMmd">โค้ด Mermaid (.mmd)</button><button class="btn sm" id="xCopy">คัดลอกโค้ด Mermaid</button>':''}<button class="btn sm" id="xOpen">เปิดไฟล์ .json / .mmd</button></div></details>`}
$('#tools').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.sq){seqTool(b.dataset.sq);const m0=b.closest('details');if(m0)m0.open=false;return}const a=b.dataset.add;if(a)return addNode(a);
 ({tConn:()=>{connect=connect?null:{from:null};renderTools();draw()},tUndo:doUndo,tRedo:doRedo,tLay:()=>{if(D().type!=='seq'){pre();layout(D());save()}draw();fit()},tFit:fit,tZo:()=>zoom(1/1.2),tZi:()=>zoom(1.2),
  xPng:()=>exportPng(),xSvg:()=>dl(fname('svg'),new Blob([svgString(D())],{type:'image/svg+xml'})),xJson:()=>dl('diagram-studio.json',new Blob([JSON.stringify(S,null,1)],{type:'application/json'})),xOpen:()=>$('#jsonIn').click(),xMmd:()=>dl(fname('mmd'),new Blob([D().mmd||''],{type:'text/plain'})),xCopy:()=>seqCopy()}[b.id]||(()=>{}))();
 const m=b.closest('details');if(m&&b.id!=='')m.open=false});
const fname=ext=>(D().title||'diagram').replace(/[\\/:*?"<>|]/g,'').slice(0,60)+'.'+ext;

/* ---------- export ---------- */
let DLc=null;(async()=>{try{DLc=await window.claude?.use?.('downloads')}catch(e){}})();
async function dl(name,blob){if(!DLc){toast('ดาวน์โหลดไม่ได้ในเบราว์เซอร์นี้');return}try{await DLc.save({filename:name,data:blob});toast('บันทึกไฟล์แล้ว')}catch(e){if(e&&e.code!=='declined')toast('บันทึกไม่สำเร็จ: '+(e.code||e.message||e))}}
// วัดขอบเขตจริงของทุกอย่างที่วาด (กล่อง เส้นที่อ้อมออกนอก ป้ายข้อความ) เพื่อให้ภาพที่บันทึกไม่ถูกตัด
function fullBox(r){let b=r.box;try{const ns='http://www.w3.org/2000/svg',sv=document.createElementNS(ns,'svg');sv.setAttribute('width','10');sv.setAttribute('height','10');sv.style.cssText='position:absolute;left:-99999px;top:0;visibility:hidden';sv.innerHTML=r.html;document.body.appendChild(sv);const q=sv.getBBox();sv.remove();if(q&&q.width>0&&q.height>0){const x1=Math.min(b.x,q.x),y1=Math.min(b.y,q.y),x2=Math.max(b.x+b.w,q.x+q.width),y2=Math.max(b.y+b.h,q.y+q.height);b={x:x1,y:y1,w:x2-x1,h:y2-y1}}}catch(e){}return b}
function svgString(d){const r=drawDoc(d,false),b=fullBox(r),pad=40,T=theme(d);return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.x-pad} ${b.y-pad} ${b.w+2*pad} ${b.h+2*pad}" width="${Math.round(b.w+2*pad)}" height="${Math.round(b.h+2*pad)}"><rect x="${b.x-pad}" y="${b.y-pad}" width="${b.w+2*pad}" height="${b.h+2*pad}" fill="${T.bg}"/>${r.html}</svg>`}
function exportPng(){const d=D(),s=svgString(d),url=URL.createObjectURL(new Blob([s],{type:'image/svg+xml'})),img=new Image();
 img.onload=()=>{const sc=Math.max(.5,Math.min(2,Math.sqrt(16e6/(img.width*img.height)),8000/img.width,8000/img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);const g=c.getContext('2d');g.scale(sc,sc);g.drawImage(img,0,0);URL.revokeObjectURL(url);c.toBlob(b=>b?dl(fname('png'),b):toast('สร้างภาพไม่สำเร็จ'),'image/png')};
 img.onerror=()=>toast('สร้างภาพไม่สำเร็จ');img.src=url}
$('#jsonIn').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{const txt=await f.text();if(/^\s*(%%.*\n\s*)*sequenceDiagram/.test(txt)){seqImport(txt,f.name.replace(/\.\w+$/,''));e.target.value='';return}const j=JSON.parse(txt);if(!Array.isArray(j.docs))throw 0;pre();S={docs:j.docs,cur:0};sel=null;save();renderAll();fit();toast('เปิดไฟล์แล้ว')}catch(x){toast('ไฟล์นี้ไม่ใช่ไฟล์โปรเจกต์ของสตูดิโอ')}e.target.value=''});

/* ---------- inspector ---------- */
$('#itabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;itab=b.dataset.t;renderInsp()});
const colorIn=(id,lab,v)=>`<label>${lab}<input type="color" id="${id}" value="${esc(v)}"></label>`;
const rng=(id,lab,v,min,max,step)=>`<label class="l" for="${id}">${lab}</label><div class="rng"><input type="range" id="${id}" min="${min}" max="${max}" step="${step||1}" value="${v}"><output id="${id}o">${v}</output></div>`;
function hex(c){if(/^#[0-9a-f]{6}$/i.test(c))return c;return '#000000'}
function renderInsp(){
 document.querySelectorAll('#itabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===itab));
 const d=D(),el=$('#insp');if(!d){el.innerHTML='<p class="empty">ยังไม่มีไดอะแกรม</p>';return}
 if(itab==='check')return renderCheck(el,d);
 if(d.type==='seq')return renderSeqInsp(el,d);
 let h='';const T=theme(d);
 if(sel&&sel.t==='node'){const n=d.nodes.find(x=>x.id===sel.id);if(!n){sel=null;return renderInsp()}
  const r=mkNode(d,n.id,n.id,n.kind,n.label,n),st=n.style;
  h+=`<h2>${esc(KTH[n.kind])}</h2><label class="l" for="iLabel">ข้อความ</label><input id="iLabel" value="${esc(n.label)}">`;
  if(['system','process','datastore'].includes(n.kind))h+=`<label class="l" for="iNum">หมายเลข</label><input id="iNum" value="${esc(n.num)}">`;
  if(TYPES[d.type].kinds.length>1)h+=`<label class="l" for="iKind">ประเภท</label><select id="iKind">${TYPES[d.type].kinds.map(k=>`<option value="${k}"${k===n.kind?' selected':''}>${esc(KTH[k])}</option>`).join('')}</select>`;
  if(n.kind==='entity')h+=`<label class="l" for="iAttrs">Attribute (บรรทัดละหนึ่ง ขึ้นต้นด้วย PK หรือ FK ได้)</label><textarea id="iAttrs" rows="6">${esc((n.attrs||[]).map(a=>(a.key?a.key+' ':'')+a.name).join('\n'))}</textarea>`;
  h+=`<h3>รูปทรงและสี</h3><select id="iShape">${Object.entries(SHAPES).map(([k,v])=>`<option value="${k}"${k===r.shape?' selected':''}>${v}</option>`).join('')}</select>
  <div class="f2" style="margin-top:8px">${colorIn('iFill','พื้น',hex(r.c.f))}${colorIn('iStroke','เส้นขอบ',hex(r.c.s))}${colorIn('iText','ตัวอักษร',hex(r.c.t))}</div>
  ${rng('iFs','ขนาดตัวอักษร',r.fs,10,32)}${rng('iSw','ความหนาเส้นขอบ',st.strokeWidth||1.6,.5,6,.5)}${rng('iWrap','ความกว้างข้อความก่อนตัดบรรทัด',st.wrap||(r.shape==='circle'?118:170),60,400,10)}
  <label class="chk2"><input type="checkbox" id="iBold"${st.bold?' checked':''}> ตัวหนา</label>
  <div class="row"><button class="btn" id="iReset">ใช้สไตล์ตามธีม</button><button class="btn danger" id="iDel">ลบ</button></div>`;
 }else if(sel&&sel.t==='edge'){const e=d.edges.find(x=>x.id===sel.id);if(!e){sel=null;return renderInsp()}
  const nm=id=>(d.nodes.find(n=>n.id===id)||{}).label||'?',es=e.style;
  const bundled=d.type!=='er'&&!isSep(d,e),grp=d.edges.filter(x=>x.from===e.from&&x.to===e.to);
  h+=`<h2>${d.type==='er'?'ความสัมพันธ์':'เส้นข้อมูล'}</h2><p class="note">${esc(nm(e.from))} → ${esc(nm(e.to))}</p>`+(bundled?`<label class="l" for="iLabels">ข้อมูลในเส้นนี้ (บรรทัดละ 1 รายการ)</label><textarea id="iLabels" rows="${Math.max(3,grp.length+1)}">${esc(grp.map(x=>x.label).join('\n'))}</textarea>`:`<label class="l" for="iLabel">${d.type==='er'?'ชื่อความสัมพันธ์':'ชื่อข้อมูล'}</label><input id="iLabel" value="${esc(e.label)}">`)+(d.type!=='er'?`<label class="chk2"><input type="checkbox" id="eSep"${bundled?'':' checked'}> แยกเป็นเส้นละรายการ (เฉพาะคู่นี้)</label>`:'');
  if(d.type==='er')h+=`<label class="l" for="iFc">ฝั่ง ${esc(nm(e.from))}</label><select id="iFc">${CARDS.map(([v,t])=>`<option value="${v}"${v===e.fromCard?' selected':''}>${t}</option>`).join('')}</select><label class="l" for="iTc">ฝั่ง ${esc(nm(e.to))}</label><select id="iTc">${CARDS.map(([v,t])=>`<option value="${v}"${v===e.toCard?' selected':''}>${t}</option>`).join('')}</select>`;
  else h+=`<label class="l" for="iArrow">หัวลูกศร</label><select id="iArrow">${[['end','ปลายทาง'],['both','สองทาง'],['none','ไม่มี']].map(([v,t])=>`<option value="${v}"${v===(e.arrow||'end')?' selected':''}>${t}</option>`).join('')}</select>`;
  h+=`<h3>เส้น</h3><div class="f2">${colorIn('eCol','สีเส้น',hex(es.color||T.line))}${colorIn('eTc','สีข้อความ',hex(es.textColor||(d.style.theme==='vivid'?'#1b1f27':T.text)))}<label>ลาย<select id="eDash">${[['solid','ทึบ'],['dash','ประ'],['dot','จุด']].map(([v,t])=>`<option value="${v}"${v===(es.dash||'solid')?' selected':''}>${t}</option>`).join('')}</select></label></div>
  ${rng('eW','ความหนาเส้น',es.width||d.style.lineWidth,.5,6,.5)}${rng('eFs','ขนาดตัวอักษร',es.fontSize||d.style.fontSize-1,9,28)}
  <div class="row"><button class="btn" id="eRev">สลับทิศทาง</button><button class="btn danger" id="iDel">ลบ</button></div>`;
 }else h+=`<p class="note">คลิกรูปทรงหรือเส้นเพื่อแก้ไขทีละชิ้น ดับเบิลคลิกเพื่อแก้ข้อความ ลากพื้นหลังเพื่อเลื่อน</p>`;
 const nota=d.type==='er'?[['crow',"Crow's Foot (ตาราง)"],['chen','Chen (วงรี/ข้าวหลามตัด)']]:d.type==='flow'?null:[['yourdon','Yourdon & DeMarco (วงกลม)'],['gane','Gane & Sarson (มุมมน)']];
 h+=`<h3>ทั้งไดอะแกรม</h3><label class="l" for="dTitle">ชื่อไดอะแกรม</label><input id="dTitle" value="${esc(d.title)}">
 ${nota?`<label class="l" for="dNota">รูปแบบสัญลักษณ์</label><select id="dNota">${nota.map(([v,t])=>`<option value="${v}"${v===d.notation?' selected':''}>${t}</option>`).join('')}</select>`:''}
 ${d.type==='dfd0'||d.type==='dfd1'?`<label class="l" for="dLay">การจัดวาง DFD</label><select id="dLay"><option value="auto"${isRows(d)?'':' selected'}>ระบบจัดให้ (ลดเส้นตัดกัน)</option><option value="rows"${isRows(d)?' selected':''}>แถวละกระบวนการ (แบบตำรา)</option></select>`:''}
 <label class="l">ธีมสี</label><div class="themes">${Object.entries(THEMES).map(([k,t])=>{const ks=Object.values(t.k);const sw=ks.length?[ks[0][0],ks[2]?ks[2][0]:t.def[0],ks[3]?ks[3][0]:t.def[0]]:[t.def[0],t.bg,t.def[1]];return `<button class="th${k===d.style.theme?' on':''}" data-th="${k}"><i style="background:${t.bg}">${sw.map(c=>`<b style="background:${c};border:1px solid ${t.line}"></b>`).join('')}</i>${t.name}</button>`}).join('')}</div>
 <label class="l" for="dFont">ฟอนต์</label><select id="dFont">${FONTS.map(f=>`<option${f===d.style.font?' selected':''}>${f}</option>`).join('')}</select>
 ${rng('dFs','ขนาดตัวอักษรพื้นฐาน',d.style.fontSize,10,26)}
 <label class="l" for="dLine">รูปแบบเส้น</label><select id="dLine">${[['straight','เส้นตรง'],['ortho','เส้นตรงหักมุมฉาก'],['curved','เส้นโค้ง']].map(([v,t])=>`<option value="${v}"${v===d.style.line?' selected':''}>${t}</option>`).join('')}</select>
 ${rng('dLw','ความหนาเส้นพื้นฐาน',d.style.lineWidth,.5,5,.5)}
 ${d.type!=='er'?`<label class="l" for="dFlow">เส้นข้อมูลหลายรายการ</label><select id="dFlow"><option value="bundle"${d.style.bundle!==false?' selected':''}>รวมเป็นเส้นเดียว ชื่อเรียงบรรทัด</option><option value="sep"${d.style.bundle===false?' selected':''}>แยกเส้นละรายการ (หักมุมฉาก)</option></select>`:''}
 <label class="chk2"><input type="checkbox" id="dGrid"${d.style.grid?' checked':''}> แสดงตารางกริด</label>
 <div class="row"><button class="btn" id="dClear">ล้างสีที่ปรับเองทั้งหมด</button></div>`;
 el.innerHTML=h;bindInsp(d);
}
function bindInsp(d){
 const on=(id,ev,fn)=>{const x=document.getElementById(id);if(x)x.addEventListener(ev,fn)};
 const N=()=>d.nodes.find(x=>x.id===sel.id),E=()=>d.edges.find(x=>x.id===sel.id);
 const live=fn=>e=>{fn(e.target);save();draw();const o=document.getElementById(e.target.id+'o');if(o)o.textContent=e.target.value};
 if(sel&&sel.t==='node'){
  on('iLabel','input',live(t=>N().label=t.value));on('iNum','input',live(t=>N().num=t.value));
  on('iKind','change',live(t=>{N().kind=t.value;delete N().style.shape}));
  on('iAttrs','input',live(t=>N().attrs=t.value.split('\n').filter(s=>s.trim()).map(parseAttr)));
  on('iShape','change',live(t=>N().style.shape=t.value));
  on('iFill','input',live(t=>N().style.fill=t.value));on('iStroke','input',live(t=>N().style.stroke=t.value));on('iText','input',live(t=>N().style.text=t.value));
  on('iFs','input',live(t=>N().style.fontSize=+t.value));on('iSw','input',live(t=>N().style.strokeWidth=+t.value));on('iWrap','input',live(t=>N().style.wrap=+t.value));
  on('iBold','change',live(t=>N().style.bold=t.checked));
  on('iReset','click',()=>{pre();N().style={};save();draw();renderInsp()});on('iDel','click',delSel);
 }
 if(sel&&sel.t==='edge'){
  on('iLabel','input',live(t=>E().label=t.value));
  on('iLabels','change',t0=>{const e=E(),L=t0.target.value.split('\n').map(x=>x.trim()).filter(Boolean),grp=d.edges.filter(x=>x.from===e.from&&x.to===e.to);
   grp.forEach((x,i)=>{if(i<L.length)x.label=L[i]});L.slice(grp.length).forEach(l=>d.edges.push({...Ed(e.from,e.to,l),arrow:e.arrow,style:{...e.style}}));
   if(L.length<grp.length){const rm=new Set(grp.slice(Math.max(1,L.length)).map(x=>x.id));d.edges=d.edges.filter(x=>!rm.has(x.id));if(!L.length)grp[0].label=''}
   save();draw();renderInsp()});
  on('eSep','change',t0=>{pre();const e=E(),v=t0.target.checked;d.edges.forEach(x=>{if((x.from===e.from&&x.to===e.to)||(x.from===e.to&&x.to===e.from))x.sep=v});save();draw();renderInsp()});
  on('iFc','change',live(t=>E().fromCard=t.value));on('iTc','change',live(t=>E().toCard=t.value));on('iArrow','change',live(t=>E().arrow=t.value));
  on('eCol','input',live(t=>E().style.color=t.value));on('eTc','input',live(t=>E().style.textColor=t.value));on('eDash','change',live(t=>E().style.dash=t.value));
  on('eW','input',live(t=>E().style.width=+t.value));on('eFs','input',live(t=>E().style.fontSize=+t.value));
  on('eRev','click',()=>{pre();const e=E();[e.from,e.to]=[e.to,e.from];[e.fromCard,e.toCard]=[e.toCard,e.fromCard];save();draw();renderInsp()});on('iDel','click',delSel);
 }
 on('dTitle','input',e=>{d.title=e.target.value;save();renderTabs()});
 on('dNota','change',e=>{pre();d.notation=e.target.value;d.nodes.forEach(n=>{if(['table','rect','circle','gsprocess','openrect','lines'].includes(n.style.shape))delete n.style.shape});if(d.type==='er')layout(d);save();draw();fit();renderInsp()});
 document.querySelectorAll('[data-th]').forEach(b=>b.addEventListener('click',()=>{pre();d.style.theme=b.dataset.th;save();draw();renderInsp()}));
 on('dFont','change',live(t=>d.style.font=t.value));on('dFs','input',live(t=>d.style.fontSize=+t.value));on('dLine','change',live(t=>d.style.line=t.value));on('dLw','input',live(t=>d.style.lineWidth=+t.value));on('dGrid','change',live(t=>d.style.grid=t.checked));on('dLay','change',e=>{pre();d.style.dfdLayout=e.target.value;if(e.target.value==='rows'){d.style.bundle=false;d.edges.forEach(x=>delete x.sep)}d.pos={};layout(d);save();draw();fit();renderInsp()});
 on('dFlow','change',e=>{pre();d.style.bundle=e.target.value==='bundle';d.edges.forEach(x=>delete x.sep);layout(d);save();draw();fit();renderInsp()});
 on('dClear','click',()=>{pre();d.nodes.forEach(n=>n.style={});d.edges.forEach(e=>e.style={});save();draw();renderInsp()});
}
$('#insp').addEventListener('focusin',()=>{pending=JSON.stringify(S)});
$('#insp').addEventListener('change',()=>{if(pending){const now=JSON.stringify(S);if(now!==pending){undo.push(pending);redo=[]}pending=now}});

/* ---------- rule checking ---------- */
/* naming rules: data flows, data stores and entities are nouns; processes start with a verb */
const VERBS=['ลงทะเบียน','สมัคร','จอง','ยกเลิก','ชำระ','จ่าย','สั่ง','ขอ','แจ้ง','ส่ง','รับ','อนุมัติ','ตรวจสอบ','ตรวจ','ค้นหา','แก้ไข','เพิ่ม','ลบ','บันทึก','จัดการ','คำนวณ','ออก','พิมพ์','เลือก','ยืนยัน','คืน','ยืม','ซื้อ','ขาย','เบิก','โอน','ปรับปรุง','ปรับ','อัปเดต','อัพเดท','ประเมิน','เข้าสู่ระบบ','ล็อกอิน','ลงชื่อ','ลงเวลา','ลา','เลื่อน','เติม','ถอน','ฝาก','สร้าง','กรอก','อัปโหลด','ดาวน์โหลด','นำเข้า','ส่งออก','คัดเลือก','จัดซื้อ','จัดส่ง','จัดเตรียม','เตรียม','ติดตาม','วิเคราะห์','อัพโหลด','เช็ค','เช็ก','ให้','ทำ','เปลี่ยน','ต่ออายุ','สอบ','ประมวลผล','ลงผล','ลงคะแนน','โหวต','จ่ายเงิน'];
const NOUNS=['ข้อมูล','รายละเอียด','รายการ','รายงาน','รายชื่อ','รายได้','ใบ','ผล','คำ','การ','ความ','สถานะ','ยอด','เลข','หมายเลข','รหัส','ประวัติ','บัญชี','แบบ','เอกสาร','หลักฐาน','ตาราง','สรุป','หนังสือ','ประกาศ','ค่า','จำนวน','วัน','เวลา','ราคา','ชื่อ','ที่อยู่','สินค้า','เมนู','คะแนน','เกรด','ตาราง','ข่าว','โปรโมชัน','แต้ม','ตั๋ว','บัตร','สิทธิ์','คิว','ภาพ','รูป','ไฟล์','อีเมล','ข้อความ','เงิน','ส่วนลด'];
const isVerbTh=t=>{t=String(t||'').trim();if(!t||NOUNS.some(n=>t.startsWith(n)))return false;return VERBS.some(v=>t.startsWith(v))};
const nounFix=(t,out)=>{t=String(t).trim();return(out?'รายละเอียด':'ข้อมูล')+(t.startsWith('การ')?'':'การ')+t};
const procBad=t=>{t=String(t||'').trim();return!!t&&(t.startsWith('การ')||(NOUNS.some(n=>t.startsWith(n))&&!isVerbTh(t)))};
const procFix=t=>{t=String(t).trim();if(t.startsWith('การ'))return t.slice(3);if(t.startsWith('รายงาน'))return 'ออก'+t;return 'จัดการ'+t};
function namingIssues(d){const out=[],K=id=>(d.nodes.find(n=>n.id===id)||{}).kind,isP=k=>k==='process'||k==='system';
 if(d.type==='context'||d.type.startsWith('dfd')){
  d.edges.forEach(e=>{if(isVerbTh(e.label)){const o=!isP(K(e.to))&&K(e.to)==='external';out.push({t:'edge',o:e,from:e.label,to:nounFix(e.label,o)})}});
  d.nodes.forEach(n=>{if(n.kind==='process'&&procBad(n.label))out.push({t:'proc',o:n,from:n.label,to:procFix(n.label)});
   if(n.kind==='datastore'&&isVerbTh(n.label))out.push({t:'ds',o:n,from:n.label,to:nounFix(n.label,false)});
   if(n.kind==='external'&&isVerbTh(n.label))out.push({t:'ext',o:n,from:n.label,to:null})});
 }else if(d.type==='er')d.nodes.forEach(n=>{if(isVerbTh(n.label))out.push({t:'ent',o:n,from:n.label,to:null})});
 return out}
function insertConnectors(d){if(d.type!=='flow')return 0;let c=0;d.nodes.filter(n=>n.kind!=='connector'&&n.kind!=='start'&&d.edges.filter(e=>e.to===n.id).length>=2).forEach(n=>{const id='c'+uid();d.nodes.push({id,kind:'connector',label:'',num:'',style:{}});d.edges.forEach(e=>{if(e.to===n.id)e.to=id});d.edges.push(Ed(id,n.id,''));c++});return c}
function fixNaming(d){let c=0;namingIssues(d).forEach(i=>{if(i.to){i.o.label=i.to;c++}});return c}
function validate(d){
 if(d.type==='seq')return seqValidate(d);
 const R=[],ok=(b,good,bad)=>R.push({ok:!!b,t:b?good:bad}),Nn=d.nodes,E=d.edges,K=id=>(Nn.find(n=>n.id===id)||{}).kind,nm=id=>(Nn.find(n=>n.id===id)||{}).label||'?',lst=a=>a.map(n=>(n.num?n.num+' ':'')+n.label).join(', ');
 if(!Nn.length)return R;
 if(d.type==='context'||d.type.startsWith('dfd')){
  const Pp=Nn.filter(n=>n.kind==='process'||n.kind==='system'),X=Nn.filter(n=>n.kind==='external'),DS=Nn.filter(n=>n.kind==='datastore');
  if(d.type==='context'){
   ok(Pp.length===1,'มีกระบวนการเดียว คือตัวระบบ',`ต้องมีกระบวนการเดียว ตอนนี้มี ${Pp.length}`);
   ok(!DS.length,'ไม่มี Data Store','Context Diagram ไม่ควรมี Data Store');
   const lone=X.filter(x=>!E.some(e=>e.from===x.id||e.to===x.id));ok(X.length&&!lone.length,`External Entity ${X.length} ตัว เชื่อมกับระบบครบ`,X.length?'External Entity ที่ยังไม่มีเส้นข้อมูล: '+lst(lone):'ยังไม่มี External Entity');
  }else{
   const lo=d.type==='dfd0'?3:2;ok(Pp.length>=lo&&Pp.length<=9,`มี ${Pp.length} กระบวนการ อยู่ในช่วงที่เหมาะ (${lo}–9)`,`มี ${Pp.length} กระบวนการ ควรอยู่ระหว่าง ${lo}–9`);
   const bad=Pp.filter(p=>!E.some(e=>e.to===p.id)||!E.some(e=>e.from===p.id));ok(!bad.length,'ทุกกระบวนการมีทั้งข้อมูลเข้าและออก','กระบวนการที่ขาดข้อมูลเข้าหรือออก: '+lst(bad));
   const nn=Pp.filter(p=>!p.num);ok(!nn.length,'กระบวนการมีหมายเลขครบ','กระบวนการที่ยังไม่มีหมายเลข: '+lst(nn));
   const dup=Pp.filter((p,i)=>p.num&&Pp.findIndex(q=>q.num===p.num)!==i);if(dup.length)ok(false,'','หมายเลขกระบวนการซ้ำ: '+lst(dup));
   const dn=DS.filter(s=>!/^D\d/i.test(s.num||''));ok(!dn.length,'Data Store มีหมายเลข D ครบ','Data Store ควรมีหมายเลข D1, D2, …: '+lst(dn));
   const dead=DS.filter(s=>!E.some(e=>e.from===s.id||e.to===s.id));if(dead.length)ok(false,'','Data Store ที่ไม่มีการใช้งาน: '+lst(dead));
   const ro=DS.filter(s=>E.some(e=>e.from===s.id)&&!E.some(e=>e.to===s.id));if(ro.length)ok(false,'','Data Store ที่ถูกอ่านแต่ไม่มีกระบวนการใดเขียนข้อมูลลง: '+lst(ro));
   const ctx=S.docs.find(x=>x.type==='context'&&x!==d);
   if(ctx&&d.type==='dfd0'){const a=new Set(ctx.nodes.filter(n=>n.kind==='external').map(n=>n.label.trim())),b=new Set(X.map(n=>n.label.trim())),miss=[...a].filter(x=>!b.has(x)),ex=[...b].filter(x=>!a.has(x));
    ok(!miss.length&&!ex.length,`External Entity สมดุลกับ "${ctx.title}"`,`ไม่สมดุลกับ "${ctx.title}"${miss.length?' ขาด: '+miss.join(', '):''}${ex.length?' เกิน: '+ex.join(', '):''}`)}
  }
  const t=x=>x==='process'||x==='system'?'P':x,ill=E.filter(e=>t(K(e.from))!=='P'&&t(K(e.to))!=='P');
  ok(!ill.length,'ทุกเส้นข้อมูลผ่านกระบวนการ','เส้นข้อมูลผิดหลัก (ต้องผ่านกระบวนการ): '+ill.map(e=>nm(e.from)+' → '+nm(e.to)).join(', '));
  const NI=namingIssues(d),ni=t=>NI.filter(i=>i.t===t),fmt=a=>a.map(i=>i.to?`"${i.from}" → "${i.to}"`:`"${i.from}"`).join(', ');
  ok(!ni('edge').length,'ชื่อเส้นข้อมูลเป็นคำนามทั้งหมด','ชื่อเส้นข้อมูลที่เป็นคำกริยา ควรขึ้นต้นด้วย "ข้อมูล" หรือ "รายละเอียด": '+fmt(ni('edge')));R[R.length-1].name=1;
  if(d.type!=='context'){ok(!ni('proc').length,'ชื่อกระบวนการขึ้นต้นด้วยคำกริยาทั้งหมด','ชื่อกระบวนการที่ไม่ได้ขึ้นต้นด้วยคำกริยา: '+fmt(ni('proc')));R[R.length-1].name=1;
   ok(!ni('ds').length,'ชื่อ Data Store เป็นคำนามทั้งหมด','ชื่อ Data Store ที่เป็นคำกริยา: '+fmt(ni('ds')));R[R.length-1].name=1}
  if(ni('ext').length)ok(false,'','ชื่อ External Entity ควรเป็นคำนาม (บุคคล หน่วยงาน หรือระบบ): '+fmt(ni('ext')));
  const unl=E.filter(e=>!String(e.label||'').trim());ok(!unl.length,'ทุกเส้นข้อมูลมีชื่อ',`เส้นข้อมูลที่ยังไม่มีชื่อ ${unl.length} เส้น`);
 }else if(d.type==='er'){
  const En=Nn.filter(n=>n.kind==='entity');
  const np=En.filter(n=>!(n.attrs||[]).some(a=>/PK/.test(a.key)));ok(!np.length,'ทุก Entity มี Primary Key','Entity ที่ยังไม่มี Primary Key: '+lst(np));
  const nc=E.filter(e=>!e.fromCard||!e.toCard);ok(!nc.length,'ทุกความสัมพันธ์ระบุ Cardinality',`ความสัมพันธ์ที่ยังไม่ระบุ Cardinality ${nc.length} เส้น`);
  const mn=E.filter(e=>/N/.test(e.fromCard)&&/N/.test(e.toCard));ok(!mn.length,'ไม่มีความสัมพันธ์ M:N ค้างอยู่','ควรแตก M:N เป็น Entity เชื่อม: '+mn.map(e=>nm(e.from)+' – '+nm(e.to)).join(', '));
  const fk=E.filter(e=>{const fm=/N/.test(e.fromCard),tm=/N/.test(e.toCard);if(fm===tm)return false;const m=Nn.find(n=>n.id===(tm?e.to:e.from));return m&&!(m.attrs||[]).some(a=>/FK/.test(a.key))});
  ok(!fk.length,'Entity ฝั่ง many มี Foreign Key','Entity ฝั่ง many ที่ยังไม่มี Foreign Key: '+[...new Set(fk.map(e=>nm(/N/.test(e.toCard)?e.to:e.from)))].join(', '));
  const ve=namingIssues(d);if(ve.length)ok(false,'','ชื่อ Entity ควรเป็นคำนาม: '+ve.map(i=>i.from).join(', '));
  const lone=En.filter(n=>!E.some(e=>e.from===n.id||e.to===n.id));ok(!lone.length,'ทุก Entity มีความสัมพันธ์','Entity ที่ยังไม่เชื่อมกับใคร: '+lst(lone));
  const unl=E.filter(e=>!String(e.label||'').trim());ok(!unl.length,'ทุกความสัมพันธ์มีชื่อ',`ความสัมพันธ์ที่ยังไม่มีชื่อ ${unl.length} เส้น`);
 }else{
  const st=Nn.filter(n=>n.kind==='start'),en=Nn.filter(n=>n.kind==='end');
  ok(st.length===1,'มีจุดเริ่มต้น 1 จุด',`ควรมีจุดเริ่มต้น 1 จุด ตอนนี้มี ${st.length}`);ok(en.length>=1,`มีจุดสิ้นสุด ${en.length} จุด`,'ยังไม่มีจุดสิ้นสุด');
  const dec=Nn.filter(n=>n.kind==='decision'&&E.filter(e=>e.from===n.id).length<2);ok(!dec.length,'ทุกเงื่อนไขมีทางออกอย่างน้อย 2 ทาง','เงื่อนไขที่มีทางออกไม่ถึง 2 ทาง: '+lst(dec));
  const dl=E.filter(e=>K(e.from)==='decision'&&!String(e.label||'').trim());ok(!dl.length,'ทางออกของเงื่อนไขมีป้ายครบ',`ทางออกของเงื่อนไขที่ยังไม่มีป้าย (ใช่/ไม่ใช่) ${dl.length} เส้น`);
  const dead=Nn.filter(n=>n.kind!=='end'&&!E.some(e=>e.from===n.id));ok(!dead.length,'ทุกขั้นตอนมีทางไปต่อ','ขั้นตอนที่ไม่มีทางไปต่อ: '+lst(dead));
  const mg=Nn.filter(n=>n.kind!=='connector'&&n.kind!=='start'&&E.filter(e=>e.to===n.id).length>=2);ok(!mg.length,'จุดที่หลายเส้นทางมารวมกันใช้จุดเชื่อมต่อ (วงกลม)','จุดที่หลายเส้นทางมารวมกันควรใช้จุดเชื่อมต่อ (วงกลม) ก่อนเข้า: '+lst(mg));R[R.length-1].merge=1;
  const bc2=Nn.filter(n=>n.kind==='connector'&&E.filter(e=>e.from===n.id).length!==1);if(bc2.length)ok(false,'','จุดเชื่อมต่อควรมีทางออก 1 ทาง: '+bc2.length+' จุด');
  const yn=Nn.filter(n=>n.kind==='decision'&&E.filter(e=>e.from===n.id).length===2&&!E.some(e=>e.from===n.id&&/^(ใช่|yes)$/i.test(String(e.label).trim())));if(yn.length)ok(false,'','การตัดสินใจควรใช้ป้าย "ใช่" และ "ไม่ใช่": '+lst(yn));
  const orp=Nn.filter(n=>n.kind!=='start'&&!E.some(e=>e.to===n.id));ok(!orp.length,'ทุกขั้นตอนมีทางเข้า','ขั้นตอนที่ไม่มีทางเข้า: '+lst(orp));
 }
 return R;
}
const NEXT={context:['dfd0'],dfd0:['dfd1','er'],dfd1:['er','seq'],er:['flow','dfd0'],flow:['seq','context'],seq:['flow','er']};
function renderCheck(el,d){
 const R=validate(d),bad=R.filter(r=>!r.ok);
 el.innerHTML=`<h2>ตรวจตามหลัก ${esc(TYPES[d.type].name)}</h2>
 ${R.length?`<div class="score">${R.length-bad.length}<small> / ${R.length} ข้อผ่าน</small></div><ul class="chk" style="margin-top:10px">${R.map(r=>`<li class="${r.ok?'':'bad'}">${esc(r.t)}</li>`).join('')}</ul>`:'<p class="empty">ยังไม่มีอะไรให้ตรวจ</p>'}
 ${R.some(r=>!r.ok&&r.merge)?`<button class="btn wide" id="mergeFix">แทรกจุดเชื่อมต่อให้อัตโนมัติ</button>`:''}${R.some(r=>!r.ok&&r.name)?`<button class="btn wide" id="nameFix">แก้ชื่อตามหลักให้อัตโนมัติ</button>`:''}${bad.length?`<button class="btn wide pri" id="aiFix">ให้ AI แก้ข้อที่ไม่ผ่าน</button>`:''}
 <details class="rules"><summary>หลักของ ${esc(TYPES[d.type].name)}</summary><ul>${TYPES[d.type].rules.map(r=>`<li>${esc(r)}</li>`).join('')}</ul></details>
 <h3>สั่งแก้ด้วยคำพูด</h3><textarea id="aiCmd" placeholder="${d.type==='seq'?'เช่น เพิ่มขั้นตอนส่งอีเมลยืนยันหลังชำระเงิน, ใส่ loop ตรวจสอบสินค้าทุกรายการ':'เช่น เพิ่มผู้ดูแลระบบเป็น External Entity ที่ส่งข้อมูลโปรโมชัน, เปลี่ยนชื่อกระบวนการ 2.0 เป็น รับออเดอร์'}"></textarea>
 <button class="btn wide" id="aiDo">ให้ AI แก้ไขไดอะแกรม</button>
 <h3>ไดอะแกรมถัดไปที่ควรทำ</h3><div class="row">${NEXT[d.type].map(t=>`<button class="btn" data-next="${t}">สร้าง ${esc(TYPES[t].name)}</button>`).join('')}</div>
 <p class="note">ระบบจะส่งไดอะแกรมที่มีอยู่ไปให้ AI ด้วย เพื่อให้แผนภาพใหม่สอดคล้องกัน</p>`;
 const mf=$('#mergeFix');if(mf)mf.onclick=()=>{pre();const c=insertConnectors(d);layout(d);save();draw();fit();renderInsp();toast(`แทรกจุดเชื่อมต่อ ${c} จุดแล้ว (กด ↶ เพื่อย้อนได้)`)};
 const nf=$('#nameFix');if(nf)nf.onclick=()=>{pre();const c=fixNaming(d);save();draw();renderInsp();toast(`ปรับชื่อ ${c} รายการให้ตรงหลักแล้ว (กด ↶ เพื่อย้อนได้)`)};
 const f=$('#aiFix');if(f)f.onclick=()=>aiEdit('แก้ไขไดอะแกรมให้ถูกตามหลัก โดยแก้ปัญหาต่อไปนี้:\n- '+bad.map(r=>r.t).join('\n- '));
 $('#aiDo').onclick=()=>{const v=$('#aiCmd').value.trim();if(!v)return toast('พิมพ์สิ่งที่อยากให้แก้ก่อน');aiEdit(v)};
 el.querySelectorAll('[data-next]').forEach(b=>b.onclick=()=>{wiz.type=b.dataset.next;if(!wiz.idea)wiz.idea=d.title.replace(/^ตัวอย่าง:\s*/,'');wiz.step=1;wiz.qs=null;renderWiz();$('#wiz').scrollIntoView({behavior:'smooth',block:'start'})});
}

/* ---------- AI ---------- */
let AI=null,imgTypes=[],imgMax=4,ctl=null,busy=false;
(async()=>{try{AI=await window.claude?.use?.('sample')}catch(e){}if(AI){try{const L=await AI.limits();if(L.images){imgTypes=L.images.mediaTypes||[];imgMax=L.images.maxCount||4}}catch(e){}}
 const p=$('#aiState');p.textContent=AI?'AI พร้อมใช้งาน':'แตะที่นี่เพื่อใส่ API key และเปิด AI · วาดเองได้ตามปกติ';p.classList.toggle('on',!!AI);renderWiz()})();
function aiErr(e){const m={not_granted:'ยังไม่ได้ใส่ API key: แตะป้ายมุมขวาบน',rate_limited:'ใช้งานถี่เกินไป รอสักครู่แล้วลองใหม่',cancelled:'ยกเลิกแล้ว',auth:'API key ไม่ถูกต้อง แตะป้ายมุมขวาบนเพื่อแก้',timeout:'AI ใช้เวลานานเกินไป ลองแบ่งระบบให้เล็กลงหรือกดใหม่',bad_request:'คำขอไม่ถูกต้อง',server:'เซิร์ฟเวอร์ AI ขัดข้อง ลองใหม่อีกครั้ง',network:'ติดต่อเซิร์ฟเวอร์ไม่ได้',server_auth:'API key ที่เซิร์ฟเวอร์ไม่ถูกต้อง ตรวจค่า ANTHROPIC_API_KEY ในหน้าตั้งค่าของโฮสต์',invalid_json:'AI ตอบกลับในรูปแบบที่อ่านไม่ได้ ลองกดอีกครั้ง',prompt_too_large:'ข้อมูลยาวเกินไป ลองตัดไฟล์แนบให้สั้นลง',image_rejected:'ส่งภาพนี้ไม่ได้ ลองใช้ไฟล์ PNG หรือ JPG',images_unavailable:'หน้านี้ส่งภาพให้ AI ไม่ได้ในขณะนี้',refused:'AI ปฏิเสธคำขอนี้',empty_completion:'AI ไม่ได้ตอบกลับ ลองอีกครั้ง'};return m[e&&e.code]||('เกิดข้อผิดพลาด: '+((e&&(e.message||e.code))||e))}
function setBusy(on,t){busy=on;$('#busy').hidden=!on;$('#busyT').textContent=t||'';renderWiz()}
const imgs=()=>wiz.files.filter(f=>f.kind==='image').slice(0,imgMax).map(f=>f.blob);
const txtFiles=()=>wiz.files.filter(f=>f.kind==='text').map(f=>`--- ไฟล์แนบ: ${f.name} ---\n${f.text}`).join('\n\n');
function compact(d){if(d.type==='seq')return{mermaid:d.mmd||''};return{nodes:d.nodes.map(n=>{const o={id:n.id,kind:n.kind,label:n.label};if(n.num)o.num=n.num;if(n.attrs&&n.attrs.length)o.attrs=n.attrs.map(a=>(a.key?a.key+' ':'')+a.name);return o}),edges:d.edges.map(e=>{const o={from:e.from,to:e.to,label:e.label};if(e.fromCard)o.fromCard=e.fromCard;if(e.toCard)o.toCard=e.toCard;return o})}}
function related(skip){return S.docs.filter(d=>d!==skip&&!/^ตัวอย่าง/.test(d.title)).slice(-4).map(d=>`[${TYPES[d.type].name}: ${d.title}]\n${JSON.stringify(compact(d))}`).join('\n').slice(0,14000)}
function schema(type){if(type==='seq')return SEQ_SCHEMA;const k=TYPES[type].kinds.join(' | ');
 let s=`{"title":"ชื่อไดอะแกรม","nodes":[{"id":"n1","kind":"${k}","label":"ชื่อ","num":"หมายเลข (ถ้ามี)"${type==='er'?',"attrs":["PK customer_id","name","FK order_id"]':''}}],"edges":[{"from":"n1","to":"n2","label":"${type==='er'?'ชื่อความสัมพันธ์ (คำกริยา)':type==='flow'?'ป้ายเส้น (เช่น ใช่/ไม่ใช่ หรือเว้นว่าง)':'ชื่อข้อมูลที่ไหล (คำนาม)'}"${type==='er'?',"fromCard":"1|0..1|1..N|0..N","toCard":"1|0..1|1..N|0..N"':''}}],"notes":["สมมติฐานหรือข้อสังเกตสั้นๆ"]}`;
 const x={context:'มี node kind "system" ได้ตัวเดียว num "0" ที่เหลือเป็น "external" ทุกเส้นต้องเชื่อม system กับ external ทิศทางตามการไหลของข้อมูล ข้อมูลไปและกลับให้แยกเป็นคนละเส้น',
  dfd0:'process ใช้ num "1.0","2.0",… datastore ใช้ num "D1","D2",… ทิศทางเส้นตามการไหลของข้อมูล ทุก process มีทั้งเส้นเข้าและออก ห้ามเส้นที่ไม่ผ่าน process',
  dfd1:'process ใช้ num ย่อยของกระบวนการแม่ เช่น "2.1","2.2" datastore ใช้ num "D1",… รวม external และ datastore ที่เกี่ยวข้องกับกระบวนการแม่ ห้ามเส้นที่ไม่ผ่าน process',
  er:'ทุก edge คือความสัมพันธ์ระหว่าง entity: fromCard คือ cardinality ที่ฝั่ง entity "from" และ toCard ที่ฝั่ง "to" เช่น ลูกค้า 1 คนมีได้หลายคำสั่งซื้อ: from=CUSTOMER fromCard "1", to=ORDER toCard "0..N" แตก M:N เป็น associative entity ใส่ FK ฝั่ง many ชื่อ attribute ใช้ snake_case',
  flow:'kind ที่ใช้: start/end = จุดเริ่มต้น/สิ้นสุด, io = รับหรือแสดงผลข้อมูล, step = ปฏิบัติงาน, decision = การตัดสินใจ (label เป็นคำถามสั้นๆ), connector = จุดเชื่อมต่อ (label ว่าง) ใช้เป็นจุดรวมเมื่อหลายเส้นทางมาบรรจบกัน, doc = เอกสาร ต้องมี start 1 ตัวและ end อย่างน้อย 1 ตัว decision มีเส้นออก 2 เส้น label "ใช่" และ "ไม่ใช่" เส้นทางที่แยกออกจาก decision ต้องมารวมกันที่ connector ก่อนไปขั้นตอนถัดไป ทุกเส้นทางไปถึง end'}[type];
 const nm=type==='er'?' ชื่อ entity เป็นคำนาม ชื่อความสัมพันธ์เป็นคำกริยา':type==='flow'?'':' ชื่อเส้นข้อมูลต้องเป็นคำนามเสมอ ถ้าเป็นคำกริยาให้ขึ้นต้นด้วย "ข้อมูล" สำหรับข้อมูลที่เข้าระบบ หรือ "รายละเอียด" สำหรับข้อมูลที่ระบบส่งออก เช่น "ข้อมูลการลงทะเบียนเรียน", "รายละเอียดการจอง" ชื่อกระบวนการขึ้นต้นด้วยคำกริยา (เช่น "รับคำสั่งซื้อ" ไม่ใช่ "การรับคำสั่งซื้อ") ชื่อ data store และ external entity เป็นคำนาม';
 return `ส่งกลับเป็น JSON เท่านั้น รูปแบบ:\n${s}\nกติกาเพิ่มเติม: ${x}${nm} id ต้องไม่ซ้ำ ใช้ภาษาเดียวกับผู้ใช้สำหรับ label (ยกเว้นชื่อ attribute)`}
function brief(type){const t=TYPES[type];return `คุณคือนักวิเคราะห์และออกแบบระบบ (Systems Analyst) ที่เขียน ${t.name} ตามหลักวิชาการอย่างเคร่งครัด\nหลักของ ${t.name}:\n- ${t.rules.join('\n- ')}\n`}
function ctxBlock(){const r=related(null),tf=txtFiles();return `\nไอเดียของผู้ใช้:\n"""\n${wiz.idea}\n"""\n${tf?'\n'+tf.slice(0,40000)+'\n':''}${imgs().length?'\nมีภาพร่างแนบมา ให้อ่านองค์ประกอบ ชื่อ และเส้นเชื่อมจากภาพด้วย\n':''}${r?'\nไดอะแกรมอื่นที่มีอยู่แล้วในโปรเจกต์ (ทำให้สอดคล้องกัน เช่น ชื่อ External Entity, Data Store และความสมดุล):\n'+r+'\n':''}`}
async function askQs(){
 wiz.idea=$('#idea').value.trim();if(!wiz.idea&&!wiz.files.length)return toast('เล่าไอเดียหรือแนบไฟล์ก่อน');
 if(!AI)return toast('ยังไม่ได้เปิด AI: แตะป้ายมุมขวาบนเพื่อใส่ API key');
 const t=TYPES[wiz.type];ctl=new AbortController();setBusy(true,'กำลังวิเคราะห์ไอเดียและเตรียมคำถาม…');
 const prompt=brief(wiz.type)+ctxBlock()+`\nงาน: ก่อนวาด ให้ตั้งคำถาม 5–9 ข้อ เพื่อให้ได้ข้อมูลครบทุกองค์ประกอบที่หลักของ ${t.name} ต้องการ (${t.parts}) เรียงตามลำดับองค์ประกอบ ถามเฉพาะสิ่งที่ยังไม่ชัดหรือต้องยืนยัน
แต่ละข้อให้ "suggest" เป็นคำตอบที่ดีที่สุดที่อนุมานได้จากไอเดีย เขียนเป็นรายการที่ชัดเจนพร้อมใช้ (ผู้ใช้จะยืนยันหรือแก้) และ "options" เป็นตัวเลือกสั้นๆ 0–4 ตัวถ้าเหมาะ
ตอบเป็นภาษาเดียวกับผู้ใช้ เป็น JSON เท่านั้น:
{"summary":"สิ่งที่เข้าใจ 1–2 ประโยค","questions":[{"topic":"ชื่อองค์ประกอบ","q":"คำถาม","why":"เหตุผลตามหลักสั้นๆ","suggest":"คำตอบที่แนะนำ","options":["…"]}]}`;
 try{const r=await AI.json(prompt,{images:imgs().length?imgs():undefined,signal:ctl.signal});
  const qs=(r&&Array.isArray(r.questions)?r.questions:[]).filter(q=>q&&q.q).slice(0,12);if(!qs.length)throw{code:'invalid_json'};
  wiz.qs=qs.map(q=>({topic:String(q.topic||''),q:String(q.q),why:String(q.why||''),options:Array.isArray(q.options)?q.options.map(String).slice(0,5):[]}));wiz.answers=qs.map(q=>String(q.suggest||''));wiz.summary=String(r.summary||'');wiz.step=2;
 }catch(e){toast(aiErr(e))}finally{setBusy(false)}
}
async function generate(){
 if(!AI)return toast('ยังไม่ได้เปิด AI: แตะป้ายมุมขวาบนเพื่อใส่ API key');
 const t=TYPES[wiz.type];ctl=new AbortController();setBusy(true,'กำลังวาด '+t.name+'…');
 const qa=(wiz.qs||[]).map((q,i)=>`ถาม (${q.topic}): ${q.q}\nตอบ: ${wiz.answers[i]||'(ใช้ค่าที่เหมาะสมตามไอเดีย)'}`).join('\n\n');
 const prompt=brief(wiz.type)+ctxBlock()+`\nคำตอบของผู้ใช้ต่อคำถามก่อนวาด:\n${qa}\n\nงาน: สร้าง ${t.name} ที่ครบและถูกต้องตามหลักทุกข้อ จากไอเดียและคำตอบข้างต้น\n`+schema(wiz.type);
 try{const r=await AI.json(prompt,{images:imgs().length?imgs():undefined,signal:ctl.signal});
  if(wiz.type==='seq'){const src=seqFromAI(r);pre();const d=newDoc('seq',String(r.title||t.name));const prev=D();if(prev)d.style={...prev.style};seqSet(d,src);S.docs.push(d);S.cur=S.docs.length-1;sel=null;wiz.notes=(Array.isArray(r.notes)?r.notes:[]).map(String).slice(0,6);wiz.step=3;itab='check';save();renderAll();fit();return}
  const m=fromModel(r,wiz.type);if(!m.nodes.length)throw{code:'invalid_json'};
  pre();const d=newDoc(wiz.type,m.title||t.name);d.nodes=m.nodes;d.edges=m.edges;
  const prev=D();if(prev){d.style={...prev.style,line:d.style.line,bundle:prev.style.bundle!==false};if(d.type!=='er'&&prev.notation&&prev.type!=='er')d.notation=prev.notation}
  const nfix=fixNaming(d);insertConnectors(d);layout(d);S.docs.push(d);S.cur=S.docs.length-1;sel=null;wiz.notes=(Array.isArray(r.notes)?r.notes:[]).map(String).slice(0,6);if(nfix)wiz.notes.push(`ปรับชื่อ ${nfix} รายการให้เป็นไปตามหลักการตั้งชื่อ (เส้นข้อมูลเป็นคำนาม กระบวนการขึ้นต้นด้วยคำกริยา)`);wiz.step=3;itab='check';save();renderAll();fit();
 }catch(e){toast(aiErr(e))}finally{setBusy(false)}
}
async function aiEdit(instr){
 if(!AI)return toast('ยังไม่ได้เปิด AI: แตะป้ายมุมขวาบนเพื่อใส่ API key');
 const d=D(),t=TYPES[d.type];ctl=new AbortController();setBusy(true,'กำลังแก้ไขไดอะแกรม…');
 const r0=related(d);
 const prompt=brief(d.type)+`\nไดอะแกรมปัจจุบัน "${d.title}":\n${JSON.stringify(compact(d))}\n${r0?'\nไดอะแกรมอื่นในโปรเจกต์:\n'+r0+'\n':''}\nคำสั่งของผู้ใช้:\n"""\n${instr}\n"""\n\nงาน: แก้ไขไดอะแกรมตามคำสั่ง โดยยังถูกต้องตามหลัก คง id เดิมของสิ่งที่ไม่ได้เปลี่ยน${d.type==='seq'?' (ส่งโค้ด Mermaid ทั้งหมดกลับมา)':''} และส่งไดอะแกรมทั้งหมดกลับมา\n`+schema(d.type);
 try{const r=await AI.json(prompt,{signal:ctl.signal});if(d.type==='seq'){const src=seqFromAI(r);pre();seqSet(d,src);sel=null;save();renderAll();fit();toast('แก้ไขแล้ว'+(Array.isArray(r.notes)&&r.notes[0]?': '+r.notes[0]:''));const c0=$('#aiCmd');if(c0)c0.value='';return}const m=fromModel(r,d.type);if(!m.nodes.length)throw{code:'invalid_json'};
  pre();const old={};d.nodes.forEach(n=>old[n.id]=n);const oldE={};d.edges.forEach(e=>oldE[e.from+'>'+e.to+'>'+e.label]=e);
  m.nodes.forEach(n=>{if(old[n.id])n.style=old[n.id].style||{}});m.edges.forEach(e=>{const o=oldE[e.from+'>'+e.to+'>'+e.label];if(o){e.style=o.style;e.arrow=o.arrow}});
  const keep=new Set(m.nodes.map(n=>n.id));Object.keys(d.pos).forEach(k=>{const base=k.startsWith('a:')?k.split(':')[1]:k;if(!keep.has(base)&&!k.startsWith('r:'))delete d.pos[k]});
  d.nodes=m.nodes;d.edges=m.edges;fixNaming(d);if(insertConnectors(d))layout(d);sel=null;save();renderAll();toast('แก้ไขแล้ว'+(Array.isArray(r.notes)&&r.notes[0]?': '+r.notes[0]:''));const c=$('#aiCmd');if(c)c.value='';
 }catch(e){toast(aiErr(e))}finally{setBusy(false)}
}
function normCard(c){const s=String(c||'').toUpperCase().replace(/\s/g,'').replace(/[M*]/g,'N');if(!s)return'';if(s==='0..1'||s==='0,1'||s==='0-1')return'0..1';if(/^0/.test(s))return'0..N';if(/N/.test(s))return'1..N';return'1'}
function fromModel(r,type){const kinds=TYPES[type].kinds,ids=new Set(),nodes=[];
 const fb={context:'external',dfd0:'process',dfd1:'process',er:'entity',flow:'step'}[type];
 (r&&Array.isArray(r.nodes)?r.nodes:[]).forEach((n,i)=>{if(!n)return;let id=String(n.id||'n'+i);while(ids.has(id))id+='_';ids.add(id);let kind=kinds.includes(n.kind)?n.kind:(type==='context'&&n.kind==='process'?'system':fb);
  nodes.push({id,kind,label:String(n.label||n.name||'').slice(0,200),num:n.num!=null?String(n.num):'',attrs:type==='er'?(Array.isArray(n.attrs)?n.attrs:[]).map(parseAttr).filter(a=>a.name):undefined,style:{}})});
 const edges=(r&&Array.isArray(r.edges)?r.edges:[]).filter(e=>e&&ids.has(String(e.from))&&ids.has(String(e.to))).map(e=>({id:'e'+uid(),from:String(e.from),to:String(e.to),label:String(e.label||''),fromCard:type==='er'?(normCard(e.fromCard)||'1'):'',toCard:type==='er'?(normCard(e.toCard)||'0..N'):'',style:{}}));
 return{nodes,edges,title:String((r&&r.title)||'')}}

/* ---------- wizard ---------- */
async function shrink(f){try{const bm=await createImageBitmap(f),k=Math.min(1,1600/Math.max(bm.width,bm.height));if(k===1&&f.size<1.5e6)return f;const c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(bm,0,0,c.width,c.height);return await new Promise(r=>c.toBlob(b=>r(b||f),'image/jpeg',.88))}catch(e){return f}}
async function addFiles(list){for(const f of list){
 if(f.type.startsWith('image/')||f.type==='application/pdf'){
  if(!imgTypes.length){toast(AI?'หน้านี้ส่งภาพให้ AI ไม่ได้ในขณะนี้':'การอ่านภาพต้องเปิด AI ก่อน: แตะป้ายมุมขวาบน');continue}
  const isImg=f.type.startsWith('image/');const b=isImg?await shrink(f):f;
  if(!imgTypes.includes(b.type)&&!imgTypes.includes(f.type)){toast('ไม่รองรับไฟล์ชนิด '+f.type);continue}
  wiz.files.push({name:f.name,kind:'image',blob:b,url:isImg?URL.createObjectURL(b):''});
 }else{try{const t=await f.text();wiz.files.push({name:f.name,kind:'text',text:t.slice(0,40000)})}catch(e){toast('อ่านไฟล์ '+f.name+' ไม่ได้')}}}
 renderWiz()}
$('#fileIn').addEventListener('change',e=>{addFiles([...e.target.files]);e.target.value=''});
function renderWiz(){
 const el=$('#wiz'),t=TYPES[wiz.type],ideaEl=$('#idea');if(ideaEl)wiz.idea=ideaEl.value;
 const steps=`<div class="steps"><span class="${wiz.step===1?'on':''}">1 ไอเดีย</span><span class="${wiz.step===2?'on':''}">2 ตอบคำถาม</span><span class="${wiz.step===3?'on':''}">3 ได้ไดอะแกรม</span></div>`;
 const busyBox=busy?`<p style="margin:12px 0"><span class="spin"></span>${esc($('#busyT').textContent)}</p><button class="btn" id="wStop">หยุด</button>`:'';
 if(wiz.step===1){
  el.innerHTML=steps+`<h2>อยากได้แผนภาพแบบไหน</h2><div class="types">${Object.entries(TYPES).map(([k,v])=>`<button class="tp${k===wiz.type?' on':''}" data-type="${k}"><b>${v.name}</b><small>${v.desc}</small></button>`).join('')}</div>
  <label class="l" for="idea">เล่าไอเดียของระบบ</label><textarea id="idea" rows="5" placeholder="เช่น ระบบจองห้องประชุมของบริษัท พนักงานจองผ่านเว็บ หัวหน้าอนุมัติ แอดมินจัดการห้อง และส่งอีเมลแจ้งเตือน">${esc(wiz.idea)}</textarea>
  <div class="drop" id="drop">ลากไฟล์มาวาง หรือ <button class="btn sm" id="pick">เลือกไฟล์</button><small>ภาพร่างหรือรูปถ่าย (PNG, JPG${imgTypes.includes('application/pdf')?', PDF':''}) · ข้อความ (.txt .md .csv .sql .json)</small></div>
  <ul class="files">${wiz.files.map((f,i)=>`<li>${f.url?`<img src="${f.url}" alt="">`:''}<span>${esc(f.name)}</span><button class="btn sm" data-rm="${i}" aria-label="เอาออก">×</button></li>`).join('')}</ul>
  ${busy?busyBox:`<button class="btn pri wide" id="wAsk"${AI?'':' disabled'}>ถามคำถามก่อนสร้าง</button>${AI?'':'<p class="note">ยังไม่ได้เปิด AI: แตะป้ายมุมขวาบนเพื่อใส่ API key ระหว่างนี้วาดเองได้</p>'}
  <div class="row"><button class="btn" id="wBlank">เริ่มจากหน้าว่าง</button><button class="btn" id="wEx">โหลดตัวอย่าง</button></div>`}
  <details class="rules"><summary>หลักของ ${esc(t.name)} ที่ระบบจะถามให้ครบ</summary><ul>${t.rules.map(r=>`<li>${esc(r)}</li>`).join('')}</ul></details>`;
 }else if(wiz.step===2){
  el.innerHTML=steps+`<button class="btn sm" id="wBack">← แก้ไอเดีย</button><h2 style="margin-top:10px">ตอบให้ครบตามหลัก ${esc(t.name)}</h2>${wiz.summary?`<p class="note" style="font-size:14px;color:var(--ink)">${esc(wiz.summary)}</p>`:''}
  <p class="note">คำตอบที่เติมไว้คือสิ่งที่ AI เดาจากไอเดีย แก้ไขหรือใช้ตามนั้นก็ได้</p><div style="margin-top:10px">${wiz.qs.map((q,i)=>`<div class="q"><div class="qt">${q.topic?`<span class="topic">${esc(q.topic)}</span>`:''}${esc(q.q)}</div>${q.why?`<div class="why">${esc(q.why)}</div>`:''}${q.options.length?`<div class="chips">${q.options.map(o=>`<button class="chip" data-qi="${i}" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>`:''}<textarea data-ans="${i}" aria-label="คำตอบ">${esc(wiz.answers[i])}</textarea></div>`).join('')}</div>
  ${busy?busyBox:`<button class="btn pri wide" id="wGen">สร้าง ${esc(t.name)}</button>`}`;
 }else{
  const d=D();el.innerHTML=steps+`<h2>สร้างเสร็จแล้ว</h2><p class="note" style="font-size:14px;color:var(--ink)">${esc(d?d.title:'')} อยู่ในแท็บใหม่ ดูผลตรวจตามหลักได้ที่แผงด้านขวา คลิกรูปทรงใดก็ได้เพื่อปรับสี ขนาด หรือรูปทรง</p>
  ${wiz.notes.length?`<h3>ข้อสังเกตจาก AI</h3><ul class="note" style="padding-left:18px;font-size:14px">${wiz.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`:''}
  ${busy?busyBox:`<button class="btn pri wide" id="wNew">สร้างไดอะแกรมอื่น</button><button class="btn wide" id="wBack2">กลับไปแก้คำตอบแล้วสร้างใหม่</button>`}`;
 }
 const on=(id,fn)=>{const x=document.getElementById(id);if(x)x.onclick=fn};
 el.querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>{wiz.type=b.dataset.type;renderWiz()});
 on('wAsk',askQs);on('wGen',generate);on('wStop',()=>ctl&&ctl.abort());on('pick',()=>$('#fileIn').click());
 on('wBack',()=>{wiz.step=1;renderWiz()});on('wBack2',()=>{wiz.step=wiz.qs?2:1;renderWiz()});on('wNew',()=>{wiz.step=1;wiz.qs=null;renderWiz()});
 on('wBlank',()=>{pre();const d=newDoc(wiz.type,'ไดอะแกรมใหม่');S.docs.push(d);S.cur=S.docs.length-1;sel=null;save();view={x:$('#wrap').clientWidth/2,y:$('#wrap').clientHeight/2,k:1};renderAll()});
 on('wEx',()=>{pre();S.docs.push(...examples());S.cur=S.docs.length-3;sel=null;save();renderAll();fit()});
 el.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{wiz.files.splice(+b.dataset.rm,1);renderWiz()});
 el.querySelectorAll('[data-ans]').forEach(a=>a.oninput=()=>wiz.answers[+a.dataset.ans]=a.value);
 el.querySelectorAll('[data-qi]').forEach(b=>b.onclick=()=>{const i=+b.dataset.qi,a=el.querySelector(`[data-ans="${i}"]`);a.value=b.dataset.o;wiz.answers[i]=b.dataset.o});
 const dr=$('#drop');if(dr){dr.ondragover=e=>{e.preventDefault();dr.classList.add('over')};dr.ondragleave=()=>dr.classList.remove('over');dr.ondrop=e=>{e.preventDefault();dr.classList.remove('over');addFiles([...e.dataTransfer.files])}}
 const id=$('#idea');if(id)id.oninput=()=>wiz.idea=id.value;
}

function renderAll(){renderTabs();renderTools();draw();renderInsp();renderWiz()}

/* ---------- boot ---------- */
try{const j=JSON.parse(localStorage.getItem('diagram-studio-v1')||'null');if(j&&Array.isArray(j.docs)&&j.docs.length)S=j}catch(e){}
if(!S.docs.length){S={docs:examples(),cur:1}}
renderAll();requestAnimationFrame(fit);
{let lw=0;const ro=new ResizeObserver(()=>{const w=$("#wrap").clientWidth;if(Math.abs(w-lw)>40){lw=w;fit()}});ro.observe($("#wrap"))}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{draw()});
}
