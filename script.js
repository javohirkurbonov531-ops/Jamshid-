(function(){
var $=function(i){return document.getElementById(i)};
var mine=[];try{mine=JSON.parse(localStorage.getItem('jq')||'[]')}catch(e){}
function save(){try{localStorage.setItem('jq',JSON.stringify(mine))}catch(e){}}
var col=null,items=[],owner=false;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function render(){
var L=$('list');L.textContent='';var mu=items.filter(function(it){return mine.indexOf(it.id)>-1&&!it.paid});myUnpaid=mu.length?mu[0]:null;paintPay();
$('num').textContent=items.length;
$('st').textContent=items.length?'Navbatda '+items.length+' kishi':'Navbat bo‘sh';
$('st2').textContent=items.length?'В очереди: '+items.length:'Очередь пуста — приходите!';
if(!items.length){L.appendChild(el('div','msg','Hozircha hech kim yo‘q. Birinchi bo‘ling! / Пока никого нет.'))}
items.forEach(function(it,i){
var m=mine.indexOf(it.id)>-1;
var t=el('div','t'+(i===0?' first':'')+(m?' me':''));
t.appendChild(el('div','n',i+1));
var d=el('div','i');
var b=el('b',null,it.name+(m?' (siz / вы)':''));d.appendChild(b);
d.appendChild(el('small',null,it.service));if(m||owner){d.appendChild(el('small','tag',(it.paid?(it.auto?'🤖 Avto-tasdiq':'✅ To‘landi'):'💳 To‘lanmagan')+(it.code?' · kod '+it.code:'')))}t.appendChild(d);
if(i===0){}
if(owner&&it.paid&&it.auto){var sx2=el('button','x','✖ Soxta');sx2.onclick=function(){col.doc(it.id).update({paid:false,auto:false}).catch(function(){})};d.appendChild(sx2)}if(owner&&!it.paid){var pd=el('button','x ok','💳 To‘landi');pd.onclick=function(){col.doc(it.id).update({paid:true}).catch(function(){})};d.appendChild(pd)}if(owner){var ok=el('button','x ok','✓ Tayyor');ok.onclick=function(){col.doc(it.id).delete().catch(function(){})};d.appendChild(ok)}else if(m){var x=el('button','x','Bekor');x.onclick=function(){col.doc(it.id).delete().catch(function(){})};d.appendChild(x)}
L.appendChild(t)})}
function fail(){$('list').textContent='';$('list').appendChild(el('div','msg','Navbat hozir mavjud emas. Qo‘ng‘iroq qiling: 94 418-89-98 / Очередь недоступна, позвоните.'));$('st').textContent='Qo‘ng‘iroq qiling';$('st2').textContent='Позвоните: 94 418-89-98'}
var t=setTimeout(function(){if(!col)fail()},10000);
if(window.claude&&claude.use){
claude.use('user').then(function(u){if(u&&u.isOwner)return u.isOwner().then(function(v){acct=!!v;paintOwner()})}).catch(function(){});
claude.use('db').then(function(db){
clearTimeout(t);if(!db){fail();return}
col=db.collection('queue');$('join').style.display='block';
var shopOpen=true;
function paintShop(){var p=$('shop');p.style.display='inline-block';p.textContent=shopOpen?'🟢 Ochiq / Открыто':'🔴 Yopiq / Закрыто';p.className='pill '+(shopOpen?'o':'c');$('tg').textContent=shopOpen?'Yopish / Закрыть':'Ochish / Открыть'}
paintShop();
db.doc('settings/shop').onSnapshot(function(s){var v=s.exists?(s.data()||{}):{};shopOpen=v.open!==false;paintShop()},function(){});
db.doc('pay/card').onSnapshot(function(s){var v=s.exists?(s.data()||{}):{};var d=String(v.num||'').replace(/\D/g,'');if(d.length===16){$('cardn').textContent=d.replace(/(\d{4})(?=\d)/g,'$1 ');$('cardh').textContent=String(v.name||'');cardOk=true;paintPay();$('cin').value=d.replace(/(\d{4})(?=\d)/g,'$1 ');$('chn').value=String(v.name||'')}else{cardOk=false;paintPay()}},function(){});
$('csv').onclick=function(){var d=$('cin').value.replace(/\D/g,'');if(d.length!==16){$('cin').focus();alert('16 xona kerak / Нужно 16 цифр');return}db.doc('pay/card').set({num:d,name:$('chn').value.trim().slice(0,40)}).catch(function(){alert('Faqat sayt egasi saqlay oladi / Только владелец сайта')})};
$('chk').onclick=function(){
var f=$('shot').files[0],r=$('chr'),b=this;
if(!myUnpaid)return;
if(!f){r.textContent='Skrinni tanlang / Выберите скрин';return}
claude.use('sample').then(function(sm){
if(!sm){r.textContent='Avto-tekshiruv hozir mavjud emas. Skrinni sartaroshga ko‘rsating. / Покажите скрин мастеру.';return}
b.disabled=true;r.textContent='Tekshirilmoqda… / Проверка…';
var cur=myUnpaid,n=new Date(),today=n.getFullYear()+'-'+('0'+(n.getMonth()+1)).slice(-2)+'-'+('0'+n.getDate()).slice(-2);
var p='Bu bank, Payme yoki Click o‘tkazma cheki skrini. Faqat JSON qaytar: {"is_receipt":bool,"success":bool,"card_last4":"","amount":number,"comment":"","date":"YYYY-MM-DD","tx_id":"","edited":bool}. success: o‘tkazma muvaffaqiyatli. edited: skrin tahrirlangan yoki soxta ko‘rinsa (shrift, tekislanish, piksel farqlari). Bugungi sana: '+today+'.';
return sm.json(p,{images:[f],modelTier:'default',cache:false}).then(function(j){
var min=minPrice(cur.service),amt=Number(j.amount)||0;
var why=!j.is_receipt?'Bu chek emas':!j.success?'To‘lov muvaffaqiyatsiz':String(j.card_last4)!=='1810'?'Karta noto‘g‘ri':String(j.comment).indexOf(cur.code)<0?'Izohda kod yo‘q':amt<min?'Summa yetarli emas':j.date!==today?'Sana bugungi emas':j.edited?'Skrin shubhali':!j.tx_id?'Tranzaksiya raqami yo‘q':'';
if(why){r.textContent='❌ '+why+'. / Отклонено.';return}
var tid='t'+String(j.tx_id).replace(/[^A-Za-z0-9]/g,'').slice(0,60);
return db.doc('tx/'+tid).get().then(function(s){
if(s.exists){r.textContent='❌ Bu chek ishlatilgan / Чек уже использован';return}
return db.doc('tx/'+tid).set({e:cur.id,ts:Date.now()}).then(function(){return col.doc(cur.id).update({paid:true,auto:true})}).then(function(){r.textContent='✅ To‘lov qabul qilindi / Оплата принята';$('shot').value=''})})
})}).catch(function(){r.textContent='Xatolik, qayta urinib ko‘ring / Ошибка'}).then(function(){b.disabled=false})};
$('cp').onclick=function(){var b=this,d=$('cardn').textContent.replace(/\s/g,'');try{navigator.clipboard.writeText(d).then(function(){b.textContent='Nusxalandi ✓'}).catch(function(){b.textContent=d})}catch(e){b.textContent=d}};
$('tg').onclick=function(){db.doc('settings/shop').set({open:!shopOpen}).catch(function(){})};
$('ac').onclick=function(){if(confirm('Hamma navbatni tozalash? / Очистить всю очередь?'))items.forEach(function(it){col.doc(it.id).delete().catch(function(){})})};
$('aadd').onclick=function(){var n=$('an').value.trim();if(!n)return;col.add({name:n.slice(0,30),service:'Kelgan mijoz / Пришёл лично',ts:Date.now(),paid:true,code:''}).then(function(){$('an').value=''}).catch(function(){})};
col.orderBy('ts','asc').onSnapshot(function(s){
items=s.docs.map(function(d){var v=d.data()||{};return{id:d.id,name:String(v.name||''),service:String(v.service||''),ts:v.ts||0,paid:v.paid===true,auto:v.auto===true,code:String(v.code||'')}});
mine=mine.filter(function(id){return items.some(function(i){return i.id===id})});save();render()
},fail)}).catch(fail)}else fail();
var myUnpaid=null,cardOk=false;function paintPay(){$('pay').style.display=(cardOk&&myUnpaid)?'block':'none';$('paycode').textContent=myUnpaid&&myUnpaid.code?myUnpaid.code:''}
function minPrice(s){return /Zamonaviy/.test(s)?80000:/Yuvish/.test(s)?60000:/Soch kesish|Chistka/.test(s)?50000:/Bolalar/.test(s)?40000:/Soqol|Okantovka/.test(s)?30000:1000}
var acct=false;function paintOwner(){$('ownerPay').style.display=(owner&&acct)?'block':'none'}
var H='78fd788d62a8357d58e8e98862ad1c869a28d4307698e8552baac2231df7eff3';
function setAdmin(on){owner=on;$('admin').style.display=on?'block':'none';$('lg').style.display='none';$('lgb').style.display=on?'none':'';paintOwner();try{on?sessionStorage.setItem('adm','1'):sessionStorage.removeItem('adm')}catch(e){}render();if(on)window.scrollTo({top:0,behavior:'smooth'})}
try{if(sessionStorage.getItem('adm')==='1')setAdmin(true)}catch(e){}
$('lgb').onclick=function(){$('lg').style.display='block';$('lu').focus();$('lg').scrollIntoView({behavior:'smooth'})};
$('lo').onclick=function(){setAdmin(false)};
$('li').onclick=function(){
var s=$('lu').value.trim().toLowerCase()+':'+$('lp').value;
crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)).then(function(b){
var h=Array.from(new Uint8Array(b)).map(function(x){return ('0'+x.toString(16)).slice(-2)}).join('');
if(h===H){$('le').textContent='';$('lp').value='';setAdmin(true)}else{$('le').textContent='Login yoki parol noto‘g‘ri / Неверный логин или пароль'}
}).catch(function(){$('le').textContent='Xatolik / Ошибка'})};
$('go').onclick=function(){
var n=$('nm').value.trim();
if(!n||!col){$('nm').focus();return}
var b=this;b.disabled=true;
col.add({name:n.slice(0,30),service:$('sv').value,ts:Date.now(),paid:false,code:String(1000+Math.floor(Math.random()*9000))}).then(function(r){
mine.push(r.id);save();$('nm').value='';b.disabled=false;window.scrollTo({top:0,behavior:'smooth'})
}).catch(function(){b.disabled=false;alert('Xatolik / Ошибка')})};
})();
