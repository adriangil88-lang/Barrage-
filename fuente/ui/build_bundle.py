import json
files=['data.js','core.js','exp_lee.js','exp_far.js','exp_geo.js','exp_duel.js','exp_5p.js','exp_nile.js','exp_colorado.js','exp_promo.js','ai.js']
out=["(function(){var M={};function req(n){n=n.replace('./','');return M[n].exports;}"]
for f in files:
    src=open('/home/claude/barrage/engine/'+f).read()
    out.append("M[%s]={exports:{}};(function(module,exports,require,window){%s\n})(M[%s],M[%s].exports,req,undefined);"%(json.dumps(f),src,json.dumps(f),json.dumps(f)))
w=open('/home/claude/barrage/engine/weights.json').read()
dr=open('/home/claude/barrage/engine/draft.json').read()
out.append("window.BW={B:M['core.js'].exports,AI:M['ai.js'].exports,DATA:M['data.js'].exports,W:%s,D:%s};})();"%(w,dr))
open('/home/claude/barrage/ui/bundle.js','w').write("\n".join(out))
