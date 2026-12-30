// Builds ios/out/MyRouter.scriptable (opened once on the iPhone), and my-router.js with iphone.json, which installed copies fetch by themselves
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const version = /versionName="([^"]+)"/.exec(rd('AndroidManifest.xml'))[1];
const build = +process.env.BUILD_NUMBER || 1, updates = process.env.UPDATES === undefined ? 'https://github.com/ziadelamaryy/my-router/releases/latest/download/' : process.env.UPDATES;
const safe = (s) => JSON.stringify(s).replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--');
const shim = rd('ios/shim.js').replace('"__ROUTER__"', () => safe(rd('assets/router.js').replace(/^\s*\/\/.*\n/gm, '')));
const css = `<style>
#rbox{position:fixed;inset:0;overflow:hidden;opacity:0;pointer-events:none;z-index:-1}
#rbox iframe{width:1200px;height:1600px;border:0;background:#fff}
#rback{display:none}
.man #rback{display:block;position:fixed;top:0;left:0;width:100vw;padding:0;text-align:center;height:52px;z-index:101;border:0;background:#17335c;color:#fff;font:500 16px "Plex",sans-serif}
.man #rbox{inset:52px auto 0 0;width:100vw;overflow:auto;opacity:1;pointer-events:auto;z-index:100;background:#fff}
</style>`;
const page = rd('assets/index.html')
  .replace("var VER='" + version + "'", "window.BUILD=" + build + ";var VER='" + version + "'")
  .replace('initial-scale=1"', 'initial-scale=1,maximum-scale=1"')
  .replace('</head>', () => css + '</head>')
  .replace('<main id="m">', () => '<div id="rbox" dir="ltr"></div><button id="rback" onclick="closeManual()">رجوع للتطبيق / Back to app</button><script>' + shim + '</script><main id="m">');
if (!page.includes('id="rbox"') || !page.includes('maximum-scale')) throw 'index.html changed';
const code = rd('ios/native.js').replace('"__VERSION__"', () => JSON.stringify(version)).replace('"__BUILD__"', build).replace('"__REPORT__"', process.env.REPORT ? 'true' : 'false').replace('__BUILDN__', build).replace('"__UPDATES__"', () => JSON.stringify(updates)).replace('"__PAGE__"', () => JSON.stringify(page).replace(/\u2028|\u2029/g, ''));
const out = path.join(__dirname, 'out'); fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'my-router.js'), code);
fs.writeFileSync(path.join(out, 'iphone.json'), JSON.stringify({ build: build, version: version, size: code.length }));
fs.writeFileSync(path.join(out, 'MyRouter.scriptable'), JSON.stringify({ always_run_in_app: true, icon: { color: 'deep-blue', glyph: 'wifi' }, name: 'My Router', script: code, share_sheet_inputs: [] }));
console.log('built', version, build, code.length);
