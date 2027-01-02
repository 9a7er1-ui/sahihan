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
const LONG=['f','i','k'], SHORT=['w','d']; // الموسعة قبل شرحي السيوطي المختصرين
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

let wake=()=>{}, book=ls.get('book','b'), ch=0, toc, data={}, G, saved=ls.get('saved',{}), mode='read', io, cur=null, H=[], lo=0, hi=0, fresh=null;
const set=Object.assign({font:'amiri',fs:24,fs2:21,tk:true,ink:'',say:'',theme:'auto',side:true,awake:true},ls.get('set',{}));
const want=book;if(!BOOK[book])book='b';
// الرسالة القصيرة، وقد يكون معها زر. وتُوضع داخل النافذة المفتوحة حتى لا تختفي خلفها
const toast=(t,b,fn)=>{let e=$('#toast');if(!e){e=document.createElement('div');e.id='toast';e.setAttribute('role','status')}(dlg.open?dlg:body).append(e);e.textContent=t;if(b){const x=document.createElement('button');x.textContent=b;x.onclick=()=>{e.hidden=true;fn()};e.append(' ',x)}e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,b?6000:2000)};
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
// الترتيب واحد في كل الكتب، وما لا محتوى له لا يظهر: المعاني، فالشرح الميسر، فالشروح الموسعة، فالاستماع، فالفوائد، فالحاشية، فالأبواب، فالروابط.
// والشروح الموسعة: شرح الكتاب نفسه، ثم فتح الباري وابن رجب والنووي، ثم الشرح الخاص لصحيح مسلم (يُربط برقم مسلم)، ثم التوشيح والديباج
const own=(h,m)=>Object.keys(PS).filter(k=>h[k]&&(PS[k].of==='m')==m).sort((a,b)=>PUB.has(b)-PUB.has(a)||(PUB.has(a)?0:a<b?-1:1)).map(k=>[k,PS[k].name]);
const sahih=(h,A)=>A.filter(k=>h[k]).map(k=>[k,SH[k][0]]);
const KA=h=>[...(h.g?.length||h.y&1||h.fn||h.gq?[['g','معاني الكلمات']]:[]),...(h.y&2?[['x','الشرح الميسر']]:[]),...own(h,0),...sahih(h,LONG),...own(h,1),...sahih(h,SHORT)];
const KB=h=>[...(h.y&4?[['v','الفوائد']]:[]),...(h.hx?[['h','الحاشية']]:[]),...(h.bx?[['c','أبواب البخاري']]:[]),['l','روابط']];
const kinds=h=>[...KA(h),...KB(h)];
const chips=(b,h,on)=>{const f=A=>A.map(([k,t])=>`<button data-sh="${k}" aria-expanded="${k===on}">${t}</button>`).join('');return f(KA(h))+listen(b,h)+f(KB(h))};
// أبواب في الكتاب ليس تحتها حديث مرقم: [الباب، نصه]، تُعرض قبل الحديث التالي (bb) أو بعد آخر حديث في الكتاب (af)
const babs=A=>(A||[]).map(([t,x])=>`${t?`<p class="bab">${esc(show(t))}</p>`:''}${x?`<div class="matn pre">${show(x).split('\n').map(p=>`<p>${esc(p)}</p>`).join('')}</div>`:''}`).join('');
const noteBtn=(id,on)=>{const n=notesOf(id).length;return `<button data-sh="n" aria-expanded="${!!on}" class="${n?'on':''}">${noteName(n)}</button>`};
function card(b,h,prev){
  const s=saved[key(b,h)]||{};
  const ref=[h.b&&'البخاري '+h.b.map(ar).join('، '),h.m&&'مسلم '+ar(h.m)].filter(Boolean).map(x=>`<span>${x}</span>`).join('');
  return `<article id="${b}-${h.n}" data-b="${b}" data-n="${h.n}" class="${s.fav||notesOf(key(b,h)).length?'kept':''}"><div class="top"><b>${no(h)}</b>${h.s?`<span>${esc(h.s)}</span>`:''}${ref}${h.r?'<span class="flag">يحتاج مراجعة</span>':''}</div>${babs(h.bb)}${h.bab&&h.bab!==prev?`<p class="bab">${mine[b]||BOOK[b].plain?'':'باب: '}${esc(show(h.bab))}</p>${h.pre?`<div class="matn pre">${show(h.pre).split('\n').map(p=>`<p>${esc(p)}</p>`).join('')}</div>`:''}`:''}<div class="matn">${matn(h)}</div><div class="acts">${chips(b,h)}<button data-save class="${s.fav?'on':''}" aria-pressed="${!!s.fav}">${s.fav?'محفوظ':'حفظ'}</button>${noteBtn(key(b,h))}<button data-copy>نسخ</button><button data-share>مشاركة</button></div><div class="slot"></div>${babs(h.af)}</article>`}

// ---------- القراءة
async function getBook(b){if(!data[b]){const p=mine[b],[r,,t]=await Promise.all([load(p?`~${b}/main`:b),G||load('g').then(x=>G=x),p&&load(`~${b}/toc`)]);if(t)toc[b]=t;for(const h of r){const n=rajab(h);if(n)h.i=n;if(h.g)h.g=h.g.filter(i=>G[i]?.w)}for(const k in PS){const s=PS[k];if(!s.files||s.of!==b&&s.of!=='m')continue;const X=await load(`~${k}/ix`);for(const h of r){const n=X[s.of==='m'?h.m:h.n];if(n)h[k]=n}}const F=new Set(boxes('e').filter(x=>x.k==='t'&&x.b===b).map(x=>x.n));if(F.size)for(const h of r)if(F.has(h.n))fixMatn(b,h);data[b]=r}return data[b]}
function chrome(m){mode=m;body.dataset.mode=m;body.dataset.b=hue(book);
  $$('[data-book]').forEach(x=>x.setAttribute('aria-current',m==='read'&&x.dataset.book===book));$('#others')?.setAttribute('aria-current',m==='read'&&others().includes(book));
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
  panel.innerHTML=`<div class="phead"><div class="where"><strong>الحديث ${no(h)}</strong><button data-step="-1" aria-label="الحديث السابق" ${H[0]===h&&!ch?'disabled':''}>${ICON.up}</button><button data-step="1" aria-label="الحديث التالي">${ICON.down}</button><span class="zoom"><button data-z="fs2,-2" aria-label="تصغير خط الشرح">أ−</button><button data-z="fs2,2" aria-label="تكبير خط الشرح">أ+</button></span></div><div class="acts">${chips(book,h,k)}${noteBtn(key(book,h),k==='n')}</div></div><div class="slot"></div>`;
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
  else if(k==='n')notesUi(el,id);
  else{ls.set('kind',k);el.innerHTML='<p class="note">يُفتح الشرح…</p>';el.job=k+id;sharh(el,k,h,h[k],k+id).catch(()=>el.job===k+id&&fail(el))}}

// ---------- الشروح
const secs=t=>esc(show(t)).replace(/((?:وَ?|فَ?)?قَ?وْ?لُ?هُ?\s*:?\s*(?:ﷺ\s*)?)(\([^()]{2,160}\))/g,'$1<b>$2</b>').replace(/^(\([^()]{1,160}\))/,'<b>$1</b>');
async function sharh(el,k,h,n,job){
  const P=PS[k],[,name,st,,sahih,f]=P?[0,P.title,0,0,BOOK[book][3]]:SH[k];let d,e,x;
  if(P){const at=P.at||toc.sh[k];x=(await load((P.files?`~${k}/`:k)+(at.filter(v=>v<=n).length-1)))[n];e={n:[n],t:x.x||[]}}
  else{d=await load(f+Math.floor(n/st));e=d[n];if(typeof e==='number')e=(await load(f+Math.floor(e/st)))[e]}
  if(el.job!==job)return;
  const sn=e.n?.[0]??n, T=fixSharh(k,sn,e.t);
  const at_=k==='f'?h.a||[]:k==='i'?toc.r[h.b[0]]||[]:[], places=at_.length>1?`<div class="pl"><span>مواضعه في ${k==='i'?'هذا الشرح':'البخاري'}:</span>${at_.map(x=>`<button data-at="${x}" aria-pressed="${x===n}">${ar(x)}</button>`).join('')}</div>`:'';
  // الشرح قد يكون تحت موضع آخر للحديث، فيُذكر رقمه ورقم الموضع
  const own=h.b&&'wfi'.includes(k)?h.b[0]:h.m&&'dk'.includes(k)?h.m:n, here=own===n||e.n.includes(own), pan=!!el.closest('#panel');
  const place=x?x.t?[x.s||'رقم '+ar(x.o||n)+' في هذا الشرح',x.bab&&show(x.bab)].filter(Boolean).join('، '):`${sahih} ${no(h)}`:`${sahih} ${ar(own)}${here?'':'، وشرحه عند رقم '+ar(n)}`;
  const ps=a=>a.map(t=>`<p>${secs(t)}</p>`).join('');
  const upTo=(i,len)=>{let s=0;while(i<T.length&&s<len)s+=T[i++].length;return i};
  let at=upTo(0,pan?9000:2600);
  el.innerHTML=`<div class="sh"><h3>${name}</h3><p class="src">${x?esc(place):place}${e.h?'، '+esc(show(e.h)).slice(0,400):''}</p>${places}${x?.t?`${x.w[0]||x.w[1]?`<div class="pl">${x.w[0]?`<button data-at="${x.w[0]}">السابق في الشرح</button>`:''}${x.w[1]?`<button data-at="${x.w[1]}">التالي في الشرح</button>`:''}</div>`:''}<div class="matn">${show(x.t).split('\n').map(p=>`<p>${esc(p)}</p>`).join('')}</div>`:''}<div class="tx">${ps(T.slice(0,at))||'<p class="note">ليس تحته شرح مستقل.</p>'}</div><div class="row"><button class="main" data-more>إكمال الشرح</button><button class="quiet" data-copysh>نسخ الشرح</button>${pan?'':'<button class="quiet" data-shut>إغلاق</button>'}</div></div>`;
  const sh=el.querySelector('.sh');sh.T=T;Object.assign(sh.dataset,{k,sn,src:name,sp:place.replace(/<[^>]*>/g,'')});
  const tx=sh.querySelector(':scope>.tx'),more=el.querySelector('[data-more]');
  const grow=()=>{const z=pan?upTo(at,12000):T.length;tx.insertAdjacentHTML('beforeend',ps(T.slice(at,z)));at=z;if(at>=T.length)more.remove()};
  if(at>=T.length)more.remove();else more.onclick=grow;
  // في اللوحة الجانبية يُكمَل الشرح وحده عند النزول
  if(pan){const o=new IntersectionObserver(x=>{if(!more.isConnected)return o.disconnect();if(x[0].isIntersecting){grow();o.unobserve(more);if(more.isConnected)o.observe(more)}},{root:panel,rootMargin:'1500px'});if(more.isConnected)o.observe(more)}
  el.querySelector('[data-copysh]').onclick=()=>copy(T.join('\n')+`\n[${name}، ${x?place:sahih+' '+ar(n)}]`);
  el.querySelectorAll('[data-at]').forEach(x=>x.onclick=()=>sharh(el,k,h,+x.dataset.at,job).catch(()=>fail(el)))}
// موسوعة الأحاديث النبوية: يُعرض النص كما نُشر دون تعديل، مع المصدر ورقم الإصدار ورابط الحديث
async function ency(el,k,h,job){
  const d=h.y&({g:1,x:2,v:4}[k])?(await load('e'+h.e%10).catch(e=>{if(k!=='g'||!(h.g?.length||h.fn||h.gq))throw e}))?.[h.e]:null;if(el.job!==job)return;
  const from=`<p class="src enc">موسوعة الأحاديث النبوية، الإصدار ١٫٩٫٠. <a href="https://hadeethenc.com/ar/browse/hadith/${h.e}" target="_blank" rel="noopener">HadeethEnc.com</a></p>`, head=d?`<p class="src">${esc(show(d.t))}</p>`:'';
  if(k==='g'){el.innerHTML='<div class="sh">'+(h.gq?`<p class="src">الغريب والتنبيهات للقرطبي (ت ٦٥٦هـ)</p><dl>${h.gq.map(f=>`<dd>${esc(show(f))}</dd>`).join('')}</dl>`:'')+(h.fn?`<dl>${h.fn.map(f=>`<dd>${esc(show(f))}</dd>`).join('')}</dl>`:'')+(d?`<dl>${d.w.map(([w,x])=>(w?`<dt>${esc(show(w))}</dt>`:'')+`<dd>${esc(show(x))}</dd>`).join('')}</dl>${from}`:'')+(h.g?.length?`<p class="src${d||h.fn||h.gq?' next':''}">تفسير غريب ما في الصحيحين للحميدي (ت ٤٨٨هـ)</p><dl>${h.g.map(gl).join('')}</dl>`:'')+'</div>';return}
  const A=k==='x'?d.x:d.b, name=k==='x'?'الشرح الميسر':'الفوائد';
  el.innerHTML=`<div class="sh" data-src="${name} من موسوعة الأحاديث النبوية"><h3>${name}</h3>${head}<div class="tx">${k==='x'?A.map(t=>`<p>${esc(show(t))}</p>`).join(''):`<ol>${A.map((t,i)=>`<li data-i="${ar(i+1)}">${esc(show(t))}</li>`).join('')}</ol>`}</div>${from}<div class="row"><button class="quiet" data-cp>نسخ ${name}</button></div></div>`;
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
  marks(id)}

// ---------- ما يكتبه القارئ: فائدة n، وبطاقة c، وتعديل نص e، وترتيب الكتب o. كل واحد سطر مستقل في المزامنة
let box=ls.get('box',{}), bgone=ls.get('bgone',{}), noteIx=null;
const KINDS='nceo', uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const boxes=t=>Object.keys(box).filter(k=>k[0]===t).map(k=>({id:k,...box[k]}));
function keepBox(){noteIx=null;try{localStorage.setItem('sahihan-box',JSON.stringify(box));localStorage.setItem('sahihan-bgone',JSON.stringify(bgone));return true}catch{toast('امتلأت مساحة التخزين في هذا الجهاز');return false}}
function put(k,v){const at=Math.max(Date.now(),(box[k]?.at||bgone[k]||0)+1);if(v){const{id,...x}=v;box[k]={...x,at};delete bgone[k]}else{delete box[k];bgone[k]=at}keepBox();touch(k);navigator.storage?.persist?.().catch?.(()=>{})}
// فوائد الحديث: ما كُتب قديمًا في خانته الواحدة (s)، ثم الفوائد المستقلة بمصادرها
function notesOf(id){if(!noteIx){noteIx={};for(const x of boxes('n').sort((a,b)=>a.c-b.c))(noteIx[x.b+'-'+x.n]??=[]).push(x)}
  const o=saved[id]?.note,i=id.lastIndexOf('-');return[...(o?[{id:'s:'+id,b:id.slice(0,i),n:+id.slice(i+1),t:o,at:saved[id].at,c:0}]:[]),...(noteIx[id]||[])]}
const noteName=n=>n>1?`فوائدي ${ar(n)}`:n?'فائدتي':'فائدة';
// علامات الحديث بعد كل حفظ: الدارة وزر «حفظ» وزر «فائدة»
function marks(id){const s=saved[id]||{},N=notesOf(id).length,a=document.getElementById(id);
  if(a){a.classList.toggle('kept',!!(s.fav||N));const f=a.querySelector('[data-save]');f.textContent=s.fav?'محفوظ':'حفظ';f.classList.toggle('on',!!s.fav);f.setAttribute('aria-pressed',!!s.fav)}
  for(const x of[a,cur&&key(book,cur)===id&&panel]){const n=x&&x.querySelector('[data-sh=n]');if(n){n.textContent=noteName(N);n.classList.toggle('on',!!N)}}}
// ترتيب الكتب في الأعلى: o الشريط، وu «كتب أخرى»، وh المخفي، وr ما نزل إليها بسبب كتاب خاص فيرجع إن غاب الخاص. وما لم يرتبه القارئ يأخذ موضعه الأصلي
function lay(){const c=box['o:tabs'],U=new Set(under()),all=order();if(!c)return{o:all.filter(b=>!U.has(b)),u:all.filter(b=>U.has(b)),h:new Set()};
  const o=c.o.filter(b=>BOOK[b]),u=c.u.filter(b=>BOOK[b]&&(U.has(b)||!c.r?.includes(b)));
  for(const b of all)if(!o.includes(b)&&!u.includes(b)){if(U.has(b))u.push(b);else{const i=o.findIndex(x=>(RANK[x]??99)>(RANK[b]??99));o.splice(i<0?o.length:i,0,b)}}
  return{o,u,h:new Set(c.h)}}
const strip=()=>{const l=lay();return l.o.filter(b=>!l.h.has(b))}, others=()=>{const l=lay();return l.u.filter(b=>!l.h.has(b))};

// ---------- تعديل النص: يُحفظ التعديل وحده ويُوضع على الأصل عند العرض، فيرجع الأصل متى شاء
// k: t المتن، أو رمز الشرح ومعه sn رقم الشرح وp رقم الفقرة. وcb ما قبل الموضع، ليُعرف إن تكرر اللفظ
const fixes=(k,a,n)=>boxes('e').filter(x=>x.k===k&&(k==='t'?x.b===a&&x.n===n:x.sn===a)).sort((x,y)=>x.c-y.c);
function spot(s,x,w=x.orig){let i=s.indexOf(x.cb+w);if(i>=0)return i+x.cb.length;i=w?s.indexOf(w):-1;return i>=0&&s.indexOf(w,i+1)<0?i:-1}
function cut(v,i,l,n){const A=[];for(const[z,k]of v)for(let j=0;j<z;j++)A.push(k);A.splice(i,l,...Array(n).fill(A[i]??0));const o=[];for(const k of A)o.at(-1)?.[1]===k?o.at(-1)[0]++:o.push([1,k]);return o}
function fixMatn(b,h){const F=fixes('t',b,h.n);if(h.t0==null){if(!F.length)return;h.t0=h.t;h.v0=h.v}h.t=h.t0;h.v=h.v0;delete h.z;
  for(const x of F){const i=spot(h.t,x);if(i<0)continue;if(h.v)h.v=cut(h.v,i,x.orig.length,x.repl.length);h.t=h.t.slice(0,i)+x.repl+h.t.slice(i+x.orig.length)}}
function fixSharh(k,sn,A){const F=fixes(k,sn);if(!F.length)return A;A=[...A];for(const x of F){let p=A[x.p]!=null&&spot(A[x.p],x)>=0?x.p:A.findIndex(s=>s.includes(x.cb+x.orig));if(p<0)continue;const i=spot(A[p],x);A[p]=A[p].slice(0,i)+x.repl+A[p].slice(i+x.orig.length)}return A}
function refix(){for(const b in data){const E=new Set(boxes('e').filter(x=>x.k==='t'&&x.b===b).map(x=>x.n));for(const h of data[b])if(h.t0!=null||E.has(h.n))fixMatn(b,h)}
  if(mode==='read'&&data[book])read(book,null,wide()?cur?.n:ls.get('at-'+book,null))}

// ---------- تظليل النص: على أجهزة اللمس ضغطة مطوّلة على الكلمة ثم مقبضان، وعلى اللابتوب بالفأرة أو بالضغطة المطوّلة
const TOUCH=/iPhone|iPad|iPod|Android/.test(navigator.userAgent)||(/Mac/.test(navigator.platform||'')&&navigator.maxTouchPoints>1);
root.classList.toggle('touch',TOUCH);
const SEL={box:null,a:null,b:null,h:null,gone:0}, AREA='article>.matn,.sh:not(.own) .matn,.sh:not(.own) .tx,.sh:not(.own) dl';
const blocks=b=>[...b.querySelectorAll('p,li,dt,dd')].filter(p=>p.offsetHeight&&!p.matches('.note,.src'));
function toks(p){const o=[],w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(n.parentElement.closest('sup,.grip'))continue;const re=/[\p{L}\p{M}\p{N}ـ]+|[^\s]/gu;let m;while(m=re.exec(n.nodeValue))o.push([n,m.index,m.index+m[0].length])}return o}
const rng=(s,e=s)=>{const r=document.createRange();r.setStart(s[0],s[1]);r.setEnd(e[0],e[2]);return r};
function wordAt(b,x,y){let p=null,bd=1e9;for(const q of blocks(b)){const r=q.getBoundingClientRect(),d=y<r.top?r.top-y:y>r.bottom?y-r.bottom:0;if(d<bd&&toks(q).length){bd=d;p=q}}if(!p)return null;
  const T=toks(p);let best=0,s=1e9;const lh=parseFloat(getComputedStyle(p).lineHeight)||40;
  for(let i=0;i<T.length;i++)for(const r of rng(T[i]).getClientRects()){const dy=Math.abs(r.top+r.height/2-y),dx=x<r.left?r.left-x:x>r.right?x-r.right:0,d=(dy>lh/2?dy*50:0)+dx;if(d<s){s=d;best=i}}
  return{p,i:best}}
const before=(u,v)=>u.p===v.p?u.i<=v.i:!!(u.p.compareDocumentPosition(v.p)&4);
function unsel(){if(SEL.box){SEL.gone=Date.now();SEL.box.querySelectorAll('.shade,.grip').forEach(x=>x.remove());SEL.box.classList.remove('selbox')}SEL.box=SEL.a=SEL.b=SEL.h=null;$('#selbar').hidden=true}
function setSel(b,u,v){if(!u||!v)return;if(!before(u,v))[u,v]=[v,u];if(SEL.box!==b){unsel();SEL.box=b;b.classList.add('selbox')}if(SEL.a&&SEL.a.p===u.p&&SEL.a.i===u.i&&SEL.b.p===v.p&&SEL.b.i===v.i)return;SEL.a=u;SEL.b=v;shade()}
const selRange=()=>rng(toks(SEL.a.p)[SEL.a.i],toks(SEL.b.p)[SEL.b.i]);
// مستطيل لكل سطر خلف النص، لأن سفاري لا يرسم التظليل على نص ممنوع التحديد
function shade(){const b=SEL.box,o=b.getBoundingClientRect(),f=document.createDocumentFragment();b.querySelectorAll('.shade').forEach(x=>x.remove());const L=[];
  for(const p of blocks(b)){if(!selRange().intersectsNode(p))continue;const T=toks(p);if(!T.length)continue;const s=p===SEL.a.p?SEL.a.i:0,e=p===SEL.b.p?SEL.b.i:T.length-1;
    for(const r of rng(T[s],T[e]).getClientRects()){if(r.width<1||r.height<4)continue;const c=r.top+r.height/2,l=L.find(z=>Math.abs(z.c-c)<Math.min(z.b-z.t,r.height)*.6);if(!l)L.push({c,t:r.top,b:r.bottom,l:r.left,r:r.right});else{l.l=Math.min(l.l,r.left);l.r=Math.max(l.r,r.right);l.t=Math.min(l.t,r.top);l.b=Math.max(l.b,r.bottom)}}}
  const H=(c,x,l)=>{const d=document.createElement('div');d.className='grip '+c;d.style.cssText=`left:${x-o.left}px;top:${l.t-o.top-12}px;height:${l.b-l.t+24}px`;return d};
  for(const l of L){const d=document.createElement('div');d.className='shade';d.style.cssText=`left:${l.l-o.left-2}px;top:${l.t-o.top}px;width:${l.r-l.l+4}px;height:${l.b-l.t}px`;f.append(d)}
  if(!SEL.h){SEL.h=[H('a',0,L[0]),H('b',0,L[0])];b.append(...SEL.h)}
  const z=L.at(-1);SEL.h[0].style.cssText=H('a',L[0].r,L[0]).style.cssText;SEL.h[1].style.cssText=H('b',z.l,z).style.cssText;b.append(f)}
// ما ظُلِّل: نصه، وحديثه، ومصدره، وموضعه في الأصل إن كان مما يُعدَّل
function picked(){let b,r;if(SEL.box){b=SEL.box;r=selRange()}else{const s=getSelection();if(!s||s.isCollapsed||!s.rangeCount)return null;r=s.getRangeAt(0);const el=n=>n.nodeType===1?n:n.parentElement;b=el(r.startContainer).closest(AREA);const e=el(r.endContainer).closest(AREA);if(!b)return null;if(b!==e){r=r.cloneRange();r.setEnd(b,b.childNodes.length)}}
  if(!b.isConnected)return null;
  const art=b.closest('article'),h=b.closest('#panel')?cur:art&&H.find(x=>x.n==art.dataset.n);if(!h||mode!=='read')return null;
  const P=blocks(b).filter(p=>r.intersectsNode(p)),parts=P.map(p=>{const q=document.createRange();q.selectNodeContents(p);if(p.contains(r.startContainer))q.setStart(r.startContainer,r.startOffset);if(p.contains(r.endContainer))q.setEnd(r.endContainer,r.endOffset);const c=q.cloneContents();c.querySelectorAll?.('sup,.shade,.grip').forEach(x=>x.remove());return c.textContent.trim()}).filter(Boolean);
  const t=parts.join('\n');if(!t)return null;
  const sh=b.closest('.sh'),o={b:book,n:h.n,h,t,sh,box:b,rect:r.getBoundingClientRect()};
  if(sh){o.k=sh.dataset.k||'';o.s=sh.dataset.src||sh.querySelector('h3')?.textContent||'معاني الكلمات';o.sp=sh.dataset.sp||''}else{o.k='t';o.s='';o.sp=''}
  // التعديل داخل فقرة واحدة من المتن أو من شرح، لا من الموسوعة
  const p=P[0];if(P.length===1&&!b.matches('.pre')&&(!sh||sh.T&&b.matches('.tx'))){const i=[...b.querySelectorAll('p')].indexOf(p),A=sh?sh.T:h.t.split('\n'),z=A[i]!=null&&rawOf(p,A[i],r);if(z)o.at={p:i,i:z[0],e:z[1],raw:A[i],off:sh?0:A.slice(0,i).reduce((a,x)=>a+x.length+1,0)}}
  return o}
// موضع التظليل في النص الأصلي، ولو كان التشكيل مخفيًّا
function rawOf(p,raw,r){let j=0,s=-1,e=-1;const w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);let n;const sN=r.startContainer,eN=r.endContainer;
  const q=document.createRange();
  while(n=w.nextNode()){if(n.parentElement.closest('sup'))continue;const v=n.nodeValue;for(let i=0;i<v.length;i++){const c=v[i];while(j<raw.length&&raw[j]!==c)j++;if(j>=raw.length)return null;q.setStart(n,i);q.setEnd(n,i+1);
    if(r.compareBoundaryPoints(Range.START_TO_START,q)<=0&&r.compareBoundaryPoints(Range.END_TO_END,q)>=0){if(s<0)s=j;e=j+1}j++}}
  if(s<0)return null;while(e<raw.length&&/[\u064b-\u065f\u0670]/.test(raw[e]))e++;
  // إلى حدود الكلمة، فلا يُعدَّل نصف كلمة
  const L=/[\p{L}\p{M}ـ]/u;while(s>0&&L.test(raw[s-1])&&L.test(raw[s]))s--;while(e<raw.length&&L.test(raw[e-1])&&L.test(raw[e]))e++;
  while(s<e&&/\s/.test(raw[s]))s++;while(e>s&&/\s/.test(raw[e-1]))e--;return s<e?[s,e]:null}
function bar(){const o=picked(),e=$('#selbar');if(!o||dlg.open)return e.hidden=true;
  e.innerHTML=`${o.at?'<button data-a="edit">تعديل</button>':''}<button data-a="note">إلى دفتري</button><button data-a="card">بطاقة</button><button data-a="copy">نسخ</button>`;e.hidden=false;
  if(TOUCH){e.style.cssText='';return}const w=e.offsetWidth,z=e.offsetHeight,y=o.rect.bottom+10;e.style.cssText=`left:${Math.max(8,Math.min(innerWidth-w-8,o.rect.left+o.rect.width/2-w/2))}px;right:auto;margin:0;bottom:auto;top:${Math.max(8,Math.min(innerHeight-z-8,y))}px`}
const selDone=()=>{unsel();getSelection()?.removeAllRanges()};
$('#selbar').addEventListener('pointerdown',e=>{if(!TOUCH)e.preventDefault()});
$('#selbar').onclick=e=>{const a=e.target.closest('button')?.dataset.a,o=a&&picked();if(!o)return;
  if(a==='edit')editText(o);
  else if(a==='copy')copy(o.t+`\n[${[o.s,o.sp||cite(o.b,o.h)].filter(Boolean).join('، ')}]`);
  else if(a==='card')shareCard(o.k==='t'?{b:o.b,n:o.n,m:o.at?o.at.raw.slice(o.at.i,o.at.e):o.t,v:o.at&&o.h.v?slice(o.h.v,o.at.off+o.at.i,o.at.off+o.at.e):null}:{b:o.b,n:o.n,x:o.t,xs:o.s,all:1});
  else{const id='n:'+uid();put(id,{b:o.b,n:o.n,t:o.t,s:o.s||'متن الحديث',sp:o.sp,k:o.k,c:Date.now()});marks(o.b+'-'+o.n);renote(o.b+'-'+o.n);toast('حُفظ في دفتري','تصنيف أو تعليق',()=>noteForm(box[id]&&{id,...box[id]}))}
  selDone()};
const slice=(v,s,e)=>{const o=[];let i=0;for(const[l,k]of v){const a=Math.max(i,s),z=Math.min(i+l,e);if(z>a)o.push([z-a,k]);i+=l}return o};
if(TOUCH){let m='',tm=0,x0=0,y0=0,x=0,y=0,b=null,fix=null,pick=null,dx=0,dy=0,mv=false,raf=0;
  const drag=()=>{const u=wordAt(b,x+dx,y+dy);if(!u)return;m==='word'?before(pick,u)?setSel(b,pick,u):setSel(b,u,pick):setSel(b,fix,u)};
  const edge=()=>{raf=0;if(m!=='word'&&m!=='grip')return;const P=b.closest('#panel'),r=P?P.getBoundingClientRect():{top:0,bottom:innerHeight},up=y-r.top,dn=r.bottom-y,d=up<90?-(90-up)/6:dn<90?(90-dn)/6:0;if(d&&mv){(P||window).scrollBy({top:d,behavior:'instant'});drag()}raf=requestAnimationFrame(edge)};
  const stop=()=>{clearTimeout(tm);m='';if(raf)cancelAnimationFrame(raf);raf=0};
  const on=(t,f)=>$('main').addEventListener(t,f,{capture:true,passive:false});
  on('touchstart',e=>{stop();mv=false;if(e.touches.length!==1)return;const t=e.touches[0];x0=x=t.clientX;y0=y=t.clientY;dx=dy=0;const g=e.target.closest('.grip');
    if(g&&SEL.box){e.preventDefault();e.stopPropagation();b=SEL.box;const a=g.classList.contains('a');fix=a?SEL.b:SEL.a;const w=a?SEL.a:SEL.b,R=[...rng(toks(w.p)[w.i]).getClientRects()],r=a?R[0]:R.at(-1);dx=(a?r.right-3:r.left+3)-x;dy=r.top+r.height/2-y;m='grip';$('#selbar').hidden=true;raf=requestAnimationFrame(edge);return}
    m='tap';b=e.target.closest(AREA);if(!b||e.target.closest('button,a,input,textarea,select,summary'))return;
    tm=setTimeout(()=>{if(m!=='tap'||!b.isConnected)return;unsel();const u=wordAt(b,x0,y0);if(!u)return;m='word';pick=u;setSel(b,u,u);raf=requestAnimationFrame(edge)},420)});
  on('touchmove',e=>{const t=e.touches[0];if(m==='tap'){if(Math.hypot(t.clientX-x0,t.clientY-y0)>10){clearTimeout(tm);m=''}return}if(m!=='word'&&m!=='grip')return;if(e.cancelable)e.preventDefault();e.stopPropagation();x=t.clientX;y=t.clientY;if(Math.hypot(x-x0,y-y0)>6)mv=true;if(mv)drag()});
  on('touchend',e=>{const k=m;stop();if(k==='word'||k==='grip'){if(e.cancelable)e.preventDefault();e.stopPropagation();bar();return}if(k==='tap'&&SEL.box){if(e.cancelable)e.preventDefault();unsel()}});
  on('touchcancel',()=>{const k=m;stop();if(k==='word'||k==='grip')bar()});
  $('main').addEventListener('contextmenu',e=>{if(e.target.closest(AREA))e.preventDefault()});addEventListener('resize',unsel)}
else{let tm=0,x=0,y=0,down=false;
  $('main').addEventListener('pointerdown',e=>{$('#selbar').hidden=true;down=true;x=e.clientX;y=e.clientY;clearTimeout(tm);const b=e.button===0&&e.target.closest(AREA);if(!b||e.target.closest('button,a'))return;
    tm=setTimeout(()=>{if(String(getSelection()))return;const u=wordAt(b,x,y);if(!u)return;const s=getSelection();s.removeAllRanges();s.addRange(rng(toks(u.p)[u.i]));bar()},550)});
  addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-x,e.clientY-y)>6)clearTimeout(tm)},{passive:true});
  addEventListener('pointerup',()=>{clearTimeout(tm);if(down){down=false;setTimeout(bar,30)}});
  addEventListener('keyup',e=>{if(e.shiftKey||e.key==='Shift')bar();if(e.key==='Escape')selDone()});
  for(const t of[window,panel])t.addEventListener('scroll',()=>$('#selbar').hidden=true,{passive:true})}

// نافذة التعديل، وفيها الحركات لمن يشق عليه كتابتها من لوحة المفاتيح
const HRK=['َ','ً','ُ','ٌ','ِ','ٍ','ْ','ّ'];
function editText(o){const{at,h}=o,k=o.sh?o.sh.dataset.k:'t',sn=o.sh?+o.sh.dataset.sn:0,base=o.sh?at.raw:h.t,F=o.sh?fixes(k,sn).filter(x=>x.p===at.p):fixes('t',o.b,h.n);let s=at.off+at.i,e=at.off+at.e;
  // إن كان الموضع معدَّلًا من قبل فُتح تعديله نفسه
  const old=F.findLast(x=>{if(!x.repl)return false;const i=spot(base,x,x.repl);return i>=0&&i<e&&i+x.repl.length>s});if(old){s=spot(base,old,old.repl);e=s+old.repl.length}
  const was=base.slice(s,e);
  dlg.className='hold';dlg.innerHTML=`<h2>تعديل النص</h2><p class="src">${esc(cite(o.b,h))}${o.s?'، '+esc(o.s):''}</p><textarea class="edt" aria-label="النص بعد التعديل" spellcheck="false"></textarea><div class="hrk">${HRK.map(c=>`<button type="button" data-hr="${c}">ـ${c}</button>`).join('')}<button type="button" data-hr="">حذف الحركة</button></div><p class="src">الأصل: <b class="orig">${esc(old?old.orig:was)}</b></p><p class="src">يظهر التعديل لك على أجهزتك، والأصل محفوظ.</p><div class="row"><button class="main">حفظ التعديل</button>${old?'<button class="quiet" data-org>إعادة الأصل</button>':''}<button class="quiet" data-x>إلغاء</button></div>`;
  const T=dlg.querySelector('textarea');T.value=was;
  dlg.querySelectorAll('[data-hr]').forEach(b=>{b.onpointerdown=x=>x.preventDefault();b.onclick=()=>{const c=b.dataset.hr;let i=T.selectionStart;if(c){while(i<T.value.length&&c!=='ّ'&&T.value[i]==='ّ')i++;T.setRangeText(c,i,i,'end')}else{while(i<T.value.length&&/[\u064b-\u0652]/.test(T.value[i]))i++;let j=i;while(j>0&&/[\u064b-\u0652]/.test(T.value[j-1]))j--;T.setRangeText('',j,i,'end')}T.focus()}});
  const done=v=>{if(old)v===old.orig?put(old.id,null):put(old.id,{...old,repl:v});else if(v!==was)put('e:'+uid(),{b:o.b,n:h.n,k,...(o.sh&&{sn,p:at.p,s:o.s}),orig:was,repl:v,cb:base.slice(Math.max(0,s-25),s),c:Date.now()});
    dlg.close();if(v===was)return;
    if(o.sh){const z=base.slice(0,s)+v+base.slice(e);o.sh.T[at.p]=z;const p=o.sh.querySelectorAll('.tx p')[at.p];if(p)p.innerHTML=secs(z)}
    else{fixMatn(o.b,h);const m=document.getElementById(key(o.b,h))?.querySelector(':scope>.matn:not(.pre)');if(m)m.innerHTML=matn(h)}
    toast(old&&v===old.orig?'أُعيد الأصل':'حُفظ التعديل')};
  dlg.querySelector('.main').onclick=()=>{const v=T.value.replace(/\s*\n\s*/g,' ').trim();if(!v&&!dlg.dataset.ok){dlg.dataset.ok=1;dlg.querySelector('.main').textContent='حذف هذا النص؟';return}done(v)};
  delete dlg.dataset.ok;const g=dlg.querySelector('[data-org]');if(g)g.onclick=()=>done(old.orig);dlg.showModal();T.focus();T.setSelectionRange(T.value.length,T.value.length)}
function myEdits(){const E=boxes('e').sort((a,b)=>b.c-a.c),name=x=>(BOOK[x.b]?cite(x.b,{n:x.n,o:data[x.b]?.find(h=>h.n===x.n)?.o}):'')+(x.s?'، '+x.s:'');
  dlg.className='';dlg.innerHTML=`<h2>تعديلاتي</h2>${E.filter(x=>BOOK[x.b]).map(x=>`<div class="ed"><p><del>${esc(x.orig)}</del> ← <ins>${esc(x.repl||'(حُذف)')}</ins></p><p class="src">${esc(name(x))}</p><div class="row"><button class="quiet" data-go="${x.b}-${x.n}">الموضع</button><button class="quiet" data-un="${x.id}">إعادة الأصل</button></div></div>`).join('')||'<p class="note">لم تعدّل شيئًا بعد. اضغط ضغطة مطوّلة على كلمة في الحديث أو الشرح، ثم «تعديل».</p>'}<div class="row"><button class="main" data-x>إغلاق</button>${E.length?'<button class="quiet" data-send>إرسال القائمة</button>':''}</div>`;
  dlg.querySelectorAll('[data-un]').forEach(b=>b.onclick=()=>{put(b.dataset.un,null);refix();myEdits()});
  const s=dlg.querySelector('[data-send]');if(s)s.onclick=()=>sendText(E.filter(x=>BOOK[x.b]).map((x,i)=>`${ar(i+1)}. ${name(x)}\n${x.orig} ← ${x.repl||'(حُذف)'}`).join('\n\n'));
  if(!dlg.open)dlg.showModal()}

// ---------- الفوائد: لكل حديث ما شاء منها، ولكل فائدة مصدرها وتصنيفها
const cite=(b,h)=>`${BOOK[b][4]}${toc[b]&&h.c!=null&&part(b,h.c)?'، '+part(b,h.c):''}، رقم ${no(h)}`;
const tags=()=>[...new Set(['خطبة','درس',...boxes('n').flatMap(x=>x.g||[])])];
const srcOf=x=>[x.s,x.sp].filter(Boolean).join('، ');
const tagRow=g=>`<div class="tags">${tags().map(t=>`<button type="button" data-tag="${esc(t)}" aria-pressed="${g.includes(t)}">${esc(t)}</button>`).join('')}<input data-newtag placeholder="تصنيف جديد" aria-label="تصنيف جديد" maxlength="30"></div>`;
function tagged(el){const add=()=>{const i=el.querySelector('[data-newtag]'),t=i.value.trim();if(!t)return;let b=[...el.querySelectorAll('[data-tag]')].find(x=>x.dataset.tag===t);if(!b){b=document.createElement('button');b.type='button';b.dataset.tag=b.textContent=t;i.before(b)}b.setAttribute('aria-pressed',true);i.value=''};
  el.addEventListener('click',e=>{const b=e.target.closest('[data-tag]');if(b)b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')});
  el.querySelector('[data-newtag]').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();add()}};
  return()=>{add();return[...el.querySelectorAll('[data-tag][aria-pressed=true]')].map(x=>x.dataset.tag)}}
const noteRow=x=>`<div class="nt" data-nt="${x.id}"><div class="tx">${esc(x.t).replace(/\n/g,'<br>')}</div>${srcOf(x)||x.g?.length?`<p class="src">${esc(srcOf(x))}${(x.g||[]).map(t=>`<span class="tg">${esc(t)}</span>`).join('')}</p>`:''}<div class="row"><button class="quiet" data-ne>تعديل</button><button class="quiet" data-nc>بطاقة</button><button class="quiet" data-nd>حذف</button></div></div>`;
const noteBy=id=>id[0]==='s'?notesOf(id.slice(2))[0]:box[id]&&{id,...box[id]};
function dropNote(x){if(x.id[0]==='s')save(x.b+'-'+x.n,{note:''});else put(x.id,null);marks(x.b+'-'+x.n)}
// أزرار الفائدة حيثما ظهرت: تحت الحديث وفي دفتري
function noteActs(el,again){el.addEventListener('click',e=>{const b=e.target.closest('[data-ne],[data-nc],[data-nd]'),r=b?.closest('[data-nt]'),x=r&&noteBy(r.dataset.nt);if(!x)return;
  if('ne'in b.dataset)return noteForm(x,again);if('nc'in b.dataset)return shareCard({b:x.b,n:x.n,x:x.t,xs:x.s==='متن الحديث'?'':x.s||'',all:x.s!=='متن الحديث'});
  if(!b.dataset.ok){b.dataset.ok=1;b.textContent='تأكيد الحذف';return}dropNote(x);toast('حُذفت الفائدة');again()})}
const renote=id=>{for(const s of $$('.slot,#panel .slot')){const o=s.querySelector('.own');if(o&&s.nid===id)notesUi(s,id)}};
function notesUi(el,id){const i=id.lastIndexOf('-'),b=id.slice(0,i),n=+id.slice(i+1);el.nid=id;
  el.innerHTML=`<div class="sh own">${notesOf(id).map(noteRow).join('')}<textarea aria-label="فائدتي على الحديث" placeholder="اكتب فائدة على هذا الحديث أو الصقها"></textarea><input class="fi" data-src placeholder="المصدر أو الشارح (اختياري)" aria-label="المصدر أو الشارح" maxlength="200">${tagRow([])}<div class="row"><button class="main">حفظ الفائدة</button></div></div>`;
  const o=el.firstChild,x=o.querySelector('textarea'),g=tagged(o.querySelector('.tags'));x.value=ls.get('draft-'+id,'');x.oninput=()=>ls.set('draft-'+id,x.value);noteActs(o,()=>notesUi(el,id));
  o.querySelector('.main').onclick=()=>{const t=x.value.trim();if(!t)return x.focus();const G=g();put('n:'+uid(),{b,n,t,s:o.querySelector('[data-src]').value.trim(),...(G.length&&{g:G}),c:Date.now()});try{localStorage.removeItem('sahihan-draft-'+id)}catch{}marks(id);notesUi(el,id);toast('حُفظت الفائدة في دفتري')}}
function noteForm(x,again){if(!x)return;dlg.className='hold';dlg.innerHTML=`<h2>الفائدة</h2><textarea aria-label="نص الفائدة"></textarea><input class="fi" data-src placeholder="المصدر أو الشارح (اختياري)" aria-label="المصدر أو الشارح" maxlength="200">${tagRow(x.g||[])}<div class="row"><button class="main">حفظ</button><button class="quiet" data-x>إلغاء</button></div>`;
  const T=dlg.querySelector('textarea'),S=dlg.querySelector('[data-src]'),g=tagged(dlg.querySelector('.tags'));T.value=x.t;S.value=x.s||'';
  dlg.querySelector('.main').onclick=()=>{const t=T.value.trim();if(!t)return T.focus();const G=g(),{id,g:_,at,...r}=x,s=S.value.trim(),v={...r,t,s,sp:s===x.s?x.sp||'':'',...(G.length&&{g:G}),c:x.c||x.at||Date.now()};
    if(id[0]==='s'){put('n:'+uid(),v);save(x.b+'-'+x.n,{note:''})}else put(id,v);marks(x.b+'-'+x.n);dlg.close();(again||(()=>renote(x.b+'-'+x.n)))();toast('حُفظت الفائدة')};dlg.showModal()}

// ---------- المشاركة والبطاقات. m المتن وv تمييزه، وx الفائدة أو الشرح وxs صاحبه
async function give(blob,name){const f=new File([blob],name,{type:blob.type});
  if(TOUCH&&navigator.canShare?.({files:[f]}))try{return await navigator.share({files:[f]})}catch(e){if(e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);toast('حُفظ الملف في التنزيلات')}
async function sendText(t){t=words(t);if(navigator.share&&TOUCH)try{return await navigator.share({text:t})}catch(e){if(e.name==='AbortError')return}copy(t)}
const MARK=/⁽[^⁾]*⁾/g;
function wholeMatn(h){const v=h.v||[[h.t.length,0]];let i=0,t='';const o=[];for(const[l,k]of v){const s=h.t.slice(i,i+l).replace(MARK,'');i+=l;if(k&8||!s)continue;t+=s;o.push([s.length,k])}return[t,o]}
async function shareCard(c){
  const h=(await getBook(c.b)).find(x=>x.n===c.n);if(!h)return;const has=c.x!=null&&c.x!=='';
  let all=!!(c.all??!has),src=!!(c.src??true),blob=null;const[t,v]=c.m!=null?[c.m,c.v||[[c.m.length,0]]]:wholeMatn(h),where=cite(c.b,h);
  const now=()=>({m:!has||all?t:'',v,x:c.x||'',xs:src?c.xs||'':'',src:src?where:'',hue:hue(c.b)});
  const text=()=>{const d=now();return[d.m,d.x&&(d.xs?d.xs+':\n':'')+d.x,d.src&&`[${d.src}]`].filter(Boolean).join('\n\n')};
  dlg.className='cardv';dlg.innerHTML=`<h2>بطاقة</h2><div class="pv" role="img" aria-label="صورة البطاقة"><p class="note">تُجهَّز البطاقة…</p></div><div class="three">${has?`<button data-all aria-pressed="${all}">مع الحديث</button>`:''}<button data-src aria-pressed="${src}">إظهار المصدر</button></div><div class="row"><button class="main" data-img disabled>${TOUCH?'إرسال صورة':'تنزيل الصورة'}</button><button class="quiet" data-txt>${TOUCH?'إرسال نصًّا':'نسخ النص'}</button>${c.id?'<button class="quiet" data-del>حذف البطاقة</button>':'<button class="quiet" data-keep>حفظ في بطاقاتي</button>'}<button class="quiet" data-x>إغلاق</button></div>`;
  const q=s=>dlg.querySelector(s);let job=0;
  const draw=async()=>{const my=++job,I=q('[data-img]');I.disabled=true;blob=null;const r=await paintCard(now()).catch(()=>null);if(my!==job||!dlg.open||!q('.pv'))return;
    if(!r)return q('.pv').innerHTML='<p class="note">النص أطول من أن تسعه صورة واحدة. ظلّل مقطعًا منه ثم اضغط «بطاقة»، أو أرسله نصًّا.</p>';blob=r;const u=URL.createObjectURL(r);q('.pv').innerHTML=`<img alt="" src="${u}">`;q('.pv img').onload=()=>URL.revokeObjectURL(u);I.disabled=false};
  const tog=(s,f)=>{const b=q(s);if(b)b.onclick=()=>{const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);f(on);if(c.id)put(c.id,{...c,all,src});draw()}};tog('[data-all]',x=>all=x);tog('[data-src]',x=>src=x);
  q('[data-img]').onclick=()=>blob&&give(blob,'بطاقة حديث.png');q('[data-txt]').onclick=()=>sendText(text());
  const K=q('[data-keep]');if(K)K.onclick=()=>{put('c:'+uid(),{b:c.b,n:c.n,...(c.m!=null&&{m:c.m,v:c.v||null}),...(has&&{x:c.x,xs:c.xs||''}),all,src,c:Date.now()});K.textContent='حُفظت في بطاقاتي';K.disabled=true};
  const D=q('[data-del]');if(D)D.onclick=()=>{if(!D.dataset.ok){D.dataset.ok=1;D.textContent='تأكيد الحذف';return}put(c.id,null);dlg.close();notebook();toast('حُذفت البطاقة')};
  if(!dlg.open)dlg.showModal();draw()}
// رسم البطاقة: جلدة بلون الكتاب عن اليمين، والمتن، ثم دارة التطبيق، ثم الفائدة، والمصدر في أسفلها
async function paintCard(d){
  const fam=getComputedStyle(body).getPropertyValue('--matn').trim()||'Matn,Honor,serif',ff=fam.includes('var(')?'Matn,Honor,serif':fam,e=document.createElement('i');e.dataset.c=d.hue;body.append(e);const C=getComputedStyle(e).getPropertyValue('--c0').trim()||'#7a1a27';e.remove();
  const all=d.m+d.x+d.src+d.xs;await Promise.all([`400 40px ${ff}`,`700 40px ${ff}`,'40px Honor','600 30px Ui'].map(f=>document.fonts.load(f,all).catch(()=>{})));
  const W=1080,R=W-96,Lf=66,w=R-Lf,cv=document.createElement('canvas'),g=cv.getContext('2d'),col=k=>k&1?C:k&2?'#b3261e':k&4?'#0b6b35':'#16201b';
  // كل كلمة قطعة واحدة حتى لا ينقطع اتصال حروفها، وعلامات الترقيم حولها بلونها
  const split=(t,v)=>{const K=[];for(const[l,k]of v)for(let i=0;i<l;i++)K.push(k);let i=0;return t.split('\n').map(p=>{const o=[];for(const s of p.split(/(\s+)/)){if(s.trim()){const a=s.match(/^[^\p{L}]*/u)[0].length,z=s.length-s.match(/[^\p{L}\p{M}]*$/u)[0].length,P=a>=z?[[s,K[i]||0]]:[[s.slice(0,a),K[i]||0],[s.slice(a,z),K[i+a]||0],[s.slice(z),K[i+z]||0]];o.push(P.filter(x=>x[0]))}i+=s.length}i++;return o}).filter(p=>p.length)};
  const M=d.m?split(d.m,d.v):[],X=d.x?split(d.x,[[d.x.length,0]]):[];
  const flow=(P,sz,b)=>{const L=[];const font=k=>`${k&1&&!b?700:400} ${sz}px ${ff}`;g.font=font(0);const sp=g.measureText(' ').width;for(const p of P){let l=[],lw=0;for(const wd of p){let ww=0;const q=wd.map(([s,k])=>{g.font=font(k);const z=g.measureText(s).width;ww+=z;return[s,k,z]});if(l.length&&lw+sp+ww>w){L.push([l,lw]);l=[];lw=0}lw+=(l.length?sp:0)+ww;l.push(q)}if(l.length)L.push([l,lw])}return{L,sz,sp,font,lh:sz*1.95}};
  let A,B,H,sz=58;const foot=d.src?118:34;for(;;sz-=3){A=flow(M,sz);B=flow(X,M.length?Math.round(sz*.88):sz,1);H=96+A.L.length*A.lh+(M.length&&X.length?110:0)+(X.length&&d.xs?64:0)+B.L.length*B.lh+70+foot;if(H<=1350||sz<=34)break}
  if(H>5200)return null;H=Math.max(H,760);cv.width=W;cv.height=Math.round(H);g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle=C;g.fillRect(W-30,0,30,H);g.fillStyle='rgba(0,0,0,.24)';g.fillRect(W-30,0,8,H);
  g.direction='rtl';g.textAlign='right';g.textBaseline='alphabetic';
  const body_=A.L.length*A.lh+(M.length&&X.length?110:0)+(X.length&&d.xs?64:0)+B.L.length*B.lh;let y=(H-foot-body_)/2+10;
  const put_=F=>{for(const[l,lw]of F.L){let x=R-(w-lw)/2;const yy=y+F.lh*.64;for(const q of l){for(const[s,k,z]of q){g.font=F.font(k);g.fillStyle=col(k);g.fillText(s,x,yy);x-=z}x-=F.sp}y+=F.lh}};
  put_(A);if(M.length&&X.length){const cx=(R+Lf)/2,cy=y+48;g.strokeStyle='#d9dfda';g.lineWidth=2;g.beginPath();g.moveTo(Lf+60,cy);g.lineTo(R-60,cy);g.stroke();g.fillStyle='#fff';g.fillRect(cx-34,cy-20,68,40);g.strokeStyle=C;g.lineWidth=3;g.beginPath();g.arc(cx,cy,13,0,7);g.stroke();g.fillStyle=C;g.beginPath();g.arc(cx,cy,4.5,0,7);g.fill();y+=110}
  const fit=(t,f,y,c,mx)=>{let z=f;do{g.font=`600 ${z}px Ui,Tahoma,sans-serif`;z-=1}while(g.measureText(t).width>mx&&z>18);g.fillStyle=c;g.textAlign='center';g.fillText(t,(R+Lf)/2,y);g.textAlign='right'};
  if(X.length&&d.xs){fit(d.xs,30,y+36,C,w);y+=64}put_(B);
  if(d.src){g.fillStyle=C;g.fillRect(0,H-82,W-30,82);fit(d.src,30,H-31,'#fff',W-130)}
  return new Promise((ok,no)=>cv.toBlob(b=>b?ok(b):no(),'image/png'))}

// ---------- دفتري: الفوائد والمحفوظات والبطاقات، وبحث وتصفية وتصدير
const NB=Object.assign({tab:'all',q:'',b:'',s:'',g:''},ls.get('nb',{}));
function nbList(){const Q=norm(NB.q),ok=x=>(!NB.b||x.b===NB.b)&&(!NB.s||(x.s||'من كتابتي')===NB.s)&&(!NB.g||(x.g||[]).includes(NB.g));
  const M={};for(const id of new Set([...Object.keys(saved),...boxes('n').map(x=>x.b+'-'+x.n)])){const i=id.lastIndexOf('-'),b=id.slice(0,i),h=data[b]?.find(x=>x.n==id.slice(i+1));if(!h||NB.b&&b!==NB.b)continue;
    const fav=saved[id]?.fav,hitH=Q&&norm(h.t).includes(Q);let N=notesOf(id).filter(ok);if(Q&&!hitH)N=N.filter(x=>norm(x.t+' '+srcOf(x)+' '+(x.g||[]).join(' ')).includes(Q));if(NB.tab==='fav')N=[];
    if(NB.tab==='notes'?!N.length:NB.tab==='fav'?!(fav&&(!Q||hitH)&&!NB.s&&!NB.g):!(N.length||fav&&(!Q||hitH)&&!NB.s&&!NB.g))continue;
    M[id]={id,b,h,N,at:Math.max(saved[id]?.at||0,...N.map(x=>x.at||0))}}
  return Object.values(M).sort((a,b)=>b.at-a.at)}
async function notebook(){
  chrome('saved');io?.disconnect();view.innerHTML='<p class="note">يُفتح دفترك…</p>';
  const need_=new Set([...Object.keys(saved).map(k=>k.slice(0,k.lastIndexOf('-'))),...boxes('n').map(x=>x.b),...boxes('c').map(x=>x.b)]);await Promise.all([...need_].filter(b=>BOOK[b]).map(getBook));if(mode!=='saved')return;
  const all=boxes('n').filter(x=>BOOK[x.b]),uniq=f=>[...new Set(f)].filter(Boolean),B=uniq([...all.map(x=>x.b),...Object.keys(saved).map(k=>k.slice(0,k.lastIndexOf('-')))]).filter(b=>BOOK[b]),S=uniq([...all.map(x=>x.s||'من كتابتي'),...(Object.values(saved).some(x=>x.note)?['من كتابتي']:[])]),G_=uniq(all.flatMap(x=>x.g||[]));
  if(NB.b&&!B.includes(NB.b))NB.b='';if(NB.s&&!S.includes(NB.s))NB.s='';if(NB.g&&!G_.includes(NB.g))NB.g='';
  const pick=(k,t,A)=>A.length<(k==='g'?1:2)?'':`<select data-f="${k}" aria-label="${t}"><option value="">${t}</option>${A.map(([v,n])=>`<option value="${esc(v)}" ${NB[k]===v?'selected':''}>${esc(n)}</option>`).join('')}</select>`;
  const empty=!Object.keys(saved).length&&!all.length&&!boxes('c').length;
  view.innerHTML=`<div class="nbh"><h2>دفتري</h2>${empty?'':'<button class="quiet" id="nbx">تصدير ونسخ</button>'}<button class="quiet" data-acc>${sess?'حسابي':'الدخول والمزامنة'}</button></div>${empty?'':`<div class="find"><input id="nq" type="search" placeholder="ابحث في دفترك" aria-label="بحث في دفتري"></div><div class="seg">${[['all','الكل'],['notes','الفوائد'],['fav','المحفوظات'],['cards','بطاقاتي']].map(([k,t])=>`<button data-tb="${k}" aria-pressed="${NB.tab===k}">${t}</button>`).join('')}</div><div class="fl">${pick('b','كل الكتب',B.map(b=>[b,BOOK[b].find||BOOK[b][3]]))}${pick('s','كل المصادر',S.map(x=>[x,x]))}${pick('g','كل التصنيفات',G_.map(x=>[x,x]))}</div>`}<div id="nl"></div>`;
  const nl=$('#nl');const draw=()=>{
    if(NB.tab==='cards'){const Q=norm(NB.q),C=boxes('c').filter(x=>data[x.b]&&(!NB.b||x.b===NB.b)).map(x=>({...x,h:data[x.b].find(h=>h.n===x.n)})).filter(x=>x.h&&(!Q||norm((x.m||x.h.t)+' '+(x.x||'')).includes(Q))).sort((a,b)=>b.c-a.c);
      nl.innerHTML=C.map(x=>`<button class="hit cd" data-card="${x.id}" data-c="${hue(x.b)}"><small>${esc(cite(x.b,x.h))}${x.xs?'، '+esc(x.xs):''}</small><span>${esc(show(x.x||x.m||x.h.t).slice(0,170))}…</span></button>`).join('')||`<p class="note">${Q||NB.b?'لا نتائج.':'لا بطاقات بعد. اضغط «مشاركة» تحت الحديث، ثم «حفظ في بطاقاتي».'}</p>`;return}
    const L=nbList();let n=0;nl.innerHTML=L.length?'':`<p class="note">${empty?'ما تحفظه من أحاديث وما تكتبه من فوائد يجتمع هنا. اضغط «حفظ» أو «فائدة» تحت أي حديث، أو اضغط ضغطة مطوّلة على كلمة في الشرح ثم «إلى دفتري».':'لا نتائج.'}</p>`;
    const more=()=>{nl.querySelector(':scope>.main')?.remove();nl.insertAdjacentHTML('beforeend',L.slice(n,n+40).map(x=>hitRow(x.b,x.h,[])+(x.N.length?`<div class="sh own nbn">${x.N.map(noteRow).join('')}</div>`:'')).join(''));n+=40;if(n<L.length){nl.insertAdjacentHTML('beforeend','<button class="main" style="margin-top:14px">المزيد</button>');nl.querySelector(':scope>.main').onclick=more}};if(L.length)more()};
  const keep=()=>ls.set('nb',{tab:NB.tab,b:NB.b,s:NB.s,g:NB.g});
  const q=$('#nq');if(q){q.value=NB.q;q.oninput=()=>{NB.q=q.value;clearTimeout(draw.t);draw.t=setTimeout(draw,200)}}
  $$('[data-tb]').forEach(b=>b.onclick=()=>{NB.tab=b.dataset.tb;keep();$$('[data-tb]').forEach(y=>y.setAttribute('aria-pressed',y===b));draw()});
  $$('.fl select').forEach(s=>s.onchange=()=>{NB[s.dataset.f]=s.value;keep();draw()});const X=$('#nbx');if(X)X.onclick=exportUi;
  noteActs(nl,()=>{const y=scrollY;notebook().then(()=>scrollTo(0,y))});nl.addEventListener('click',e=>{const b=e.target.closest('[data-card]');if(b)shareCard({id:b.dataset.card,...box[b.dataset.card]})});draw();scrollTo(0,0)}
function exportUi(){dlg.className='';dlg.innerHTML=`<h2>تصدير ونسخ</h2><div class="set"><p>ملف Word</p><p class="src">ما يظهر الآن في دفترك بعد البحث والتصفية، ومع كل فائدة حديثها ومصدرها.</p><button class="main" data-w>تصدير إلى Word</button></div><div class="set"><p>نسخة احتياطية</p><p class="src">ملف فيه دفترك كله وبطاقاتك وتعديلاتك وإعداداتك. احفظه في مكان خاص بك.</p><div class="row"><button class="main" data-bk>حفظ نسخة</button><label class="quiet up">استعادة نسخة<input type="file" accept=".json,application/json"></label></div></div><div class="row"><button class="quiet" data-x>إغلاق</button></div>`;
  dlg.querySelector('[data-w]').onclick=()=>{const L=nbList();if(!L.length)return toast('لا شيء للتصدير في هذا العرض');wordFile(L).then(b=>give(b,'دفتري.docx')).catch(()=>toast('تعذّر التصدير. أعد المحاولة عند الاتصال.'))};
  dlg.querySelector('[data-bk]').onclick=()=>{const at={};for(const b in BOOK){const n=ls.get('at-'+b,null);if(n!=null)at[b]=n}give(new Blob([JSON.stringify({app:'sahihan',v:1,time:new Date().toISOString(),saved,box,set,at})],{type:'application/json'}),'نسخة دفتري.json')};
  dlg.querySelector('input').onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(j.app!=='sahihan'||typeof j.saved!=='object'||typeof j.box!=='object')throw 0;let n=0;
    for(const[k,x]of Object.entries(j.saved))if(/^[a-z][a-z0-9]*-\d+$/.test(k)&&(!saved[k]||(x.at||0)>(saved[k].at||0))){saved[k]={...(x.fav&&{fav:true}),...(x.note&&{note:String(x.note)}),at:Math.max(Date.now(),(gone[k]||0)+1)};delete gone[k];touch('s:'+k);n++}
    for(const[k,x]of Object.entries(j.box))if(/^[nceo]:[a-z0-9]+$/.test(k)&&x&&(!box[k]||(x.at||0)>(box[k].at||0))){const{id,at,...v}=x;put(k,v);n++}
    ls.set('saved',saved);ls.set('gone',gone);refix();drawTabs();dlg.close();notebook();toast(n?`استُعيد ${ar(n)}`:'كل ما في النسخة موجود عندك')}catch{toast('هذا ليس ملف نسخة من التطبيق')}};
  dlg.showModal()}
// ملف Word من اليمين إلى اليسار، بخط يوجد على كل الأجهزة
async function wordFile(L){
  if(!window.fflate)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='fflate.js';s.onload=ok;s.onerror=no;document.head.append(s)});
  const X=s=>words(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);
  const R=(t,o={})=>`<w:r><w:rPr><w:rFonts w:ascii="Traditional Arabic" w:hAnsi="Traditional Arabic" w:cs="Traditional Arabic"/>${o.b?'<w:b/><w:bCs/>':''}<w:color w:val="${o.c||'16201B'}"/><w:sz w:val="${o.z||32}"/><w:szCs w:val="${o.z||32}"/><w:rtl/></w:rPr><w:t xml:space="preserve">${X(t)}</w:t></w:r>`;
  const P=(r,o={})=>`<w:p><w:pPr>${o.h?`<w:pStyle w:val="Heading${o.h}"/><w:keepNext/>`:''}<w:bidi/><w:spacing w:before="${o.t||0}" w:after="120"/>${o.i?`<w:ind w:left="0" w:right="0" w:start="400"/>`:''}<w:jc w:val="${o.h?'start':'both'}"/></w:pPr>${r}</w:p>`;
  let B=P(R('دفتري',{b:1,z:44}),{h:1});
  for(const{b,h,N}of L){B+=P(R(cite(b,h),{b:1,z:34,c:'7A1A27'}),{h:2,t:360});const[t,v]=wholeMatn(h);let i=0,line='';for(const[l,k]of v){t.slice(i,i+=l).split('\n').forEach((s,j)=>{if(j){B+=P(line);line=''}if(s)line+=R(s,{b:k&1,c:k&1?'7A1A27':0})})}if(line)B+=P(line);
    for(const x of N){for(const s of x.t.split('\n'))if(s.trim())B+=P(R(s),{i:1});const z=[srcOf(x),...(x.g||[])].filter(Boolean).join('، ');if(z)B+=P(R('['+z+']',{z:26,c:'56635C'}),{i:1})}}
  const W='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"',H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',u=s=>new TextEncoder().encode(H+s),ct='application/vnd.openxmlformats-officedocument.wordprocessingml.';
  const st=n=>`<w:style w:type="paragraph" w:styleId="Heading${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:pPr><w:outlineLvl w:val="${n-1}"/></w:pPr></w:style>`;
  return new Blob([fflate.zipSync({'[Content_Types].xml':u(`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${ct}document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${ct}styles+xml"/></Types>`),
    '_rels/.rels':u('<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'),
    'word/_rels/document.xml.rels':u('<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'),
    'word/styles.xml':u(`<w:styles ${W}><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>${st(1)}${st(2)}</w:styles>`),
    'word/document.xml':u(`<w:document ${W}><w:body>${B}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1300" w:right="1300" w:bottom="1300" w:left="1300" w:header="700" w:footer="700" w:gutter="0"/><w:bidi/></w:sectPr></w:body></w:document>`)})],{type:ct+'document'})}

// ---------- السحب بين الأحاديث: يمينًا إلى التالي ويسارًا إلى السابق
{let x=0,y=0,t=0,ok=false;
  $('main').addEventListener('touchstart',e=>{const p=e.touches[0];x=p.clientX;y=p.clientY;t=Date.now();ok=e.touches.length===1&&mode==='read'&&!SEL.box&&x>28&&x<innerWidth-28&&!e.target.closest('input,textarea,select,.tags,#side')},{passive:true});
  $('main').addEventListener('touchend',e=>{if(!ok||SEL.box||Date.now()-SEL.gone<400)return;const p=e.changedTouches[0],dx=p.clientX-x,dy=p.clientY-y;ok=false;if(Math.abs(dx)<70||Math.abs(dy)>Math.abs(dx)*.45||Date.now()-t>700)return;
    if(!wide()){const a=$$('article').find(z=>z.getBoundingClientRect().bottom>120),h=a&&H.find(z=>z.n==a.dataset.n);if(h)cur=h}step(dx>0?1:-1)},{passive:true})}

// ---------- منع انطفاء الشاشة: واجهة الجهاز، ومعها مقطع صامت لأن بعض أجهزة آبل لا تستجيب لها وحدها
{let wl=null,at=0,wait=false,v=null;const SRC='data:video/mp4;base64,AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAMObW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAA+gAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAjh0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAA+gAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAEAAAABAAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAPoAAAAAAABAAAAAAGwbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAABAAAAAQABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABW21pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAARtzdGJsAAAAt3N0c2QAAAAAAAAAAQAAAKdhdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAEAAQABIAAAASAAAAAAAAAABFUxhdmM2MC4zMS4xMDIgbGlieDI2NAAAAAAAAAAAAAAAGP//AAAALWF2Y0MBQsAe/+EAFmdCwB7aEJsBEAAAAwAQAAADACDxYuoBAARozjyAAAAAEHBhc3AAAAABAAAAAQAAABRidHJ0AAAAAAAAFOAAABTgAAAAGHN0dHMAAAAAAAAAAQAAAAEAAEAAAAAAHHN0c2MAAAAAAAAAAQAAAAEAAAABAAAAAQAAABRzdHN6AAAAAAAAApwAAAABAAAAFHN0Y28AAAAAAAAAAQAAAz4AAABidWR0YQAAAFptZXRhAAAAAAAAACFoZGxyAAAAAAAAAABtZGlyYXBwbAAAAAAAAAAAAAAAAC1pbHN0AAAAJal0b28AAAAdZGF0YQAAAAEAAAAATGF2ZjYwLjE2LjEwMAAAAAhmcmVlAAACpG1kYXQAAAJ6BgX//3bcRem95tlIt5Ys2CDZI+7veDI2NCAtIGNvcmUgMTY0IHIzMTA4IDMxZTE5ZjkgLSBILjI2NC9NUEVHLTQgQVZDIGNvZGVjIC0gQ29weWxlZnQgMjAwMy0yMDIzIC0gaHR0cDovL3d3dy52aWRlb2xhbi5vcmcveDI2NC5odG1sIC0gb3B0aW9uczogY2FiYWM9MCByZWY9MSBkZWJsb2NrPTE6MDowIGFuYWx5c2U9MHgxOjB4MSBtZT1oZXggc3VibWU9MiBwc3k9MSBwc3lfcmQ9MS4wMDowLjAwIG1peGVkX3JlZj0wIG1lX3JhbmdlPTE2IGNocm9tYV9tZT0xIHRyZWxsaXM9MCA4eDhkY3Q9MCBjcW09MCBkZWFkem9uZT0yMSwxMSBmYXN0X3Bza2lwPTEgY2hyb21hX3FwX29mZnNldD0wIHRocmVhZHM9MiBsb29rYWhlYWRfdGhyZWFkcz0xIHNsaWNlZF90aHJlYWRzPTAgbnI9MCBkZWNpbWF0ZT0xIGludGVybGFjZWQ9MCBibHVyYXlfY29tcGF0PTAgc3RpdGNoYWJsZT0xIGNvbnN0cmFpbmVkX2ludHJhPTAgYmZyYW1lcz0wIHdlaWdodHA9MCBrZXlpbnQ9MjUwIGtleWludF9taW49MSBzY2VuZWN1dD00MCBpbnRyYV9yZWZyZXNoPTAgcmNfbG9va2FoZWFkPTEwIHJjPWNyZiBtYnRyZWU9MSBjcmY9MjMuMCBxY29tcD0wLjYwIHFwbWluPTAgcXBtYXg9NjkgcXBzdGVwPTQgaXBfcmF0aW89MS40MCBhcT0xOjEuMDAAgAAAABpliIQGP///D0UAAULfJycnXXXXXXXXXXXXgA==';
  const video=()=>{if(!TOUCH)return;if(!v){v=document.createElement('video');v.setAttribute('playsinline','');v.muted=v.defaultMuted=v.loop=true;v.style.cssText='position:fixed;left:0;bottom:0;width:1px;height:1px;opacity:.01;pointer-events:none;z-index:-1';v.src=SRC;body.append(v)}if(v.paused)v.play()?.catch?.(()=>{})};
  wake=async()=>{if(!set.awake||document.hidden){v?.pause();if(wl){const x=wl;wl=null;x.release().catch(()=>{})}return}video();if(wait||wl||!navigator.wakeLock)return;wait=true;
    try{const x=await navigator.wakeLock.request('screen');wl=x;at=Date.now();x.addEventListener('release',()=>{if(wl===x)wl=null;if(set.awake&&!document.hidden)setTimeout(wake,Date.now()-at<3000?3000:50)})}catch{}wait=false};
  document.addEventListener('visibilitychange',()=>wake());for(const k of['pointerdown','touchend','keydown'])document.addEventListener(k,()=>wake(),{passive:true})}

// ---------- ترتيب الكتب وإخفاؤها
function arrange(){const l=lay(),row=b=>`<div class="mrow" data-k="${b}" data-c="${hue(b)}"><span class="mh" aria-hidden="true">☰</span><span class="mn">${esc(coverName(BOOK[b][0]))}<small>${esc(coverBy(b))}</small></span><button data-mv="-1" aria-label="أعلى">${ICON.up}</button><button data-mv="1" aria-label="أسفل">${ICON.down}</button><label><input type="checkbox" ${l.h.has(b)?'':'checked'} aria-label="إظهار ${esc(tab(b)+' '+coverBy(b))}"></label></div>`;
  dlg.className='';dlg.innerHTML=`<h2>ترتيب الكتب</h2><p class="src">اسحب ☰ أو استعمل السهمين. وأزل العلامة لإخفاء الكتاب: يختفي من الأعلى ومن البحث، ولا يُحذف ولا يضيع ما كتبته عليه.</p><div id="mlist">${l.o.map(row).join('')}<div class="msep">ما تحت هذا السطر في «كتب أخرى»</div>${l.u.map(row).join('')}</div><div class="row"><button class="main" data-x>تم</button><button class="quiet" data-def>الترتيب الأصلي</button></div>`;
  const M=$('#mlist'),commit=()=>{const R=[...M.children],s=R.findIndex(r=>r.className==='msep'),ids=A=>A.map(r=>r.dataset.k),c=box['o:tabs'],lost=k=>(c?.[k]||[]).filter(b=>!BOOK[b]);
    put('o:tabs',{o:[...ids(R.slice(0,s)),...lost('o')],u:[...ids(R.slice(s+1)),...lost('u')],r:ids(R.slice(s+1)).filter(b=>b!=='m'&&under().includes(b)),h:[...R.filter(r=>r.dataset.k&&!r.querySelector('input').checked).map(r=>r.dataset.k),...lost('h')]});drawTabs();chrome(mode)};
  M.onclick=e=>{const b=e.target.closest('[data-mv]');if(!b)return;const r=b.closest('.mrow'),d=+b.dataset.mv;if(d<0&&r.previousElementSibling)r.previousElementSibling.before(r);else if(d>0&&r.nextElementSibling)r.nextElementSibling.after(r);b.focus();r.scrollIntoView({block:'nearest'});commit()};
  M.onchange=e=>{if(![...M.querySelectorAll('input')].some(x=>x.checked)){e.target.checked=true;return toast('يبقى كتاب واحد ظاهرًا على الأقل')}commit()};
  M.onpointerdown=e=>{const h=e.target.closest('.mh');if(!h)return;e.preventDefault();const r=h.closest('.mrow');r.classList.add('drag');h.setPointerCapture(e.pointerId);
    h.onpointermove=m=>{const R=dlg.getBoundingClientRect();if(m.clientY<R.top+60)dlg.scrollTop-=10;else if(m.clientY>Math.min(R.bottom,innerHeight)-60)dlg.scrollTop+=10;const o=[...M.children].find(x=>{if(x===r)return false;const q=x.getBoundingClientRect();return m.clientY>=q.top&&m.clientY<=q.bottom});// يُنقل ما حول الصف لا الصف نفسه، لأن نقله يقطع السحب
      if(o){const q=o.getBoundingClientRect(),up=m.clientY<q.top+q.height/2,A=[...M.children],i=A.indexOf(o),j=A.indexOf(r);if(i<j&&up)A.slice(i,j).reverse().forEach(x=>r.after(x));else if(i>j&&!up)A.slice(j+1,i+1).forEach(x=>r.before(x))}};
    h.onpointerup=h.onpointercancel=()=>{h.onpointermove=h.onpointerup=h.onpointercancel=null;r.classList.remove('drag');commit()}};
  dlg.querySelector('[data-def]').onclick=()=>{put('o:tabs',null);drawTabs();chrome(mode);arrange();toast('رجع الترتيب الأصلي')};
  if(!dlg.open)dlg.showModal();dlg.scrollTop=0}

document.addEventListener('click',ev=>{
  const g=ev.target.closest('.gw');if(g&&!SEL.box&&!String(getSelection()).trim()){dlg.className='';dlg.innerHTML=`<dl>${gl(+g.dataset.g)}</dl><button class="main" data-x>إغلاق</button>`;dlg.showModal();return}
  const t=ev.target.closest('button'), a=ev.target.closest('article');
  if(!t){if(a&&wide()&&mode==='read'&&!String(getSelection())&&!ev.target.closest('.slot')){const h=H.find(x=>x.n==a.dataset.n);if(h&&h!==cur)pickHadith(h)}return}
  const s=t.dataset;
  if(s.z){const[k,d]=s.z.split(',');return size(k,set[k]+ +d)}
  if(s.step)return step(+s.step);
  if(s.ch){if(dlg.open)dlg.close();return read(book,+s.ch)}
  if(s.book){if(dlg.open)dlg.close();if(location.hash==='#'+s.book)return read(s.book);location.hash=s.book;return}
  if(s.go){if(dlg.open)dlg.close();const u='#'+s.go;return location.hash===u?route():location.hash=u}
  if(t.id==='before')return addUp();
  if(t.id==='others'){dlg.className='';dlg.innerHTML=`<h2>كتب أخرى</h2>${others().map(b=>`<button class="chap" data-book="${b}" aria-current="${b===book&&mode==='read'}">${BOOK[b][0]} ${BOOK[b][1]}</button>`).join('')}`;return dlg.showModal()}
  if('acc'in s)return account();
  // على الشاشة الواسعة تظهر قائمة الأبواب بجانب الحديث أو تُطوى، وفي غيرها تُفتح نافذة
  if(t.id==='pick'){if(innerWidth>=1340){set.side=!set.side;return applySet()}
    dlg.className='';dlg.innerHTML=`<h2>${BOOK[book][0]}</h2>${chapList()}`;dlg.showModal();const c=dlg.querySelector('[aria-current=true]');if(c)dlg.scrollTop=c.offsetTop-dlg.clientHeight/2;return}
  if('shut'in s){const A=a;A.querySelector('.slot').innerHTML='';A.querySelectorAll('[data-sh]').forEach(x=>x.setAttribute('aria-expanded',false));A.scrollIntoView({block:'nearest'});const y=A.querySelector('.acts').getBoundingClientRect().top;if(y<60||y>innerHeight-60)scrollBy(0,y-innerHeight/2);return}
  const inPanel=t.closest('#panel');if(!a&&!inPanel)return;
  const h=inPanel?cur:H.find(x=>x.n==a.dataset.n);if(!h)return;
  if('save'in s){const on=!saved[key(book,h)]?.fav;save(key(book,h),{fav:on});return toast(on?'حُفظ في دفتري':'أُزيل من المحفوظات')}
  if('copy'in s)return copy(h.t.replace(/⁽[^⁾]*⁾/g,'')+`\n[${BOOK[book][4]}${part(book,h.c)&&'، '+part(book,h.c)}، رقم ${no(h)}]`);
  if('share'in s)return shareCard({b:book,n:h.n});
  const k=s.sh;if(!k)return;
  if(wide())return pickHadith(h,k);
  const slot=a.querySelector('.slot'),was=t.getAttribute('aria-expanded')==='true';
  a.querySelectorAll('[data-sh]').forEach(x=>x.setAttribute('aria-expanded',false));slot.innerHTML='';slot.job='';if(was)return;
  t.setAttribute('aria-expanded',true);fill(slot,k,h)});
document.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.classList?.contains('gw'))return e.target.click();
  if(e.target.id==='num'&&e.key==='Enter'){goNum(e.target.value);return}
  if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||dlg.open||e.ctrlKey||e.altKey||e.metaKey||!wide())return;
  // السهم الأيسر: الحديث التالي، والأيمن: السابق
  if(e.key==='ArrowLeft')step(1);else if(e.key==='ArrowRight')step(-1)});
view.addEventListener('input',e=>{if(e.target.id==='num')e.target.value=ar(en(e.target.value).replace(/\D/g,''))});
view.addEventListener('change',e=>{if(e.target.id==='num')goNum(e.target.value)});
// الرقم المكتوب يُطلب في القسم المفتوح إن كان للكتاب أقسام
function goNum(v){const n=+en(v);if(!n)return;const R=data[book],p=part(book,ch);if(!R?.[0].o)return read(book,null,n);const A=R.filter(h=>part(book,h.c)===p);read(book,null,(A.find(h=>h.o>=n)||A.at(-1)).n)}
// نافذة الكتابة لا تُغلق بضغطة خارجها حتى لا يضيع المكتوب
dlg.onclick=e=>{if(e.target===dlg&&dlg.className!=='hold'||e.target.closest('[data-x]'))dlg.close()};

// موضع القراءة
function track(){
  if(mode!=='read'||wide())return;const a=$$('article').find(x=>x.getBoundingClientRect().bottom>160);if(a)setAt(book,+a.dataset.n)}
addEventListener('scroll',()=>{clearTimeout(track.t);track.t=setTimeout(track,150)},{passive:true});
// السهم يظهر كلما نزل القارئ، ويرجع بما نزل فيه آخر مرة: الصفحة، أو عمود الشرح وحده فيبقى الحديث في موضعه
{const up=$('#up'),top=()=>upOf===panel?panel.scrollTop:scrollY;let upOf=null,raf=0;
  const upd=()=>{raf=0;if(upOf===panel&&(!wide()||mode!=='read'||panel.scrollTop<=400))upOf=null;up.hidden=top()<=400;up.classList.toggle('pn',upOf===panel)};
  const on=t=>()=>{upOf=t;raf||=requestAnimationFrame(upd)};
  addEventListener('scroll',on(null),{passive:true});panel.addEventListener('scroll',on(panel),{passive:true});wideQ.addEventListener('change',upd);
  up.onclick=()=>(upOf===panel?panel:window).scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})}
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
  if(KINDS.includes(t)){const k=r.k,l=box[k]?.at||bgone[k]||0;if(ts<=l)return;if(r.del){delete box[k];bgone[k]=ts}else{box[k]={...r.data,at:ts};delete bgone[k]}delete dirty[k];return t}
  if(t!=='s')return;
  const s=saved[id],l=s?.at||gone[id]||0;
  if(s&&mineToo&&!r.del&&l!==ts){const a=s.note||'',b=r.data.note||'',note=!a||b.includes(a)?b:!b||a.includes(b)?a:ts>l?b+'\n\n'+a:a+'\n\n'+b;
    saved[id]={...(note&&{note}),...((s.fav||r.data.fav)&&{fav:true}),at:Math.max(l,ts)+1};return 's'}
  if(first&&!s&&gone[id]&&!r.del&&ts<l)return;
  if(ts<=l)return; if(r.del){if(s&&mineToo&&first)return saved[id].at=ts+1,'s';delete saved[id];gone[id]=ts}else{saved[id]={...r.data,at:ts};delete gone[id]}
  delete dirty[r.k];return 's'}
const row=k=>{const t=k[0],id=k.slice(2);if(t==='p'){const n=ls.get('at-'+id,null);return n===null?null:{k,ts:ls.get('ats-'+id,0)||1,del:false,data:{n}}}
  if(KINDS.includes(t)){const x=box[k];if(!x)return{k,ts:bgone[k]||1,del:true,data:{}};const{at,...d}=x;return{k,ts:at||1,del:false,data:d}}
  const s=saved[id];return s?{k,ts:s.at||1,del:false,data:{...(s.fav&&{fav:true}),...(s.note&&{note:s.note})}}:{k,ts:gone[id]||1,del:true,data:{}}};
function sync(){if(!sess||!navigator.onLine)return Promise.resolve();if(busy){again=true;return busy}
  state='تُزامَن الآن…';paint();
  return busy=(async()=>{
    // الأجهزة التي زامنت قبل الفوائد المستقلة والبطاقات تقرأ السجل من أوله مرة واحدة
    if(ls.get('gen',1)<2){if(ls.get('rev',-1)>0)ls.set('rev',0);ls.set('gen',2)}
    let rev=ls.get('rev',-1);const first=rev<0,hit=new Set();
    if(first){for(const id in saved)dirty['s:'+id]=1;for(const id in gone)dirty['s:'+id]=1;for(const k of[...Object.keys(box),...Object.keys(bgone)])dirty[k]=1;for(const b in BOOK)if(ls.get('ats-'+b,0))dirty['p:'+b]=1}
    for(;;){const R=await api(`hadith_sync?select=k,ts,del,data,rev&rev=gt.${Math.max(rev,0)}&order=rev.asc&limit=500`);for(const r of R){const c=merge(r,first);if(c)hit.add(c);rev=Math.max(rev,+r.rev)}if(R.length<500)break}
    ls.set('saved',saved);ls.set('gone',gone);ls.set('dirty',dirty);keepBox();
    const S=Object.keys(dirty).map(row).filter(Boolean);
    for(let i=0;i<S.length;i+=200){const q=S.slice(i,i+200);await up('hadith_sync','uid,k',q);for(const x of q)if(row(x.k)?.ts===x.ts)delete dirty[x.k];ls.set('dirty',dirty)}
    ls.set('rev',Math.max(rev,0));
    if(hit.size)redraw(hit);
    await books();state='كل شيء متزامن.'})()
  .catch(e=>{state=e instanceof TypeError?'لا اتصال. ستُعاد المزامنة وحدها.':e.message||''}).finally(()=>{busy=null;prog='';paint();if(again){again=false;sync()}})}
function redraw(hit){
  if(hit.has('o')){drawTabs();chrome(mode)}
  const typing=/INPUT|TEXTAREA/.test(document.activeElement?.tagName);
  if(hit.has('e')&&!(mode==='read'&&typing)&&!dlg.open)refix();
  if(mode==='saved')return typing||dlg.open?0:notebook();if(mode!=='read')return;
  if(hit.has('p'+book)&&scrollY<40&&Date.now()-born<15000)return read(book); // موضع أحدث من جهاز آخر عند فتح التطبيق
  for(const a of $$('article'))marks(a.id)}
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
  for(const k of Object.keys(box))if(mine[box[k].b]||mine[box[k].k]||k[0]==='e'&&mine[box[k].k])delete box[k];if(box['o:tabs'])for(const k of'ouh')box['o:tabs'][k]=(box['o:tabs'][k]||[]).filter(b=>!mine[b]);bgone={};keepBox();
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
  chrome('search');io?.disconnect();const B=[...strip(),...others()];let sc=ls.get('scope','all');if(!B.includes(sc))sc='all';
  view.innerHTML=`<div class="find"><input id="q" type="search" enterkeyhint="search" placeholder="كلمة أو جملة من الحديث" aria-label="بحث"></div><div class="seg">${[['all','الكل'],...B.map(b=>[b,BOOK[b].find||BOOK[b][3]])].map(x=>`<button data-sc="${x[0]}" aria-pressed="${x[0]===sc}">${x[1]}</button>`).join('')}</div><div id="res"></div>`;
  const q=$('#q');q.value=ls.get('q','');q.focus({preventScroll:true});if(q.value)q.select();
  const run=async()=>{const my=++sq,Q=norm(q.value),res=$('#res');ls.set('q',q.value);if(Q.length<2){res.innerHTML='<p class="note">التشكيل والهمزات لا تؤثر في البحث.</p>';return}
    res.innerHTML='<p class="note">يبحث…</p>';const nt=res.firstChild,ws=Q.split(' '),ex=[],al=[];
    for(const b of sc==='all'?B:[sc]){nt.textContent=`يبحث في ${BOOK[b].find||BOOK[b][3]}…`;const R=await getBook(b);for(let i=0;i<R.length;i++){const h=R[i];h.z??=' '+norm(h.t)+' '+(h.zq?norm(h.zq)+' ':'');if(h.z.includes(Q))ex.push([b,h]);else if(ws.length>1&&ws.every(w=>h.z.includes(w)))al.push([b,h]);if(i%700===699){await new Promise(r=>setTimeout(r));if(my!==sq)return}}}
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
  y.onclick=()=>{ls.set('offered',1);o.innerHTML='<span>يُحمَّل…</span><progress max="1" value="0"></progress>';download(()=>o.querySelector('progress').value=download.p).then(()=>toast('اكتمل التحميل. التطبيق يعمل الآن دون إنترنت.'),()=>toast('توقف التحميل. أكمله من «الإعدادات».')).finally(()=>o.hidden=true)}}

// ---------- الإعدادات
function settings(){
  const step=(k,t)=>`<div class="set"><p>${t}<span data-v="${k}">${ar(set[k])}</span></p><div class="step"><button data-f="${k},-2" aria-label="تصغير">−</button><input type="range" min="16" max="46" step="2" value="${set[k]}" data-r="${k}" aria-label="${t}"><button data-f="${k},2" aria-label="تكبير">+</button></div></div>`;
  const dark=()=>root.dataset.theme==='dark'?2:1;
  const sw=(k,A,t)=>{const v=set[k],own=/^#/.test(v),name=own?'لون من اختيارك':A[v||0][0];return `<div class="set"><p>${t}<span>${name}</span></p><div class="sw">${A.map((c,i)=>`<button data-c="${k},${i||''}" aria-label="${c[0]}" title="${c[0]}" aria-pressed="${!own&&+(v||0)===i}" style="--c:${c[dark()]||(k==='ink'?'var(--ink)':'var(--tone)')}"><i></i></button>`).join('')}<label title="لون آخر" ${own?'aria-pressed="true"':''}><i></i><input type="color" data-own="${k}" value="${own?v:'#335577'}" aria-label="لون آخر"></label></div></div>`};
  const d=()=>{const y=dlg.scrollTop;dlg.innerHTML=`<h2>الإعدادات</h2><div class="set two"><button class="quiet" data-arr>ترتيب الكتب وإخفاؤها</button><button class="quiet" data-eds>تعديلاتي</button></div><div class="set"><p>نوع الخط</p><div class="fonts">${FONTS.map(([k,t])=>`<button data-font="${k}" aria-pressed="${set.font===k}"><b>${t}</b><span>${show('إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ')}</span></button>`).join('')}</div></div>${step('fs','حجم الحديث')}${step('fs2','حجم الشرح')}${sw('ink',INK,'لون الخط')}${sw('say',SAY,'لون قول النبي ﷺ')}
   <div class="set"><p>التشكيل</p><div class="three"><button data-tk="1" aria-pressed="${set.tk}">ظاهر</button><button data-tk="" aria-pressed="${!set.tk}">مخفي</button></div></div>
   <div class="set"><p>المظهر</p><div class="three">${[['auto','حسب الجهاز'],['light','فاتح'],['dark','ليلي']].map(x=>`<button data-th="${x[0]}" aria-pressed="${set.theme===x[0]}">${x[1]}</button>`).join('')}</div></div>
   <div class="set"><p>منع انطفاء الشاشة</p><div class="three"><button data-aw="1" aria-pressed="${set.awake}">مفعّل</button><button data-aw="" aria-pressed="${!set.awake}">متوقف</button></div></div>
   <div class="set"><p>الحساب<span>${sess?esc(sess.email):''}</span></p><button class="quiet" data-acc>${sess?'حسابي وكتبي الخاصة':'الدخول والمزامنة'}</button></div>
   <div class="set"><p>دون إنترنت</p><div id="off"></div></div>
   <details><summary>عن الكتب</summary><p>مختصر البخاري: التجريد الصريح للزبيدي (ت ٨٩٣هـ).<br>اختصار صحيح البخاري للقرطبي (ت ٦٥٦هـ)، وحركاته أُكملت من نص صحيح البخاري في الكلمة المطابقة من الحديث نفسه، وما لم يطابق تُرك كما هو.<br>تلخيص صحيح مسلم للقرطبي (ت ٦٥٦هـ).<br>مختصر مسلم للمنذري (ت ٦٥٦هـ)، في «كتب أخرى».<br>سنن أبي داود، وجامع الترمذي، وسنن النسائي (المجتبى)، وسنن ابن ماجه، وموطأ مالك (رواية يحيى الليثي)، ومسند أحمد، وعمدة الأحكام، وبلوغ المرام.</p><p>الثخين الملوّن في المتن هو قول النبي ﷺ وحده. مُيّز بمقابلة روايات الصحيحين ومراجعة المواضع المشتبهة، فإن وجدت موضعًا فيه خطأ فأخبر به.</p><p>الشروح: فتح الباري لابن حجر، وفتح الباري لابن رجب (من أول الإيمان إلى السهو، وفيه مواضع ناقصة في الأصل)، والتوشيح والديباج للسيوطي، والمنهاج للنووي. ومعاني الكلمات من موسوعة الأحاديث النبوية وكتاب الحميدي في الغريب.<br>وشروح السنن وغيرها: ${Object.values(PS).filter(x=>!x.files).map(x=>x.title).join('، و')}.</p><p>«الشرح الميسر» و«الفوائد» و«معاني الكلمات» من موسوعة الأحاديث النبوية (HadeethEnc.com)، الإصدار ١٫٩٫٠، بنصها دون تعديل. ورُبطت بالأحاديث آليًّا، ويُذكر فوق الشرح لفظ الحديث المشروح.</p><p>النصوص من المكتبة الشاملة. رُبطت الأحاديث بأرقام الصحيحين وبالشروح والغريب آليًّا بمطابقة الألفاظ، فراجع الأصل عند الاحتجاج.</p></details>
   <div class="row"><button class="main" data-x>إغلاق</button><button class="quiet" data-reset>إعادة الخط إلى الأصل</button></div>`;dlg.scrollTop=y;
   offline($('#off'));dlg.querySelector('[data-arr]').onclick=arrange;dlg.querySelector('[data-eds]').onclick=myEdits;
   dlg.querySelectorAll('[data-aw]').forEach(x=>x.onclick=()=>{set.awake=!!x.dataset.aw;applySet();wake();d()});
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
let last=0;addEventListener('scroll',()=>{if(location.hash===was)last=scrollY},{passive:true});
addEventListener('hashchange',route);
const open=h=>()=>{if(location.hash===h)return route();Y[h]=0;location.hash=h};
$('#go-search').onclick=open('#search');$('#go-gharib').onclick=open('#gharib');$('#go-saved').onclick=open('#daftari');$('#go-set').onclick=settings;
if('scrollRestoration'in history)history.scrollRestoration='manual';

// الغلاف: فوق الخط الأصل باسم موحّد، وتحته صاحب المختصر أو محقق النسخة بالاسم المشهور وحده
const coverName=n=>/الصحيحين/.test(n)?'الجامع':/^(مختصر|اختصار|تلخيص)/.test(n)?'مختصر '+(/مسلم/.test(n)?'مسلم':'البخاري'):n;
const coverBy=b=>BOOK[b].ed||(BOOK[b][1]||'').replace(/^لل/,'ال').replace(/^لابن /,'ابن ');
function drawTabs(){const u=others(),L=strip(),el=$('.tabs');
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
