#!/usr/bin/env python3
"""يتحقق أن الميزات المعتمدة موجودة وأن البيانات سليمة: python3 tools/check.py"""
import re, gzip, hashlib, json, os, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
js, css, html, sw = (open(f).read() for f in ('app.js', 'app.css', 'index.html', 'sw.js'))
bad = []
def need(name, ok):
    if not ok: bad.append(name)
for name, src, s in [('البحث', js, 'function search('), ('الغريب', js, 'function gharib('), ('دفتري', js, 'function notebook('), ('الشروح', js, 'function sharh('),
    ('روابط', js, 'function links('), ('الدرر محصورة', js, 'm%5B%5D=256'), ('نسخ', js, 'data-copy'), ('أبواب البخاري', js, "h.bx?[['c','أبواب البخاري']]"), ('حفظ', js, 'data-save'), ('فائدة', js, 'حفظ الفائدة'),
    ('حجم الحديث', js, 'حجم الحديث'), ('حجم الشرح', js, 'حجم الشرح'), ('لون الخط', js, 'لون الخط'), ('لون قول النبي', js, 'لون قول النبي ﷺ'), ('قول النبي ثخين', css, '.say{color:var(--say);font-weight:700}'), ('لون من اختياره', js, 'data-own'),
    ('التشكيل', js, 'data-tk'), ('المظهر', js, 'data-th'), ('دون إنترنت', js, 'تحميل الكل'), ('السهمان', js, 'ArrowLeft'), ('مواضع البخاري', js, 'data-at'),
    ('رقم الحديث', js, "id=\"num\""), ('عمودان', css, '#panel'), ('الدارة', css, 'article.kept::before'), ('نوع الخط', js, 'const FONTS='), ('محاذاة من الجهتين', css, 'text-align:justify'), ('المزامنة', js, 'hadith_sync?select'), ('ضم الفوائد', js, 'function merge('), ('كتبي الخاصة', js, 'كتبي الخاصة'), ('مسحها عند الخروج', js, 'await my.wipe()'), ('كتب أخرى', js, "id=\"others\""), ('استماع', js, '>استماع</a>'), ('أقسام الكتاب الخاص', js, 'function goNum('), ('ألوان الكتاب الخاص', css, '.vr{'), ('الحاشية', js, "'الحاشية'"), ('معاني الكلمات', js, "'معاني الكلمات'"), ('الشرح الميسر', js, "'الشرح الميسر'"), ('مصدر الموسوعة', js, 'HadeethEnc.com'), ('التثبيت', html, 'manifest.json'), ('العمل دون إنترنت', sw, 'sahihan-shell-')]: need(name, s in src)
L = json.load(open('files.json'))
need('عدد ملفات البيانات', len(L) >= 50)
for k, (v, n) in L.items():
    b = open(f'data/{k}.json.gz', 'rb').read()
    need('بصمة ' + k, hashlib.sha256(b).hexdigest()[:10] == v)
rd = lambda k: json.loads(gzip.open(f'data/{k}.json.gz').read())
G, T = rd('g'), rd('toc')
for k, n in (('b', 2253), ('m', 2176), ('qb', 3177), ('qm', 2940)):
    D = rd(k); need('عدد أحاديث ' + k, len(D) >= n)
    V = [h for h in D if h.get('v')]
    need('قول النبي في ' + k, len(V) >= {'b': 1500, 'm': 1600, 'qb': 1900, 'qm': 2100}[k] and all(sum(x[0] for x in h['v']) == len(h['t']) for h in V))
    need('أبواب ' + k, all(0 <= h['c'] < len(T[k]) for h in D)); need('غريب ' + k, all(i < len(G) for h in D for i in h.get('g', [])))
    for f, s in (('f', 250), ('w', 2000), ('k', 400), ('d', 1600)):
        need(f'شرح {f} في {k}', all(f"{'n' if f == 'k' else f}{h[f] // s}" in L for h in D if h.get(f)))
I = {n: e for c in range(7) for n, e in rd(f'i{c}').items()}
need('شرح ابن رجب', len(I) >= 820 and set(I) == set(T['i']) and all(isinstance(e, dict) or isinstance(I.get(str(e)), dict) for e in I.values()) and "'شرح ابن رجب'" in js)
E = {i: e for s in range(10) for i, e in rd(f'e{s}').items()}
need('الموسوعة', len(E) >= 2500 and all(str(h['e']) in E and (not h['y'] & 1 or E[str(h['e'])]['w']) for k in ('b', 'm', 'qb', 'qm') for h in rd(k) if h.get('e')))
need('الغريب', len(G) >= 3791 and all(u[0] in 'bm' for x in G for u in x['u']))
Q = rd('qb')
need('القرطبي على البخاري', "qb:Object.assign(" in js and len({h['n'] for h in Q}) == len(Q) and sum(1 for h in Q if h.get('b')) >= 3150 and sum(1 for h in Q if h.get('gq')) >= 540 and 'الغريب والتنبيهات للقرطبي' in js and 'babs(h.bb)' in js)
M = rd('qm')
need('القرطبي على مسلم', "qm:Object.assign(" in js and "new Set(['m'," in js and len({h['n'] for h in M}) == len(M) and sum(1 for h in M if h.get('m')) >= 2930)
P = {'awn': 'abudawud', 'tuhfa': 'tirmidhi', 'sindina': 'nasai', 'sindiim': 'ibnmajah', 'zurqani': 'muwatta', 'ihkam': 'umda', 'subul': 'bulugh', 'dalil': 'riyad', 'tatriz': 'riyad', 'jami': 'arbaun', 'daqiq': 'arbaun'}
W = {k: rd(k) for k in ('abudawud', 'tirmidhi', 'nasai', 'ibnmajah', 'muwatta', 'musnad', 'umda', 'bulugh', 'riyad', 'arbaun')}
for k, n in {'abudawud': 5274, 'tirmidhi': 4035, 'nasai': 5758, 'ibnmajah': 4340, 'muwatta': 2890, 'musnad': 27803, 'umda': 414, 'bulugh': 1564, 'riyad': 1896, 'arbaun': 50}.items():
    D = W[k]; need('عدد أحاديث ' + k, len(D) >= n and len({h['n'] for h in D}) == len(D)); need('أبواب ' + k, all(0 <= h['c'] < len(T[k]) for h in D))
    need('مقاطع ' + k, all(sum(x[0] for x in h['v']) == len(h['t']) for h in D if h.get('v')))
    need('شروح الصحيحين في ' + k, all(f"{'n' if f == 'k' else f}{h[f] // s}" in L for h in D for f, s in (('f', 250), ('w', 2000), ('k', 400), ('d', 1600)) if h.get(f)))
for s, b in P.items():
    at = T['sh'][s]; X = [rd(f'{s}{i}') for i in range(len(at))]; ids = {k for x in X for k in x}; H = [h for h in W[b] if h.get(s)]
    need('شرح ' + s, len(H) >= {'awn': 5049, 'tuhfa': 3761, 'sindina': 2171, 'sindiim': 3671, 'zurqani': 2501, 'ihkam': 382, 'subul': 1562, 'dalil': 1655, 'tatriz': 1843, 'jami': 50, 'daqiq': 42}[s] and all(str(h[s]) in ids for h in H) and s + ':' in js)
need('الشرح ليس في الشريط', not any(s in T for s in P) and 'own(h,0)' in js)
need('أسماء الأغلفة موحّدة وتحتها المحقق', 'const coverName=' in js and 'const coverBy=' in js and "'dw','الأرنؤوط'" in js)
need('أغلفة الكتب بمقاس واحد', 'width:var(--cw);height:var(--ch)' in css and 'const cover=' in js)
need('قول النبي في الرياض والأربعين', sum(1 for h in W['riyad'] if h.get('v')) >= 1615 and all(h.get('v') for h in W['arbaun']))
need('زيادات ابن رجب', T['arbaun'][1] == 'زيادات ابن رجب' and sum(h['c'] == 1 for h in W['arbaun']) == 8)
need('شريط الكتب الملون', '.tabs' in css and all(f'[data-c={c}]' in css for c in ('b', 'm', 'dw', 'tr', 'ns', 'mj', 'ml', 'ah', 'um', 'bl', 'rd', 'rb')))
need('شرح خاص وخط خاص', "h.type==='sharh'" in js and "h.type==='font'" in js)
GW = {e['w']: e['x'] for e in G} if (G := rd('g')) else {}
strip = lambda t: re.sub('[\u064b-\u0652\u0670]', '', t)
GS = {strip(k): strip(v) for k, v in GW.items()}
need('الغريب بعد تصحيح المنزاح', len(G) >= 3955 and GS.get('كبا يكبو') == 'عثر' and GS.get('الكظم') == 'الإمساك' and GS.get('أرصده') == 'أي أعده' and 'والنضخ' in GS)
for name, x in {'ترتيب الكتب': 'function arrange(', 'الترتيب الأصلي': 'الترتيب الأصلي', 'تعديل النص': 'function editText(', 'تعديلاتي': 'function myEdits(', 'الضغطة المطولة': 'setSel(b,u,u)', 'إلى دفتري': '>إلى دفتري</button>', 'فوائد بمصادرها': 'function notesOf(', 'التصنيف': 'function tagged(', 'البطاقات': 'function paintCard(', 'بطاقاتي': 'بطاقاتي', 'تصدير Word': 'function wordFile(', 'نسخة احتياطية': 'data-bk', 'السحب بين الأحاديث': 'step(dx>0?1:-1)', 'منع انطفاء الشاشة': 'منع انطفاء الشاشة'}.items(): need(name, x in js)
need('الإعدادات', '>الإعدادات</button>' in html and 'id="selbar"' in html)
need('نص الموسوعة لا يُعدَّل', 'sh.T&&b.matches' in js and js.count('sh.T=T') == 1)
need('السهم كلما نزل القارئ', 'up.hidden=top()<=400' in js)
import gzip as _g, json as _j
need('لا مقدمات قبل أول حديث', not any('مقدمة' in (x[0] or '') for b in ('umda', 'bulugh', 'riyad', 'arbaun') for x in _j.load(_g.open(f'data/{b}.json.gz'))[0].get('bb', [])))
need('ترتيب أزرار الحديث', "LONG=['f','i','k'], SHORT=['w','d']" in js and 'f(KA(h))+listen(b,h)+f(KB(h))' in js and '...own(h,0),...sahih(h,LONG),...own(h,1),...sahih(h,SHORT)]' in js)
need('لا أثر للكتاب المحذوف', 'j' not in T and 'j' not in L)
print('PASS' if not bad else 'FAIL: ' + '، '.join(bad)); sys.exit(bool(bad))
