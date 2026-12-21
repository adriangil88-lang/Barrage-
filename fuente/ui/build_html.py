import json
s=open('/home/claude/barrage/ui/src.html').read().replace('/*ANCHORS*/null',open('/home/claude/barrage/ui/anchors.json').read()).replace('/*ANCHORS_NILE*/null',open('/home/claude/barrage/ui/anchors_nile.json').read()).replace('/*ANCHORS_5P*/null',open('/home/claude/barrage/ui/anchors_5p.json').read()).replace('/*ANCHORS_COLORADO*/null',open('/home/claude/barrage/ui/anchors_colorado.json').read()).replace('/*ANCHORS_DUEL*/null',open('/home/claude/barrage/ui/anchors_duel.json').read())
s=s.replace('/*UX*/',open('/home/claude/barrage/ui/ux.js').read())
open('/home/claude/barrage/ui/index.html','w').write(s)
