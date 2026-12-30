// ---- signing in. The names shown are the saved ones; a router without a name takes its network name
function rn(x){return x.name||x.ip}
function choose(x){x.saved?enter(x.id):form(x,true)}
function rcard(x,st,sub,fn){return E('button',{className:'rcd'+(st?' on':''),disabled:!fn,onclick:fn},E('span',{className:'ri',html:I.router}),E('span',{className:'txt'},E('b',{},bd(rn(x))),E('small',{textContent:sub})),st===1?E('span',{className:'spin sm','aria-hidden':'true'}):fn?chev():null)}
function others(){return RT.filter(function(x){return x.id!==C}).map(function(x){return rcard(x,0,t(x.saved?'lg_sv':'lg_ns'),function(){choose(x)})})}
function newR(){return E('button',{className:'act ctr',onclick:function(){form()}},E('span',{html:I.plus}),t('radd'))}
function lgH(a,b){return E('div',{className:'bt'},E('span',{html:logo()}),E('b',{textContent:a}),b?E('small',{},b):null)}
function lgP(k){return E('div',{className:'boot gap full'},...k.filter(Boolean),ver())}
function ver(){return E('div',{className:'about vr',textContent:t('ver')})}
function langB(){return E('button',{className:'act ctr mu lgb',textContent:t('lang'),onclick:lang})}
// Every saved router is an equal card with its own button. OE is the one whose details are open
var OE=null;
function openC(x){if(C){C=null;err=null;busy=false;tab='login'}OE=x.id;FM={id:x.id,n:x.name,ip:x.ip,u:x.user,p:'',k:true,saved:x.saved,kept:x.saved};draw()}
function closeC(){OE=null;FM=null;draw()}
function cardR(x,st){var ed=st==='bad'||OE===x.id,go1=st==='go',sub=st==='bad'?t('cd_bad'):ed?t(x.saved?'cd_ed':'cd_pw'):go1?t('lg_now'):x.saved?'':t('cd_ns');
 return E('section',{className:'cdr'+(st==='bad'?' bad':ed||go1?' on':''),'aria-label':rn(x)},E('div',{className:'ch'},E('span',{className:'ri',html:I.router}),E('span',{className:'txt'},E('b',{},bd(rn(x))),sub?E('small',{},sub):null),ed||go1?null:E('button',{className:'pen','aria-label':t('cd_ed')+' '+rn(x),html:I.pencil,onclick:function(){openC(x)}})),
  ed?formC(x,st==='bad'):go1?E('div',{className:'btn wait'},E('span',{className:'spin sm','aria-hidden':'true'}),t('lg_in')):E('button',{className:'btn'+(st==='alt'?' alt':''),textContent:t(st==='alt'?'cd_in':'enter'),onclick:function(){x.saved?enter(x.id):openC(x)}}))}
function cards(cur,st){return RT.map(function(x){return cardR(x,x.id===cur?st:cur&&st==='go'?'alt':'')})}
function loginP(){if(!RT.length)return formP();return[lgP([lgH(t('appn'),t(RT.length>1?'cd_ch':'cd_one')),...cards(),newR(),langB()])]}
// Shown from the moment a router is opened until its data has arrived, or until the reason it failed is known
function why(){return err==='login'&&/another|already|logged ?in|in use|other user|else/i.test(SAID)?'inuse':err}
function bootP(){var x=R(),o=others(),w=why(),again=function(){refresh()};
 if(!err)return[lgP([lgH(t('appn'),o.length?t('cd_ch'):''),...cards(C,'go'),newR(),langB()])];
 var more=o.length?[h2r(t('lg_oth')),...o]:[];
 if(w==='login'){if(!FM||FM.id!==x.id)FM={id:x.id,n:x.name,ip:x.ip,u:x.user,p:'',k:x.saved||undefined===x.saved,bad:1};return[lgP([lgH(t('appn'),o.length?t('cd_ch'):''),...cards(C,'bad'),SAID?E('p',{className:'nt c'},t('said'),bd(SAID)):null,newR(),WHY?E('button',{className:'act ctr mu',textContent:t('ccopy2'),onclick:function(){App.copy('signin '+err+' | '+WHY+' | '+SAID);toast('copied')}}):null,langB()])]}
 if(w==='inuse')return[lgP([lgH(t('lg_use'),t('lg_usep')),ibtn('refresh-cw','retry',again),E('p',{className:'nt c',textContent:t('lg_useh')}),...more])];
 if(w==='cert')return[lgP([lgH(t('cert'),t('lg_cert')),...o,btn('mine',function(){App.forgetPin(C);refresh()},1),E('p',{className:'nt c',textContent:t('certp')})])];
 if(w==='model')return[lgP([lgH(t('lg_mod'),t('lg_modp')),btn('openp',function(){App.openRouter()}),btn('retry',again,1),...more])];
 return[lgP([lgH(t('lg_off'),t('lg_offp')),ibtn('wifi','lg_wf',function(){App.open('wifi')}),ibtn('refresh-cw','retry',again,'alt'),E('div',{className:'list pad'},E('b',{style:'font-weight:500',textContent:t('lg_chk')}),...(App.ios?[1,2,3,4]:[1,2,3]).map(function(n){return E('p',{textContent:t('lg_c'+n)})})),...more])]}
// One form for a new router, a changed one and a refused password
var FM=null;
function form(x,ask){FM={id:x?x.id:'',n:x?x.name:'',ip:x?x.ip:'192.168.1.1',u:x?x.user:'',p:'',k:!x||x.saved||!!ask,edit:!!x&&!ask,ask:!!ask,saved:!!x&&x.saved,more:!!x&&!ask};sheet=null;go('form')()}
function fld(i,k,id,o,end){return E('label',{className:'fl'},E('span',{html:I[i]}),E('span',{className:'fb'},E('small',{textContent:t(k)}),E('input',Object.assign({id:id,autocomplete:'off',autocapitalize:'none',spellcheck:false},o))),end)}
function errP(f){return E('p',{className:'err c',role:'alert',hidden:!f.e,textContent:f.e?t(f.e):''})}
function userF(f){var eye=E('button',{type:'button',className:'act',hidden:!!f.kept&&!f.p,textContent:t('show'),onclick:function(){var i=$('fp'),h=i.type==='password';i.type=h?'text':'password';eye.textContent=t(h?'hide':'show')}});
 return E('div',{className:'fg'+(f.bad?' bad':'')},fld('user','user','fu',{dir:'ltr',value:f.u,oninput:function(){f.u=this.value}}),fld('key-round','pass','fp',{dir:'ltr',type:'password',value:f.p,placeholder:f.kept?'••••••••':f.edit&&f.saved?t('pwk'):'',className:f.kept?'kp':'',oninput:function(){f.p=this.value;eye.hidden=!!f.kept&&!f.p}},eye))}
function remF(f){return E('button',{type:'button',className:'rem',role:'switch','aria-checked':String(!!f.k),onclick:function(){f.k=!f.k;draw()}},E('span',{},E('b',{textContent:t('lg_rem')}),E('small',{textContent:t('lg_remp')})),E('span',{className:'tg'},E('i',{})))}
function moreF(f){return[E('button',{type:'button',className:'act ctr','aria-expanded':String(!!f.more),onclick:function(){f.more=!f.more;draw()}},t('lg_more'),E('span',{className:'dn'+(f.more?' up':''),html:I['chevron-down']})),
 f.more?E('div',{className:'fg'},fld('pencil','lg_nm','fn',{value:f.n,maxLength:30,placeholder:t('lg_nmp'),oninput:function(){f.n=this.value}}),fld('router','lg_ad','fa',{dir:'ltr',inputMode:'decimal',value:f.ip,oninput:function(){f.ip=this.value}})):null]}
function sendF(f){return function(e){e.preventDefault();var ip=f.ip.trim();if(!ip||!f.u.trim()||!f.p&&!f.kept&&!(f.edit&&(f.saved||!f.k))){f.e='fill';return draw()}
 var id=App.save(f.id,f.n.trim(),ip,f.u.trim(),f.p,f.k);if(!id){f.e='badip';f.more=true;return draw()}RT=J(App.routers(),[]);var ed=f.edit;FM=null;if(ed){goBack();toast('saved')}else enter(id)}}
// inside a card: only what is needed there
function formC(x,bad){var f=FM;return E('form',{className:'gap',noValidate:true,onsubmit:sendF(f)},userF(f),bad?E('p',{className:'nt c',textContent:t('lg_st')}):null,errP(f),bad?null:remF(f),E('button',{className:'btn',textContent:t(!bad&&x.saved?'cd_save':'enter')}),
 ...(bad?[]:[E('button',{type:'button',className:'btn alt',textContent:t('no'),onclick:closeC}),...moreF(f),E('button',{type:'button',className:'act ctr del',textContent:t('cd_del'),onclick:function(){delQ(f)}})]))}
function formB(){var f=FM;return E('form',{className:'gap',noValidate:true,onsubmit:sendF(f)},userF(f),errP(f),remF(f),E('button',{className:'btn',textContent:t(f.edit?'save':'enter')}),E('p',{className:'nt c',textContent:t('lg_stk')}),...moreF(f))}
function formP(){if(!FM)FM={id:'',n:'',ip:'192.168.1.1',u:'',p:'',k:true};var f=FM,first=tab==='login';return[first?null:head('',null,1),E('div',{className:'boot gap full'+(first?'':' top')},lgH(f.edit?t('redit'):f.ask?rn({name:f.n,ip:f.ip}):t('lg_new'),t('lg_newp')),formB(),f.edit?E('button',{className:'act ctr',style:'color:var(--stop)',textContent:t('rdel'),onclick:function(){delQ(f)}}):null,first?langB():null,first||f.ask||!f.edit?ver():null)]}
function delQ(f){show(function(){frame(t('lg_dq'),[E('p',{className:'hint',textContent:t('lg_dp')}),E('button',{className:'btn bad',textContent:t('del'),onclick:function(){App.remove(f.id);RT=J(App.routers(),[]);sheet=null;FM=null;OE=null;if(C===f.id||tab==='login'){C=null;STK=[];tab='login';draw()}else goBack()}}),btn('no',shut,1)])})}
function autoName(){var x=R();if(!x||x.name||!X.ssid)return;var n=X.ssid,k=2;while(RT.some(function(y){return y.name===n}))n=X.ssid+' '+k++;App.save(x.id,n,x.ip,x.user,'',!!x.saved);RT=J(App.routers(),[])}
function addRow(){return E('button',{className:'link',onclick:function(){form()}},ib('plus'),E('span',{className:'txt'},E('b',{textContent:t('radd')})))}
function rrow(x,fn,cur){return item('router',rn(x),E('span',{},bd(x.ip),' · '+t(x.saved?'sv':'nsv')),fn,{v:cur?t('cur'):'',vc:'good'})}
function swSheet(){show(function(){frame(t('swr'),[E('div',{className:'list'},...RT.map(function(x){return rrow(x,function(){x.id===C?shut():choose(x)},x.id===C)}),addRow())])})}
function rtS(){show(function(){frame(t('rtsv'),[E('div',{className:'list'},...RT.map(function(x){return rrow(x,function(){form(x)},x.id===C)}),addRow())])})}
