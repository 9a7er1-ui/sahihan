#!/usr/bin/env python3
"""يتحقق أن الميزات المعتمدة موجودة وأن البيانات سليمة: python3 tools/check.py"""
import gzip, hashlib, json, os, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
js, css, html, sw = (open(f).read() for f in ('app.js', 'app.css', 'index.html', 'sw.js'))
bad = []
def need(name, ok):
    if not ok: bad.append(name)
for name, src, s in [('البحث', js, 'function search('), ('الغريب', js, 'function gharib('), ('دفتري', js, 'function notebook('), ('الشروح', js, 'function sharh('),
    ('روابط', js, 'function links('), ('الدرر محصورة', js, 'm%5B%5D=256'), ('نسخ', js, 'data-copy'), ('حفظ', js, 'data-save'), ('فائدة', js, 'حفظ الفائدة'),
    ('حجم الحديث', js, 'حجم الحديث'), ('حجم الشرح', js, 'حجم الشرح'), ('لون الخط', js, 'لون الخط'), ('لون التنصيص', js, 'لون ما بين علامات التنصيص'), ('لون من اختياره', js, 'data-own'),
    ('التشكيل', js, 'data-tk'), ('المظهر', js, 'data-th'), ('دون إنترنت', js, 'تحميل الكل'), ('السهمان', js, 'ArrowLeft'), ('مواضع البخاري', js, 'data-at'),
    ('رقم الحديث', js, "id=\"num\""), ('عمودان', css, '#panel'), ('الدارة', css, 'article.kept::before'), ('نوع الخط', js, 'const FONTS='), ('محاذاة من الجهتين', css, 'text-align:justify'), ('المزامنة', js, 'hadith_sync?select'), ('ضم الفوائد', js, 'function merge('), ('كتبي الخاصة', js, 'كتبي الخاصة'), ('مسحها عند الخروج', js, 'await my.wipe()'), ('كتب أخرى', js, "id=\"others\""), ('استماع', js, '>استماع</a>'), ('أقسام الكتاب الخاص', js, 'function goNum('), ('ألوان الكتاب الخاص', css, '.vr{'), ('الحاشية', js, "'الحاشية'"), ('معاني الكلمات', js, "'معاني الكلمات'"), ('الشرح الميسر', js, "'الشرح الميسر'"), ('مصدر الموسوعة', js, 'HadeethEnc.com'), ('التثبيت', html, 'manifest.json'), ('العمل دون إنترنت', sw, 'sahihan-shell-')]: need(name, s in src)
L = json.load(open('files.json'))
need('عدد ملفات البيانات', len(L) >= 50)
for k, (v, n) in L.items():
    b = open(f'data/{k}.json.gz', 'rb').read()
    need('بصمة ' + k, hashlib.sha256(b).hexdigest()[:10] == v)
rd = lambda k: json.loads(gzip.open(f'data/{k}.json.gz').read())
G, T = rd('g'), rd('toc')
for k, n in (('b', 2253), ('m', 2176), ('j', 3561)):
    D = rd(k); need('عدد أحاديث ' + k, len(D) >= n)
    need('أبواب ' + k, all(0 <= h['c'] < len(T[k]) for h in D)); need('غريب ' + k, all(i < len(G) for h in D for i in h.get('g', [])))
    for f, s in (('f', 250), ('w', 2000), ('k', 400), ('d', 1600)):
        need(f'شرح {f} في {k}', all(f"{'n' if f == 'k' else f}{h[f] // s}" in L for h in D if h.get(f)))
E = {i: e for s in range(10) for i, e in rd(f'e{s}').items()}
need('الموسوعة', len(E) >= 2500 and all(str(h['e']) in E and (not h['y'] & 1 or E[str(h['e'])]['w']) for k in 'bmj' for h in rd(k) if h.get('e')))
need('الغريب', len(G) >= 3791)
print('PASS' if not bad else 'FAIL: ' + '، '.join(bad)); sys.exit(bool(bad))
