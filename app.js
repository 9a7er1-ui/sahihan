/* الصحيحان — اقرأ FEATURES.md قبل أي تعديل */
{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], view=$('#view'), panel=$('#panel'), side=$('#side'), dlg=$('#dlg'), root=document.documentElement, body=document.body;
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]), en=s=>String(s).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const TK=/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/g;
const norm=s=>s.replace(TK,'').replace(/[ﷺ﵀-﵏﷾﷿]/g,' ').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ء/g,'').replace(/[^ا-ي]+/g,' ').replace(/صلي الله عليه (واله )?وسلم/g,' ').replace(/ +/g,' ').trim();
const forms=w=>{const v=new Set([w]);if(w.length>4&&'وفبلك'.includes(w[0]))v.add(w.slice(1));for(const x of[...v])if(x.startsWith('ال')&&x.length>4)v.add(x.slice(2));return v};
// رموز الترضّي تُكتب كلمات عند النسخ، لأن كثيرًا من الأجهزة لا يعرضها
const HON={'﵀':'رحمه الله','﵁':'رضي الله عنه','﵂':'رضي الله عنها','﵃':'رضي الله عنهم','﵄':'رضي الله عنهما','﵅':'رضي الله عنهن','﵆':'صلوات الله عليه','﵇':'عليه السلام','﵈':'عليهم السلام','﵉':'عليهما السلام','﵊':'عليه الصلاة والسلام','﵋':'قدس سره','﵌':'صلى الله عليه وآله وسلم','﵍':'عليها السلام','﵎':'تبارك وتعالى','﵏':'رحمهم الله','﷾':'سبحانه وتعالى','﷿':'عز وجل'};
const words=t=>t.replace(/[﵀-﵏﷾﷿]/g,c=>HON[c]||c);

// الكتب: [الاسم، صاحبه، رقمه في الشاملة، الاسم المختصر]
const BOOK={b:['مختصر البخاري','للزبيدي',96283,'البخاري','التجريد الصريح للزبيدي'],m:['مختصر مسلم','للمنذري',17616,'مسلم','مختصر صحيح مسلم للمنذري'],
  qb:Object.assign(['مختصر البخاري','للقرطبي',127656,'البخاري','اختصار صحيح البخاري للقرطبي'],{c:'b',plain:1}),
  qm:Object.assign(['مختصر مسلم','للقرطبي',132524,'مسلم','تلخيص صحيح مسلم للقرطبي'],{c:'m',plain:1})};
// كتب السنن والموطأ والمسند والمتون: [المعرّف، الاسم المختصر، الاسم، اللون]
// والأخير ما يُكتب تحت الخط في الغلاف: محقق النسخة التي أُخذ منها النص
for(const[b,t,n,c,ed]of[['abudawud','أبو داود','سنن أبي داود','dw','الأرنؤوط'],['tirmidhi','الترمذي','جامع الترمذي','tr','بشار عواد'],['nasai','النسائي','سنن النسائي','ns','عرقسوسي'],['ibnmajah','ابن ماجه','سنن ابن ماجه','mj','الأرنؤوط'],['muwatta','مالك','موطأ مالك','ml','الأعظمي'],['musnad','أحمد','مسند أحمد','ah','الأرنؤوط'],['umda','العمدة','عمدة الأحكام','um','القاسم'],['bulugh','البلوغ','بلوغ المرام','bl','الفحل'],['riyad','الرياض','رياض الصالحين','rd','الفحل'],['arbaun','الأربعون','الأربعون النووية','rb','النووي']])BOOK[b]=Object.assign([n,'',null,t,n],{c,plain:1,tab:t,find:t,ed});
// اسم الكتاب في البحث، لتمييز كتابين لصحيح واحد
for(const[b,t]of[['b','البخاري للزبيدي'],['qb','البخاري للقرطبي'],['m','مسلم للمنذري'],['qm','مسلم للقرطبي']])BOOK[b].find=t;
// ترتيب الكتب في الأعلى. والكتاب الخاص يحمل ترتيبه ولونه وما يُغني عنه داخل ملفه
const RANK={b:12,qb:14,qm:20,m:30}, hue=b=>BOOK[b]?.c||b, tab=b=>BOOK[b].tab||BOOK[b][3];
Object.keys(BOOK).slice(4).forEach((b,i)=>RANK[b]=40+i);
let mine={}; // كتبي الخاصة المحفوظة على هذا الجهاز: المعرّف ← رأس الملف
// شروح تُفتح من الحديث نفسه ولا تظهر في الأعلى: المتن (of) واسم الزر والعنوان. وشرح كل حديث في ملف `المعرّف` ثم رقم الجزء، وأول أرقام كل جزء في toc.sh. والشرح الخاص يُضاف إليها من ملفه
const PS={awn:['abudawud','عون المعبود','عون المعبود للعظيم آبادي (ت ١٣٢٩هـ)، ومعه حاشية ابن القيم'],tuhfa:['tirmidhi','تحفة الأحوذي','تحفة الأحوذي للمباركفوري (ت ١٣٥٣هـ)'],sindina:['nasai','حاشية السندي','حاشية السندي (ت ١١٣٨هـ) على سنن النسائي'],sindiim:['ibnmajah','حاشية السندي','حاشية السندي (ت ١١٣٨هـ) على سنن ابن ماجه'],zurqani:['muwatta','شرح الزرقاني','شرح الزرقاني (ت ١١٢٢هـ) على الموطأ'],ihkam:['umda','إحكام الأحكام','إحكام الأحكام لابن دقيق العيد (ت ٧٠٢هـ)'],subul:['bulugh','سبل السلام','سبل السلام للصنعاني (ت ١١٨٢هـ)'],dalil:['riyad','دليل الفالحين','دليل الفالحين لابن علّان (ت ١٠٥٧هـ)'],tatriz:['riyad','التطريز','تطريز رياض الصالحين لفيصل آل مبارك (ت ١٣٧٦هـ)'],jami:['arbaun','جامع العلوم والحكم','جامع العلوم والحكم لابن رجب (ت ٧٩٥هـ)'],daqiq:['arbaun','شرح ابن دقيق العيد','شرح الأربعين المنسوب لابن دقيق العيد (ت ٧٠٢هـ)']};
for(const k in PS)PS[k]={of:PS[k][0],name:PS[k][1],title:PS[k][2]};
const PUB=new Set([...Object.keys(BOOK),...Object.keys(PS)]);
// الكتب المساندة في «كتب أخرى»: المنذري، وما يُغني عنه كتاب خاص
const under=()=>{const r=new Set(['m',...Object.values(mine).flatMap(x=>x.replaces||[])]);return Object.keys(BOOK).filter(b=>r.has(b)&&!mine[b])};
const order=()=>Object.keys(BOOK).sort((a,b)=>(RANK[a]??99)-(RANK[b]??99));
// الشروح: [الزر، الكتاب وصاحبه، عدد الأحاديث في الملف، رقمه في الشاملة، الصحيح، الملف]
const SH={f:['فتح الباري','فتح الباري لابن حجر العسقلاني (ت ٨٥٢هـ)',250,1673,'البخاري','f'],i:['شرح ابن رجب','فتح الباري لابن رجب الحنبلي (ت ٧٩٥هـ)',200,137,'البخاري','i'],w:['التوشيح','التوشيح للسيوطي (ت ٩١١هـ)',2000,18176,'البخاري','w'],k:['شرح النووي','المنهاج للنووي (ت ٦٧٦هـ)',400,1711,'مسلم','n'],d:['الديباج','الديباج للسيوطي (ت ٩١١هـ)',1600,1712,'مسلم','d']};
const ORDER=['f','i','w','k','d'];
// شرح ابن رجب بلغ أثناء كتاب السهو، وبه بياض. toc.i: رقم الحديث في البخاري وطول شرحه، وtoc.r: مواضعه المطابقة لفظًا في هذا الشرح. يُفتح عند رقم الحديث، فإن قصر شرحه هناك فعند أطول مواضعه
const rajab=h=>{const L=toc.i||{},o=h.b?.[0];return !o?0:L[o]>=600?o:[o,...(toc.r?.[o]||[])].reduce((m,x)=>(L[x]||0)>(L[m]||0)?x:m,0)};
const ls={get(k,d){try{return JSON.parse(localStorage.getItem('sahihan-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('sahihan-'+k,JSON.stringify(v))}catch{}}};

// ---------- تحميل البيانات (ملفات مضغوطة، والعنوان يحمل بصمة الملف)
const DATA='sahihan-data';
let files; const list=()=>files??=fetch('files.json').then(r=>r.json()).catch(e=>{files=null;throw e});
async function unzip(r){
  if('DecompressionStream'in window)return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json();
  if(!window.fflate)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='fflate.js';s.onload=ok;s.onerror=no;document.head.append(s)});
  return JSON.parse(new TextDecoder().decode(fflate.gunzipSync(new Uint8Array(await r.arrayBuffer()))))}
// مخزن الكتب الخاصة على الجهاز: لا يمر بالملفات العامة ولا بملف العمل دون إنترنت
const my={db:null,open(){return my.db??=new Promise((ok,no)=>{const q=indexedDB.open('sahihan-my',1);q.onupgradeneeded=()=>{q.result.createObjectStore('books');q.result.createObjectStore('files')};q.onsuccess=()=>ok(q.result);q.onerror=()=>{my.db=null;no(q.error)}})},
  async tx(s,m,fn){const d=await my.open();return new Promise((ok,no)=>{const t=d.transaction(s,m),r=fn(t);t.oncomplete=()=>ok(r?.result);t.onerror=t.onabort=()=>no(t.error)})},
  get:(s,k)=>my.tx(s,'readonly',t=>t.objectStore(s).get(k)),all:()=>my.tx('books','readonly',t=>t.objectStore('books').getAll()),
  wipe:id=>my.tx(['books','files'],'readwrite',t=>{const f=t.objectStore('files');if(id){t.objectStore('books').delete(id);f.delete(IDBKeyRange.bound(id+'/',id+'/\uffff'))}else{t.objectStore('books').clear();f.clear()}})};
const cache={}; const url=(f,L)=>`data/${f}.json.gz?v=${L[f][0]}`;
const load=f=>cache[f]??=(f[0]==='~'?my.get('files',f.slice(1)).then(b=>{if(!b)throw 404;return new Response(b)}):list().then(L=>fetch(url(f,L)))).then(r=>{if(!r.ok)throw r.status;return unzip(r)}).catch(e=>{delete cache[f];throw e});

let book=ls.get('book','b'), ch=0, toc, data={}, G, saved=ls.get('saved',{}), mode='read', io, cur=null, H=[], lo=0, hi=0, fresh=null;
const set=Object.assign({font:'amiri',fs:24,fs2:21,tk:true,ink:'',say:'',theme:'auto',side:true},ls.get('set',{}));
const want=book;if(!BOOK[book])book='b';
const toast=t=>{const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,2000)};
const show=t=>set.tk?t:t.replace(TK,'');
const wideQ=matchMedia('(min-width:1100px),(min-width:1000px) and (orientation:landscape)'), wide=()=>wideQ.matches;
const ICON={down:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',up:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>',list:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>'};

// ---------- المظهر والخط
const darkQ=matchMedia('(prefers-color-scheme:dark)');
// الألوان: [الاسم، في الفاتح، في الليلي]
const INK=[['حبري','',''],['أسود','#000000','#ffffff'],['بنّي','#4a2c17','#e6cbb2'],['كحلي','#14305c','#bcd3f5'],['أخضر','#124a30','#b5dcc4'],['عنّابي','#6a1523','#f3bcbc'],['رمادي','#4a504d','#bfc6c2']];
const SAY=[['لون الكتاب','',''],['عنّابي','#8c1d2b','#f2a6a4'],['أزرق','#17528a','#9ccaf3'],['أخضر','#14683f','#8fd3ab'],['بنفسجي','#64307a','#dfb5e9'],['برتقالي داكن','#964400','#f3b789'],['بلا تمييز','var(--text)','var(--text)']];
// الخطوط: [المفتاح، الاسم]. وشكل كل خط في app.css
const FONTS=[['amiri','أميري'],['shahrazad','شهرزاد الجديد'],['naskh','نوتو نسخ'],['latif','لطيف'],['sans','نوتو سانس'],['plex','آي بي إم بلكس']];
const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
// اللون المختار يدويًّا يُقرَّب من لون الخط حتى يبقى مقروءًا على خلفية الصفحة
function readable(h,dark){const L=lum(dark?'#131917':'#ffffff');let c=h;for(let i=0;i<20;i++){const a=lum(c),r=(Math.max(a,L)+.05)/(Math.min(a,L)+.05);if(r>=4.5)return c;c='#'+[1,3,5].map(j=>{const v=parseInt(c.slice(j,j+2),16);return Math.round(v+((dark?255:0)-v)*.12).toString(16).padStart(2,'0')}).join('')}return c}
function applySet(){
  const dark=set.theme==='dark'||set.theme==='auto'&&darkQ.matches, pick=(v,A)=>/^\d$/.test(v)?A[v][dark?2:1]:v?readable(v,dark):'';
  root.dataset.theme=dark?'dark':'light';
  for(const[k,v]of[['--fs',set.fs+'px'],['--fs2',set.fs2+'px'],['--text',pick(set.ink,INK)],['--say',pick(set.say,SAY)]])v?body.style.setProperty(k,v):body.style.removeProperty(k);
  body.dataset.side=set.side?'on':'off';body.dataset.font=set.font;ls.set('set',set)}
darkQ.addEventListener('change',applySet);
// يبقى الحديث الذي يُقرأ في موضعه عند تغيير الحجم
function keepPlace(fn){const a=mode==='read'&&$$('article').find(x=>x.getBoundingClientRect().bottom>150),y=a&&a.getBoundingClientRect().top;fn();if(a)scrollBy(0,a.getBoundingClientRect().top-y)}
const size=(k,v)=>keepPlace(()=>{set[k]=Math.max(16,Math.min(46,v));applySet()});

// ---------- متن الحديث: قول النبي ﷺ وحده ثخين ملوّن (مقاطعه في v)، والكلمات الغريبة تحتها نقط
function matn(h){
  const heads=(h.g||[]).map(i=>[i,norm(G[i].w).split(' ')]);
  return h.v?runs(h,heads):show(h.t).split('\n').map(p=>`<p>${word(p,heads)}</p>`).join('')}
function word(s,heads){
  if(!heads.length)return esc(s);
  const tk=s.split(/(\s+)/), ix=[];tk.forEach((w,i)=>{const n=norm(w);if(n)ix.push([i,forms(n)])});
  const open={},close={};
  for(const[g,hw]of heads)for(let a=0;a+hw.length<=ix.length;a++)if(hw.every((w,k)=>[...forms(w)].some(x=>ix[a+k][1].has(x)))&&!ix.slice(a,a+hw.length).some(x=>x[2])){ix.slice(a,a+hw.length).forEach(x=>x[2]=1);open[ix[a][0]]=g;close[ix[a+hw.length-1][0]]=1;break}
  return tk.map((w,i)=>(i in open?`<span class="gw" role="button" tabindex="0" data-g="${open[i]}">`:'')+esc(w)+(i in close?'</span>':'')).join('')}
const key=(b,h)=>b+'-'+h.n;
// o رقم الحديث المعروض في كتاب يبدأ ترقيمه من جديد في كل قسم. واسم الباب فيه «القسم|الكتاب»
const no=h=>ar(h.o||h.n), part=(b,c)=>{const t=toc[b][c]||'',i=t.indexOf('|');return i<0?'':t.slice(0,i)}, chap=(b,c)=>show(toc[b][c].replace('|','، '));
// v مقاطع المتن: [الطول، النوع]: ١ قول النبي ﷺ. وفي الكتاب الخاص أيضًا ٢ أحمر، ٤ أخضر، ٨ علامة حاشية
function runs(h,heads){
  let i=0,o='';const one=(x,k,c)=>k&8?`<sup>(${x.replace(/[⁽⁾]/g,'')})</sup>`:c?`<span class="${c}">${word(show(x),heads)}</span>`:word(show(x),heads);
  for(const[l,k]of h.v){const c=[k&1&&'say',k&2&&'vr',k&4&&'vg'].filter(Boolean).join(' ');
    o+=h.t.slice(i,i+=l).split('\n').map(p=>p.split(/ *\u2003+ */).map(x=>x&&one(x,k,c)).join('\u2003')).join('\n')}
  // بيت الشعر شطران متقابلان، فإن ضاق السطر نزل الثاني تحت الأول
  return o.split('\n').map(p=>p.includes('\u2003')?`<p class="vs">${p.split('\u2003').map(x=>`<i>${x}</i>`).join('')}</p>`:`<p>${p}</p>`).join('')}
// مقطع الصوت من ملف الكتاب الخاص: [من حديث، إلى حديث، الرابط]
const audio=(b,h)=>mine[b]?.audio?.find(x=>h.n>=x[0]&&h.n<=x[1])?.[2];
const listen=(b,h)=>{const u=audio(b,h);return u?`<a class="au" href="${esc(u)}" target="_blank" rel="noopener">استماع</a>`:''};
// الأزرار التي لها محتوى فقط
// e رقم الحديث في الموسوعة، وy ما فيه منها: ١ معانٍ، ٢ شرح، ٤ فوائد. وfn حواشي الكتاب الخاص
// شروح الكتاب نفسه أولًا، ثم شروح الصحيحين، ثم الشرح الخاص لصحيح مسلم (يُربط برقم مسلم)
const own=(h,m)=>Object.keys(PS).filter(k=>h[k]&&(PS[k].of==='m')==m).map(k=>[k,PS[k].name]);
const kinds=h=>[...(h.g?.length||h.y&1||h.fn||h.gq?[['g','معاني الكلمات']]:[]),...(h.y&2?[['x','الشرح الميسر']]:[]),...(h.y&4?[['v','الفوائد']]:[]),...(h.hx?[['h','الحاشية']]:[]),...(h.bx?[['c','أبواب البخاري']]:[]),...own(h,0),...ORDER.filter(k=>h[k]).map(k=>[k,SH[k][0]]),...own(h,1),['l','روابط']];
const chips=(h,on)=>kinds(h).map(([k,t])=>`<button data-sh="${k}" aria-expanded="${k===on}">${t}</button>`).join('');
// أبواب في الكتاب ليس تحتها حديث مرقم: [الباب، نصه]، تُعرض قبل الحديث التالي (bb) أو بعد آخر حديث في الكتاب (af)
const babs=A=>(A||[]).map(([t,x])=>`${t?`<p class="bab">${esc(show(t))}</p>`:''}${x?`<div class="matn pre">${show(x).split('\n').map(p=>`<p>${esc(p)}</p>`).join('')}</div>`:''}`).join('');
const noteBtn=s=>`<button data-sh="n" aria-expanded="false" class="${s.note?'on':''}">${s.note?'فائدتي':'فائدة'}</button>`;
function card(b,h,prev){
  const s=saved[key(b,h)]||{};
  const ref=[h.b&&'البخاري '+h.b.map(ar).join('، '),h.m&&'مسلم '+ar(h.m)].filter(Boolean).map(x=>`<span>${x}</span>`).join('');
  return `<article id="${b}-${h.n}" data-b="${b}" data-n="${h.n}" class="${s.fav||s.note?'kept':''}"><div class="top"><b>${no(h)}</b>${h.s?`<span>${esc(h.s)}</span>`:''}${ref}${h.r?'<span class="flag">يحتاج مراجعة</span>':''}</div>${babs(h.bb)}${h.bab&&h.bab!==prev?`<p class="bab">${mine[b]||BOOK[b].plain?'':'باب: '}${esc(show(h.bab))}</p>${h.pre?`<div class="matn pre">${show(h.pre).split('\n').map(p=>`<p>${esc(p)}</p>`).join('')}</div>`:''}`:''}<div class="matn">${matn(h)}</div><div class="acts">${listen(b,h)}${chips(h)}<button data-save class="${s.fav?'on':''}" aria-pressed="${!!s.fav}">${s.fav?'محفوظ':'حفظ'}</button>${noteBtn(s)}<button data-copy>نسخ</button></div><div class="slot"></div>${babs(h.af)}</article>`}

// ---------- القراءة
async function getBook(b){if(!data[b]){const p=mine[b],[r,,t]=await Promise.all([load(p?`~${b}/main`:b),G||load('g').then(x=>G=x),p&&load(`~${b}/toc`)]);if(t)toc[b]=t;for(const h of r){const n=rajab(h);if(n)h.i=n;if(h.g)h.g=h.g.filter(i=>G[i]?.w)}for(const k in PS){const s=PS[k];if(!s.files||s.of!==b&&s.of!=='m')continue;const X=await load(`~${k}/ix`);for(const h of r){const n=X[s.of==='m'?h.m:h.n];if(n)h[k]=n}}data[b]=r}return data[b]}
function chrome(m){mode=m;body.dataset.mode=m;body.dataset.b=hue(book);
  $$('[data-book]').forEach(x=>x.setAttribute('aria-current',m==='read'&&x.dataset.book===book));$('#others')?.setAttribute('aria-current',m==='read'&&under().includes(book));
  for(const[i,k]of[['search','search'],['gharib','gharib'],['saved','saved']])$('#go-'+i).setAttribute('aria-current',m===k);
  $('meta[name=theme-color]').content=getComputedStyle(body).getPropertyValue('--c0').trim()||'#7a1a27';
  const t=$('.tabs'),x=t.querySelector('[aria-current=true]');if(x&&t.scrollWidth>t.clientWidth){const a=x.getBoundingClientRect(),o=t.getBoundingClientRect();t.scrollBy({left:a.left+a.width/2-o.left-o.width/2,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}}
const chapList=()=>toc[book].map((t,i)=>{const p=part(book,i);return `${p&&p!==part(book,i-1)?`<p class="part">${esc(p)}</p>`:''}<button class="chap" data-ch="${i}" aria-current="${i===ch}">${esc(show(p?t.slice(p.length+1):t))}</button>`}).join('');
const rows=(a,z)=>H.slice(a,z).map((h,k)=>card(book,h,H[a+k-1]?.bab)).join('');
function addDown(){if(hi>=H.length)return;const z=Math.min(H.length,hi+12);$('#list').insertAdjacentHTML('beforeend',rows(hi,z));hi=z;if(hi>=H.length){io?.disconnect();endOf()}}
const endOf=()=>$('#end').innerHTML=ch<toc[book].length-1?`<p style="text-align:center;padding-top:22px"><button class="main" data-ch="${ch+1}">${esc(chap(book,ch+1))}</button></p>`:'<p class="note" style="text-align:center">آخر الكتاب</p>';
function addUp(){const a=Math.max(0,lo-12),y=root.scrollHeight;$('#list').insertAdjacentHTML('afterbegin',rows(a,lo));lo=a;if(!lo)$('#before').remove();scrollBy(0,root.scrollHeight-y)}
async function read(b,c,n){
  book=b;chrome('read');ls.set('book',b);
  if(!data[b]){view.innerHTML='<p class="note">يُفتح الكتاب…</p>';panel.innerHTML=''}
  const R=await getBook(b);if(mode!=='read'||book!==b)return;
  if(c==null&&n==null)n=ls.get('at-'+b,null);
  if(n!=null){const h=R.find(x=>x.n===n)||R.find(x=>x.n>=n)||R[R.length-1];c=h.c;n=h.n}
  ch=Math.min(c??0,toc[b].length-1);
  H=R.filter(h=>h.c===ch);lo=hi=n!=null?Math.max(0,H.findIndex(h=>h.n===n)):0;
  side.innerHTML=chapList();const on=side.querySelector('[aria-current=true]');if(on)side.scrollTop=on.offsetTop-side.clientHeight/3;
  view.innerHTML=`<div class="where"><button id="pick">${ICON.list}<span style="flex:1">${esc(chap(b,ch))}</span>${ICON.down}</button><span class="zoom"><button data-z="fs,-2" aria-label="تصغير خط الحديث">أ−</button><button data-z="fs,2" aria-label="تكبير خط الحديث">أ+</button></span><input id="num" inputmode="numeric" placeholder="رقم" aria-label="اذهب إلى حديث برقمه"></div>${lo?`<button id="before" class="chap">${ICON.up.replace('<svg','<svg width="18"')} الأحاديث السابقة في الباب</button>`:''}${mine[b]?.key&&H.some(h=>h.v?.some(x=>x[1]&6))?`<p class="key">${mine[b].key.map(x=>`<span class="v${x[0]==='r'?'r':'g'}">${esc(x[1])}</span>`).join('')}</p>`:''}<div id="list"></div><div id="end"></div>`;
  io?.disconnect();addDown();io=new IntersectionObserver(e=>e[0].isIntersecting&&addDown(),{rootMargin:'1200px'});io.observe($('#end'));
  scrollTo(0,0);if(H[lo])pickHadith(H[lo]);track()}

// ---------- لوحة الشرح (اللابتوب والآيباد بالعرض)
function pickHadith(h,k){
  cur=h;setAt(book,h.n);
  $$('article[aria-current]').forEach(x=>x.removeAttribute('aria-current'));$(`#${book}-${h.n}`)?.setAttribute('aria-current','true');
  if(!wide()||mode!=='read')return;
  const K=kinds(h).map(x=>x[0]);const last=ls.get('kind','f');
  k=k||(K.includes(last)?last:K[0]);
  panel.innerHTML=`<div class="phead"><div class="where"><strong>الحديث ${no(h)}</strong><button data-step="-1" aria-label="الحديث السابق" ${H[0]===h&&!ch?'disabled':''}>${ICON.up}</button><button data-step="1" aria-label="الحديث التالي">${ICON.down}</button><span class="zoom"><button data-z="fs2,-2" aria-label="تصغير خط الشرح">أ−</button><button data-z="fs2,2" aria-label="تكبير خط الشرح">أ+</button></span></div><div class="acts">${listen(book,h)}${chips(h,k)}<button data-sh="n" aria-expanded="${k==='n'}" class="${saved[key(book,h)]?.note?'on':''}">${saved[key(book,h)]?.note?'فائدتي':'فائدة'}</button></div></div><div class="slot"></div>`;
  panel.scrollTop=0;fill(panel.querySelector('.slot'),k,h)}
function step(d){
  if(mode!=='read'||!cur)return;const i=H.indexOf(cur)+d;
  if(i<0)return ch>0&&read(book,null,data[book].filter(h=>h.c===ch-1).at(-1)?.n);
  if(i>=H.length)return ch<toc[book].length-1&&read(book,ch+1);
  while(i>=hi)addDown();if(i<lo)addUp();
  pickHadith(H[i]);$(`#${book}-${H[i].n}`).scrollIntoView({block:'start'})}
function fill(el,k,h){
  const b=book,id=key(b,h);el.setAttribute('aria-live','off');
  if('gxv'.includes(k)){if(k!=='g')ls.set('kind',k);el.job=k+id;el.innerHTML='<p class="note">يُفتح…</p>';ency(el,k,h,k+id).catch(()=>el.job===k+id&&fail(el))}
  else if(k==='h')el.innerHTML=`<div class="sh"><h3>الحاشية</h3><div class="tx"><ol>${h.hx.map((t,i)=>`<li data-i="${ar(i+1)}">${esc(show(t))}</li>`).join('')}</ol></div></div>`;
  else if(k==='c')el.innerHTML=`<div class="sh"><h3>أبوابه في البخاري</h3><div class="tx"><ol>${h.bx.map((t,i)=>`<li data-i="${ar(i+1)}">${esc(show(t))}</li>`).join('')}</ol></div></div>`;
  else if(k==='l')el.innerHTML=links(b,h);
  else if(k==='n'){el.innerHTML='<div class="sh"><textarea aria-label="فائدتي على الحديث" placeholder="اكتب فائدتك على هذا الحديث"></textarea><div class="row"><button class="main">حفظ الفائدة</button></div></div>';
    const x=el.querySelector('textarea');x.value=ls.get('draft-'+id,'')||saved[id]?.note||'';x.oninput=()=>ls.set('draft-'+id,x.value);
    el.querySelector('.main').onclick=()=>{save(id,{note:x.value.trim()});try{localStorage.removeItem('sahihan-draft-'+id)}catch{}toast(x.value.trim()?'حُفظت الفائدة في دفتري':'حُذفت الفائدة')}}
  else{ls.set('kind',k);el.innerHTML='<p class="note">يُفتح الشرح…</p>';el.job=k+id;sharh(el,k,h,h[k],k+id).catch(()=>el.job===k+id&&fail(el))}}

// ---------- الشروح
const secs=t=>esc(show(t)).replace(/((?:وَ?|فَ?)?قَ?وْ?لُ?هُ?\s*:?\s*(?:ﷺ\s*)?)(\([^()]{2,160}\))/g,'$1<b>$2</b>').replace(/^(\([^()]{1,160}\))/,'<b>$1</b>');
async function sharh(el,k,h,n,job){
  const P=PS[k],[,name,st,,sahih,f]=P?[0,P.title,0,0,BOOK[book][3]]:SH[k];let d,e,x;
  if(P){const at=P.at||toc.sh[k];x=(await load((P.files?`~${k}/`:k)+(at.filter(v=>v<=n).length-1)))[n];e={n:[n],t:x.x||[]}}
  else{d=await load(f+Math.floor(n/st));e=d[n];if(typeof e==='number')e=(await load(f+Math.floor(e/st)))[e]}
  if(el.job!==job)return;
  const at_=k==='f'?h.a||[]:k==='i'?toc.r[h.b[0]]||[]:[], places=at_.length>1?`<div class="pl"><span>مواضعه في ${k==='i'?'هذا الشرح':'البخاري'}:</span>${at_.map(x=>`<button data-at="${x}" aria-pressed="${x===n}">${ar(x)}</button>`).join('')}</div>`:'';
  // الشرح قد يكون تحت موضع آخر للحديث، فيُذكر رقمه ورقم الموضع
  const own=h.b&&'wfi'.includes(k)?h.b[0]:h.m&&'dk'.includes(k)?h.m:n, here=own===n||e.n.includes(own), pan=!!el.closest('#panel');
  const place=x?x.t?[x.s||'رقم '+ar(x.o||n)+' في هذا الشرح',x.bab&&show(x.bab)].filter(Boolean).join('، '):`${sahih} ${no(h)}`:`${sahih} ${ar(own)}${here?'':'، وشرحه عند رقم '+ar(n)}`;
  const ps=a=>a.map(t=>`<p>${secs(t)}</p>`).join('');
  const upTo=(i,len)=>{let s=0;while(i<e.t.length&&s<len)s+=e.t[i++].length;return i};
  let at=upTo(0,pan?9000:2600);
  el.innerHTML=`<div class="sh"><h3>${name}</h3><p class="src">${x?esc(place):place}${e.h?'، '+esc(show(e.h)).slice(0,400):''}</p>${places}${x?.t?`${x.w[0]||x.w[1]?`<div class="pl">${x.w[0]?`<button data-at="${x.w[0]}">السابق في الشرح</button>`:''}${x.w[1]?`<button data-at="${x.w[1]}">التالي في الشرح</button>`:''}</div>`:''}<div class="matn">${show(x.t).split('\n').map(p=>`<p>${esc(p)}</p>`).join('')}</div>`:''}<div class="tx">${ps(e.t.slice(0,at))||'<p class="note">ليس تحته شرح مستقل.</p>'}</div><div class="row"><button class="main" data-more>إكمال الشرح</button><button class="quiet" data-copysh>نسخ الشرح</button>${pan?'':'<button class="quiet" data-shut>إغلاق</button>'}</div></div>`;
  const tx=el.querySelector('.tx'),more=el.querySelector('[data-more]');
  const grow=()=>{const z=pan?upTo(at,12000):e.t.length;tx.insertAdjacentHTML('beforeend',ps(e.t.slice(at,z)));at=z;if(at>=e.t.length)more.remove()};
  if(at>=e.t.length)more.remove();else more.onclick=grow;
  // في اللوحة الجانبية يُكمَل الشرح وحده عند النزول
  if(pan){const o=new IntersectionObserver(x=>{if(!more.isConnected)return o.disconnect();if(x[0].isIntersecting){grow();o.unobserve(more);if(more.isConnected)o.observe(more)}},{root:panel,rootMargin:'1500px'});if(more.isConnected)o.observe(more)}
  el.querySelector('[data-copysh]').onclick=()=>copy(e.t.join('\n')+`\n[${name}، ${x?place:sahih+' '+ar(n)}]`);
  el.querySelectorAll('[data-at]').forEach(x=>x.onclick=()=>sharh(el,k,h,+x.dataset.at,job).catch(()=>fail(el)))}
// موسوعة الأحاديث النبوية: يُعرض النص كما نُشر دون تعديل، مع المصدر ورقم الإصدار ورابط الحديث
async function ency(el,k,h,job){
  const d=h.y&({g:1,x:2,v:4}[k])?(await load('e'+h.e%10).catch(e=>{if(k!=='g'||!(h.g?.length||h.fn||h.gq))throw e}))?.[h.e]:null;if(el.job!==job)return;
  const from=`<p class="src enc">موسوعة الأحاديث النبوية، الإصدار ١٫٩٫٠. <a href="https://hadeethenc.com/ar/browse/hadith/${h.e}" target="_blank" rel="noopener">HadeethEnc.com</a></p>`, head=d?`<p class="src">${esc(show(d.t))}</p>`:'';
  if(k==='g'){el.innerHTML='<div class="sh">'+(h.gq?`<p class="src">الغريب والتنبيهات للقرطبي (ت ٦٥٦هـ)</p><dl>${h.gq.map(f=>`<dd>${esc(show(f))}</dd>`).join('')}</dl>`:'')+(h.fn?`<dl>${h.fn.map(f=>`<dd>${esc(show(f))}</dd>`).join('')}</dl>`:'')+(d?`<dl>${d.w.map(([w,x])=>(w?`<dt>${esc(show(w))}</dt>`:'')+`<dd>${esc(show(x))}</dd>`).join('')}</dl>${from}`:'')+(h.g?.length?`<p class="src${d||h.fn||h.gq?' next':''}">تفسير غريب ما في الصحيحين للحميدي (ت ٤٨٨هـ)</p><dl>${h.g.map(gl).join('')}</dl>`:'')+'</div>';return}
  const A=k==='x'?d.x:d.b, name=k==='x'?'الشرح الميسر':'الفوائد';
  el.innerHTML=`<div class="sh"><h3>${name}</h3>${head}<div class="tx">${k==='x'?A.map(t=>`<p>${esc(show(t))}</p>`).join(''):`<ol>${A.map((t,i)=>`<li data-i="${ar(i+1)}">${esc(show(t))}</li>`).join('')}</ol>`}</div>${from}<div class="row"><button class="quiet" data-cp>نسخ ${name}</button></div></div>`;
  el.querySelector('[data-cp]').onclick=()=>copy(A.map((t,i)=>(k==='v'?ar(i+1)+'. ':'')+t).join('\n')+`\n[موسوعة الأحاديث النبوية، الإصدار ١٫٩٫٠، https://hadeethenc.com/ar/browse/hadith/${h.e}]`)}
const fail=el=>el.innerHTML='<p class="note">هذا الشرح غير محمّل على جهازك. اتصل بالإنترنت ثم افتحه مرة أخرى.</p>';
const gl=i=>`<dt>${esc(show(G[i].w))}</dt><dd>${esc(show(G[i].x))}<small>${esc(G[i].m)}${G[i].pg?'، ص '+ar(G[i].pg):''}</small></dd>`;
// الدرر السنية: سبع كلمات متتابعة من لفظ الحديث، مع حصر النتائج في البخاري أو مسلم
function dorar(h){
  const t=words(h.t).replace(TK,'').replace(/ﷺ/g,' '), Q=[...t.matchAll(/«([^»]+)»|"([^"]+)"/g)].map(m=>m[1]||m[2]).sort((a,b)=>b.length-a.length);
  if(h.v){let i=0;for(const[l,k]of h.v){if(k===1)Q.push(h.t.slice(i,i+l).replace(TK,''));i+=l}Q.sort((a,b)=>b.length-a.length)}
  let s=Q[0]&&Q[0].split(/\s+/).length>3?Q[0]:t.replace(/^[\s\S]*?(سمعت رسول الله|قال رسول الله|أن رسول الله|أن النبي|قال النبي|قال:|قالت:)/,'');
  const w=s.replace(/﴿[^﴾]*﴾/g,' ').replace(/[^\u0621-\u064a\s]/g,' ').trim().split(/\s+/).slice(0,7).join(' ');
  return 'https://dorar.net/hadith/search?q='+encodeURIComponent(w)+(h.b?'&m%5B%5D=256':h.m?'&m%5B%5D=261':'')}
function links(b,h){
  const A=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`, B=(id,p)=>`https://shamela.ws/book/${id}/${p}`;
  return `<div class="sh links">${h.q?A(B(9794,h.q),'منار القاري: شرح هذا الحديث'):''}${A(dorar(h),'الدرر السنية: هذا الحديث')}${BOOK[b][2]&&h.p?A(B(BOOK[b][2],h.p),'صفحة الحديث في المكتبة الشاملة'):''}</div>`}
const copy=t=>navigator.clipboard.writeText(words(t)).then(()=>toast('نُسخ'),()=>toast('تعذّر النسخ'));

// ---------- دفتري
function save(id,p){
  const o={...(saved[id]||{}),...p,at:Math.max(Date.now(),(saved[id]?.at||gone[id]||0)+1)}, keep=o.fav||o.note;if(keep){saved[id]=o;delete gone[id]}else{delete saved[id];gone[id]=o.at}ls.set('saved',saved);ls.set('gone',gone);touch('s:'+id);navigator.storage?.persist?.().catch?.(()=>{});
  const a=document.getElementById(id);if(a){a.classList.toggle('kept',!!keep);const f=a.querySelector('[data-save]');f.textContent=o.fav?'محفوظ':'حفظ';f.classList.toggle('on',!!o.fav);f.setAttribute('aria-pressed',!!o.fav)}
  const N=a?[a]:[];if(cur&&key(book,cur)===id)N.push(panel);N.forEach(x=>{const n=x.querySelector('[data-sh=n]');if(n){n.textContent=o.note?'فائدتي':'فائدة';n.classList.toggle('on',!!o.note)}})}

document.addEventListener('click',ev=>{
  const g=ev.target.closest('.gw');if(g){dlg.className='';dlg.innerHTML=`<dl>${gl(+g.dataset.g)}</dl><button class="main" data-x>إغلاق</button>`;dlg.showModal();return}
  const t=ev.target.closest('button'), a=ev.target.closest('article');
  if(!t){if(a&&wide()&&mode==='read'&&!String(getSelection())&&!ev.target.closest('.slot')){const h=H.find(x=>x.n==a.dataset.n);if(h&&h!==cur)pickHadith(h)}return}
  const s=t.dataset;
  if(s.z){const[k,d]=s.z.split(',');return size(k,set[k]+ +d)}
  if(s.step)return step(+s.step);
  if(s.ch){if(dlg.open)dlg.close();return read(book,+s.ch)}
  if(s.book){if(dlg.open)dlg.close();if(location.hash==='#'+s.book)return read(s.book);location.hash=s.book;return}
  if(s.go){const u='#'+s.go;return location.hash===u?route():location.hash=u}
  if(t.id==='before')return addUp();
  if(t.id==='others'){dlg.className='';dlg.innerHTML=`<h2>كتب أخرى</h2>${under().map(b=>`<button class="chap" data-book="${b}" aria-current="${b===book&&mode==='read'}">${BOOK[b][0]} ${BOOK[b][1]}</button>`).join('')}`;return dlg.showModal()}
  if('acc'in s)return account();
  // على الشاشة الواسعة تظهر قائمة الأبواب بجانب الحديث أو تُطوى، وفي غيرها تُفتح نافذة
  if(t.id==='pick'){if(innerWidth>=1340){set.side=!set.side;return applySet()}
    dlg.className='';dlg.innerHTML=`<h2>${BOOK[book][0]}</h2>${chapList()}`;dlg.showModal();const c=dlg.querySelector('[aria-current=true]');if(c)dlg.scrollTop=c.offsetTop-dlg.clientHeight/2;return}
  if('shut'in s){const A=a;A.querySelector('.slot').innerHTML='';A.querySelectorAll('[data-sh]').forEach(x=>x.setAttribute('aria-expanded',false));A.scrollIntoView({block:'nearest'});const y=A.querySelector('.acts').getBoundingClientRect().top;if(y<60||y>innerHeight-60)scrollBy(0,y-innerHeight/2);return}
  const inPanel=t.closest('#panel');if(!a&&!inPanel)return;
  const h=inPanel?cur:H.find(x=>x.n==a.dataset.n);if(!h)return;
  if('save'in s){const on=!saved[key(book,h)]?.fav;save(key(book,h),{fav:on});return toast(on?'حُفظ في دفتري':'أُزيل من المحفوظات')}
  if('copy'in s)return copy(h.t.replace(/⁽[^⁾]*⁾/g,'')+`\n[${BOOK[book][4]}${part(book,h.c)&&'، '+part(book,h.c)}، رقم ${no(h)}]`);
  const k=s.sh;if(!k)return;
  if(wide())return pickHadith(h,k);
  const slot=a.querySelector('.slot'),was=t.getAttribute('aria-expanded')==='true';
  a.querySelectorAll('[data-sh]').forEach(x=>x.setAttribute('aria-expanded',false));slot.innerHTML='';slot.job='';if(was)return;
  t.setAttribute('aria-expanded',true);fill(slot,k,h)});
document.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.classList?.contains('gw'))return e.target.click();
  if(e.target.id==='num'&&e.key==='Enter'){goNum(e.target.value);return}
  if(/INPUT|TEXTAREA/.test(e.target.tagName)||dlg.open||e.ctrlKey||e.altKey||e.metaKey||!wide())return;
  // السهم الأيسر: الحديث التالي، والأيمن: السابق
  if(e.key==='ArrowLeft')step(1);else if(e.key==='ArrowRight')step(-1)});
view.addEventListener('input',e=>{if(e.target.id==='num')e.target.value=ar(en(e.target.value).replace(/\D/g,''))});
view.addEventListener('change',e=>{if(e.target.id==='num')goNum(e.target.value)});
// الرقم المكتوب يُطلب في القسم المفتوح إن كان للكتاب أقسام
function goNum(v){const n=+en(v);if(!n)return;const R=data[book],p=part(book,ch);if(!R?.[0].o)return read(book,null,n);const A=R.filter(h=>part(book,h.c)===p);read(book,null,(A.find(h=>h.o>=n)||A.at(-1)).n)}
dlg.onclick=e=>{if(e.target===dlg||e.target.closest('[data-x]'))dlg.close()};

// موضع القراءة، والسهم يظهر عند الصعود فقط حتى لا يغطي النص
let goingUp=false,py=0;
function track(){
  $('#up').hidden=scrollY<700||!goingUp;
  if(mode!=='read'||wide())return;const a=$$('article').find(x=>x.getBoundingClientRect().bottom>160);if(a)setAt(book,+a.dataset.n)}
addEventListener('scroll',()=>{clearTimeout(track.t);track.t=setTimeout(track,150)},{passive:true});
$('#up').onclick=()=>scrollTo(0,0);
wideQ.addEventListener('change',()=>{if(mode==='read'&&data[book]){const n=ls.get('at-'+book,null);if(wide())$$('article .slot').forEach(x=>x.innerHTML='');else panel.innerHTML='';read(book,null,n)}});

// ---------- الحساب والمزامنة وكتبي الخاصة
// الجداول: hadith_sync وhadith_books وhadith_parts، ولا يقرؤها إلا صاحب الحساب (المنع من الخادم). ولا علاقة لها بجلسة التطبيق الآخر على العنوان نفسه
const API='https://omriwhzsihyoceqomeqn.supabase.co', KEY='sb_publishable_2VMvI2S7o_o6NZmbD2jFzA_68TQR5eQ';
let sess=ls.get('sess',null), gone=ls.get('gone',{}), dirty=ls.get('dirty',{}), busy=null, again=false, state='', prog='', err='';
const touch=k=>{dirty[k]=1;ls.set('dirty',dirty);if(sess){clearTimeout(touch.t);touch.t=setTimeout(sync,1500)}};
// موضع القراءة لا يُؤرَّخ إلا إذا تغيّر، حتى لا يغلب فتحُ الكتاب موضعًا أحدث من جهاز آخر
function setAt(b,n){const o=ls.get('at-'+b,null);if(o===n)return;ls.set('at-'+b,n);if(o===null&&n===data[b]?.[0]?.n)return;ls.set('ats-'+b,Math.max(Date.now(),ls.get('ats-'+b,0)+1));touch('p:'+b)}
function keepSess(j,email){sess=j&&{at:j.access_token,rt:j.refresh_token,exp:Date.now()+((j.expires_in||3600)-90)*1000,email:email||sess?.email||''};ls.set('sess',sess)}
async function auth(grant,body,email){
  const r=await fetch(`${API}/auth/v1/token?grant_type=${grant}`,{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify(body)}),j=await r.json().catch(()=>({}));
  if(!r.ok||!j.access_token){if(grant==='refresh_token'&&r.status<500&&r.status!==429){keepSess(null);throw Error('انتهت الجلسة. ادخل من جديد.')}throw Error(r.status===400?'البريد أو كلمة السر غير صحيحة.':'تعذّر الدخول الآن. أعد المحاولة.')}
  keepSess(j,email)}
const refresh=()=>{const go=()=>{sess=ls.get('sess',sess);return sess&&Date.now()>sess.exp?auth('refresh_token',{refresh_token:sess.rt}):0};return navigator.locks?navigator.locks.request('sahihan-auth',go):go()};
async function api(path,o={}){
  if(!sess)throw Error('');if(Date.now()>sess.exp)await refresh();if(!sess)throw Error('');
  const r=await fetch(`${API}/rest/v1/${path}`,{...o,headers:{apikey:KEY,Authorization:'Bearer '+sess.at,'Content-Type':'application/json',...o.headers}});
  if(!r.ok)throw Error(r.status===403||r.status===401?'هذا الحساب لا يملك صلاحية هنا.':'تعذّرت المزامنة. ستُعاد وحدها.');
  return r.status===204||o.method&&o.method!=='GET'?null:r.json()}
const up=(t,on,rows)=>api(`${t}?on_conflict=${on}`,{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(rows)});

// يُضم ما على الجهاز إلى ما في الحساب: الأحدث يغلب، والفائدتان المختلفتان تُحفظان معًا
function merge(r,first){
  const t=r.k[0],id=r.k.slice(2),ts=+r.ts,mineToo=dirty[r.k];
  if(t==='p'){const l=ls.get('ats-'+id,0);if((first||ts>l)&&ls.get('at-'+id,null)!==r.data.n){ls.set('at-'+id,r.data.n);ls.set('ats-'+id,ts);delete dirty[r.k];return 'p'+id}if(first||ts>=l){ls.set('ats-'+id,ts);delete dirty[r.k]}return}
  if(t!=='s')return;
  const s=saved[id],l=s?.at||gone[id]||0;
  if(s&&mineToo&&!r.del&&l!==ts){const a=s.note||'',b=r.data.note||'',note=!a||b.includes(a)?b:!b||a.includes(b)?a:ts>l?b+'\n\n'+a:a+'\n\n'+b;
    saved[id]={...(note&&{note}),...((s.fav||r.data.fav)&&{fav:true}),at:Math.max(l,ts)+1};return 's'}
  if(first&&!s&&gone[id]&&!r.del&&ts<l)return;
  if(ts<=l)return; if(r.del){if(s&&mineToo&&first)return saved[id].at=ts+1,'s';delete saved[id];gone[id]=ts}else{saved[id]={...r.data,at:ts};delete gone[id]}
  delete dirty[r.k];return 's'}
const row=k=>{const t=k[0],id=k.slice(2);if(t==='p'){const n=ls.get('at-'+id,null);return n===null?null:{k,ts:ls.get('ats-'+id,0)||1,del:false,data:{n}}}
  const s=saved[id];return s?{k,ts:s.at||1,del:false,data:{...(s.fav&&{fav:true}),...(s.note&&{note:s.note})}}:{k,ts:gone[id]||1,del:true,data:{}}};
function sync(){if(!sess||!navigator.onLine)return Promise.resolve();if(busy){again=true;return busy}
  state='تُزامَن الآن…';paint();
  return busy=(async()=>{
    let rev=ls.get('rev',-1);const first=rev<0,hit=new Set();
    if(first){for(const id in saved)dirty['s:'+id]=1;for(const id in gone)dirty['s:'+id]=1;for(const b in BOOK)if(ls.get('ats-'+b,0))dirty['p:'+b]=1}
    for(;;){const R=await api(`hadith_sync?select=k,ts,del,data,rev&rev=gt.${Math.max(rev,0)}&order=rev.asc&limit=500`);for(const r of R){const c=merge(r,first);if(c)hit.add(c);rev=Math.max(rev,+r.rev)}if(R.length<500)break}
    ls.set('saved',saved);ls.set('gone',gone);ls.set('dirty',dirty);
    const S=Object.keys(dirty).map(row).filter(Boolean);
    for(let i=0;i<S.length;i+=200){const q=S.slice(i,i+200);await up('hadith_sync','uid,k',q);for(const x of q)if(row(x.k)?.ts===x.ts)delete dirty[x.k];ls.set('dirty',dirty)}
    ls.set('rev',Math.max(rev,0));
    if(hit.size)redraw(hit);
    await books();state='كل شيء متزامن.'})()
  .catch(e=>{state=e instanceof TypeError?'لا اتصال. ستُعاد المزامنة وحدها.':e.message||''}).finally(()=>{busy=null;prog='';paint();if(again){again=false;sync()}})}
function redraw(hit){
  if(mode==='saved')return notebook();if(mode!=='read')return;
  if(hit.has('p'+book)&&scrollY<40&&Date.now()-born<15000)return read(book); // موضع أحدث من جهاز آخر عند فتح التطبيق
  for(const a of $$('article')){const s=saved[a.id]||{},f=a.querySelector('[data-save]'),n=a.querySelector('[data-sh=n]');a.classList.toggle('kept',!!(s.fav||s.note));f.textContent=s.fav?'محفوظ':'حفظ';f.classList.toggle('on',!!s.fav);f.setAttribute('aria-pressed',!!s.fav);n.textContent=s.note?'فائدتي':'فائدة';n.classList.toggle('on',!!s.note)}}
const born=Date.now();
addEventListener('online',sync);document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync();else if(Object.keys(dirty).length)sync()});

// ملف الكتاب الخاص: ٤ أحرف SHN1، ثم طول الرأس (٤ بايت)، ثم الرأس JSON، ثم أجزاء مضغوطة يحدد الرأس مواضعها
function unpack(buf){const v=new DataView(buf),u=new Uint8Array(buf);if(String.fromCharCode(...u.slice(0,4))!=='SHN1')throw Error('هذا ليس ملف كتاب من ملفات التطبيق.');
  const n=v.getUint32(4,true),h=JSON.parse(new TextDecoder().decode(u.slice(8,8+n))),F={};if(!/^[a-z][a-z0-9]{0,20}$/.test(h.id)||BOOK[h.id]&&!mine[h.id]&&!PUB.has(h.id))throw Error('ملف الكتاب غير صالح.');if(PUB.has(h.id))throw Error(`«${h.title}» موجود في التطبيق، فلا يحتاج إلى رفع.`);if(h.of&&h.type!=='sharh')throw Error(`هذه نسخة قديمة من «${h.title}». ارفع النسخة الجديدة.`);
  for(const[k,[o,l]]of Object.entries(h.files||{})){if(8+n+o+l>u.length)throw Error('الملف ناقص. نزّله مرة أخرى.');F[k]=u.slice(8+n+o,8+n+o+l)}return[h,F]}
async function keepBook(buf,sent){const[h,F]=unpack(buf);
  await my.tx(['books','files'],'readwrite',t=>{const f=t.objectStore('files');f.delete(IDBKeyRange.bound(h.id+'/',h.id+'/\uffff'));for(const k in F)f.put(F[k],h.id+'/'+k);if(!sent)f.put(new Uint8Array(buf),h.id+'/@raw');t.objectStore('books').put({...h,files:Object.keys(F),size:buf.byteLength,sent},h.id)});
  delete data[h.id];for(const k in cache)if(k.startsWith(`~${h.id}/`))delete cache[k];navigator.storage?.persist?.().catch?.(()=>{});await shelf();return h}
const fontUrl={};
// يضع الكتب الخاصة المحفوظة على الجهاز في مواضعها
async function shelf(){
  const A=await my.all();for(const b in mine)if(!A.some(x=>x.id===b)){delete BOOK[b];delete RANK[b];delete data[b]}for(const k in PS)if(PS[k].files)delete PS[k];mine={};data={};
  for(const h of A){
    // كتاب صار من كتب التطبيق العامة، أو نسخة قديمة من شرح: لا تُعرض
    if(PUB.has(h.id)||h.of&&h.type!=='sharh')continue;if(h.type==='sharh')PS[h.id]=h;
    mine[h.id]=h;if(h.type==='book'){BOOK[h.id]=Object.assign([h.name,h.by,null,h.short,h.cite],{c:h.hue,tab:h.tab,find:h.find||h.short});RANK[h.id]=h.rank-100}}
  // خط خاص: أوزانه في ملفه كما هي، ويُضاف إلى «نوع الخط» على أجهزة صاحبه وحدها
  FONTS.length=6;$('#myfont')?.remove();let css='';
  for(const h of A)if(h.type==='font')for(const f of h.fonts){FONTS.push([f.key,f.name]);css+=`[data-font=${f.key}]{--matn:${f.key},Honor,Matn,serif}`;
    for(const[w,k]of f.w)css+=`@font-face{font-family:${f.key};src:url(${fontUrl[h.id+h.ver+k]??=URL.createObjectURL(new Blob([await my.get('files',h.id+'/'+k)],{type:'font/woff2'}))}) format("woff2");font-weight:${w};size-adjust:${f.size||100}%}`}
  if(css){const e=document.createElement('style');e.id='myfont';e.textContent=css;document.head.append(e)}
  // ملف روابط الصوت يُضاف وحده دون إعادة رفع الكتاب
  for(const h of A)if(h.type==='links'&&mine[h.for])mine[h.for].audio=h.audio}
function restock(){if(!BOOK[book])book='b';drawTabs();if(mode==='read')read(book);else route()}
const b64=u=>new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(r.result.slice(r.result.indexOf(',')+1));r.onerror=no;r.readAsDataURL(new Blob([u]))});
const PART=1200000;
async function books(){
  let change=false;
  for(const h of await my.all()){if(h.sent||PUB.has(h.id))continue; // ما لم يكتمل رفعه يُستأنف
    const raw=await my.get('files',h.id+'/@raw');if(!raw)continue;const n=Math.ceil(raw.length/PART),q=`book=eq.${h.id}&ver=eq.${encodeURIComponent(h.ver)}`;
    const have=new Set((await api(`hadith_parts?select=n&${q}`)).map(x=>x.n));
    for(let i=0;i<n;i++)if(!have.has(i)){prog=`يُرفع «${h.title}»: ${ar(Math.round(i/n*100))}٪`;paint();await up('hadith_parts','uid,book,ver,n',[{book:h.id,ver:h.ver,n:i,data:await b64(raw.slice(i*PART,(i+1)*PART))}])}
    await up('hadith_books','uid,book',[{book:h.id,ver:h.ver,parts:n,size:raw.length,name:h.title,updated_at:new Date().toISOString()}]);
    await api(`hadith_parts?book=eq.${h.id}&ver=neq.${encodeURIComponent(h.ver)}`,{method:'DELETE'});
    await my.tx(['books','files'],'readwrite',t=>{t.objectStore('files').delete(h.id+'/@raw');t.objectStore('books').put({...h,sent:true},h.id)})}
  const R=await api('hadith_books?select=book,ver,parts,size,name'),L=await my.all();
  for(const r of R){if(PUB.has(r.book)||L.find(x=>x.id===r.book)?.ver===r.ver)continue;
    const P=[];for(let i=0;i<r.parts;i++){prog=`يُحمَّل «${r.name}»: ${ar(Math.round(i/r.parts*100))}٪`;paint();
      const d=(await api(`hadith_parts?select=data&book=eq.${r.book}&ver=eq.${encodeURIComponent(r.ver)}&n=eq.${i}`))[0];if(!d)throw Error('نسخة الكتاب في الحساب غير مكتملة.');P.push(Uint8Array.from(atob(d.data),c=>c.charCodeAt(0)))}
    if(!sess)return;await keepBook(await new Blob(P).arrayBuffer(),true);change=true}
  for(const x of L)if(x.sent&&!R.some(r=>r.book===x.id)||PUB.has(x.id)&&x.sent&&await caches.open(DATA).then(async c=>c.match(url(PS[x.id]?x.id+'0':x.id,await list()))).catch(()=>0)){await my.wipe(x.id);change=true}
  if(change){await shelf();restock()}}
async function addBooks(list){err='';for(const f of list){try{const h=await keepBook(await f.arrayBuffer(),false);toast(`أُضيف «${h.title}»`)}catch(e){err=e.message||'تعذّرت قراءة الملف.';break}}restock();account();sync()}
async function logout(force){
  await sync();if(Object.keys(dirty).length&&!force){state='بعض ما حفظته لم يصل إلى حسابك بعد. اتصل بالإنترنت ثم أعد الخروج.';return paint()}
  const t=sess?.at;keepSess(null);if(t)fetch(`${API}/auth/v1/logout?scope=local`,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+t}}).catch(()=>{});
  for(const b in mine){for(const k of Object.keys(saved))if(k.startsWith(b+'-'))delete saved[k];for(const k of Object.keys(gone))if(k.startsWith(b+'-'))delete gone[k];for(const k of['at-','ats-'])localStorage.removeItem('sahihan-'+k+b)}
  for(const k of Object.keys(localStorage))if(/^sahihan-draft-/.test(k)&&mine[k.slice(14).split('-')[0]])localStorage.removeItem(k);
  ls.set('saved',saved);ls.set('gone',gone);dirty={};ls.set('dirty',dirty);localStorage.removeItem('sahihan-rev');
  await my.wipe();for(const k in cache)if(k[0]==='~')delete cache[k];await shelf();state='';restock();dlg.close();toast('خرجت من حسابك، ومُسحت كتبك الخاصة من هذا الجهاز')}
function paint(){const e=$('#accs');if(e)e.textContent=[err,prog||state].filter(Boolean).join(' ');const l=$('#accb');if(l)l.innerHTML=Object.values(mine).filter(h=>['book','sharh','font'].includes(h.type)).map(h=>`<div class="mb"><span>${esc(h.title)}${h.sent?'':' <small>(يُرفع)</small>'}</span><button class="quiet" data-rm="${h.id}">حذف</button></div>`).join('')||'<p class="note" style="padding:6px 0">لا كتب خاصة في حسابك بعد.</p>'}
function account(){
  dlg.className='';
  if(!sess){dlg.innerHTML=`<h2>الدخول والمزامنة</h2><p class="src">يتزامن دفترك وموضع قراءتك بين أجهزتك. وما حفظته هنا قبل الدخول يُضم إلى حسابك.</p><form><label class="fld">البريد<input name="e" type="email" autocomplete="username" dir="ltr" required></label><label class="fld">كلمة السر<input name="p" type="password" autocomplete="current-password" dir="ltr" required></label><p class="src" id="accs" role="alert"></p><div class="row"><button class="main">دخول</button><button type="button" class="quiet" data-x>إغلاق</button></div></form>`;
    const f=dlg.querySelector('form');f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('.main');b.disabled=true;state='';$('#accs').textContent='يُفتح حسابك…';
      try{await auth('password',{email:f.e.value.trim(),password:f.p.value},f.e.value.trim());localStorage.removeItem('sahihan-rev');account();sync()}catch(x){$('#accs').textContent=x instanceof TypeError?'لا اتصال بالإنترنت.':x.message;b.disabled=false}}}
  else{dlg.innerHTML=`<h2>حسابي</h2><p class="src" dir="ltr" style="text-align:right;margin:0">${esc(sess.email)}</p><p class="src" id="accs" role="status"></p>
   <div class="set" style="border-top:1px solid var(--line)"><p>كتبي الخاصة</p><div id="accb"></div><div class="row"><label class="main up">إضافة كتاب<input type="file" multiple></label></div><p class="src" style="margin:8px 0 0">لا يراها غيرك. ترفعها مرة واحدة فتصل إلى كل أجهزتك، وتعمل دون إنترنت.</p></div>
   <div class="row"><button class="main" data-x>إغلاق</button><button class="quiet" id="accn">مزامنة الآن</button><button class="quiet" id="acco">خروج</button></div>`;
    dlg.querySelector('input').onchange=e=>addBooks([...e.target.files]);$('#accn').onclick=()=>sync();$('#acco').onclick=()=>logout();
    $('#accb').onclick=async e=>{const b=e.target.closest('[data-rm]');if(!b)return;if(!b.dataset.ok){b.dataset.ok=1;b.textContent='حذف من كل الأجهزة؟';return}
      const id=b.dataset.rm;b.disabled=true;try{for(const x of[id,...Object.values(mine).filter(h=>h.for===id).map(h=>h.id)]){await api(`hadith_books?book=eq.${x}`,{method:'DELETE'});await api(`hadith_parts?book=eq.${x}`,{method:'DELETE'});await my.wipe(x)}await shelf();restock();paint();toast('حُذف الكتاب')}catch{state='يلزم الاتصال بالإنترنت لحذف الكتاب.';paint()}}}
  if(!dlg.open)dlg.showModal();dlg.scrollTop=0;paint()}

// ---------- البحث
const hitRow=(b,h,ws)=>{const tk=h.t.replace(/⁽[^⁾]*⁾/g,'').replace(/\n/g,' ').split(' '),on=tk.map(w=>norm(w)).map(w=>w&&ws.some(x=>w.includes(x))),at=Math.max(0,on.indexOf(true)-8);
  return `<button class="hit" data-go="${b}-${h.n}"><small>${BOOK[b].find?BOOK[b][0]+' '+BOOK[b][1]:BOOK[b][0]} ${no(h)}، ${esc(chap(b,h.c))}</small><span>${at?'… ':''}${tk.slice(at,at+34).map((w,i)=>on[at+i]?`<mark>${esc(show(w))}</mark>`:esc(show(w))).join(' ')}${at+34<tk.length?' …':''}</span></button>`};
let sq=0;
function search(){
  chrome('search');io?.disconnect();let sc=ls.get('scope','all');if(!BOOK[sc])sc='all';
  view.innerHTML=`<div class="find"><input id="q" type="search" enterkeyhint="search" placeholder="كلمة أو جملة من الحديث" aria-label="بحث"></div><div class="seg">${[['all','الكل'],...order().map(b=>[b,BOOK[b].find||BOOK[b][3]])].map(x=>`<button data-sc="${x[0]}" aria-pressed="${x[0]===sc}">${x[1]}</button>`).join('')}</div><div id="res"></div>`;
  const q=$('#q');q.value=ls.get('q','');q.focus({preventScroll:true});if(q.value)q.select();
  const run=async()=>{const my=++sq,Q=norm(q.value),res=$('#res');ls.set('q',q.value);if(Q.length<2){res.innerHTML='<p class="note">التشكيل والهمزات لا تؤثر في البحث.</p>';return}
    res.innerHTML='<p class="note">يبحث…</p>';const nt=res.firstChild,ws=Q.split(' '),ex=[],al=[];
    for(const b of sc==='all'?order():[sc]){nt.textContent=`يبحث في ${BOOK[b].find||BOOK[b][3]}…`;const R=await getBook(b);for(let i=0;i<R.length;i++){const h=R[i];h.z??=' '+norm(h.t)+' '+(h.zq?norm(h.zq)+' ':'');if(h.z.includes(Q))ex.push([b,h]);else if(ws.length>1&&ws.every(w=>h.z.includes(w)))al.push([b,h]);if(i%700===699){await new Promise(r=>setTimeout(r));if(my!==sq)return}}}
    if(my!==sq||mode!=='search')return;const A=[...ex,...al];let n=0;
    res.innerHTML=`<p class="note">${A.length?'عدد النتائج '+ar(A.length)+(al.length&&ex.length?`، منها ${ar(ex.length)} باللفظ نفسه`:''):'لا نتائج. جرّب كلمات أقل.'}</p>`;
    const more=()=>{res.querySelector('.main')?.remove();res.insertAdjacentHTML('beforeend',A.slice(n,n+40).map(x=>hitRow(...x,ws)).join(''));n+=40;if(n<A.length){res.insertAdjacentHTML('beforeend','<button class="main" style="margin-top:14px">المزيد</button>');res.querySelector('.main').onclick=more}};more()};
  const go=()=>run().catch(()=>$('#res').innerHTML='<p class="note">تعذّر البحث. تحقّق من الاتصال ثم أعد المحاولة.</p>');
  q.oninput=()=>{clearTimeout(run.t);run.t=setTimeout(go,280)};
  $$('[data-sc]').forEach(x=>x.onclick=()=>{sc=x.dataset.sc;ls.set('scope',sc);$$('[data-sc]').forEach(y=>y.setAttribute('aria-pressed',y===x));go()});go();scrollTo(0,0)}

// ---------- الغريب على الحروف
async function gharib(){
  chrome('gharib');io?.disconnect();view.innerHTML='<p class="note">تُفتح القائمة…</p>';G??=await load('g');if(mode!=='gharib')return;
  const k0=w=>norm(w).replace(/^[وف]?ال(?=..)/,'');const A=G.map((e,i)=>[k0(e.w),i]).filter(x=>x[0]).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0), L='ابتثجحخدذرزسشصضطظعغفقكلمنهوي';let l=ls.get('let','ا');
  view.innerHTML=`<div class="find"><input id="gq" type="search" placeholder="ابحث عن كلمة غريبة" aria-label="بحث في الغريب"></div><div class="let">${[...L].map(c=>`<button data-l="${c}">${c==='ه'?'هـ':c}</button>`).join('')}</div><p class="note">تفسير غريب ما في الصحيحين للحميدي (ت ٤٨٨هـ)، مرتّبًا على الحروف</p><div id="gr"></div>`;
  const draw=()=>{const q=norm($('#gq').value),S=q?[...A.filter(x=>x[0].startsWith(k0(q))),...A.filter(x=>!x[0].startsWith(k0(q))&&(norm(G[x[1]].w).includes(q)||(q.length>3&&norm(G[x[1]].x).includes(q))))]:A.filter(x=>x[0][0]===l);let n=0;const el=$('#gr');el.innerHTML='';
    $$('[data-l]').forEach(y=>y.setAttribute('aria-pressed',!q&&y.dataset.l===l));
    const more=()=>{el.insertAdjacentHTML('beforeend',S.slice(n,n+50).map(([,i])=>`<div class="g"><dl>${gl(i)}</dl>${G[i].u.length?`<div class="pl"><span>في الأحاديث:</span>${G[i].u.slice(0,6).map(u=>`<button data-go="${u[0]}-${u.slice(1)}">${BOOK[u[0]][3]} ${ar(u.slice(1))}</button>`).join('')}</div>`:''}</div>`).join('')||'<p class="note">لا توجد كلمة بهذا اللفظ.</p>');n+=50;if(n<S.length){el.insertAdjacentHTML('beforeend','<p><button class="main">المزيد</button></p>');el.querySelector('.main').onclick=e=>{e.target.parentNode.remove();more()}}};more()};
  $('#gq').oninput=()=>{clearTimeout(draw.t);draw.t=setTimeout(draw,200)};$$('[data-l]').forEach(x=>x.onclick=()=>{l=x.dataset.l;ls.set('let',l);$('#gq').value='';draw()});draw();scrollTo(0,0)}

async function notebook(){
  chrome('saved');io?.disconnect();const K=Object.keys(saved).sort((a,b)=>(saved[b].at||0)-(saved[a].at||0));
  view.innerHTML='<p class="note">يُفتح دفترك…</p>';await Promise.all([...new Set(K.map(k=>k.split('-')[0]))].filter(b=>BOOK[b]).map(getBook));if(mode!=='saved')return;
  view.innerHTML=`<div class="nbh"><h2>دفتري</h2><button class="quiet" data-acc>${sess?'حسابي':'الدخول والمزامنة'}</button></div>`+(K.map(k=>{const[b,n]=k.split('-'),h=data[b]?.find(x=>x.n==n);return h?hitRow(b,h,[])+(saved[k].note?`<div class="sh" style="margin:0 0 14px"><p class="src">فائدتي</p><div class="tx">${esc(saved[k].note).replace(/\n/g,'<br>')}</div></div>`:''):''}).join('')||'<p class="note">ما تحفظه من أحاديث وما تكتبه من فوائد يجتمع هنا. اضغط «حفظ» أو «فائدة» تحت أي حديث.</p>');scrollTo(0,0)}

// ---------- العمل دون إنترنت
const mb=n=>ar(Math.max(1,Math.round(n/1048576)));
async function missing(){const L=await list(),c=await caches.open(DATA),have=new Set((await c.keys()).map(r=>{const u=new URL(r.url);return u.pathname.split('/').pop()+u.search}));return Object.keys(L).filter(f=>!have.has(url(f,L).slice(5))).map(f=>[f,L[f][1]])}
let job=null;
function download(tick){
  job??=(async()=>{const L=await list(),c=await caches.open(DATA),M=await missing(),all=M.reduce((a,x)=>a+x[1],0);let done=0;navigator.storage?.persist?.();
    const q=[...M];await Promise.all([1,2,3,4].map(async()=>{for(let x;x=q.shift();){const u=url(x[0],L),r=await fetch(u);if(!r.ok)throw r.status;await c.put(u,r);done+=x[1];download.p=done/all;download.tick?.()}}))})().finally(()=>{job=null});
  download.tick=tick;return job}
async function offline(el){
  if(!('caches'in window)||!navigator.serviceWorker)return el.innerHTML='<p class="note">متصفحك لا يدعم العمل دون إنترنت.</p>';
  const draw=async()=>{const M=await missing().catch(()=>null);if(!M)return el.innerHTML='<p class="note">اتصل بالإنترنت لتحميل الكتب.</p>';
    el.innerHTML=M.length&&!job?`<button class="main" data-dl>تحميل الكل للعمل دون إنترنت (${mb(M.reduce((a,x)=>a+x[1],0))} ميجابايت)</button>`:job?'<p class="src" style="margin:0">يُحمَّل…</p><progress max="1" value="0"></progress>':'<p style="margin:0">كل الكتب والشروح محمّلة على هذا الجهاز.</p>';
    const go=()=>{const p=download(()=>{const x=el.querySelector('progress');if(x)x.value=download.p});p.then(()=>{toast('اكتمل التحميل');draw()},()=>{toast('توقف التحميل. أعد المحاولة عند الاتصال.');draw()});return p};
    const b=el.querySelector('[data-dl]');if(b)b.onclick=()=>{go();draw()};else if(job)download.tick=()=>{const x=el.querySelector('progress');if(x)x.value=download.p}};
  return draw()}
async function offer(){
  if(ls.get('offered')||!('caches'in window)||!navigator.serviceWorker)return;const M=await missing().catch(()=>[]);if(M.length<5)return;
  const o=$('#offer');o.innerHTML=`<span>حمّل الكتب والشروح لتعمل دون إنترنت (${mb(M.reduce((a,x)=>a+x[1],0))} ميجابايت)</span><button class="main">تحميل</button><button class="quiet">لاحقًا</button>`;o.hidden=false;
  const[y,n]=o.querySelectorAll('button');n.onclick=()=>{ls.set('offered',1);o.hidden=true};
  y.onclick=()=>{ls.set('offered',1);o.innerHTML='<span>يُحمَّل…</span><progress max="1" value="0"></progress>';download(()=>o.querySelector('progress').value=download.p).then(()=>toast('اكتمل التحميل. التطبيق يعمل الآن دون إنترنت.'),()=>toast('توقف التحميل. أكمله من «الخط».')).finally(()=>o.hidden=true)}}

// ---------- نافذة الخط
function settings(){
  const step=(k,t)=>`<div class="set"><p>${t}<span data-v="${k}">${ar(set[k])}</span></p><div class="step"><button data-f="${k},-2" aria-label="تصغير">−</button><input type="range" min="16" max="46" step="2" value="${set[k]}" data-r="${k}" aria-label="${t}"><button data-f="${k},2" aria-label="تكبير">+</button></div></div>`;
  const dark=()=>root.dataset.theme==='dark'?2:1;
  const sw=(k,A,t)=>{const v=set[k],own=/^#/.test(v),name=own?'لون من اختيارك':A[v||0][0];return `<div class="set"><p>${t}<span>${name}</span></p><div class="sw">${A.map((c,i)=>`<button data-c="${k},${i||''}" aria-label="${c[0]}" title="${c[0]}" aria-pressed="${!own&&+(v||0)===i}" style="--c:${c[dark()]||(k==='ink'?'var(--ink)':'var(--tone)')}"><i></i></button>`).join('')}<label title="لون آخر" ${own?'aria-pressed="true"':''}><i></i><input type="color" data-own="${k}" value="${own?v:'#335577'}" aria-label="لون آخر"></label></div></div>`};
  const d=()=>{const y=dlg.scrollTop;dlg.innerHTML=`<h2>الخط</h2><div class="set"><p>نوع الخط</p><div class="fonts">${FONTS.map(([k,t])=>`<button data-font="${k}" aria-pressed="${set.font===k}"><b>${t}</b><span>${show('إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ')}</span></button>`).join('')}</div></div>${step('fs','حجم الحديث')}${step('fs2','حجم الشرح')}${sw('ink',INK,'لون الخط')}${sw('say',SAY,'لون قول النبي ﷺ')}
   <div class="set"><p>التشكيل</p><div class="three"><button data-tk="1" aria-pressed="${set.tk}">ظاهر</button><button data-tk="" aria-pressed="${!set.tk}">مخفي</button></div></div>
   <div class="set"><p>المظهر</p><div class="three">${[['auto','حسب الجهاز'],['light','فاتح'],['dark','ليلي']].map(x=>`<button data-th="${x[0]}" aria-pressed="${set.theme===x[0]}">${x[1]}</button>`).join('')}</div></div>
   <div class="set"><p>الحساب<span>${sess?esc(sess.email):''}</span></p><button class="quiet" data-acc>${sess?'حسابي وكتبي الخاصة':'الدخول والمزامنة'}</button></div>
   <div class="set"><p>دون إنترنت</p><div id="off"></div></div>
   <details><summary>عن الكتب</summary><p>مختصر البخاري: التجريد الصريح للزبيدي (ت ٨٩٣هـ).<br>اختصار صحيح البخاري للقرطبي (ت ٦٥٦هـ)، وحركاته أُكملت من نص صحيح البخاري في الكلمة المطابقة من الحديث نفسه، وما لم يطابق تُرك كما هو.<br>تلخيص صحيح مسلم للقرطبي (ت ٦٥٦هـ).<br>مختصر مسلم للمنذري (ت ٦٥٦هـ)، في «كتب أخرى».<br>سنن أبي داود، وجامع الترمذي، وسنن النسائي (المجتبى)، وسنن ابن ماجه، وموطأ مالك (رواية يحيى الليثي)، ومسند أحمد، وعمدة الأحكام، وبلوغ المرام.</p><p>الثخين الملوّن في المتن هو قول النبي ﷺ وحده. مُيّز بمقابلة روايات الصحيحين ومراجعة المواضع المشتبهة، فإن وجدت موضعًا فيه خطأ فأخبر به.</p><p>الشروح: فتح الباري لابن حجر، وفتح الباري لابن رجب (من أول الإيمان إلى السهو، وفيه مواضع ناقصة في الأصل)، والتوشيح والديباج للسيوطي، والمنهاج للنووي. ومعاني الكلمات من موسوعة الأحاديث النبوية وكتاب الحميدي في الغريب.<br>وشروح السنن وغيرها: ${Object.values(PS).filter(x=>!x.files).map(x=>x.title).join('، و')}.</p><p>«الشرح الميسر» و«الفوائد» و«معاني الكلمات» من موسوعة الأحاديث النبوية (HadeethEnc.com)، الإصدار ١٫٩٫٠، بنصها دون تعديل. ورُبطت بالأحاديث آليًّا، ويُذكر فوق الشرح لفظ الحديث المشروح.</p><p>النصوص من المكتبة الشاملة. رُبطت الأحاديث بأرقام الصحيحين وبالشروح والغريب آليًّا بمطابقة الألفاظ، فراجع الأصل عند الاحتجاج.</p></details>
   <div class="row"><button class="main" data-x>إغلاق</button><button class="quiet" data-reset>إعادة الخط إلى الأصل</button></div>`;dlg.scrollTop=y;
   offline($('#off'));
   dlg.querySelectorAll('[data-font]').forEach(x=>x.onclick=()=>{keepPlace(()=>{set.font=x.dataset.font;applySet()});dlg.querySelectorAll('[data-font]').forEach(y=>y.setAttribute('aria-pressed',y===x))});
   const num=(k,v)=>{size(k,v);dlg.querySelector(`[data-v=${k}]`).textContent=ar(set[k]);dlg.querySelector(`[data-r=${k}]`).value=set[k]};
   dlg.querySelectorAll('[data-f]').forEach(x=>x.onclick=()=>{const[k,s]=x.dataset.f.split(',');num(k,set[k]+ +s)});
   dlg.querySelectorAll('[data-r]').forEach(x=>x.oninput=()=>num(x.dataset.r,+x.value));
   dlg.querySelectorAll('[data-c]').forEach(x=>x.onclick=()=>{const[k,v]=x.dataset.c.split(',');set[k]=v;applySet();d()});
   dlg.querySelectorAll('[data-own]').forEach(x=>{x.oninput=()=>{set[x.dataset.own]=x.value;applySet()};x.onchange=d});
   dlg.querySelectorAll('[data-th]').forEach(x=>x.onclick=()=>{set.theme=x.dataset.th;applySet();d()});
   const redo=()=>{if(mode==='read'){const n=wide()?cur?.n:ls.get('at-'+book,null);read(book,null,n)}else route()};
   dlg.querySelectorAll('[data-tk]').forEach(x=>x.onclick=()=>{set.tk=!!x.dataset.tk;applySet();d();redo()});
   dlg.querySelector('[data-reset]').onclick=()=>{Object.assign(set,{font:'amiri',fs:24,fs2:21,ink:'',say:'',tk:true});applySet();d();redo()}};
  dlg.className='see';d();if(!dlg.open)dlg.showModal();dlg.tabIndex=-1;dlg.focus();dlg.scrollTop=0}

// ---------- الانتقال (زر الرجوع في المتصفح يعمل)
const bad=()=>view.innerHTML='<p class="note">تعذّر فتح الكتاب. تحقّق من الاتصال ثم أعد فتح التطبيق.</p>';
const Y={};let was=location.hash;
async function route(){
  Y[was]=last;const h=location.hash;was=h;
  const m=h.match(/^#([a-z][a-z0-9]*)-(\d+)$/);
  try{
    if(h==='#search'){search();if(Y[h])setTimeout(()=>scrollTo(0,Y[h]),250)}
    else if(h==='#gharib'){await gharib();if(Y[h])scrollTo(0,Y[h])}
    else if(h==='#daftari'){await notebook();if(Y[h])scrollTo(0,Y[h])}
    else if(m&&BOOK[m[1]])await read(m[1],null,+m[2]);
    else await read(BOOK[h.slice(1)]?h.slice(1):book)
  }catch{bad()}}
let last=0;addEventListener('scroll',()=>{if(Math.abs(scrollY-py)>6){goingUp=scrollY<py;py=scrollY}if(location.hash===was)last=scrollY},{passive:true});
addEventListener('hashchange',route);
const open=h=>()=>{if(location.hash===h)return route();Y[h]=0;location.hash=h};
$('#go-search').onclick=open('#search');$('#go-gharib').onclick=open('#gharib');$('#go-saved').onclick=open('#daftari');$('#go-set').onclick=settings;
if('scrollRestoration'in history)history.scrollRestoration='manual';

// الغلاف: فوق الخط الأصل باسم موحّد، وتحته صاحب المختصر أو محقق النسخة بالاسم المشهور وحده
const coverName=n=>/الصحيحين/.test(n)?'الجامع':/^(مختصر|اختصار|تلخيص)/.test(n)?'مختصر '+(/مسلم/.test(n)?'مسلم':'البخاري'):n;
const coverBy=b=>BOOK[b].ed||(BOOK[b][1]||'').replace(/^لل/,'ال').replace(/^لابن /,'ابن ');
function drawTabs(){const u=under(),L=order().filter(b=>!u.includes(b)),el=$('.tabs');
  const cover=(at,t,by)=>{const r=t.split(' '),z=r.splice(/^(أبي|ابن)$/.test(r[1])?1:-1).join(' '),a=r.join(' ');return `<button ${at}><b>${a&&`<i>${esc(a)}</i>`}${esc(z)}</b><small>${esc(by)}</small></button>`};
  el.innerHTML=L.map(b=>cover(`data-book="${b}" data-c="${hue(b)}" aria-label="${esc(tab(b)+' '+(BOOK[b][1]||''))}"`,coverName(BOOK[b][0]),coverBy(b))).join('')+(u.length?cover('id="others"','كتب أخرى','المزيد'):'')}
// عجلة الفأرة تحرّك شريط الكتب
$('.tabs').addEventListener('wheel',e=>{const t=e.currentTarget;if(!e.deltaX&&t.scrollWidth>t.clientWidth){e.preventDefault();t.scrollLeft-=e.deltaY}},{passive:false});
applySet();
load('toc').then(async t=>{toc=t;await shelf().catch(()=>{});if(BOOK[want])book=want;drawTabs();body.dataset.b=hue(book);await route();setTimeout(offer,2500);sync()}).catch(bad);
if('serviceWorker'in navigator&&/^https|localhost|127/.test(location.origin)){
  const had=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').catch(()=>{});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had)return;const o=$('#offer');o.innerHTML='<span>وصل تحديث للتطبيق.</span><button class="main">تحديث الآن</button>';o.hidden=false;o.querySelector('button').onclick=()=>location.reload()})}
}
