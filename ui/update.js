// ---- new versions. Android: a card on the home page, one permission the first time, then a tap. iPhone fetches its own and only says so
var UP=J(App.get('upi'),{}),US='new',UPP=0,UF=0,VV=VER.split(' ')[0],NEWS=/*NEWS*/{};
(function(){var o=App.get('ver');if(o!==VV){App.put('ver',VV);if(o)App.put('upnew',VV)}})();
function updI(){return App.updInfo?J(App.updInfo(),{}):{}}
function updN(){return !!App.updInfo&&UP.code>(updI().code||0)}
var IS='',IV='',IF=0,IC=0;
// iPhone: small fixes under the same version number arrive without a word
function iUpd(r){var f=IF;if(r.s==='load'||r.s==='ready'){IS=r.s;IV=r.v||'';if(f&&r.s==='ready')toast('up_r')}else{IS='';if(f)toast(r.s==='none'?'up_ok':'up_nx')}if(r.s!=='load')IF=0;if(!sheet&&/^(sum|set)$/.test(tab)&&loaded)draw()}
function iCard(){if(!IS||IV===VV)return null;return IS==='load'?updC('download','',E('span',{},t('up_g'),bd(IV)),t('up_gi'),null,null,E('span',{className:'spin sm','aria-hidden':'true'})):updC('check','g',E('span',{},t('up_r'),' ',bd(IV)),t('up_rp'))}
function updChk(f){if(!App.updCheck)return;if(App.ios){if(!f&&IC)return;IC=1;IF=f?1:0;return App.updCheck()}if(!f&&Date.now()-(+App.get('upt')||0)<432e5)return;UF=f?1:0;App.put('upt',String(Date.now()));App.updCheck()}
function updGo(){sheet=null;if(!updI().can){return show(updS)}App.put('upgo','');US='load';UPP=0;App.updGo(JSON.stringify(UP));if(tab!=='sum')go('sum')();else draw()}
// Back from the phone's settings, also when the phone closed the app meanwhile
function updBack(){if(App.get('upgo')&&updN()&&updI().can)updGo();else if(App.get('upgo')&&!sheet)App.put('upgo','')}
function onUpd(r){if(App.ios)return iUpd(r);
 if(r.s==='info'){UP={code:r.code,v:r.v,file:r.file,size:r.size,sha:r.sha,ar:r.ar,en:r.en};App.put('upi',JSON.stringify(UP));if(UF)toast(updN()?'up_yes':'up_ok');UF=0;US='new'}
 else if(r.s==='noinfo'){if(UF)toast('up_nx');UF=0;App.put('upt','');return}
 else if(r.s==='load'){US='load';UPP=r.p;var b=$('upb');if(b){b.firstChild.style.width=UPP+'%';b.nextSibling.textContent=UPP+'%';return}}
 else US=r.s;
 if(!sheet&&/^(sum|set)$/.test(tab)&&loaded)draw()}
function updC(ic,tone,a,b,x,k,end){return E('section',{className:'list pad upc',role:'status'},E('div',{className:'uh'},ib(ic,tone),E('span',{className:'txt'},E('b',{},a),b?E('small',{},b):null),x?E('button',{className:'x','aria-label':t('up_l'),html:I.x,onclick:x}):end||null),k)}
function updCard(){var n=UP[L]||'';
 if(App.get('upnew')===VV)return updC('check','g',E('span',{},t('up_d'),bd(VV)),NEWS[L],function(){App.put('upnew','');draw()});
 if(App.ios)return iCard();if(!updN())return null;
 if(US==='load')return updC('download','',E('span',{},t('up_g'),bd(UP.v)),t('up_gp'),null,E('div',{className:'ub'},E('span',{id:'upb',role:'progressbar','aria-valuenow':String(UPP)},E('i',{style:'width:'+UPP+'%'})),E('bdi',{dir:'ltr',textContent:UPP+'%'})));
 if(US==='inst')return updC('smartphone','',t('up_i'),t('up_ip'));
 if(US==='ask')return updC('smartphone','',t('up_a'),t('up_ap'),null,btn('up_ab',updGo,1));
 if(US==='err')return updC('triangle-alert','w',t('up_e'),t('up_ep'),function(){US='new';App.put('uphide',UP.v);draw()},ibtn('refresh-cw','retry',updGo,'alt'));
 if(App.get('uphide')===UP.v)return null;
 return updC('download','',E('span',{},t('up_n'),bd(UP.v)),n,function(){App.put('uphide',UP.v);draw()},btn('up_b',updGo))}
function updS(){var st=function(n,k){return E('div',{className:'ust'},E('span',{textContent:n}),E('p',{textContent:t(k)}))};
 frame(t('up_s'),[st(1,'up_s1'),st(2,'up_s2'),E('div',{className:'usw','aria-hidden':'true'},E('b',{textContent:t('up_sw')}),E('span',{className:'tg on'},E('i',{}))),st(3,'up_s3'),btn('up_so',function(){App.put('upgo','1');sheet=null;draw();App.updPerm()}),btn('up_l',shut,1)])}
function updRow(){if(App.ios)return item('download',t('up_t'),IS?E('span',{className:'nw'},t(IS==='load'?'up_g':'up_r'),' ',bd(IV)):E('span',{},t('up_c'),bd(VV)),function(){IS?IV===VV?toast('up_r'):go('sum')():updChk(1)});if(!App.updInfo)return null;var n=updN();return item('download',t('up_t'),n?E('span',{className:'nw'},t('up_n'),bd(UP.v)):E('span',{},t('up_c'),bd(VV)),function(){n?(App.put('uphide',''),US==='new'||US==='err'?updGo():go('sum')()):updChk(1)})}
