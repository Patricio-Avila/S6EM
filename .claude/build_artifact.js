// Genera la copia de planta_mhd.html que se publica como artifact de claude.ai.
// El artifact envuelve la página en su propio esqueleto (doctype, html, head, body, charset y viewport),
// así que aquí se quitan esas etiquetas y el idioma se fija con un script, porque se pierde <html lang="es">.
// Uso: node .claude/build_artifact.js   →   escribe .claude/artifact/planta_mhd.html
const fs = require('fs'), path = require('path');
const src = path.join(__dirname, '..', 'planta_mhd.html');
const out = path.join(__dirname, 'artifact', 'planta_mhd.html');
let s = fs.readFileSync(src, 'utf8').replace(/\r\n/g, '\n');
function quitar(re, que){ if(!re.test(s)) throw new Error('No encontré ' + que + ' en planta_mhd.html'); s = s.replace(re, ''); }
quitar(/^<!doctype html>\n/i, '<!doctype html>');
quitar(/^<html lang="es">\n/, '<html lang="es">');
quitar(/^<head>\n/, '<head>');
quitar(/^<meta charset="utf-8">\n/, '<meta charset>');
quitar(/^<meta name="viewport"[^>]*>\n/, '<meta name="viewport">');
quitar(/<\/head>\n<body>\n/, '</head> <body>');
quitar(/<\/body>\n<\/html>\n?$/, '</body> </html>');
if(!/<title>[^<]*<\/title>\n/.test(s)) throw new Error('No encontré <title>');
s = s.replace(/(<title>[^<]*<\/title>\n)/, "$1<script>document.documentElement.lang='es'</script>\n");
if(/<\/?(html|head|body)[\s>]/i.test(s) || /<!doctype/i.test(s)) throw new Error('Quedó una etiqueta del esqueleto');
const t = Buffer.byteLength(s.slice(0, s.indexOf('</title>')), 'utf8');
if(t > 8000) throw new Error('<title> quedó después de los primeros 8 KB');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, s);
console.log('OK ' + out + ' · ' + s.length + ' caracteres · <title> termina en el byte ' + t);
