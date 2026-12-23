import os, shutil, subprocess, re, sys
A = os.path.dirname(os.path.abspath(__file__)); PDF = '/home/claude/barrage_work/pdf'
def run(i, fn):
    d = '/tmp/m52_%d' % i; shutil.rmtree(d, ignore_errors=True); shutil.copytree(A, d); p = '/tmp/m52_pdf_%d' % i; shutil.rmtree(p, ignore_errors=True); shutil.copytree(PDF, p, ignore=shutil.ignore_patterns('img*', 'v'))
    fn(d, p); r = subprocess.run(['node', d + '/oracle52.js'], capture_output=True, text=True, env=dict(os.environ, PDF=p + '/')); return r.returncode != 0
def sub(f, a, b):
    def g(d, p):
        t = open(d + '/' + f).read(); assert a in t, a; open(d + '/' + f, 'w').write(t.replace(a, b, 1))
    return g
def rm(f): return lambda d, p: os.remove(d + '/' + f)
def addsent(d, p):
    open(p + '/ocr1.txt', 'a').write('\n\nA player must always discard exactly seven zebras whenever the moon rises over any hydroelectric plant.\n')
def addsent2(d, p):
    open(p + '/ocr1.txt', 'a').write('\n\nA player must always discard exactly seven zebras whenever the moon rises over any hydroelectric plant.\n')
def killids(d, p):
    for f in ('oracle49.js',):
        x = open(d + '/' + f).read(); open(d + '/' + f, 'w').write(re.sub('MP3', 'MPX', x))
def many(d, p):
    for k in range(60): open(p + '/ocr1.txt', 'a').write('\n\nThe mighty player must always carry exactly %d wooden candlesticks across the frozen river before dusk falls.\n' % k)
M = [rm('oracle6.js'), sub('run_all.sh', 'node ../audit/oracle7.js', 'node ../audit/oracle7_x.js'), killids, sub('oracle52_reglas.js', "/\\bduel\\b/i", "/zzzzqq/i") if False else sub('oracle52_reglas.js', "'F29', 'Duel', /\\bduel\\b/i", "'F29', 'Duel', /zzzzqq/i"), many, rm('oracle33.js'), sub('oracle52_reglas.js', "['oracle36.js', 'SU1'], ['oracle36.js', 'SU2']", "['oracle36.js', 'SU1'], ['oracle36_no.js', 'SU2']"), sub('oracle52_reglas.js', "'oracle9.js', 'M3'", "'oracle9.js', 'ZZ9'")]
sel = [int(a) for a in sys.argv[1:]] or range(len(M)); ok = 0
for i in sel:
    r = run(i, M[i]); print('mutante', i, 'detectado' if r else 'NO DETECTADO'); ok += r
print('detectados %d/%d' % (ok, len(sel)))
