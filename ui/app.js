
function J(x,d){try{return JSON.parse(x)||d}catch(e){return d}}
if(!window.App)window.App=parent.__MR;var WEB=!!App.web;var L=App.get('lang')||'ar',NM=J(App.get('names')||App.oldNames(),{}),RT=J(App.routers(),[]),C=null,D=[],me='',tab='login',busy=false,err=null,loaded=false,sheet=null,F='all',Q='',SC=null,scb=false,fresh={},LB=J(App.get('best'),null);
function t(k){return T[L][k]}function $(i){return document.getElementById(i)}
function E(g,o){var e=document.createElement(g);for(var k in o||{})k==='html'?e.innerHTML=o[k]:k.indexOf('-')>0||k==='role'?e.setAttribute(k,o[k]):e[k]=o[k];for(var i=2;i<arguments.length;i++)arguments[i]!=null&&e.append(arguments[i]);return e}
function ib(k,c){return E('span',{className:'ib '+(c||''),html:I[k]})}function chev(){return E('span',{className:'go',html:I['chevron-right']})}
function bd(x,l){return E('bdi',l?{dir:'ltr',textContent:x}:{textContent:x})}
function item(ic,a,b,fn,o){o=o||{};return E('button',{className:'link',disabled:!!o.dis,onclick:fn},ib(ic,o.tone),E('span',{className:'txt'},E('b',{},bd(a)),b?E('small',{},b):null),E('span',{className:'v '+(o.vc||''),textContent:o.v||''}),chev())}
function btn(k,fn,alt){return E('button',{className:'btn'+(alt?' alt':''),textContent:t(k)||k,onclick:fn})}
function facts(a){var l=E('dl',{className:'list'});a.forEach(function(x){if(x[1])l.append(E('dt',{textContent:x[0]}),E('dd',{},bd(x[1],1)))});return l}
function shut(){sheet=null;if(PR===1&&!WA)PR=0;draw()}
function frame(title,kids){$('s').replaceChildren(E('div',{className:'shade',onclick:function(e){if(e.target===this&&!JB)shut()}},E('div',{className:'sheet',role:'dialog','aria-modal':'true','aria-label':title},E('div',{className:'sh'},E('b',{},bd(title)),E('button',{className:'x','aria-label':t('close'),html:I.x,hidden:!!JB,onclick:shut})),...kids)))}
function show(f){sheet=f;f()}
var MARK='<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="6"><path d="M28 50 54 30l26 20"/><path d="M38.400 60.400a22 22 0 0 1 31.200 0"/><path d="M45.500 67.500a12 12 0 0 1 17 0"/></g><circle cx="54" cy="77" r="4.500" stroke="none"/>';
function logo(){return '<svg viewBox="0 0 108 108" aria-hidden="true"><rect width="108" height="108" rx="26" fill="#17335c"/><g stroke="#fff" fill="#7fdcb9">'+MARK+'</g></svg>'}
function wave(){return E('span',{html:'<svg class="wv" viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="14" aria-hidden="true"><circle cx="100" cy="100" r="28"/><circle cx="100" cy="100" r="58"/><circle cx="100" cy="100" r="90"/></svg>',style:'position:static'})}
function toast(k){var e=E('div',{className:'toast',textContent:t(k)});$('ts').replaceChildren(e);setTimeout(function(){e.remove()},2200)}
var UT='';function clock(){var d=new Date(),h=d.getHours();return(h%12||12)+':'+('0'+d.getMinutes()).slice(-2)+' '+(L==='ar'?(h<12?'ص':'م'):(h<12?'AM':'PM'))}
function sech(k,fn){return E('div',{className:'sech'},E('h2',{textContent:t(k)}),fn?E('button',{className:'act',textContent:t('seeall'),onclick:fn}):null)}
function skel(n){return E('div',{className:'list','aria-hidden':'true'},...Array.from({length:n},function(_,i){return E('div',{className:'link'},E('span',{className:'ib'}),E('span',{className:'txt'},E('div',{className:'sk',style:'width:'+(55-i*7)+'%'}),E('div',{className:'sk',style:'width:30%;height:10px;margin-top:8px'})))}))}
// ---- routers
function R(){return RT.filter(function(x){return x.id===C})[0]}
function enter(id){App.put('out','');sheet=null;FM=null;C=id;App.put('last',id);D=[];loaded=false;err=null;tab='sum';busy=false;RS=0;refresh()}
// ---- router data
function refresh(user){if(user)UR=1;if(!C||JB)return;if(busy&&Date.now()-RS<3000)return;RS=Date.now();busy=true;draw();App.connect(C)}
var X={};
// The router lists a phone as connected for a while after it leaves, so each device is asked directly
var GONE={};function onAlive(ips,here){var ch=false;D.forEach(function(d){if(!d.act||mine(d)||ips.indexOf(d.ip)<0)return;var on=here;if(on)delete GONE[d.mac];else GONE[d.mac]=d.ip;if(d.on!==on){d.on=on;ch=true}});var a=document.activeElement;if(ch&&!sheet&&/^(sum|devs|acc)$/.test(tab)&&!(a&&a.tagName==='INPUT'&&a.type==='search'))draw()}
function nm(d){return NM[d.mac]||d.name.replace(/-Wireless$/i,'')||d.mac}
function icon(d){var x=(nm(d)+' '+d.name+' '+d.sys).toLowerCase();return /laptop|desktop|msft|لابتوب|كمبيوتر/.test(x)?'laptop':/tv|تليفزيون|شاشة/.test(x)?'tv':/phone|galaxy|android|oppo|redmi|موبايل|-a\d\d/.test(x)?'smartphone':'monitor-smartphone'}
var MYM='';function mine(d){return !!MYM&&d.mac===MYM}
function mySig(){var d=D.filter(mine)[0],v=App.signal?App.signal():0,r=d?parseInt(d.rssi,10):0;return d&&d.ip!==me&&r<0?r:v<0?v:r<0?r:0}
function findMe(){var w=X.log&&X.log.who,by=function(ip){return ip&&D.filter(function(d){return d.act&&d.ip===ip})[0]},a=by(me)||by(w),k=App.get('me_'+C);MYM=a?a.mac:D.some(function(d){return d.mac===k})?k:''}
function whoS(then){show(function(){frame(t('wme'),[E('p',{className:'hint',style:'margin-bottom:12px',textContent:t('wmep')}),E('div',{className:'list'},...D.filter(function(d){return d.on}).map(function(d){return item(icon(d),nm(d),bd(d.ip,1),function(){App.put('me_'+C,d.mac);findMe();sheet=null;draw();if(then)then()})})),btn('no',shut,1)])})}
var JB=null,PR=0,PK2=[];
function flt(){return X.flt||{mode:'all',macs:[]}}
function has(d){return flt().macs.indexOf(d.mac.toUpperCase())>=0}
function stopped(d){var f=flt();if(wired(d))return false;return f.mode==='deny'?has(d):f.mode==='allow'?!has(d):false}
function wired(d){return !!d.via&&!/ssid|wlan|wi-?fi|radio/i.test(d.via)}
function can(d){return !WEB&&!mine(d)&&!wired(d)}
function ghosts(){return flt().mode==='deny'?flt().macs.filter(function(m){return !D.some(function(d){return d.mac.toUpperCase()===m})}).map(ghost):[]}
function ghost(m){return{mac:m,name:'',ip:'',on:false,sys:'',via:''}}
function noFlt(){show(function(){frame(t('nofl'),[E('p',{className:'hint',textContent:t('noflp')}),btn('refresh',function(){sheet=null;refresh()}),btn('blpg',function(){shut();App.openPage('wlan_access')},1),btn('ccopy2',function(){App.copy('filter read: '+(X.fe||'none')+' '+(X.dev?X.dev.n+' '+X.dev.sw:''));toast('copied')},1)])})}
function sw(on,lab,fn){return E('button',{className:'bk1'+(on?'':' al'),'aria-label':t(on?'blk':'alw')+' '+lab,textContent:t(on?'blk':'alw'),onclick:fn})}
function jobGo(name,args,done){JB={name:name,done:done};show(function(){frame(t('work'),[E('div',{className:'spin','aria-hidden':'true'}),E('p',{className:'hint',style:'text-align:center',role:'status',textContent:t('workp')})])});App.job(name,JSON.stringify(args))}
function onJob(r){var j=JB;JB=null;if(!j||j.name!==r.job)return;if(r.s==='ok'||r.s==='sent'){sheet=null;return j.done(r)}
 if(r.s==='unsure'&&j.name==='filter'){sheet=null;PR=0;toast('chk');return refresh()}
 var k='j_'+r.s;show(function(){frame(t(T[L][k]?k:'j_fail'),[r.s==='confirm'?btn('openr',function(){App.openRouter()}):btn('refresh',function(){sheet=null;refresh()}),r.d?btn('ccopy2',function(){App.copy(r.job+' '+r.s+' '+r.d);toast('copied')},1):null].filter(Boolean))});if(j.fail)j.fail(r)}
function setF(mode,macs,msg,then){jobGo('filter',{mode:mode,macs:macs},function(){X.flt={mode:mode,macs:mode==='all'?[]:macs};draw();toast(msg);if(then)then()})}
// ---- add a device: open to all, let it join, lock to the known ones
function pair(){if(PR===0&&flt().mode!=='allow'){PK2=[];PD=flt().mode==='deny'?flt().macs.slice():[];BASE=D.filter(function(d){return d.act}).map(mac);WA=false;PR=1;poll()}show(pairV)}
var BASE=[],PD=[],WA=false;
function lockNow(){var me1=D.filter(mine)[0],known=D.filter(function(d){return !d.via||/ssid/i.test(d.via)}).map(function(d){return d.mac.toUpperCase()});if(!me1)return whoS(lockNow);
 var l=BASE.concat(PK2,[me1.mac.toUpperCase()]).filter(function(m,i,a){return a.indexOf(m)===i&&known.indexOf(m)>=0}),add=PK2.slice();setF('allow',l,'dlock',function(){PR=0;var d=D.filter(function(x){return add.indexOf(x.mac.toUpperCase())>=0})[0];if(d)dev(d);else draw()})}
function poll(){setTimeout(function(){if(PR!==1)return;if(!JB&&sheet===pairV&&!busy)App.connect(C);poll()},6000)}
// ---- network name and password, restart, WPS
function wifiS(){show(function(){var n=E('input',{id:'wn',dir:'ltr',autocapitalize:'none',spellcheck:false,autocomplete:'off',maxLength:32,placeholder:X.ssid||''}),p=E('input',{id:'wp',dir:'ltr',autocapitalize:'none',spellcheck:false,autocomplete:'off',maxLength:63}),er=E('p',{className:'err',role:'alert',hidden:true});
 function bad(k){er.textContent=t(k);er.hidden=false}
 frame(t('wt'),[E('form',{noValidate:true,onsubmit:function(e){e.preventDefault();var a={ssid:n.value.trim(),pass:p.value};if(a.ssid===X.ssid)a.ssid='';if(!a.ssid&&!a.pass)return bad('wnone');if(!/^[ -~]*$/.test(a.ssid))return bad('wbadn');if(a.pass&&!/^[!-~]{8,63}$/.test(a.pass))return bad('wbad');wifiQ(a)}},E('label',{htmlFor:'wn',textContent:t('wn')}),n,E('p',{className:'hint',style:'font-size:14px;margin-top:4px',textContent:t('wk')}),E('label',{htmlFor:'wp',textContent:t('wp')}),p,E('p',{className:'hint',style:'font-size:14px;margin-top:4px',textContent:t('wk')}),er,E('button',{className:'btn',textContent:t('save')}))])})}
function wf(a){return facts([[t('wn'),a.ssid||X.ssid||t('wsame')],[t('pass'),a.pass||t('wsame')]])}
function wifiQ(a){show(function(){frame(t('wq'),[E('p',{className:'hint',style:'margin-bottom:12px',textContent:t('wqp')}),wf(a),E('button',{className:'btn bad',textContent:t('save'),onclick:function(){jobGo('wifi',a,function(){show(function(){frame(t('wok'),[E('p',{className:'hint',style:'margin-bottom:12px',textContent:t('wokp')}),wf(a),btn('owf',function(){App.open('wifi')}),btn('refresh',function(){sheet=null;refresh()},1)])})})}}),btn('no',shut,1)])})}
// ---- hours
function hm(x){var a=String(x).split(':'),h=+a[0];return(h%12||12)+(a[1]==='00'?'':':'+a[1])+' '+(L==='ar'?(h<12?'ص':'م'):(h<12?'AM':'PM'))}
function mName(m){var d=D.filter(function(d){return mac(d)===m})[0];return d?nm(d):NM[m]||m}
// ---- line
function names(l){return bd(l.map(nm).join('، '))}
// opening again brings back whoever was blocked before the lock
function dur(s){var d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return L==='en'?(d?d+' d ':'')+(h?h+' h ':'')+(d?'':m+' min'):(d?(d===1?'يوم':d===2?'يومين':d+(d<11?' أيام':' يوم'))+(h?' و':''):'')+(h?(h===1?'ساعة':h===2?'ساعتين':h+(h<11?' ساعات':' ساعة')):'')+(d?'':(h?' و':'')+m+' دقيقة')}
function durS(x){var d=Math.floor(x/86400),h=Math.floor(x/3600),m=Math.max(1,Math.floor(x/60));if(L==='en')return d?d+(d===1?' day':' days'):h?h+(h===1?' hour':' hours'):m+' min';var u=function(n,a,b,c,e){return n===1?a:n===2?b:n+' '+(n<11?c:e)};return d?u(d,'يوم','يومين','أيام','يوم'):h?u(h,'ساعة','ساعتين','ساعات','ساعة'):u(m,'دقيقة','دقيقتين','دقايق','دقيقة')}
function sigV(d){var r=parseInt(d.rssi,10);return mine(d)?mySig():r<0&&r>-120?r:0}
function sig(d){var v=sigV(d);return v<0&&d.on&&!wired(d)?comma()+t('sg')[v>=-62?2:v>=-74?1:0]:''}
function mb(k){return(k/1000).toFixed(1)}
function gb(b){return b>=1e9?(b/1e9).toFixed(1)+' GB':Math.round(b/1e6)+' MB'}
function qual(){var m=X.dsl.md;return m>=8?2:m>=5?1:0}
function clr(d){if(fresh[d.mac]){delete fresh[d.mac];App.put('new_'+C,JSON.stringify(fresh))}}
// Values are shown as the router gives them; only the ones with a standard meaning are put into words
// ---- best channel. Every other network counts by signal strength and by how much it overlaps 1, 6 or 11.
function toCh(f){return f===2484?14:f>=2412&&f<=2472?(f-2407)/5:0}
function analyse(r){var ns=r.nets.filter(function(n){return !n.own&&toCh(n.f)}).map(function(n){return[toCh(n.f),n.s]}),m=toCh(r.mine);
 function W(c){var l=0,k=0;ns.forEach(function(x){var o=Math.max(0,1-Math.abs(x[0]-c)/5);if(o){l+=o*Math.min(1,Math.max(.05,(x[1]+95)/50));if(o>.5)k++}});return{ch:c,load:l,n:k}}
 var a=[1,6,11].map(W),b=a.reduce(function(x,y){return y.load<x.load-1e-9?y:x}),cur=m?W(m):null;return{all:a,best:b,cur:cur,keep:!!cur&&(cur.ch===b.ch||cur.load-b.load<.3)}}
function lv(x){return t('lv')[x.load<.9?0:x.load<1.6?1:2]}
function cnt(n){return L==='en'?n+(n===1?' network':' networks'):n===0?'مفيش شبكات':n===1?'شبكة واحدة':n===2?'شبكتين':n+(n<11?' شبكات':' شبكة')}
// ---- speed test
// ---- pages
function head(title,x,bk){return E('div',{className:'head'},bk?E('button',{className:'bk','aria-label':t('back'),html:I['chevron-right'],onclick:function(){goBack()}}):null,E('h1',{},title),x)}
function rf(){return E('button',{'aria-label':t('refresh'),html:I['refresh-cw'],className:busy?'rfs':'','aria-busy':busy,onclick:refresh})}
// ---- moving between pages: main tabs, and pages opened on top of them
var SUB={form:1,acc:1,pick:1,dev:1,rname:1,moves:1,line:1,speed:1,chan:1,check:1,times:1},STK=[];
function go(x){return function(){sheet=null;if(SUB[x]){if(tab!==x)STK.push({t:tab,y:$('m').scrollTop})}else STK=[];if(x==='acc'&&tab!=='acc')AC=null;if(x==='pick')PKS=[];tab=x;$('m').scrollTop=0;draw();$('m').scrollTop=0}}
function goBack(){if(JB||RUN)return true;if(sheet){shut();return true}var p=STK.pop();if(p){tab=p.t;draw();$('m').scrollTop=p.y;return true}if(C&&tab!=='sum'&&tab!=='login'){go('sum')();return true}return false}
function comma(){return L==='en'?', ':'، '}
function ibtn(i,k,fn,c){return E('button',{className:'btn ic '+(c||''),onclick:fn},i?E('span',{html:I[i]}):null,typeof k==='string'&&T[L][k]?t(k):k)}
function h2r(x,a){return E('div',{className:'h2r'},typeof x==='string'?E('h2',{textContent:x}):x,a)}
function gap(){var k=[].slice.call(arguments).filter(Boolean),l=k[k.length-1];return E('div',{className:'gap'+(l&&l.className==='bot'?' fill':'')},...k)}
function load(n){return err?errBox():!loaded?skel(n||5):null}
// ---- router answers
var RS=0,UR=0,SAID='',WHY='';
function wake(){if(C&&tab!=='login'&&!JB&&!sheet&&!busy&&!RUN&&!SB&&PR!==1&&!SUB[tab]&&Date.now()-RS>60000)refresh()}
function onRouter(r){if(r.id!==C)return;if(r.s==='other'&&r.other&&RT.some(function(x){return x.id===r.other&&x.saved})){busy=false;toast('lg_auto');return enter(r.other)}if(r.s==='other')r.s='cert';SAID=r.said||'';WHY=r.why||'';if(r.s==='ok')X=r.x||{};busy=false;err=r.s==='ok'?null:r.s;
 if(r.s==='ok'){loaded=true;D=r.d;D.forEach(function(d){d.act=d.on;d.on=d.act&&GONE[d.mac]!==d.ip});me=r.me;findMe();autoName();FM=tab==='form'?FM:null;
  if(App.alive)App.alive(JSON.stringify(D.filter(function(d){return d.act&&d.ip&&!mine(d)}).map(function(d){return d.ip})));
  var k='seen_'+C,old=J(App.get(k),null),macs=D.map(function(d){return d.mac});fresh=old?J(App.get('new_'+C),{}):{};if(old)macs.forEach(function(m){if(old.indexOf(m)<0)fresh[m]=1});
  App.put('new_'+C,JSON.stringify(fresh));App.put(k,JSON.stringify((old||[]).concat(macs.filter(function(m){return !old||old.indexOf(m)<0}))))}
 if(UR&&!err)toast('upd2');UR=0;if(tab==='form')return;if(!sheet)draw();else if(sheet===pairV&&PR===1)pairV()}
// ---- home
function hero(cn){var x=X.dsl,up=!x||x.up,nd=function(i,l,ok){return E('span',{className:'nd'+(ok?'':' no')},E('span',{html:I[i]}),l)},wr=function(ok){return E('span',{className:'wr'+(ok?'':' no')})},lk=flt().mode==='allow',ok=loaded&&x&&up;
 var o=E('section',ok?{className:'hx',role:'button',tabIndex:0,onclick:go('line'),onkeydown:function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go('line')()}}}:{className:'hx'},E('span',{className:'t'+(up?'':' r')},E('i',{}),E('b',{textContent:!loaded?t('conw'):x?t(up?'net1':'net0'):t('conr')}),ok?chev():null));
 if(ok)o.append(E('span',{className:'big3'},...[[mb(x.d),t('down')+' Mbps'],[mb(x.u),t('up')+' Mbps'],[cn,t('devsn'),'m']].map(function(a){return E('span',{className:a[2]||''},E('b',{textContent:a[0]}),E('small',{textContent:a[1]}))})));
 if(loaded&&!up)o.append(E('p',{textContent:t('net0q')}),E('button',{className:'btn hb',textContent:t('rstb'),onclick:restS}));
 o.append(E('span',{className:'net'},nd('globe',t('nd1'),up),wr(up),nd('router',t('nd2'),true),wr(true),nd(lk?'lock':'monitor-smartphone',lk?t('lockd'):t('devsn'),true)));
 if(ok)o.append(E('span',{className:'fo'},E('span',{},t('lq')+': ',E('b',{textContent:t('lq'+qual())})),X.dev&&X.dev.t?E('span',{},t('nd2')+t('from2'),E('b',{textContent:dur1(X.dev.t)})):null));return o}
// Days, or days and hours for the first week: short enough for one line
function dur1(s){var d=Math.floor(s/86400),h=Math.floor(s%86400/3600);if(!d||d>6||!h)return durS(s);return L==='en'?d+'d '+h+'h':durS(d*86400)+' و'+(h<11&&h>2?h+' ساعات':durS(h*3600).replace(/ /g,' '))}
function tile(i,k,v,fn,good){return E('button',{className:'tl',disabled:!loaded,onclick:fn},E('span',{className:'tt'},ib(i),chev()),E('b',{textContent:t(k)}),v?E('small',{className:good?'good':''},v):null)}
function whoV(){var f=flt();return f.mode==='allow'?T[L].okl(f.macs.length):f.mode==='deny'?t('denn')+': '+f.macs.length:t('alled')}
function chanV(){var x=scRes();return X.ch?[t('chl')+X.ch+(x&&x.cur?comma()+lv(x.cur):''),!!(x&&x.cur&&x.cur.load<.9)]:[t('chl0'),false]}
function lastSp(){var z=J(App.get('lastsp_'+C),null);return z&&z.d?z.d:''}
function tiles(){var c=chanV(),z=lastSp(),a=flt().mode==='allow';return E('div',{className:'tls'},tile(a?'lock':'lock-open','ti1',a?whoV():flt().mode==='deny'?whoV():t('tiv1'),acc,a),tile('key-round','q_pw',X.ssid?bd(X.ssid):t('wk2'),wifiS),tile('gauge','q_sp',z?E('span',{},t('spl'),bd(z+' Mbps',1)):t('spn0'),go('speed')),tile('radio','bc',c[0],go('chan'),c[1]),tile('activity','c3',t('c3s'),go('check')),tile('rotate-ccw','q_rs','',restS))}
function acc(){X.flt?go('acc')():noFlt()}
// ---- devices
function dsub(d){var s=stopped(d);return s?t(flt().mode==='allow'?'blocked':'stopd'):mine(d)?t('me')+sig(d):wired(d)&&d.on?t('cable'):t(d.on?'on':d.act?'quiet':'off')+sig(d)}
function dtxt(d,sub,cls){return E('span',{className:'txt'},E('b',{},bd(nm(d)),fresh[d.mac]?E('span',{className:'tag',textContent:t('tag')}):null),sub?E('small',{className:cls||'',textContent:sub}):null)}
function row(d){var s=stopped(d);return E('div',{className:'row'},E('button',{className:'info',onclick:function(){dev(d)}},E('span',{html:I[icon(d)]}),dtxt(d,dsub(d),s?'stop':'')),can(d)?sw(!s,nm(d),function(){askStop(d)}):null)}
function split(){var q=Q.trim().toLowerCase(),a=D.concat(ghosts()).filter(function(d){return(nm(d)+' '+d.name+' '+d.ip+' '+d.mac).toLowerCase().indexOf(q)>=0}).sort(function(x,y){return mine(y)-mine(x)||(fresh[y.mac]?1:0)-(fresh[x.mac]?1:0)}),bl=a.filter(function(d){return stopped(d)&&(flt().mode==='deny'||d.on)}),on=a.filter(function(d){return d.on&&bl.indexOf(d)<0});return{bl:bl,on:on,off:a.filter(function(d){return on.indexOf(d)<0&&bl.indexOf(d)<0}),q:q}}
var OLD=false;
function results(){var a=split(),o=E('div',{className:'gap'}),lst=function(l){return E('div',{className:'list'},...l.map(row))};
 if(a.on.length)o.append(h2r(t('conl')+' ('+a.on.length+')',X.flt&&a.on.filter(can).length>1?E('button',{className:'act',textContent:t('pickd'),onclick:go('pick')}):null),lst(a.on));
 if(a.bl.length)o.append(h2r(t('bll')+' ('+a.bl.length+')'),lst(a.bl));
 if(a.off.length)o.append(a.q?lst(a.off):E('details',{open:OLD,ontoggle:function(){OLD=this.open}},E('summary',{},E('span',{textContent:t('oldl')+' ('+a.off.length+')',style:'flex:1'}),E('span',{className:'dn',html:I['chevron-down']})),lst(a.off)));
 if(!a.on.length&&!a.bl.length&&!a.off.length)o.append(E('p',{className:'nt',textContent:t('empty')}));return o}
function devsP(){var res=E('div',{},results());return[head(t('devs'),rf()),load(6)||gap(X.flt?E('div',{className:'list'},item(flt().mode==='allow'?'lock':'lock-open',t('ti1'),whoV(),acc)):null,ibtn('plus','conn3',function(){X.flt?pair():noFlt()}),D.length<9?null:E('input',{className:'find',type:'search',value:Q,placeholder:t('search'),'aria-label':t('search'),oninput:function(){Q=this.value;res.replaceChildren(results())}}),res)]}
// ---- block several at once
var PKS=[];
function tick(on,cls){return E('span',{className:'cx '+(cls||''),html:I.check})}
function pickP(){var l=D.filter(function(d){return d.on&&!wired(d)&&!stopped(d)}).sort(function(a,b){return mine(b)-mine(a)}),n=PKS.length;
 return[head(t('pickh'),null,1),load()||gap(E('div',{className:'list'},...l.map(function(d){var m=mac(d),me1=mine(d),on=PKS.indexOf(m)>=0;return E('button',{className:'link',role:'checkbox','aria-checked':String(on),disabled:me1,onclick:function(){on?PKS.splice(PKS.indexOf(m),1):PKS.push(m);draw()}},ib(icon(d)),dtxt(d,me1?t('me'):t('on')),me1?null:tick(on,'bd'))})),
  E('div',{className:'bot'},E('p',{textContent:t('once')}),E('div',{className:'yn'},E('button',{className:'btn bad ic',disabled:!n,onclick:pickGo},E('span',{html:I.ban}),t('blk')+' ('+n+')'),btn('cancel',function(){goBack()},1))))]}
function pickGo(){if(!MYM)return whoS(function(){PKS=PKS.filter(function(m){return m!==MYM.toUpperCase()});draw()});var l=PKS.slice(),x=blockMany(l);show(function(){frame(t('denq'),[E('p',{},names(l.map(ghost))),x.lost.length?E('p',{className:'wn'},t(x.mode==='allow'?'alost':'lost'),names(x.lost)):null,E('p',{className:'hint',style:'margin-top:12px;font-size:15px',textContent:t('blip')}),E('button',{className:'btn bad',textContent:t('stopb'),onclick:function(){setF(x.mode,x.macs,'dstop',function(){goBack()})}}),btn('no',shut,1)].filter(Boolean))})}
// The router only accepts devices it still lists; whoever would silently drop out is returned in "lost"
function known(m){return D.some(function(d){return mac(d)===m&&!wired(d)})}
function blockMany(l){var f=flt(),a=f.mode==='allow'?f.macs.filter(function(m){return l.indexOf(m)<0}):(f.mode==='deny'?f.macs:[]).concat(l.filter(function(m){return f.macs.indexOf(m)<0||f.mode!=='deny'}));return{mode:f.mode==='allow'?'allow':'deny',macs:a.filter(known),lost:a.filter(function(m){return !known(m)}).map(ghost)}}
function askStop(d){if(!X.flt)return noFlt();var s=stopped(d);if(!MYM&&!s)return whoS(function(){if(!mine(d))askStop(d)});
 var f=flt(),m=mac(d),x=s?(f.mode==='allow'?{mode:'allow',a:f.macs.concat([m])}:{mode:'deny',a:f.macs.filter(function(y){return y!==m})}):null;x=x?{mode:x.mode,macs:x.a.filter(known),lost:x.a.filter(function(y){return !known(y)&&y!==m}).map(ghost)}:blockMany([m]);if(!x.macs.length)x.mode='all';
 show(function(){frame(t(s?'goq':'stq')+nm(d)+(L==='ar'?'؟':'?'),[E('p',{className:'hint',textContent:t('blip')}),x.lost.length?E('p',{className:'wn'},t(f.mode==='allow'?'alost':'lost'),names(x.lost)):null,E('button',{className:'btn'+(s?'':' bad'),textContent:t(s?'gob':'stopb'),onclick:function(){clr(d);setF(x.mode,x.macs,s?'dgo':'dstop')}}),btn('no',shut,1)].filter(Boolean))})}
// ---- one device
var DV='',DN=null,RN='';
function dev(d){sheet=null;if(DV!==d.mac)DN=null;DV=d.mac;go('dev')()}
function theDev(){return D.filter(function(d){return d.mac===DV})[0]||ghost(DV)}
function saveNm(m,v){if(v)NM[m]=v;else delete NM[m];App.put('names',JSON.stringify(NM))}
function kv(a){return E('dl',{className:'list inf'},...a.filter(function(x){return x&&x[1]}).map(function(x){return x[3]?E('button',{onclick:x[3]},E('dt',{textContent:x[0]}),E('dd',{},bd(x[1],1),chev())):E('div',{},E('dt',{textContent:x[0]}),E('dd',{className:x[2]||''},x[4]?bd(x[1],1):null,...(x[4]?[]:[].concat(x[1]))))}))}
function devP(){var d=theDev(),real=D.indexOf(d)>=0,s=stopped(d),w=wired(d),ru=(X.rules||[]).filter(function(x){return x.on&&x.macs.indexOf(mac(d))>=0})[0],i=E('input',{value:DN===null?nm(d):DN,maxLength:30,'aria-label':t('name'),oninput:function(){DN=this.value}});
 if(!loaded)return[head(bd(nm(d)),null,1),load()];
 var b=[can(d)&&X.flt?ibtn(s?'check':'ban',s?'alwit':'blkit',function(){askStop(d)},'alt'+(s?'':' no')):null,X.rules&&!mine(d)&&real?ibtn('clock','hours',function(){timeS(d)},'alt'):null].filter(Boolean),sn=real&&!w?since(d):null;
 return[head(bd(nm(d)),null,1),gap(E('div',{className:'dt',style:'padding:0 4px'},E('span',{className:'bi',html:I[icon(d)]}),E('span',{},E('b',{className:s?'stop':d.on?'good':'',textContent:s?t(flt().mode==='allow'?'blocked':'stopd'):t(d.on?'nowon':'lefto')}),E('small',{textContent:!real?t('nout'):!d.on&&d.act?t('quiet'):t(w?'dc':'dw')+(d.on?sig(d):'')}))),
  h2r(t('name')),E('form',{className:'fr',onsubmit:function(e){e.preventDefault();saveNm(d.mac,i.value.trim());DN=null;clr(d);i.blur();draw();toast('saved')}},i,E('button',{className:'btn alt',textContent:t('save')})),
  b.length?E('div',{className:'yn',style:b.length<2?'grid-template-columns:1fr':''},...b):null,
  h2r(t('dconn')),kv([[t('dst'),s?t(flt().mode==='allow'?'blocked':'stopd'):t('tdal'),s?'stop':'good'],sn,!w&&real&&d.on?(sig(d)?[t('sgp'),[sig(d).slice(2)+' ',E('span',{style:'font-weight:400;color:var(--mute)'},'(',bd(sigV(d)+' dBm',1),')')]]:0):0,d.rate&&d.on?[t('lrate'),/^\d+$/.test(d.rate)?d.rate+' Mbps':d.rate,'',0,1]:0,X.rules&&!mine(d)&&real?[t('hours'),ru?ruleT(ru):t('dall')]:0]),
  h2r(t('ddata')),kv([real&&!WEB?[t('rnt'),d.name.replace(/-Wireless$/i,'')||d.host||d.mac,'',function(){RN=rcur(d);go('rname')()}]:0,['IP',d.ip,'',0,1],['MAC',d.mac,'',0,1],d.src?['IP address type',d.src,'',0,1]:0]))]}
// ---- name on the router. The rules are the ones its page really applied when tried
function rcur(d){return d.name.replace(/-Wireless$/i,'')}
function rnOk(v,d){return[!!v&&/^[A-Za-z0-9_-]+$/.test(v.replace(/\s/g,'')),!/\s/.test(v)&&!!v,!!v&&!D.some(function(x){return x!==d&&(x.name.toLowerCase()===v.toLowerCase()||x.host.toLowerCase()===v.toLowerCase())}),!!v&&v.length<=64]}
function rnameP(){var d=theDev(),i=E('input',{id:'rnv',dir:'ltr',style:'text-align:left',value:RN,maxLength:64,autocapitalize:'none',autocomplete:'off',spellcheck:false,'aria-describedby':'rnl'}),l=E('div',{id:'rnl',className:'list lst2'}),b=E('button',{className:'btn',textContent:t('rnb'),onclick:function(){jobGo('rename',{hid:d.hid,mac:mac(d),name:RN},function(){d.name=RN;clr(d);goBack();toast('rnok')})}});
 function chk(){var o=rnOk(RN,d);l.replaceChildren(...o.map(function(k,n){return E('div',{className:'rl'+(k?'':' no')},E('span',{html:I[k?'check':'x']}),E('span',{textContent:t('rn'+(n+1))}))}));b.disabled=o.indexOf(false)>=0||RN===rcur(d)}
 i.oninput=function(){RN=this.value;chk()};chk();
 return[head(t('rnt'),null,1),gap(E('div',{},E('label',{htmlFor:'rnv',style:'margin-top:0',textContent:t('rnt')}),i),h2r(t('rnr')),l,b,E('p',{className:'nt',textContent:t('rnn')}))]}
// ---- who connected and left: only what the router still remembers
function when(s,k){var a=String(s).split(' '),n=new Date(),z=function(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)},y=new Date(n-864e5);return(a[0]===z(n)?(k?'':t('today')):a[0]===z(y)?t('yest'):a[0].slice(5).split('-').reverse().join('/')+' ')+hm(a[1].slice(0,5))}
function since(d){var g=X.log;if(!g||!g.from)return 0;var e=g.ev.filter(function(x){return x.mac===mac(d)})[0];if(d.on)return e?(e.on?[t('since'),when(e.t)]:0):[t('since'),t('bef')+when(g.from,1)];return e?(e.on?0:[t('leftw'),when(e.t)]):[t('leftw'),t('befl')+when(g.from,1)]}
function movesP(){var g=X.log;return[head(t('mvs'),rf(),1),load()||(!g||!g.from?E('p',{className:'nt',textContent:t('mvx')}):gap(E('div',{style:'padding:0 4px'},E('b',{style:'font-size:18px;font-weight:500;display:block',textContent:T[L].mvf(when(g.from,1))}),E('small',{style:'font-size:14px;color:var(--sec)',textContent:t('mvn')})),
 g.ev.length?E('div',{className:'list'},...g.ev.map(function(e){var d=D.filter(function(x){return mac(x)===e.mac})[0],r=d||{mac:e.mac,name:e.n,ip:'',sys:'',via:'',on:false},nw=!!(d&&fresh[d.mac]&&e.on);return E('div',{className:'row'},E('button',{className:'info',disabled:!d,onclick:function(){dev(d)}},E('span',{html:I[icon(r)]}),E('span',{className:'txt'},E('b',{},bd(nm(r))),E('small',{className:nw?'new':e.on?'on':'',textContent:t(nw?'mvnew':e.on?'mv1':'mv0')}))),E('span',{className:'tm',textContent:when(e.t,1)}))})):E('p',{className:'nt',textContent:t('mve')})))]}
// ---- who can join. Choices stay here until saved, also while a device page is open
var AC=null;
function mac(d){return d.mac.toUpperCase()}
function pre(){var a=flt().mode==='allow';return D.filter(function(d){return !wired(d)&&(mine(d)||(a?has(d):!stopped(d)&&!fresh[d.mac]&&(d.on||!!NM[d.mac])))}).map(mac)}
function accI(){AC={m:flt().mode,a:pre(),d:flt().mode==='deny'?flt().macs.slice():[]}}
function accL(){return AC.m==='all'?[]:AC.m==='allow'?AC.a.concat(MYM&&AC.a.indexOf(MYM.toUpperCase())<0?[MYM.toUpperCase()]:[]).filter(known):AC.d.filter(function(m){return known(m)&&m!==MYM.toUpperCase()})}
function accP(){if(!loaded||err||!X.flt)return[head(t('ti1'),rf(),1),load()||E('p',{className:'nt',textContent:t('nofl')})];if(!AC)accI();
 var w=D.filter(function(d){return !wired(d)}).concat(AC.m==='deny'?AC.d.filter(function(m){return !D.some(function(d){return mac(d)===m})}).map(ghost):[]).sort(function(x,y){return mine(y)-mine(x)||(fresh[y.mac]?1:0)-(fresh[x.mac]?1:0)}),K=AC.m==='deny'?'d':'a',l=accL(),f=flt(),
  ask=AC.m!=='all'&&!MYM,same=AC.m===f.mode&&(AC.m==='all'||l.length===f.macs.length&&l.every(function(m){return f.macs.indexOf(m)>=0})),bad=AC.m==='deny'&&!l.length;
 function L1(a){return E('div',{className:'list'},...a.map(function(d){var m=mac(d),me1=mine(d),on=AC.m==='allow'?me1||AC.a.indexOf(m)>=0:!me1&&AC.d.indexOf(m)>=0;return E('div',{className:'ar'},E('button',{className:'bx',role:'checkbox','aria-checked':String(on),'aria-label':nm(d),disabled:me1,onclick:function(){var x=AC[K],i=x.indexOf(m);i<0?x.push(m):x.splice(i,1);draw()}},me1&&AC.m==='deny'?E('span',{style:'color:#7b8494;font-size:20px',textContent:'–'}):tick(on,me1?'me':AC.m==='deny'?'bd':'')),
   E('button',{className:'nm1',onclick:function(){dev(d)}},dtxt(d,me1?t(AC.m==='deny'?'menod':'menow'):d.on?t('on'):''),chev()))}))}
 var on=w.filter(function(d){return d.on}),off=w.filter(function(d){return !d.on}),all=AC.m==='all',n=l.length;
 return[head(t('ti1'),null,1),gap(E('div',{className:'list',role:'radiogroup','aria-label':t('ti1')},...[['all','lock-open'],['allow','lock'],['deny','ban']].map(function(x){return E('button',{className:'rd',role:'radio','aria-checked':String(AC.m===x[0]),onclick:function(){AC.m=x[0];draw()}},E('i',{}),E('span',{},E('b',{textContent:t('m_'+x[0])}),E('small',{textContent:t('m_'+x[0]+'s')})),icn(x[1]))})),
  all?null:h2r(t(AC.m==='deny'?'denn':'alln')+' ('+n+')',AC.m==='allow'?E('button',{className:'act',textContent:t('ckall'),onclick:function(){AC.a=D.filter(function(d){return !wired(d)}).map(mac);draw()}}):null),
  all||!on.length?null:L1(on),all||!off.length?null:h2r(t('offnow')),all||!off.length?null:L1(off),
  AC.m==='allow'?ibtn('plus','conn3',pair,'alt'):null,
  X.wps===undefined?null:h2r(t('wpsh')),X.wps===undefined?null:E('div',{className:'list'},E('button',{className:'link',role:'switch','aria-checked':String(X.wps),onclick:wpsT},ib('shield'),E('span',{className:'txt'},E('b',{textContent:t('wpst')}),E('small',{className:X.wps?'stop':'',textContent:t(X.wps?'wps1':'wps0')})),E('span',{className:'tg'},E('i',{})))),
  E('div',{className:'bot'},E('p',{textContent:t('blip')}),E('button',{className:'btn'+(AC.m==='deny'?' bad':''),disabled:same||bad,textContent:t('save'),onclick:function(){ask?whoS(accS):accS()}})))]}
function icn(n){var e=E('span',{html:I[n]});return e.firstChild}
function accS(){var m=AC.m,l=accL(),f=flt(),lost=f.mode!=='all'&&f.mode===m?f.macs.filter(function(x){return !D.some(function(d){return mac(d)===x})&&(m==='allow'||AC.d.indexOf(x)>=0)}).map(ghost):[],was=m==='all'&&f.mode==='deny'?f.macs.map(ghost):[];
 show(function(){frame(t(m==='all'?'allq':m==='allow'?'alq':'denq'),[m==='all'?E('p',{className:'hint',textContent:t('allqp')}):E('p',{},names(l.map(ghost))),was.length?E('p',{className:'wn'},t('allqb'),names(was)):null,lost.length?E('p',{className:'wn'},t(m==='allow'?'alost':'lost'),names(lost)):null,m==='all'?null:E('p',{className:'hint',style:'margin-top:12px;font-size:15px',textContent:t('blip')}),m==='allow'?E('p',{className:'hint',style:'margin-top:8px;font-size:15px',textContent:t('almac')}):null,
  E('button',{className:'btn'+(m==='deny'?' bad':''),textContent:t(m==='all'?'m_all':m==='allow'?'nclose':'stopb'),onclick:function(){setF(m,l,m==='all'?'dopen':m==='allow'?'dlock':'dstop',function(){AC=null;draw()})}}),btn('no',shut,1)].filter(Boolean))})}
function wpsT(){var on=!X.wps,f=function(){jobGo('wps',{on:on},function(){X.wps=on;draw();toast('wpsok')})};show(function(){frame(t('wpsh'),[E('p',{className:'hint',textContent:t('wpsp')}),btn(on?'wpson':'wpsoff',f,on),btn('no',shut,1)])})}
// ---- add a device
function pairV(){if(PR===0){var st=function(n,a,b){return E('div',{className:'line'},E('span',{className:'ib',style:'flex:none;font-weight:600;color:var(--brand)',textContent:n}),E('span',{},t(a),E('small',{textContent:t(b)})))};
  return frame(t('nt'),[E('div',{className:'list'},st(1,'n1','n1p'),st(2,'n2','n2p'),st(3,'n3','n3p')),E('p',{className:'hint',style:'margin:12px 4px 0;font-size:15px',textContent:t('blip')}),btn('nstart',function(){var was=flt().mode;PK2=[];PD=was==='deny'?flt().macs.slice():[];BASE=was==='allow'?flt().macs.slice():D.filter(function(d){return !fresh[d.mac]&&!stopped(d)}).map(mac);WA=was==='allow';var go1=function(){PR=1;show(pairV);poll()};WA?setF('all',[],'dopen',go1):go1()})])}
 var a=D.filter(function(d){return d.on&&!wired(d)&&BASE.indexOf(mac(d))<0&&PD.indexOf(mac(d))<0&&!mine(d)});
 frame(t('nt'),[E('div',{className:'list pad',role:'status'},E('div',{style:'display:flex;gap:12px;align-items:center'},ib('lock-open','w'),E('b',{style:'font-weight:500',textContent:t(WA?'nwait':'nopw')}))),E('h2',{textContent:t(a.length?'nfound':'nlook')}),
  a.length?E('div',{className:'list'},...a.map(function(d){var m=mac(d);return E('label',{className:'chk'},E('input',{type:'checkbox',checked:PK2.indexOf(m)>=0,onchange:function(){var i=PK2.indexOf(m);i<0?PK2.push(m):PK2.splice(i,1)}}),E('span',{className:'txt'},bd(nm(d)),E('small',{},bd(d.ip,1))))})):E('div',{className:'spin','aria-hidden':'true'}),
  E('p',{className:'hint',style:'margin:12px 4px 0;font-size:14px',textContent:t(WA?'nwarn':'nopn')}),WA?btn('nclose',lockNow):btn('jok',function(){PR=0;PK2.forEach(function(m){D.forEach(function(d){if(mac(d)===m)clr(d)})});shut()}),WA?btn('nkeep',function(){PR=0;shut()},1):btn('ngo',toList,1)].filter(Boolean))}
function toList(){PR=0;sheet=null;var a=pre();acc();accI();AC.m='allow';AC.a=a.concat(PK2).filter(function(m,i,l){return l.indexOf(m)===i});draw()}
// ---- schedules
function ruleT(r){return(r.days?r.days.map(function(d){return T[L].dn[d]}).join(comma())+': ':'')+(r.f?hm(r.f)+' - '+hm(r.t):t('twk'))}
function timesP(){return[head(t('tm'),rf(),1),load(3)||gap(E('p',{className:'nt',style:'font-size:15px',textContent:t(X.rules&&X.rules.length?'tmh':'tme')}),
 X.rules&&X.rules.length?E('div',{className:'list'},...X.rules.map(function(x){return E('div',{className:'row'},E('div',{className:'info'},E('span',{html:I.clock}),E('span',{className:'txt'},E('b',{},bd(x.macs.map(mName).join(comma())||x.n)),E('small',{textContent:(x.days?'':t('alld')+': ')+ruleT(x)}))),E('button',{className:'bk1','aria-label':t('del'),textContent:t('del'),onclick:function(){show(function(){frame(t('tdq'),[E('p',{className:'hint',textContent:t('tdp')}),E('button',{className:'btn bad',textContent:t('del'),onclick:function(){jobGo('timedel',{id:x.id},function(){X.rules=X.rules.filter(function(y){return y!==x});draw();toast('tdk');refresh()})}}),btn('no',shut,1)])})}}))})):null,btn('tmn',function(){timeS()}))]}
function timeS(d0){var days=[0,1,2,3,4,5,6];show(function(){var o=D.filter(function(d){return !mine(d)}).sort(function(a,b){return b.on-a.on}),s=E('select',{id:'td'},...o.map(function(d){return E('option',{value:mac(d),textContent:nm(d),selected:d===d0})})),a=E('input',{type:'time',id:'tf',value:'08:00',required:true}),b=E('input',{type:'time',id:'tt',value:'23:00',required:true}),er=E('p',{className:'err',role:'alert',hidden:true}),bad=function(k){er.textContent=t(k);er.hidden=false};
 frame(t('tmn'),[E('form',{noValidate:true,onsubmit:function(e){e.preventDefault();if(!days.length)return bad('tnod');if(!a.value||!b.value||a.value>=b.value)return bad('tbad');jobGo('timeadd',{mac:s.value,from:a.value,to:b.value,days:days.length===7?null:days.slice().sort()},function(){sheet=null;tab==='times'||tab==='dev'||go('times')();draw();toast('tok');refresh()})}},E('label',{htmlFor:'td',textContent:t('tdev')}),s,
  E('div',{style:'font-weight:500;margin:16px 0 6px',textContent:t('tdays')}),E('div',{className:'wd'},...[6,0,1,2,3,4,5].map(function(n){return E('button',{type:'button','aria-pressed':String(days.indexOf(n)>=0),textContent:T[L].dn[n],onclick:function(){var i=days.indexOf(n);i<0?days.push(n):days.splice(i,1);this.setAttribute('aria-pressed',String(i<0))}})})),
  E('div',{style:'display:grid;grid-template-columns:1fr 1fr;gap:12px'},E('div',{},E('label',{htmlFor:'tf',textContent:t('tf')}),a),E('div',{},E('label',{htmlFor:'tt',textContent:t('tto')}),b)),E('p',{className:'hint',style:'font-size:14px;margin-top:8px',textContent:t('tmh')}),er,E('button',{className:'btn',textContent:t('save')}))])})}
// ---- line
var OP={};
function qc(q){return['r','a','g'][q]}
function lineP(){var d=X.dsl,h=head(t('spd'),rf(),1);if(!loaded||err||!d)return[h,load()||E('p',{className:'nt',textContent:t('j_fail')})];var q=qual(),v=X.dev||{},w=X.wl||{},e=X.eth,
 lab=function(k,en){return E('span',{},t(k),E('span',{className:'en',textContent:en}))},K=function(a){return a.filter(function(x){return x[2]!==undefined&&x[2]!==null&&x[2]!==''}).map(function(x){return E('div',{className:'kv'},lab(x[0],x[1]),E('b',{className:x[3]||''},x[4]?String(x[2]):bd(String(x[2]),1)))})},
 K3=function(a){a=a.filter(function(x){return x[2]!==undefined&&x[2]!=='' });return a.length?[E('div',{className:'kv3 hd'},E('span'),E('span',{textContent:t('down')}),E('span',{textContent:t('up')}))].concat(a.map(function(x){return E('div',{className:'kv3'},lab(x[0],x[1]),E('b',{},bd(String(x[2]),1)),E('b',{},bd(String(x[3]),1)))})):[]},
 fold=function(k,en,rows){return rows.length?E('details',{className:'fd',open:!!OP[k],ontoggle:function(){OP[k]=this.open}},E('summary',{},lab(k,en),E('span',{className:'dn',html:I['chevron-down']})),...rows):null},
 sp=function(i,k,x,m){return E('div',{},E('small',{},E('span',{html:I[i]}),t(k)),E('div',{className:'n',dir:'ltr'},E('b',{textContent:mb(x)}),E('i',{textContent:'Mbps'})),E('span',{className:'br'},E('i',{style:'width:'+Math.min(100,m?x/m*100:0)+'%'})),m?E('em',{textContent:t('mxs')+mb(m)}):null)},
 num=function(k,en,a,b,s,c){return E('div',{className:'lr'},E('div',{className:'a'},E('span',{},E('b',{textContent:t(k)}),E('small',{textContent:en,dir:'ltr'})),s?E('em',{className:c,textContent:s}):null),E('div',{className:'c'},...[['down',a],['up',b]].map(function(x){return E('span',{},t(x[0]),E('b',{dir:'ltr'},String(x[1]),E('small',{textContent:' dB'})))})),E('p',{textContent:t(k+'p')}))},
 qn=[t('lwk'),t('lmd'),t('lgd')],cl=['stop','mid','good'][q],pos=Math.max(2,Math.min(98,d.md/15*100));
 return[h,gap(d.up?null:E('div',{className:'list pad'},E('b',{className:'warn',textContent:t('net0')}),E('p',{textContent:t('net0q')})),E('div',{className:'list pad'},E('div',{className:'sps'},sp('arrow-down','down',d.d,d.dm),sp('arrow-up','up',d.u,d.um))),
  h2r(t('lq')),E('div',{className:'list pad'},E('b',{className:cl==='stop'?'warn':cl,style:'font-size:20px;font-weight:600',textContent:t('lq'+q)}),E('p',{style:'font-size:15px',textContent:T[L].lqs[q]}),E('div',{className:'mt'},E('div',{},...[[5,'#d98b5f'],[3,'#e6c36a'],[7,'#5fb598']].map(function(x){return E('i',{style:'flex:'+x[0]+';background:'+x[1]})})),E('span',{style:'inset-inline-start:calc('+pos+'% - 7px)'})),E('div',{className:'ml'},...[[5,'lwk'],[3,'lmd'],[7,'lgd']].map(function(x){return E('span',{style:'flex:'+x[0],textContent:t(x[1])})}))),
  h2r(E('div',{},E('h2',{textContent:t('lnum')}),E('small',{textContent:t('lnums')}))),E('div',{className:'list pad'},num('stab','Noise safety coefficient',d.md,d.mu,qn[q],cl==='stop'?'warn':cl),num('atn','Line attenuation',d.ad,d.au)),
  fold('f1','DSL Information',K3([['mxr','Maximum rate',mb(d.dm),mb(d.um)],['pwr','Output power',d.pd,d.pu],['ilv','Interleave depth',d.id,d.iu]]).concat(K([['lst','DSL synchronization status',t(d.up?'up1':'up0'),d.up?'good':'warn',1],['lcs','Connection status',d.st],['lty','Line standard',d.m],['lct','Channel type',d.ct],['lup','DSL up time',d.up&&d.t?dur(d.t):'','',1]]))),
  fold('f2','System Information',K([['mdl','Product type',v.n],['did','Device ID',v.id],['hwv','Hardware version',v.hw],['swv','Software version',v.sw],['rup1','System up time',v.t?dur(v.t):'','',1]])),
  fold('f3','WLAN Information',K([['ssd','SSID',X.ssid],['wfo','ON/OFF',w.on===undefined?'':t(w.on?'won':'woff'),w.on?'good':'',1],['wfm','MAC address',w.mac],['sec','Security mode',w.sec],['chn','Channel',X.ch?X.ch+(X.auto?t('cha'):''):'','',1],['trp','Transmit power',w.pw?w.pw+'%':''],['reg','Region',w.reg==='EG'&&L==='ar'?'مصر':w.reg==='EG'?'Egypt':w.reg]])),
  fold('f4','Ethernet Information',K([['est','Status',e===undefined?'':t(e?'eplug':'enop'),'',1]])),
  h2r(t('repc')),E('div',{className:'yn'},ibtn('share-2','shr',function(){App.share(report())}),ibtn('copy','cpy',function(){App.copy(report());toast('copied')},'alt')))]}
function report(){var d=X.dsl,v=X.dev||{};return(v.n?v.n+' / '+v.sw+'\n':'')+(d.m||'DSL')+' line rate (down/up): '+d.d+' / '+d.u+' kbps\nMaximum rate: '+d.dm+' / '+d.um+' kbps\nNoise margin: '+d.md+' / '+d.mu+' dB\nAttenuation: '+d.ad+' / '+d.au+' dB\n'+(d.pd!==undefined?'Output power: '+d.pd+' / '+d.pu+' dBm\n':'')+'Status: '+(d.up?'Up':'Down')+'\nLine up: '+Math.floor(d.t/3600)+' h '+Math.floor(d.t%3600/60)+' min'}
// ---- speed test page with the last ten results
var ST=null,SB=0,SL=null;
function hist(){return J(App.get('sph_'+C),[])}
function onSpeed(r){if(r.s==='run'){SL=r;if(tab==='speed'&&!sheet)draw();return}SB=0;SL=null;ST=r;if(r.s==='ok'&&C){App.put('lastsp_'+C,JSON.stringify({d:r.d}));App.put('sph_'+C,JSON.stringify([{t:Date.now(),d:r.d,u:r.u,p:r.p}].concat(hist()).slice(0,10)))}if(!sheet)draw()}
function ago(ms){var d=new Date(ms),z=function(x){return new Date(x.getFullYear(),x.getMonth(),x.getDate())},n=Math.round((z(new Date())-z(d))/864e5),h=('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);return(n===0?t('today'):n===1?t('yest'):n<7?T[L].dn[d.getDay()]+' ':d.getDate()+'/'+(d.getMonth()+1)+' ')+hm(h)}
function speedP(){var H=hist(),z=ST&&ST.s==='ok'?ST:H[0],ln=X.dsl&&X.dsl.up?X.dsl.d/1000:0,mx=Math.max.apply(0,[ln||1].concat(H.map(function(x){return +x.d}))),b=E('div',{className:'list pad'});
 if(SB)b.append(E('div',{role:'status',style:'text-align:center'},SL&&SL.ph==='down'&&SL.d?E('b',{style:'display:block;font-size:44px;font-weight:600;line-height:1.3',dir:'ltr',textContent:SL.d}):E('div',{className:'spin'}),E('small',{style:'font-size:15px;color:var(--sec)',textContent:(SL&&SL.d&&SL.ph==='down'?'Mbps - ':'')+t(SL&&SL.ph==='up'?'spup':'spdn')})));
 else if(ST&&ST.s==='err')b.append(E('p',{className:'wn',role:'alert',style:'margin:0',textContent:t('spe')}));
 else if(z)b.append(...[E('div',{className:'rz'},...[['down',z.d,'Mbps'],['up',z.u,'Mbps'],['ping',z.p,'ms']].map(function(x){return E('div',{},E('b',{textContent:x[1]||'–'}),E('small',{},t(x[0])+' ',bd(x[2],1)))})),ln?E('p',{style:'font-size:15px;margin-top:12px'},t('sp1'),bd(ln.toFixed(1)+' Mbps',1),t('sp2'),bd(z.d,1),t(+z.d>=ln*.7?'sp3':'sp4')):null,ST&&!ST.u?E('p',{style:'font-size:14px;margin-top:8px',textContent:t('spu0')}):null].filter(Boolean));
 else b.append(E('p',{textContent:t('spst')}));
 var run=function(n){return function(){SB=n;ST=null;SL=null;draw();App.speed(n)}},x=E('div',{className:'yn'},ibtn('gauge','spfast',run(10)),ibtn('','spacc',run(50),'alt'));[].forEach.call(x.children,function(e){e.disabled=!!SB});
 return[head(t('q_sp'),null,1),gap(b,x,E('p',{className:'nt w',textContent:t('spq2')}),H.length?h2r(t('sph')):null,H.length?E('div',{className:'list lst2'},...H.map(function(h){var lo=ln&&+h.d<ln*.7;return E('div',{className:'cb2'},E('div',{},E('span',{style:'font-weight:400;color:var(--sec)',textContent:ago(h.t)}),E('span',{className:lo?'r':'',style:'font-weight:500'},bd(h.d+' Mbps',1))),E('span',{className:'br'},E('i',{className:lo?'r':'',style:'width:'+Math.max(3,h.d/mx*100)+'%'})))})):null,ST&&ST.s==='err'&&ST.why&&!SB?btn('ccopy2',function(){App.copy('speed '+ST.why);toast('copied')},1):null)]}
// ---- channels: the router itself lists the networks around it
var RUN=false;
function scSave(r){App.put('scan_'+C,JSON.stringify({t:Date.now(),nets:r.nets}));if(r.ch)X.ch=r.ch}
function scan0(){return J(App.get('scan_'+C),null)}
function scRes(){var s=scan0();if(!s||!s.nets||!s.nets.length)return null;var r=analyse({nets:s.nets,mine:X.ch?2407+5*X.ch:0});r.t=s.t;r.n=s.nets.length;return r}
function rscan(then){return function(){jobGo('scan',{},function(r){scSave(r);draw();if(typeof then==='function')then(r)})}}
function chP(){var x=scRes(),h=head(t('bc'),null,1);if(!loaded||err)return[h,load(3)];
 if(!x)return[h,gap(E('div',{className:'hx'},E('div',{className:'cg'},E('div',{},E('span',{textContent:t('chy')}),E('em',{textContent:t('chst')})),E('strong',{textContent:X.ch||'–'}))),ibtn('refresh-cw','scnow',rscan()),btn('pk1',function(){pickCh(X.ch||1)},1),E('p',{className:'nt',textContent:t('wfp')}))];
 var c=x.cur||x.best,l=c.load<.9?0:c.load<1.6?1:2,a=x.all.slice();if(x.cur&&!a.some(function(y){return y.ch===x.cur.ch}))a.push(x.cur);a.sort(function(p,q){return p.ch-q.ch});var mx=Math.max.apply(0,a.map(function(y){return y.load}))||1;
 return[h,gap(E('div',{className:'hx'},E('div',{className:'cg'},E('div',{},E('span',{textContent:t('chy')}),E('b',{textContent:T[L].chg[l]}),E('em',{className:x.keep?'':'r',textContent:x.keep?t('chk1'):t('chsw')+x.best.ch})),E('strong',{textContent:c.ch})),x.keep?null:E('button',{className:'btn hb',textContent:t('cto')+x.best.ch,onclick:function(){askCh(x.best.ch)}})),
  h2r(E('div',{},E('h2',{textContent:t('crd')}),E('small',{textContent:t('crds')}))),E('div',{className:'list lst2'},...a.map(function(y){var q=y.load<.9?2:y.load<1.6?1:0;return E('div',{className:'cb2'},E('div',{},E('span',{},t('ch')+y.ch,x.cur&&x.cur.ch===y.ch?E('span',{className:'tag y',textContent:t('yours')}):null),E('span',{className:qc(q),textContent:lv(y)+comma()+cnt(y.n)})),E('span',{className:'br'},E('i',{className:qc(q),style:'width:'+Math.max(4,y.load/mx*92)+'%'})))})),
  E('p',{className:'nt',textContent:T[L].lsc(ago(x.t),x.n)}),ibtn('refresh-cw','again',rscan()),btn('pk1',function(){pickCh(X.ch||x.best.ch)},1),E('p',{className:'nt',textContent:t('wfp')}))]}
function askCh(c){show(function(){frame(t('cq')+c+(L==='ar'?'؟':'?'),[E('p',{className:'hint',textContent:t('cqp')}),btn('cgo',function(){jobGo('channel',{ch:c},function(){X.ch=c;X.auto=false;draw();toast('saved')})}),btn('no',shut,1)])})}
function pickCh(c){show(function(){frame(t('pk1'),[E('select',{id:'pc','aria-label':t('pk1'),onchange:function(){c=+this.value}},...[1,2,3,4,5,6,7,8,9,10,11,12,13].map(function(n){return E('option',{value:n,textContent:t('ch')+n,selected:n===c})})),btn('cgo',function(){askCh(c)}),btn('no',shut,1)])})}
// ---- why is it slow: reads what the router knows, then scans the channel
var CK=null;
function checkP(){var h=head(t('c3'),null,1);if(!loaded||err)return[h,load(4)];
 if(!CK)return[h,gap(E('div',{className:'list pad'},E('p',{textContent:t('ckp')})),btn('cks',ckRun),E('p',{className:'nt',textContent:t('wfp')}))];
 var d=X.dsl,q=d?qual():2,x=scRes(),on=D.filter(function(y){return y.on}).length,s=mySig(),sg=s<0?(s>=-62?2:s>=-74?1:0):-1,up=X.dev&&X.dev.t||0,chBad=!!(x&&CK.ch&&x.cur&&!x.keep&&x.cur.load>=.9),
  st=function(k,a,b){return E('div',{className:'st2'+(k===1?'':k===0?' no':' q')},E('span',{html:I[k===1?'check':k===0?'triangle-alert':'circle-help']}),E('span',{},E('b',{textContent:t(a)}),E('small',{},b)))},
  why=d&&!d.up?['r_line',t('r_linep'),'rstb',restS]:d&&q===0?['r_weak',t('r_weakp'),'spd',go('line')]:sg===0?['r_sig',t('r_sigp')]:chBad?['r_ch',T[L].r_chp(x.best.ch),t('cto')+x.best.ch,function(){askCh(x.best.ch)}]:on>15?['r_dev',t('r_devp'),'devs',go('devs')]:up>14*86400?['r_up',t('r_upp'),'q_rs',restS]:null;
 return[h,gap(E('div',{className:'list pad'},why?E('span',{style:'font-size:15px;color:var(--sec)',textContent:t('ckw')}):null,E('b',{className:why?'warn':'good',style:'display:block;font-size:22px;font-weight:600;line-height:1.45',textContent:t(why?why[0]:'ck0')}),E('p',{style:'font-size:15px',textContent:why?why[1]:t('ck0p')}),why?why[2]?E('button',{className:'btn',style:'margin-top:14px',textContent:t(why[2])||why[2],onclick:why[3]}):null:E('button',{className:'btn',style:'margin-top:14px',textContent:t('q_sp'),onclick:go('speed')})),
  h2r(t('ckd')),E('div',{className:'list lst2'},d?st(d.up&&q>0?1:0,'s_line',d.up?T[L].s_gline(q,'\u2066'+mb(d.d)+' Mbps\u2069'):t('net0')):null,x&&CK.ch&&x.cur?st(chBad?0:1,'s_ch',T[L].s_chv(x.cur.ch,cnt(x.cur.n),lv(x.cur))):st(2,'s_ch',t('s_noc')),sg<0?st(2,'s_sig',t('s_nos')):st(sg?1:0,'s_sig',T[L].s_sigv[sg]),st(on>15?0:1,'s_dev',T[L].s_devv(T[L].ndv(on))),up?st(up>14*86400?0:1,'s_rt',t('upt')+dur1(up)):null),ibtn('refresh-cw','ckag',ckRun,'alt'))]}
function ckRun(){jobGo('scan',{},function(r){scSave(r);CK={ch:true};draw()});JB.fail=function(){CK={ch:false}}}
// ---- restart, settings, page frame
function restS(){show(function(){frame(t('rsq'),[E('p',{className:'hint',textContent:t('rsp')}),E('button',{className:'btn bad',textContent:t('rsg'),onclick:function(){jobGo('restart',{},function(){show(function(){frame(t('rsk'),[E('p',{className:'hint',textContent:t('rskp')}),btn('refresh',function(){sheet=null;refresh()})])})})}}),btn('no',shut,1)])})}
// Signing out closes the router's session and stops the automatic sign-in. The username and password stay saved
function out(){if(JB)return;var x=R();App.put('out',x.id);App.signOut();C=null;D=[];X={};loaded=false;busy=false;err=null;STK=[];sheet=null;FM=null;tab='login';$('m').scrollTop=0;draw()}
function outR(){var i=App.get('out');return i?RT.filter(function(x){return x.id===i})[0]:null}
function setP(){var c=chanV(),z=lastSp(),a=flt().mode==='allow';return[head(t('set')),gap(
 h2r(t('gN')),E('div',{className:'list'},item('key-round',t('wt'),X.ssid||'',wifiS),item(a?'lock':'lock-open',t('ti1'),X.flt?whoV():'',acc),item('history',t('mvs'),t('mvss'),go('moves')),X.wps===undefined?null:item('shield',t('wpsh'),t(X.wps?'wps1':'wps0'),wpsT)),
 h2r(t('gI')),E('div',{className:'list'},X.dsl?item('activity',t('spd'),t('lq'+qual()),go('line')):null,item('gauge',t('q_sp'),z?E('span',{},t('spl'),bd(z+' Mbps',1)):t('spn0'),go('speed')),item('radio',t('bc'),c[0],go('chan')),X.rules?item('clock',t('tm'),X.rules.length?T[L].tmv(X.rules.length):t('tmss'),go('times')):null),
 h2r(t('gR')),E('div',{className:'list'},item('rotate-ccw',t('q_rs'),X.dev&&X.dev.t?t('upt')+dur1(X.dev.t):'',restS),item('router',t('rtsv'),RT.map(function(r){return rn(r)}).join(comma()),rtS),item('scroll-text',t('shp'),t('shps'),function(){App.openRouter()})),
 h2r(t('app')),E('div',{className:'list'},item('languages',t('langL'),L==='ar'?'عربي':'English',lang),item('log-out',t('lo'),bd(rn(R())),out)),E('div',{className:'about'},E('div',{textContent:t('appn')}),E('div',{textContent:t('ver')})))]}
function sumP(){var cn=D.filter(function(d){return d.on}).length,nw=D.filter(function(d){return fresh[d.mac]&&d.on&&!stopped(d)&&!mine(d)}),v=[E('div',{className:'head'},E('h1',{},E('button',{className:'rsw','aria-label':t('swr'),onclick:swSheet},bd(rn(R())),E('span',{html:I['chevron-down']}))),rf())];
 if(err)return v.concat([errBox()]);var on=D.filter(function(d){return d.on}).sort(function(a,b){return mine(b)-mine(a)||(fresh[b.mac]?1:0)-(fresh[a.mac]?1:0)});
 return v.concat([gap(...nw.slice(0,2).map(function(d){return E('div',{className:'list pad ask'},E('div',{style:'display:flex;gap:14px;align-items:center'},ib('bell','w'),E('div',{},E('b',{textContent:t('newq')}),E('small',{},bd(nm(d))))),E('div',{className:'yn'},btn('yes2',function(){clr(d);dev(d)}),can(d)?E('button',{className:'btn alt no',textContent:t('nob'),onclick:function(){askStop(d)}}):null))}),
  PR===1&&WA?E('div',{className:'list'},item('lock-open',t('nopen'),t('nopenp'),pair,{tone:'w'})):null,hero(cn),tiles(),h2r(t('nowl')),
  !loaded?skel(3):on.length?E('div',{className:'list'},...on.slice(0,3).map(row),on.length>3?E('button',{className:'more',onclick:go('devs')},T[L].morel(on.length-3),chev()):null):E('p',{className:'nt',textContent:t('empty')}))])}
// ---- signing in. The names shown are the saved ones; a router without a name takes its network name
function rn(x){return x.name||x.ip}
function choose(x){x.saved?enter(x.id):form(x,true)}
function rcard(x,st,sub,fn){return E('button',{className:'rcd'+(st?' on':''),disabled:!fn,onclick:fn},E('span',{className:'ri',html:I.router}),E('span',{className:'txt'},E('b',{},bd(rn(x))),E('small',{textContent:sub})),st===1?E('span',{className:'spin sm','aria-hidden':'true'}):fn?chev():null)}
function others(){return RT.filter(function(x){return x.id!==C}).map(function(x){return rcard(x,0,t(x.saved?'lg_sv':'lg_ns'),function(){choose(x)})})}
function newR(){return E('button',{className:'act ctr',onclick:function(){form()}},E('span',{html:I.plus}),t('radd'))}
function lgH(a,b){return E('div',{className:'bt'},E('span',{html:logo()}),E('b',{textContent:a}),b?E('small',{},b):null)}
function lgP(k){return E('div',{className:'boot gap'},...k.filter(Boolean))}
function loginP(){if(!RT.length)return formP();var z=outR();
 if(z){if(!FM||FM.id!==z.id)FM={id:z.id,n:z.name,ip:z.ip,u:z.user,p:'',k:z.saved,saved:z.saved,kept:z.saved};var o=RT.filter(function(x){return x!==z}).map(function(x){return rcard(x,0,t(x.saved?'lg_sv':'lg_ns'),function(){choose(x)})});
  return[lgP([lgH(rn(z),t('lg_newp')),formB(false),...(o.length?[h2r(t('lg_oth')),...o]:[]),newR(),E('button',{className:'act ctr mu',textContent:t('lang'),onclick:lang})])]}
 return[lgP([lgH(t('appn'),t('lg_ch')),...RT.map(function(x){return rcard(x,0,t(x.saved?'lg_sv':'lg_ns'),function(){choose(x)})}),newR(),E('button',{className:'act ctr mu',textContent:t('lang'),onclick:lang})])]}
// Shown from the moment a router is opened until its data has arrived, or until the reason it failed is known
function why(){return err==='login'&&/another|already|logged ?in|in use|other user|else/i.test(SAID)?'inuse':err}
function bootP(){var x=R(),o=others(),w=why(),again=function(){refresh()};
 if(!err)return[lgP([lgH(t('appn'),t(o.length?'lg_ch':'lg_in')),rcard(x,1,t('lg_now')),...o,newR(),E('p',{className:'nt c',role:'status',textContent:t(o.length?'lg_last':'btw')})])];
 var more=o.length?[h2r(t('lg_oth')),...o]:[];
 if(w==='login'){if(!FM||FM.id!==x.id)FM={id:x.id,n:x.name,ip:x.ip,u:x.user,p:'',k:x.saved||undefined===x.saved,bad:1};return[lgP([lgH(t('lg_bad'),E('span',{},t('lg_badp'),bd(rn(x)))),formB(true),SAID?E('p',{className:'nt c'},t('said'),bd(SAID)):null,...more,WHY?E('button',{className:'act ctr mu',textContent:t('ccopy2'),onclick:function(){App.copy('signin '+err+' | '+WHY+' | '+SAID);toast('copied')}}):null])]}
 if(w==='inuse')return[lgP([lgH(t('lg_use'),t('lg_usep')),ibtn('refresh-cw','retry',again),E('p',{className:'nt c',textContent:t('lg_useh')}),...more])];
 if(w==='cert')return[lgP([lgH(t('cert'),t('lg_cert')),...o,btn('mine',function(){App.forgetPin(C);refresh()},1),E('p',{className:'nt c',textContent:t('certp')})])];
 if(w==='model')return[lgP([lgH(t('lg_mod'),t('lg_modp')),btn('openp',function(){App.openRouter()}),btn('retry',again,1),...more])];
 return[lgP([lgH(t('lg_off'),t('lg_offp')),ibtn('wifi','lg_wf',function(){App.open('wifi')}),ibtn('refresh-cw','retry',again,'alt'),E('div',{className:'list pad'},E('b',{style:'font-weight:500',textContent:t('lg_chk')}),...[1,2,3].map(function(n){return E('p',{textContent:t('lg_c'+n)})})),...more])]}
// One form for a new router, a changed one and a refused password
var FM=null;
function form(x,ask){FM={id:x?x.id:'',n:x?x.name:'',ip:x?x.ip:'192.168.1.1',u:x?x.user:'',p:'',k:!x||x.saved||!!ask,edit:!!x&&!ask,ask:!!ask,saved:!!x&&x.saved,more:!!x&&!ask};sheet=null;go('form')()}
function fld(i,k,id,o,end){return E('label',{className:'fl'},E('span',{html:I[i]}),E('span',{className:'fb'},E('small',{textContent:t(k)}),E('input',Object.assign({id:id,autocomplete:'off',autocapitalize:'none',spellcheck:false},o))),end)}
function formB(retry){var f=FM,er=E('p',{className:'err c',role:'alert',hidden:!f.e,textContent:f.e?t(f.e):''}),eye=E('button',{type:'button',className:'act',textContent:t('show'),onclick:function(){var i=$('fp'),h=i.type==='password';i.type=h?'text':'password';eye.textContent=t(h?'hide':'show')}});eye.hidden=!!f.kept&&!f.p;
 return E('form',{className:'gap',noValidate:true,onsubmit:function(e){e.preventDefault();var ip=f.ip.trim();if(!ip||!f.u.trim()||!f.p&&!f.kept&&!(f.edit&&(f.saved||!f.k))){f.e='fill';return draw()}
   var id=App.save(f.id,f.n.trim(),ip,f.u.trim(),f.p,f.k);if(!id){f.e='badip';f.more=true;return draw()}RT=J(App.routers(),[]);var ed=f.edit;FM=null;if(ed){goBack();toast('saved')}else enter(id)}},
  E('div',{className:'fg'+(retry?' bad':'')},fld('user','user','fu',{dir:'ltr',value:f.u,oninput:function(){f.u=this.value}}),fld('key-round','pass','fp',{dir:'ltr',type:'password',value:f.p,placeholder:f.kept?'••••••••':f.edit&&f.saved?t('pwk'):'',className:f.kept?'kp':'',oninput:function(){f.p=this.value;eye.hidden=!!f.kept&&!f.p}},eye)),
  retry&&!f.e?E('p',{className:'nt w',style:'display:flex;gap:8px;align-items:center'},E('span',{html:I['triangle-alert'],style:'display:block'}),t('lg_chkp')):null,er,
  E('button',{type:'button',className:'rem',role:'switch','aria-checked':String(!!f.k),onclick:function(){f.k=!f.k;draw()}},E('span',{},E('b',{textContent:t('lg_rem')}),E('small',{textContent:t('lg_remp')})),E('span',{className:'tg'},E('i',{}))),
  E('button',{className:'btn',textContent:t(f.edit?'save':'enter')}),
  E('p',{className:'nt c',textContent:t(retry?'lg_st':'lg_stk')}),
  retry?null:E('button',{type:'button',className:'act ctr','aria-expanded':String(!!f.more),onclick:function(){f.more=!f.more;draw()}},t('lg_more'),E('span',{className:'dn'+(f.more?' up':''),html:I['chevron-down']})),
  retry||!f.more?null:E('div',{className:'fg'},fld('pencil','lg_nm','fn',{value:f.n,maxLength:30,placeholder:t('lg_nmp'),oninput:function(){f.n=this.value}}),fld('router','lg_ad','fa',{dir:'ltr',inputMode:'decimal',value:f.ip,oninput:function(){f.ip=this.value}})))}
function formP(){if(!FM)FM={id:'',n:'',ip:'192.168.1.1',u:'',p:'',k:true};var f=FM,first=tab==='login';return[first?null:head('',null,1),E('div',{className:'boot gap'+(first?'':' top')},lgH(f.edit?t('redit'):f.ask?rn({name:f.n,ip:f.ip}):t('lg_new'),t('lg_newp')),formB(false),f.edit?E('button',{className:'act ctr',style:'color:var(--stop)',textContent:t('rdel'),onclick:function(){delQ(f)}}):null,first?E('button',{className:'act ctr mu',textContent:t('lang'),onclick:lang}):null)]}
function delQ(f){show(function(){frame(t('lg_dq'),[E('p',{className:'hint',textContent:t('lg_dp')}),E('button',{className:'btn bad',textContent:t('del'),onclick:function(){App.remove(f.id);RT=J(App.routers(),[]);sheet=null;FM=null;if(C===f.id){C=null;STK=[];tab='login';draw()}else goBack()}}),btn('no',shut,1)])})}
function autoName(){var x=R();if(!x||x.name||!X.ssid)return;var n=X.ssid,k=2;while(RT.some(function(y){return y.name===n}))n=X.ssid+' '+k++;App.save(x.id,n,x.ip,x.user,'',!!x.saved);RT=J(App.routers(),[])}
function addRow(){return E('button',{className:'link',onclick:function(){form()}},ib('plus'),E('span',{className:'txt'},E('b',{textContent:t('radd')})))}
function rrow(x,fn,cur){return item('router',rn(x),E('span',{},bd(x.ip),' · '+t(x.saved?'sv':'nsv')),fn,{v:cur?t('cur'):'',vc:'good'})}
function swSheet(){show(function(){frame(t('swr'),[E('div',{className:'list'},...RT.map(function(x){return rrow(x,function(){x.id===C?shut():choose(x)},x.id===C)}),addRow())])})}
function rtS(){show(function(){frame(t('rtsv'),[E('div',{className:'list'},...RT.map(function(x){return rrow(x,function(){form(x)},x.id===C)}),addRow())])})}
// A refresh that failed while the app was already open
function errBox(){var w=why();return E('div',{className:'list pad',role:'alert'},E('b',{style:'display:block;font-weight:600;font-size:18px',textContent:t({login:'lg_bad',inuse:'lg_use',offline:'lg_off',model:'lg_mod'}[w]||w)}),E('p',{textContent:t({login:'lg_st',inuse:'lg_useh',offline:'lg_offp',model:'lg_modp'}[w]||w+'p')}),w==='cert'?btn('mine',function(){App.forgetPin(C);refresh()}):btn('retry',refresh),w==='login'?btn('redit',function(){form(R())},1):null,RT.length>1?btn('swr',swSheet,1):null,WHY?btn('ccopy2',function(){App.copy('signin '+err+' | '+WHY+' | '+SAID);toast('copied')},1):null)}
var PAGES={login:loginP,form:formP,sum:sumP,devs:devsP,set:setP,acc:accP,pick:pickP,dev:devP,rname:rnameP,moves:movesP,line:lineP,speed:speedP,chan:chP,check:checkP,times:timesP};
function draw(){var m=$('m'),n=$('n'),top=m.scrollTop;document.documentElement.lang=L;document.documentElement.dir=L==='ar'?'rtl':'ltr';if(!SUB[tab])STK=[];var bt=!!C&&!loaded&&tab!=='login'&&tab!=='form',v=bt?bootP():PAGES[tab]();
 if(draw.t!==tab){m.className='pg';draw.t=tab}else m.className='';m.replaceChildren(...v.filter(Boolean));m.scrollTop=top;n.hidden=!C||bt||tab==='login'||!!SUB[tab];
 n.replaceChildren(...[['sum','house'],['devs','monitor-smartphone'],['set','settings']].map(function(x){var b=E('button',{onclick:go(x[0])},E('span',{html:I[x[1]]}),t(x[0]));if(x[0]===tab)b.setAttribute('aria-current','page');return b}));
 if(sheet)sheet();else $('s').replaceChildren()}

// ---- pull down to refresh
(function(){var m=$('m'),p=$('pt'),y0=null,d=0,x0=0;
 function end(go){y0=null;p.style.transition='transform .2s,opacity .2s';p.style.transform='';p.style.opacity=0;if(go)refresh(1);d=0}
 m.addEventListener('touchstart',function(e){y0=C&&tab!=='login'&&!/^(rname|pick|acc|chan|speed|check)$/.test(tab)&&!sheet&&m.scrollTop<=0&&e.touches.length===1?e.touches[0].clientY:null;x0=e.touches[0].clientX;d=0},{passive:true});
 m.addEventListener('touchmove',function(e){if(y0===null)return;var t1=e.touches[0],dy=t1.clientY-y0;if(d===0&&(dy<0||Math.abs(t1.clientX-x0)>Math.abs(dy))){if(Math.abs(dy)+Math.abs(t1.clientX-x0)>8)y0=null;return}if(m.scrollTop>0){return end(false)}
  d=Math.max(0,dy);if(d>8&&e.cancelable)e.preventDefault();var k=Math.min(d*.5,72);p.style.transition='none';p.style.opacity=Math.min(1,k/40);p.style.transform='translateY('+k+'px) rotate('+k*4+'deg)';p.className=k>=50?'on':''},{passive:false});
 m.addEventListener('touchend',function(){if(y0!==null)end(d*.5>=50)});m.addEventListener('touchcancel',function(){if(y0!==null)end(false)})})();
function lang(){L=L==='ar'?'en':'ar';App.put('lang',L);draw()}
$('pt').innerHTML=I['refresh-cw'];var l0=outR()?null:RT.filter(function(x){return x.id===App.get('last')&&x.saved})[0]||(RT.length===1&&RT[0].saved?RT[0]:null);l0?enter(l0.id):draw();
