import os, shutil, subprocess, re, sys
A = os.path.dirname(os.path.abspath(__file__)); PDF = '/home/claude/barrage_work/pdf'
def run(i, fn):
    d = '/tmp/m51_%d' % i; shutil.rmtree(d, ignore_errors=True); shutil.copytree(A, d); p = '/tmp/m51_pdf_%d' % i; shutil.rmtree(p, ignore_errors=True); shutil.copytree(PDF, p, ignore=shutil.ignore_patterns('img*', 'v'))
    fn(d, p); r = subprocess.run(['node', d + '/oracle51.js'], capture_output=True, text=True, env=dict(os.environ, PDF=p + '/')); return r.returncode != 0
def sub(f, a, b):
    def g(d, p):
        t = open(d + '/' + f).read(); assert a in t, a; open(d + '/' + f, 'w').write(t.replace(a, b, 1))
    return g
def rm(f): return lambda d, p: os.remove(d + '/' + f)
def addsent(d, p):
    open(p + '/ocr1.txt', 'a').write('\n\nA player must always discard exactly seven zebras whenever the moon rises over any hydroelectric plant.\n')
M = [rm('oracle35.js'), sub('run_all.sh', 'node ../audit/oracle9.js', 'node ../audit/oracle9_x.js'), (lambda d, p: open(d + '/oracle9.js', 'w').write(re.sub('(?i)puntuaci', 'pxntuaci', open(d + '/oracle9.js').read()))), sub('oracle51_temas.js', "re: /\\b(geolog|fault|strata|rock)/i", "re: /\\b(zzzzqq)/i"), addsent, rm('oracle50.js'), sub('oracle51_temas.js', "['oracle28.js', 'avanzad']", "['oracle28.js', 'inexistente_xyz']"), sub('oracle51_temas.js', "['oracle12.js', 'GEOLOGICAL']]", "['oracle12_no.js', 'GEOLOGICAL']]")]
sel = [int(a) for a in sys.argv[1:]] or range(len(M)); ok = 0
for i in sel:
    r = run(i, M[i]); print('mutante', i, 'detectado' if r else 'NO DETECTADO'); ok += r
print('detectados %d/%d' % (ok, len(sel)))
