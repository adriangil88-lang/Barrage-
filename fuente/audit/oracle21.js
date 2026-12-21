// ORÁCULO 21: requisito de energía («need») de las 71 losetas de contrato, leído por OCR de la IMAGEN de cada loseta del mod (número morado), independiente del texto/datos.
const r = require('child_process').spawnSync('python3', [__dirname + '/ctr_ocr.py'], { encoding: 'utf8', env: process.env, timeout: 300000 });
process.stdout.write(r.stdout || r.stderr);
