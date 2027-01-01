#!/usr/bin/env python3
"""يُشغَّل بعد كل تعديل وقبل كل نشر: python3 tools/build.py
يحسب بصمات ملفات البيانات (files.json) ويولّد sw.js برقم إصدار جديد، فيصل التحديث إلى الأجهزة."""
import glob, hashlib, json, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
h = lambda b: hashlib.sha256(b).hexdigest()[:10]
rd = lambda p: open(p, 'rb').read()
files = {os.path.basename(p)[:-8]: [h(rd(p)), os.path.getsize(p)] for p in sorted(glob.glob('data/*.json.gz'))}
open('files.json', 'w').write(json.dumps(files, separators=(',', ':')))
shell = ['index.html', 'app.css', 'app.js', 'files.json', 'fflate.js', 'manifest.json'] + sorted(glob.glob('fonts/*')) + sorted(glob.glob('icons/*'))
t = open('tools/sw.template.js').read()
core = [f'data/{k}.json.gz?v={files[k][0]}' for k in ('toc', 'g', 'b', 'm', 'qb', 'qm')]
v = h(b''.join(rd(p) for p in shell) + t.encode())
open('sw.js', 'w').write(t.replace('@@V@@', v).replace('@@FILES@@', json.dumps(shell)).replace('@@CORE@@', json.dumps(core)))
print('الإصدار', v, '| ملفات البيانات', len(files), '| الحجم', round(sum(x[1] for x in files.values()) / 1048576, 1), 'م.ب')
