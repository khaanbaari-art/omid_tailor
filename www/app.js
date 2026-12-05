const $=id=>document.getElementById(id); let keys=['قد','شانه','آستین','بغل','شلوار','یخن','دم پاچه','دم آستین'];
const collars=['انتخاب کنید','واسکتی','شعبازی','چپه یخن','دیزاین','ملی','عربی','سرشانه','خامک'], sleeves=['انتخاب کنید','ساده','ساده کمبر','کفک','چاک دار','بلوتوث','محراب','چتکه دار'], bags=['انتخاب کنید','کیسه رو','کیسه ملایی','کیسه جاقلمی','کیسه پرک دار'];
let db=JSON.parse(localStorage.omidDB||'{"customers":[],"orders":[],"expenses":[],"nextOrderNumber":1}');
db.customers ||= [];db.orders ||= [];db.expenses ||= [];db.debtEntries ||= [];db.settings ||= {};db.nextOrderNumber ||= Math.max(1,...db.orders.map(o=>Number(o.orderNo)||0))+1;db.orders.forEach(o=>{if(!o.orderNo){o.orderNo=String(db.nextOrderNumber++).padStart(3,'0')}o.status ||= 'current';o.payments ||= []});const save=()=>{localStorage.omidDB=JSON.stringify(db);render();window.omidCloud?.queueSave(db)};
function faDate(d=new Date()){let p=new Intl.DateTimeFormat('en-u-ca-persian-nu-latn',{year:'numeric',month:'numeric',day:'numeric'}).formatToParts(d),v={};p.forEach(x=>v[x.type]=x.value);return `${v.year}/${Number(v.month)}/${Number(v.day)}`}
$('today').textContent=faDate();setInterval(()=>$('today').textContent=faDate(),60000);
function tab(id){document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x.id===id));document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x.dataset.tab===id))}window.tab=tab;document.querySelectorAll('nav button,.side-menu [data-tab]').forEach(b=>b.onclick=()=>{tab(b.dataset.tab);closeSideMenu()});
function openSideMenu(){const menu=$('sideMenu'),backdrop=$('sideMenuBackdrop');if(menu){menu.classList.add('open');menu.setAttribute('aria-hidden','false')}if(backdrop)backdrop.hidden=false;document.body.classList.add('menu-open')}window.openSideMenu=openSideMenu;
function closeSideMenu(){const menu=$('sideMenu'),backdrop=$('sideMenuBackdrop');if(menu){menu.classList.remove('open');menu.setAttribute('aria-hidden','true')}if(backdrop)backdrop.hidden=true;document.body.classList.remove('menu-open')}window.closeSideMenu=closeSideMenu;
async function toggleAppLanguage(){
 const id=localStorage.getItem('omidBoundUser');
 const key=id?'khayyaryLanguage:'+id:'khayyaryLanguage';
 const current=localStorage.getItem(key)||'fa';
 const next=current==='fa'?'en':'fa';
 localStorage.setItem(key,next);
 window.applyKhayyaryLanguage?.(next);
 const button=$('sideLanguageButton');
 if(button)button.innerHTML='<span aria-hidden="true">🌐</span><b>'+(next==='fa'?'English':'فارسی')+'</b>';
 try{
  if(id&&window.omidCloud?.saveLanguage)await window.omidCloud.saveLanguage(next);
 }catch(e){console.warn('Language preference sync deferred',e)}
}window.toggleAppLanguage=toggleAppLanguage;
function showSubscriptionInfo(){const dialog=$('subscriptionDialog');if(!dialog)return;const info=window.omidCloud?.getSubscriptionSummary?.();const plan=$('subscriptionPlanText'),remaining=$('subscriptionRemainingText');if(!info){if(plan)plan.textContent='اطلاعات اشتراک هنوز از سرور دریافت نشده است.';if(remaining)remaining.textContent='';}else if(info.plan==='admin'){if(plan)plan.textContent='طرح مدیر اصلی';if(remaining)remaining.textContent='اعتبار: دائمی و بدون انقضا';}else{if(plan)plan.textContent=info.active?'اشتراک فعال':'اشتراک غیرفعال';if(remaining)remaining.textContent=info.daysRemaining>0?'زمان باقی‌مانده: '+info.daysRemaining+' روز':'اعتبار باقی‌مانده: پایان یافته';}dialog.showModal()}window.showSubscriptionInfo=showSubscriptionInfo;
function fillSelect(id,arr){$(id).innerHTML=arr.map((x,i)=>`<option value="${i?x:''}">${x}</option>`).join('')}fillSelect('collar',collars);fillSelect('sleeve',sleeves);fillSelect('bag',bags);
function newCustomer(){ $('customerForm').reset();$('customerId').value='';$('customerTitle').textContent='ثبت مشتری و اندازه‌ها';$('customerDialog').showModal()}window.newCustomer=newCustomer;
function editCustomer(id){let c=db.customers.find(x=>x.id===id);if(!c)return;$('customerForm').reset();$('customerId').value=id;$('cName').value=c.name;$('cPhone').value=c.phone||'';c.measures.forEach((v,i)=>$('m'+i).value=v||'');$('collar').value=c.collar||'';$('sleeve').value=c.sleeve||'';$('bag').value=c.bag||'';$('customerDetails').value=c.details||'';$('customerTitle').textContent='ویرایش پرونده مشتری';$('customerDialog').showModal()}window.editCustomer=editCustomer;
$('customerForm').onsubmit=e=>{e.preventDefault();if(Number($('customerForm').dataset.step||1)<3){window.customerWizardNext?.();return}let id=$('customerId').value||String(Date.now()),old=db.customers.find(x=>x.id===id),c={id,name:$('cName').value.trim(),phone:$('cPhone').value,measures:keys.map((_,i)=>$('m'+i)?.value||''),measureLabels:[...keys],measureData:window.buildMeasureData?.(old,keys.map((_,i)=>$('m'+i)?.value||''))||{},collar:$('collar').value,sleeve:$('sleeve').value,bag:$('bag').value,details:$('customerDetails').value.trim(),createdAt:old?.createdAt||new Date().toISOString()};if(old)Object.assign(old,c);else db.customers.unshift(c);save();closeDialog('customerDialog')};
function newOrder(id){let c=db.customers.find(x=>x.id===id);if(!c)return;$('orderForm').reset();$('orderCustomer').value=id;$('orderCustomerName').textContent='مشتری: '+c.name;$('measureSummary').textContent='اندازه‌ها: '+keys.map((k,i)=>k+' '+(c.measures[i]||'—')).join('، ')+' | یخن: '+(c.collar||'—')+' | آستین: '+(c.sleeve||'—')+' | کیسه: '+(c.bag||'—')+(c.details?' | جزئیات اضافی: '+c.details:'');$('orderDialog').showModal()}window.newOrder=newOrder;
$('orderForm').onsubmit=e=>{e.preventDefault();let c=db.customers.find(x=>x.id===$('orderCustomer').value);if(!c)return;let o={id:String(Date.now()),createdAt:new Date().toISOString(),orderNo:String(db.nextOrderNumber++).padStart(3,'0'),status:'current',customerId:c.id,customerName:c.name,phone:c.phone,measures:window.measureValuesFor?.(c)||[...c.measures],measureLabels:[...keys],collar:c.collar,sleeve:c.sleeve,bag:c.bag,details:c.details||'',meters:$('meters').value,price:Number($('price').value),paid:Number($('paid').value||0),payments:[],received:faDate(),delivery:$('delivery').value.trim()||$('deliveryPicker')?.value||''};db.orders.unshift(o);save();closeDialog('orderDialog');chooseReceipt(o)};

/* Reliable Solar Hijri calendar picker */
(function(){
 const fmt=new Intl.DateTimeFormat('en-u-ca-persian-nu-latn',{year:'numeric',month:'numeric',day:'numeric'});
 const titleFmt=new Intl.DateTimeFormat('fa-IR-u-ca-persian',{month:'long',year:'numeric'});
 const parts=d=>{const p={};fmt.formatToParts(d).forEach(x=>{if(x.type==='year'||x.type==='month'||x.type==='day')p[x.type]=Number(x.value)});return p};
 const same=(a,b)=>{const x=parts(a),y=parts(b);return x.year===y.year&&x.month===y.month};
 let cursor=new Date();
 function monthStart(ref){
  let d=new Date(ref.getFullYear(),ref.getMonth(),ref.getDate(),12);
  for(let n=0;n<32;n++){const prev=new Date(d.getFullYear(),d.getMonth(),d.getDate()-1,12);if(!same(prev,ref))break;d=prev}
  return d;
 }
 function render(){
  const grid=document.getElementById('jalaliCalendarDays'),heading=document.getElementById('jalaliCalendarTitle');
  if(!grid||!heading)return;
  heading.textContent=titleFmt.format(cursor);
  const start=monthStart(cursor),offset=(start.getDay()+1)%7;
  grid.innerHTML='';
  for(let i=0;i<42;i++){
   const d=new Date(start.getFullYear(),start.getMonth(),start.getDate()+i-offset,12);
   const p=parts(d),inside=same(d,cursor),b=document.createElement('button');
   b.type='button';b.textContent=String(p.day).replace(/\\d/g,n=>'۰۱۲۳۴۵۶۷۸۹'[Number(n)]);
   b.disabled=!inside;b.setAttribute('aria-label',p.year+'/'+p.month+'/'+p.day);
   if(d.toDateString()===new Date().toDateString())b.classList.add('today');
   if(inside)b.addEventListener('click',()=>{
    document.getElementById('delivery').value=p.year+'/'+p.month+'/'+p.day;
    document.getElementById('jalaliCalendarDialog').close();
   });
   grid.appendChild(b);
  }
 }
 window.openJalaliCalendar=function(){
  try{
   cursor=new Date();
   const value=document.getElementById('delivery')?.value||'';
   const m=value.match(/^(\\d{3,4})\\/(\\d{1,2})\\/(\\d{1,2})$/);
   if(m){const wanted=m.slice(1).map(Number);for(let n=-240;n<=240;n++){const d=new Date();d.setDate(d.getDate()+n);const p=parts(d);if(p.year===wanted[0]&&p.month===wanted[1]&&p.day===wanted[2]){cursor=d;break}}}
   render();document.getElementById('jalaliCalendarDialog').showModal();
  }catch(e){console.error('Solar Hijri calendar failed',e);alert('تقویم شمسی در این دستگاه باز نشد. برنامه را به‌روز کن و دوباره تلاش کن.')}
 };
 window.shiftJalaliMonth=function(step){
  const start=monthStart(cursor);
  cursor=step>0?new Date(start.getFullYear(),start.getMonth(),start.getDate()+35,12):new Date(start.getFullYear(),start.getMonth(),start.getDate()-1,12);
  render();
 };
 window.selectJalaliToday=function(){
  const p=parts(new Date());document.getElementById('delivery').value=p.year+'/'+p.month+'/'+p.day;
  document.getElementById('jalaliCalendarDialog').close();
 };
})();

let pendingReceiptOrderId=null;
function chooseReceipt(o){pendingReceiptOrderId=o.id;window.__omidPendingReceiptOrderId=o.id;$('receiptChoiceOrder').textContent='سفارش شماره '+(o.orderNo||o.id)+' برای '+o.customerName+' ثبت شد.';$('receiptChoiceDialog').showModal()}
window.printChosenReceipt=type=>{let o=db.orders.find(x=>x.id===pendingReceiptOrderId);if(!o)return;closeDialog('receiptChoiceDialog');printReceipt(o,type)};
window.openReceiptChoices=id=>{let o=db.orders.find(x=>x.id===id);if(o)chooseReceipt(o)};
function englishDigits(v){return String(v??'—').replace(/[۰-۹٠-٩]/g,ch=>{let p='۰۱۲۳۴۵۶۷۸۹';let a='٠١٢٣٤٥٦٧٨٩';let i=p.indexOf(ch);return i>=0?String(i):String(a.indexOf(ch))})}
function receiptRow(label,value,numeric=false){return `<p class="receipt-row"><span>${label}:</span><span class="receipt-value ${numeric?'num':''}">${esc(englishDigits(value===undefined||value===null||value===''?'—':value))}</span></p>`}
function printReceipt(o,type){
 let isCustomer=type==='customer',left=Math.max(0,Number(o.price||0)-Number(o.paid||0)),rows='';
 const row=(label,value)=>'<div class="receipt-row"><b>'+label+'</b><strong>'+esc(englishDigits(value===undefined||value===null||value===''?'—':value))+'</strong></div>';
 if(isCustomer){
  rows=[row('شماره سفارش',o.orderNo||o.id),row('نام مشتری',o.customerName),row('شماره مشتری',o.phone||'—'),row('شرح سفارش',o.details||[o.collar&&('یخن '+o.collar),o.sleeve&&('آستین '+o.sleeve),o.bag&&('کیسه '+o.bag)].filter(Boolean).join('، ')||'—'),row('متراژ پارچه',o.meters||'—'),row('مبلغ کل',Number(o.price||0).toLocaleString('en-US')+' افغانی'),row('پیش‌پرداخت',Number(o.paid||0).toLocaleString('en-US')+' افغانی'),row('باقی‌مانده',left.toLocaleString('en-US')+' افغانی'),row('تاریخ ثبت',o.received||'—'),row('تاریخ تحویل',o.delivery||'—')].join('');
 }else{
  const m=o.measures||{},v=i=>m[i]||'—';
  rows=row('شماره سفارش',o.orderNo||o.id)+row('نام مشتری',o.customerName)+row('شماره مشتری',o.phone||'—')+
   '<div class="measure-pair"><b>قد: '+esc(englishDigits(v(0)))+'</b><b>شانه: '+esc(englishDigits(v(1)))+'</b></div>'+
   '<div class="measure-pair"><b>آستین: '+esc(englishDigits(v(2)))+'</b><b>بغل: '+esc(englishDigits(v(3)))+'</b></div>'+
   '<div class="measure-pair"><b>شلوار: '+esc(englishDigits(v(4)))+'</b><b>یخن: '+esc(englishDigits(v(5)))+'</b></div>'+
   '<div class="measure-pair"><b>دم پاچه: '+esc(englishDigits(v(6)))+'</b><b>دم آستین: '+esc(englishDigits(v(7)))+'</b></div>'+
   row('مدل یخن',o.collar||'—')+row('مدل آستین',o.sleeve||'—')+row('مدل کیسه',o.bag||'—')+row('شرح دوخت',o.details||'—')+row('تاریخ تحویل',o.delivery||'—');
 }
 const logoUrl=localStorage.getItem('khayyaryLogoData')||new URL('icon.svg',window.location.href).href;
 let w=window.open('','_blank');if(!w){alert('برای چاپ، اجازه بازشدن پنجره چاپ را بده.');return}
 w.document.write(`<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>رسید ${isCustomer?'مشتری':'خیاط'} - خیاط‌یار</title><style>
 @page{size:58mm auto;margin:2mm}*{box-sizing:border-box}body{font:600 15px Tahoma,Arial,sans-serif;width:54mm;margin:auto;color:#000;line-height:1.55}
 .receipt{text-align:center;padding:2px}.logo{display:block;width:33mm;height:auto;max-height:22mm;object-fit:contain;margin:0 auto 4px}
 h3{text-align:center;font-size:18px;font-weight:700;margin:2px 0}.tag{font-size:16px;font-weight:700;color:#fff;background:#111;border-radius:5px;margin:6px auto;padding:4px}
 .small{font-size:13px;text-align:center;font-weight:600;margin:3px 0}.receipt-row{display:flex;justify-content:space-between;align-items:baseline;gap:5px;text-align:right;margin:6px 0;font-size:14px;font-weight:600}.receipt-row b{flex:0 0 43%}.receipt-row strong{flex:1;text-align:left;overflow-wrap:anywhere;font-weight:700}
 .measure-pair{display:flex;justify-content:space-between;gap:4px;white-space:nowrap;font-size:14px;font-weight:600;margin:7px 0;padding:1px 0}.measure-pair b{flex:1;text-align:center;font-weight:700}
 .footer{margin-top:7px;padding-top:3px;font-size:13px;font-weight:600;line-height:1.6}
 </style></head><body><section class="receipt"><img class="logo" src="${logoUrl}" alt="لوگوی خیاطی"><h3>${esc(localStorage.getItem('khayyaryShopName')||'خیاط‌یار')}</h3><p class="small">ظرافت در دوخت زیبایی در پوشش</p><div class="tag">رسید ${isCustomer?'مشتری':'خیاط'}</div>${rows}<div class="footer">با تشکر از اعتماد شما<br></div></section><script>window.onload=()=>setTimeout(()=>window.print(),450)<\/script></body></html>`);w.document.close()
}
window.omidGetDB=()=>db;
function renderCustomers(){
 const q=($('customerSearch')?.value||'').toLowerCase();
 $('customerList').innerHTML=db.customers.filter(c=>(String(c.name||'')+String(c.phone||'')).toLowerCase().includes(q)).map(c=>{
  const labels=c.measureLabels||keys,vals=c.measures||[];
  const summary=labels.map((k,i)=>vals[i]?esc(k)+': '+esc(vals[i]):'').filter(Boolean).slice(0,4).join(' · ');
  const id=String(c.id).replace(/'/g,"\\'");
  return '<article class="item customer-list-card" role="button" tabindex="0" onclick="openCustomerDetail(\''+id+'\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();openCustomerDetail(\''+id+'\')}"><div class="customer-card-heading"><b>'+esc(c.name)+'</b><span>'+esc(c.phone||'بدون شماره')+'</span></div><p class="customer-measure-preview">'+(summary||'هنوز اندازه‌ای ثبت نشده است')+'</p><div class="customer-card-foot"><small>'+db.orders.filter(o=>o.customerId===c.id).length+' سفارش</small><span>مشاهده پرونده ←</span></div></article>';
 }).join('')||'<p class="muted">هنوز مشتری ثبت نشده است.</p>';
}
window.openCustomerDetail=function(id){
 const c=db.customers.find(x=>String(x.id)===String(id));if(!c)return;
 window.currentCustomerDetailId=id;
 const labels=c.measureLabels||keys,vals=c.measures||[];
 const rows=labels.map((label,i)=>'<div class="measure-detail-row"><span>'+esc(label)+'</span><b>'+esc(vals[i]||'—')+'</b></div>').join('');
 const orders=db.orders.filter(o=>String(o.customerId)===String(c.id));
 const safeId=String(c.id).replace(/'/g,"\\'");
 $('customerDetailContent').innerHTML=
 '<section class="panel customer-profile-card"><h2>'+esc(c.name)+'</h2><p>'+esc(c.phone||'بدون شماره تماس')+'</p><div class="customer-detail-meta"><span>تعداد سفارش‌ها</span><b>'+orders.length+'</b></div></section>'+
 '<section class="panel"><h3>اندازه‌های مشتری</h3><div class="measure-detail-grid">'+(rows||'<p class="muted">اندازه‌ای ثبت نشده است.</p>')+'</div></section>'+
 '<section class="panel"><h3>مدل و توضیحات</h3><div class="measure-detail-row"><span>یخن</span><b>'+esc(c.collar||'—')+'</b></div><div class="measure-detail-row"><span>آستین</span><b>'+esc(c.sleeve||'—')+'</b></div><div class="measure-detail-row"><span>کیسه</span><b>'+esc(c.bag||'—')+'</b></div><p>'+esc(c.details||'بدون توضیحات')+'</p></section>'+
 '<section class="panel"><h3>سفارش‌های مشتری</h3>'+(orders.map(o=>'<div class="measure-detail-row"><span>سفارش '+esc(o.orderNo||o.id)+'</span><b>'+esc(o.status==='completed'?'تکمیل‌شده':'در حال انجام')+'</b></div>').join('')||'<p class="muted">هنوز سفارشی ثبت نشده است.</p>')+'</section>'+
 '<div class="customer-detail-actions"><button class="gold" onclick="newOrder(\''+safeId+'\')">＋ ثبت سفارش جدید</button><button onclick="editCustomer(\''+safeId+'\')">ویرایش اندازه‌ها</button><button onclick="printCustomerMeasurements(\''+safeId+'\')">چاپ اندازه و مدل</button><button class="danger" onclick="deleteCustomer(\''+safeId+'\')">حذف مشتری</button></div>';
 tab('customerDetailPage');
};
window.closeCustomerDetail=function(){tab('customers');window.currentCustomerDetailId=null};
window.deleteCustomer=function(id){const c=db.customers.find(x=>String(x.id)===String(id));if(!c)return;if(!confirm('مشتری «'+c.name+'» حذف شود؟ سفارش‌ها و سوابق مالی او برای حفظ تاریخچه باقی می‌مانند.'))return;db.customers=db.customers.filter(x=>String(x.id)!==String(id));save();window.currentCustomerDetailId=null;tab('customers')};
window.printCustomerMeasurements=function(id){const c=db.customers.find(x=>String(x.id)===String(id));if(!c)return;const labels=c.measureLabels||keys,vals=c.measures||[];const rows=labels.map((k,i)=>'<tr><th>'+esc(k)+'</th><td>'+esc(vals[i]||'—')+'</td></tr>').join('');const w=window.open('','_blank');if(!w)return alert('اجازه بازشدن پنجره چاپ را بده.');w.document.write('<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><title>اندازه و مدل مشتری</title><style>body{font:14px Tahoma;margin:24px;color:#18324a}h2{text-align:center}table{width:100%;border-collapse:collapse;margin-top:18px}td,th{border:1px solid #ccd8e3;padding:10px;text-align:right}th{background:#f0f5fa;width:40%}.models{padding:12px;margin-top:16px;background:#f3f7fb}</style><h2>اندازه‌ها و مدل لباس</h2><p>نام مشتری: <b>'+esc(c.name)+'</b></p><p>شماره تماس: '+esc(c.phone||'—')+'</p><table>'+rows+'</table><div class="models">مدل یخن: '+esc(c.collar||'—')+'　 مدل آستین: '+esc(c.sleeve||'—')+'　 مدل کیسه: '+esc(c.bag||'—')+'</div><script>window.onload=()=>setTimeout(()=>window.print(),300)<\/script></html>');w.document.close()};

function orderCard(o,done=false){let balance=Math.max(0,Number(o.price||0)-Number(o.paid||0));return `<article class="item order-card" role="button" tabindex="0" onclick="openOrderFile('${o.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openOrderFile('${o.id}')}"><div class="order-card-head"><b>${esc(o.customerName)}</b><span>#${esc(o.orderNo||o.id)}</span></div><small>ثبت: ${esc(o.received||'—')} · برای مشاهده پرونده لمس کن</small><p>متراژ: ${esc(o.meters)} | کل: ${Number(o.price).toLocaleString('fa-IR')} | پرداخت: ${Number(o.paid||0).toLocaleString('fa-IR')} | باقی: ${balance.toLocaleString('fa-IR')}</p><p>تحویل: ${esc(o.delivery||'تعیین نشده')} · وضعیت: ${done?'تکمیل‌شده':'در حال انجام'}</p><div class="actions"><button onclick="event.stopPropagation();openReceiptChoices('${o.id}')">انتخاب نوع رسید</button>${!done?`<button onclick="event.stopPropagation();addPayment('${o.id}')">ثبت پرداخت</button><button class="gold" onclick="event.stopPropagation();completeOrder('${o.id}')">تکمیل شد</button>`:''}<button class="danger" onclick="event.stopPropagation();deleteOrder('${o.id}')">حذف سفارش</button></div></article>`}
window.deleteOrder=function(id){const o=db.orders.find(x=>String(x.id)===String(id));if(!o)return;if(!confirm('سفارش شماره '+(o.orderNo||o.id)+' حذف شود؟ پرداخت‌های ثبت‌شده این سفارش نیز حذف می‌شوند.'))return;db.orders=db.orders.filter(x=>String(x.id)!==String(id));save()};
window.openOrderFile=function(id){const o=db.orders.find(x=>String(x.id)===String(id));if(!o)return;const c=db.customers.find(x=>String(x.id)===String(o.customerId));const balance=Math.max(0,Number(o.price||0)-Number(o.paid||0));const host=$('orderDetailContent');host.innerHTML='<div class="order-detail-grid"><div><small>مشتری</small><b>'+esc(o.customerName)+'</b></div><div><small>شماره سفارش</small><b>'+esc(o.orderNo||o.id)+'</b></div><div><small>تاریخ ثبت</small><b>'+esc(o.received||'—')+'</b></div><div><small>تاریخ تحویل</small><b>'+esc(o.delivery||'—')+'</b></div><div><small>متراژ</small><b>'+esc(o.meters||'—')+'</b></div><div><small>مبلغ کل</small><b>'+Number(o.price||0).toLocaleString('fa-IR')+'</b></div><div><small>پرداخت</small><b>'+Number(o.paid||0).toLocaleString('fa-IR')+'</b></div><div><small>باقی‌مانده</small><b>'+balance.toLocaleString('fa-IR')+'</b></div></div><h4>اندازه‌ها و مدل</h4><div class="measure-detail-grid">'+(o.measureLabels||keys).map((k,i)=>'<div class="measure-detail-row"><span>'+esc(k)+'</span><b>'+esc(o.measures?.[i]||'—')+'</b></div>').join('')+'</div><p>یخن: '+esc(o.collar||'—')+' · آستین: '+esc(o.sleeve||'—')+' · کیسه: '+esc(o.bag||'—')+'</p><div class="actions"><button class="gold" onclick="openReceiptChoices(\''+o.id+'\')">چاپ رسید</button>'+(c?'<button onclick="printCustomerMeasurements(\''+c.id+'\')">چاپ اندازه‌ها</button>':'')+'</div>';const del=$('orderDetailDelete');if(del)del.onclick=()=>{closeDialog('orderDetailDialog');deleteOrder(id)};$('orderDetailDialog').showModal()};
function renderOrders(){let q=$('orderSearch').value.toLowerCase();$('orderList').innerHTML=db.orders.filter(o=>o.status!=='completed'&&(o.customerName+(o.orderNo||o.id)).toLowerCase().includes(q)).map(o=>orderCard(o)).join('')||'<p class="muted">سفارش جاری وجود ندارد.</p>'; $('completedList').innerHTML=db.orders.filter(o=>o.status==='completed').map(o=>orderCard(o,true)).join('')||'<p class="muted">هنوز سفارشی تکمیل نشده است.</p>';let balances={};db.orders.forEach(o=>{balances[o.customerId]=(balances[o.customerId]||0)+Math.max(0,Number(o.price)-Number(o.paid||0))});renderDebts();}


/* Khayyary debtor files: per-customer ledger, receipts, sharing and printable PDF */
db.debtEntries ||= [];
window.currentDebtorId = window.currentDebtorId || null;
function debtorTotals(customer){
 const orderBalance=db.orders.filter(o=>String(o.customerId)===String(customer.id)).reduce((sum,o)=>sum+Math.max(0,Number(o.price||0)-Number(o.paid||0)),0);
 const ledgerBalance=db.debtEntries.filter(x=>String(x.customerId||'')===String(customer.id)).reduce((sum,x)=>sum+Number(x.balance||0),0);
 return {orderBalance,ledgerBalance,total:orderBalance+ledgerBalance};
}
function debtorTransactions(customer){
 const rows=[];
 db.orders.filter(o=>String(o.customerId)===String(customer.id)).forEach(o=>{
  const id=String(o.id||o.orderNo||Date.now()),createdAt=o.createdAt||(Number(o.id)>100000000000?new Date(Number(o.id)).toISOString():null);
  if(Number(o.price||0)>0)rows.push({key:'order:'+id,type:'increase',amount:Number(o.price||0),date:o.received||'—',createdAt,note:'بدهی سفارش '+(o.orderNo||o.id),title:'بدهی سفارش'});
  const pays=Array.isArray(o.payments)?o.payments:[];
  pays.forEach((p,i)=>rows.push({key:'payment:'+id+':'+i,type:'decrease',amount:Number(p.amount||0),date:p.date||o.received||'—',createdAt:p.createdAt||null,note:'پرداخت سفارش '+(o.orderNo||o.id),title:'رسید پرداخت'}));
  if(!pays.length&&Number(o.paid||0)>0)rows.push({key:'payment:'+id+':legacy',type:'decrease',amount:Number(o.paid||0),date:o.received||'—',createdAt:null,note:'پیش‌پرداخت ثبت‌شده در سفارش قدیمی',title:'پرداخت سفارش'});
 });
 db.debtEntries.filter(x=>String(x.customerId||'')===String(customer.id)).forEach(entry=>{
  const txs=Array.isArray(entry.transactions)?entry.transactions:[];
  txs.forEach((t,i)=>rows.push({key:'entry:'+entry.id+':'+i,type:t.type==='decrease'?'decrease':'increase',amount:Number(t.amount||0),date:t.date||entry.created||'—',createdAt:t.createdAt||null,note:t.note||entry.description||'',title:t.type==='decrease'?'رسید پرداخت':'طلب جدید'}));
  if(!txs.length&&Number(entry.balance||0)!==0)rows.push({key:'entry:'+entry.id+':legacy',type:Number(entry.balance)<0?'decrease':'increase',amount:Math.abs(Number(entry.balance)),date:entry.created||'—',createdAt:null,note:entry.description||'ثبت قدیمی',title:'تراکنش قدیمی'});
 });
 return rows.sort((a,b)=>(Date.parse(a.createdAt||'')||0)-(Date.parse(b.createdAt||'')||0));
}
function transactionDateLabel(t){
 if(t.createdAt){const d=new Date(t.createdAt);if(!Number.isNaN(d.getTime()))return d.toLocaleString('fa-IR',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'});}
 return (t.date||'—')+' · ساعت ثبت نشده (سابقه قدیمی)';
}
function renderDebts(){
 const fmt=n=>Number(n||0).toLocaleString('fa-IR',{maximumFractionDigits:2}),host=$('debtList');if(!host)return;
 const rows=db.customers.map(c=>({c,...debtorTotals(c),tx:debtorTransactions(c)})).filter(x=>x.total>0||x.tx.length>0).sort((a,b)=>b.total-a.total);
 host.innerHTML=rows.map(x=>{
  const id=String(x.c.id).replace(/'/g,"\\'");
  return '<button type="button" class="item debtor-list-card" onclick="openDebtorFile(&quot;'+id+'&quot;)"><span class="debtor-list-heading"><b>'+esc(x.c.name)+'</b><strong>'+fmt(x.total)+' افغانی</strong></span><span class="debtor-phone">شماره تماس: '+esc(x.c.phone||'ثبت نشده')+'</span><span class="debtor-open-hint">مشاهده پرونده و سابقه تراکنش‌ها ←</span></button>';
 }).join('')||'<p class="muted">هنوز بدهکاری ثبت نشده است؛ برای شروع «افزودن بدهکار» را بزن.</p>';
 const panel=$('debtDetailPanel');
 if(window.currentDebtorId&&db.customers.some(c=>String(c.id)===String(window.currentDebtorId))){host.hidden=true;if(panel)panel.hidden=false;renderDebtorFile();}
 else{window.currentDebtorId=null;host.hidden=false;if(panel)panel.hidden=true;}
}
window.openNewDebtor=function(){
 $('newDebtorForm')?.reset();
 $('newDebtorDialog')?.showModal();
};
$('newDebtorForm')?.addEventListener('submit',e=>{
 e.preventDefault();
 const name=$('newDebtorName').value.trim(),phone=$('newDebtorPhone').value.trim();
 const amount=Number($('newDebtorAmount').value),note=$('newDebtorNote').value.trim();
 if(!name||!phone||!Number.isFinite(amount)||amount<=0)return alert('نام، شماره تماس و مبلغ معتبر را وارد کن.');
 let customer=db.customers.find(c=>String(c.phone||'').replace(/\\D/g,'')===phone.replace(/\\D/g,''));
 if(!customer){
  customer={id:String(Date.now()),name,phone,measures:keys.map(()=>''),measureLabels:[...keys],measureData:{},collar:'',sleeve:'',bag:'',details:'',createdAt:new Date().toISOString()};
  db.customers.unshift(customer);
 }else if(!customer.name)customer.name=name;
 const createdAt=new Date().toISOString(),date=faDate();
 db.debtEntries.unshift({id:String(Date.now())+'-'+Math.random().toString(36).slice(2,7),customerId:customer.id,party:customer.name,description:note||'طلب اولیه',balance:amount,created:date,transactions:[{type:'increase',amount,date,createdAt,note:note||'طلب اولیه'}]});
 save();
 $('newDebtorDialog')?.close();
 window.currentDebtorId=customer.id;
 renderDebts();
});
window.openDebtorFile=function(id){const c=db.customers.find(x=>String(x.id)===String(id));if(!c)return;window.currentDebtorId=c.id;renderDebts();};
window.closeDebtorFile=function(){window.currentDebtorId=null;renderDebts();};
function renderDebtorFile(){
 const c=db.customers.find(x=>String(x.id)===String(window.currentDebtorId));if(!c)return;
 const totals=debtorTotals(c),tx=debtorTransactions(c),fmt=n=>Number(n||0).toLocaleString('fa-IR',{maximumFractionDigits:2});
 $('debtorFileName').textContent=c.name;$('debtorFilePhone').textContent='شماره تماس: '+(c.phone||'ثبت نشده');$('debtorFileTotal').textContent=fmt(totals.total)+' افغانی';$('debtorFileOrderDebt').textContent=fmt(totals.orderBalance)+' افغانی';$('debtorFileLedgerDebt').textContent=fmt(totals.ledgerBalance)+' افغانی';
 $('debtorTransactions').innerHTML=tx.slice().reverse().map(t=>{
  const label=t.type==='decrease'?'رسید پرداخت':'طلب جدید',key=esc(t.key);
  return '<article class="debtor-transaction"><div class="debtor-transaction-top"><b>'+label+'</b><strong class="'+(t.type==='decrease'?'paid':'owed')+'">'+(t.type==='decrease'?'−':'+')+fmt(t.amount)+' افغانی</strong></div><small>'+esc(transactionDateLabel(t))+'</small><p>'+esc(t.note||'بدون توضیح')+'</p><button type="button" onclick="shareDebtorTransaction(&quot;'+key+'&quot;)">اشتراک‌گذاری تراکنش</button></article>';
 }).join('')||'<p class="muted">هنوز تراکنشی ثبت نشده است.</p>';
}
window.openDebtTransaction=function(type){
 if(!window.currentDebtorId)return;
 $('debtTransactionForm').reset();$('debtTransactionType').value=type==='decrease'?'decrease':'increase';$('debtTransactionTitle').textContent=type==='decrease'?'ثبت رسید پرداخت':'ثبت طلب جدید';$('debtTransactionDialog').showModal();
};
$('debtTransactionForm')?.addEventListener('submit',e=>{
 e.preventDefault();const c=db.customers.find(x=>String(x.id)===String(window.currentDebtorId));if(!c)return;
 const amount=Number($('debtTransactionAmount').value),type=$('debtTransactionType').value,note=$('debtTransactionNote').value.trim();
 if(!Number.isFinite(amount)||amount<=0)return alert('مبلغ را درست وارد کن.');
 if(type==='decrease'&&amount>debtorTotals(c).total)return alert('مبلغ رسید نمی‌تواند از مجموع طلب فعلی بیشتر باشد.');
 const createdAt=new Date().toISOString(),date=faDate(),signed=type==='decrease'?-amount:amount;
 db.debtEntries.unshift({id:String(Date.now())+'-'+Math.random().toString(36).slice(2,7),customerId:c.id,party:c.name,description:note||(type==='decrease'?'رسید پرداخت':'طلب جدید'),balance:signed,created:date,transactions:[{type,amount,date,createdAt,note:note||(type==='decrease'?'ثبت رسید پرداخت':'ثبت طلب جدید')}]});
 save();$('debtTransactionDialog').close();
});
window.shareDebtorTransaction=async function(key){
 const c=db.customers.find(x=>String(x.id)===String(window.currentDebtorId));if(!c)return;const t=debtorTransactions(c).find(x=>x.key===key);if(!t)return;
 const message=['خیاط‌یار','پرونده: '+c.name,'شماره تماس: '+(c.phone||'ثبت نشده'),'نوع: '+(t.type==='decrease'?'رسید پرداخت':'طلب جدید'),'مبلغ: '+Number(t.amount).toLocaleString('en-US')+' افغانی','تاریخ و ساعت: '+transactionDateLabel(t),'شرح: '+(t.note||'—')].join('\n');
 try{if(navigator.share){await navigator.share({title:'تراکنش پرونده '+c.name,text:message});return}if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(message);alert('متن تراکنش کپی شد؛ می‌توانی آن را ارسال کنی.');return}}catch(error){if(error?.name==='AbortError')return}
 window.prompt('متن تراکنش برای اشتراک‌گذاری:',message);
};
window.exportDebtorPdf=function(){
 const c=db.customers.find(x=>String(x.id)===String(window.currentDebtorId));if(!c)return;
 const totals=debtorTotals(c),tx=debtorTransactions(c),username=window.omidCloud?.getUsername?.()||localStorage.getItem('khayyaryLoginIdentifier')||'ثبت نشده',fmt=n=>Number(n||0).toLocaleString('en-US');
 const rows=tx.map((t,i)=>'<tr><td>'+(i+1)+'</td><td>'+(t.type==='decrease'?'رسید پرداخت':'طلب جدید')+'</td><td>'+fmt(t.amount)+' افغانی</td><td>'+esc(transactionDateLabel(t))+'</td><td>'+esc(t.note||'—')+'</td></tr>').join('');
 const w=window.open('','_blank');if(!w){alert('مرورگر اجازه باز کردن صفحه چاپ را نداد.');return}
 w.document.open();w.document.write('<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>گزارش پرونده '+esc(c.name)+'</title><style>body{font-family:Tahoma,Arial,sans-serif;padding:24px;color:#1d2d40}h2{text-align:center}p{line-height:2}.summary{display:flex;gap:24px;flex-wrap:wrap;margin:20px 0;padding:14px;background:#f1f6fb;border-radius:10px}table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #ccd6e0;padding:9px;text-align:right}th{background:#eaf1f7}.foot{margin-top:22px;font-size:11px;color:#596b7c}@media print{body{padding:0}.summary{background:#fff}}</style></head><body><h2>گزارش کامل پرونده بدهکار</h2><p>نام بدهکار: '+esc(c.name)+'<br>شماره تماس: '+esc(c.phone||'ثبت نشده')+'<br>نام کاربری خیاط: '+esc(username)+'<br>تاریخ تهیه گزارش: '+new Date().toLocaleString('fa-IR')+'</p><div class="summary"><b>مجموع طلب فعلی: '+fmt(totals.total)+' افغانی</b><span>طلب سفارش‌ها: '+fmt(totals.orderBalance)+' افغانی</span><span>خالص تراکنش‌های پرونده: '+fmt(totals.ledgerBalance)+' افغانی</span></div><table><thead><tr><th>ردیف</th><th>نوع تراکنش</th><th>مبلغ</th><th>تاریخ و ساعت</th><th>شرح</th></tr></thead><tbody>'+rows+'</tbody></table><p class="foot">این گزارش از اطلاعات ثبت‌شده در خیاط‌یار تهیه شده است.</p><script>window.onload=()=>setTimeout(()=>window.print(),350)<\/script></body></html>');w.document.close();
};
window.printById=id=>window.openReceiptChoices(id);window.completeOrder=id=>{let o=db.orders.find(x=>x.id===id);if(o&&confirm('این سفارش تکمیل شد و به فهرست تکمیل‌شده منتقل شود؟')){o.status='completed';o.completedDate=faDate();save()}};window.addPayment=id=>{let o=db.orders.find(x=>x.id===id);if(!o)return;let amount=Number(prompt('مبلغ پرداخت جدید را وارد کن:',''));if(!Number.isFinite(amount)||amount<=0)return alert('مبلغ معتبر نیست');if(amount>Number(o.price)-Number(o.paid||0))return alert('مبلغ از باقی‌مانده بیشتر است');o.paid=Number(o.paid||0)+amount;o.payments ||= [];o.payments.push({amount,date:faDate(),createdAt:new Date().toISOString()});save()};window.printerInfo=()=>alert('برای چاپ مستقیم مانند برنامه نمونه، باید نسخه APK اندروید با پشتیبانی بلوتوث کلاسیک SPP و فرمان‌های ESC/POS ساخته شود. نسخه وب/Netlify به‌تنهایی نمی‌تواند این اتصال را روی همه پرینترها برقرار کند.');
function dateKey(s){let m=String(s||'').trim().replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).match(/^(\d{3,4})\/(\d{1,2})\/(\d{1,2})$/);return m?Number(m[1])*10000+Number(m[2])*100+Number(m[3]):null}
function reportRows(from,to){let a=dateKey(from),b=dateKey(to);if(a===null)a=dateKey(faDate());if(b===null)b=a;if(a>b)[a,b]=[b,a];const inside=d=>{let k=dateKey(d);return k!==null&&k>=a&&k<=b};let payments=[];db.orders.forEach(o=>{(o.payments||[]).forEach(x=>{if(inside(x.date))payments.push({name:o.customerName,orderNo:o.orderNo,amount:Number(x.amount)||0,date:x.date})});if(inside(o.received)&&Number(o.paid||0)>0&&!(o.payments||[]).some(x=>x.date===o.received))payments.push({name:o.customerName,orderNo:o.orderNo,amount:Number(o.paid)||0,date:o.received})});return {orders:db.orders.filter(o=>inside(o.received)),expenses:db.expenses.filter(x=>inside(x.date)),payments}}
function drawReport(from,to){let r=reportRows(from,to),expenseSum=r.expenses.reduce((s,x)=>s+Number(x.amount||0),0),paymentSum=r.payments.reduce((s,x)=>s+Number(x.amount||0),0),sales=r.orders.reduce((s,o)=>s+Number(o.price||0),0);$('dailyOrders').textContent=r.orders.length.toLocaleString('fa-IR');$('dailySales').textContent=sales.toLocaleString('fa-IR');$('dailyPayments').textContent=paymentSum.toLocaleString('fa-IR');$('dailyExpenses').textContent=expenseSum.toLocaleString('fa-IR');$('dailyExpenseCount').textContent=r.expenses.length.toLocaleString('fa-IR');$('dailyNet').textContent=(paymentSum-expenseSum).toLocaleString('fa-IR');$('reportHeading').textContent=`هزینه‌ها از ${from} تا ${to}`;$('dailyExpenseList').innerHTML=r.expenses.slice().sort((a,b)=>(dateKey(b.date)||0)-(dateKey(a.date)||0)).map(x=>`<article class="item"><b>${esc(x.title)}</b><small>${esc(x.date)} · ${Number(x.amount).toLocaleString('fa-IR')} افغانی</small><p>${esc(x.note||'بدون توضیحات')}</p><button onclick="deleteExpense('${x.id}')">حذف هزینه</button></article>`).join('')||'<p class="muted">در این بازه هزینه‌ای ثبت نشده است.</p>';$('dailyOrderList').innerHTML=r.orders.map(o=>`<article class="item"><b>${esc(o.customerName)}</b><p>سفارش ${esc(o.orderNo)} · فروش ${Number(o.price||0).toLocaleString('fa-IR')} افغانی</p></article>`).join('')||'<p class="muted">سفارشی در این بازه ثبت نشده است.</p>';$('dailyPaymentList').innerHTML=r.payments.map(x=>`<article class="item"><b>${esc(x.name)}</b><p>${esc(x.date)} · دریافت ${x.amount.toLocaleString('fa-IR')} افغانی</p></article>`).join('')||'<p class="muted">دریافتی ثبت نشده است.</p>'}
function searchDailyReport(){let f=$('reportFrom').value.trim()||faDate(),t=$('reportTo').value.trim()||f;if(dateKey(f)===null||dateKey(t)===null)return alert('تاریخ را به شکل سال/ماه/روز وارد کن؛ مانند ۱۴۰۵/۸/۳۰');drawReport(f,t)}window.searchDailyReport=searchDailyReport;function showTodayReport(){let t=faDate();$('reportFrom').value=t;$('reportTo').value=t;drawReport(t,t)}window.showTodayReport=showTodayReport;
$('expenseForm').onsubmit=e=>{e.preventDefault();let date=$('expenseDate').value.trim()||faDate();if(dateKey(date)===null)return alert('تاریخ را به شکل سال/ماه/روز وارد کن');db.expenses.unshift({id:String(Date.now()),title:$('expenseTitle').value.trim(),amount:Number($('expenseAmount').value),date,note:$('expenseNote').value.trim()});e.target.reset();$('expenseDate').value=faDate();save();$('reportFrom').value=date;$('reportTo').value=date;drawReport(date,date);alert('هزینه ثبت شد')};window.deleteExpense=id=>{if(confirm('این هزینه حذف شود؟')){db.expenses=db.expenses.filter(x=>x.id!==id);save();searchDailyReport()}};
function renderDaily(){if(!$('dailyExpenses'))return;$('expenseDate').value ||= faDate();$('reportFrom').value ||= faDate();$('reportTo').value ||= faDate();drawReport(faDate(),faDate())}window.renderDaily=renderDaily;
function render(){renderCustomers();renderOrders();renderDebts();renderDaily();if($('customerCount'))$('customerCount').textContent=db.customers.length;$('orderCount').textContent=db.orders.filter(o=>o.status!=='completed').length;$('completedCount').textContent=db.orders.filter(o=>o.status==='completed').length;$('debtTotal').textContent=(db.orders.reduce((s,o)=>s+Math.max(0,Number(o.price)-Number(o.paid||0)),0)+db.debtEntries.reduce((s,x)=>s+(Number(x.balance)||0),0)).toLocaleString('fa-IR')}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function closeDialog(id){$(id).close()}window.closeDialog=closeDialog;
function backup(){let a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}));a.href=u;a.download='omid-backup.json';a.click();URL.revokeObjectURL(u)}window.backup=backup;
function restore(e){let f=e.target.files[0];if(!f)return;let r=new FileReader();r.onload=()=>{try{let d=JSON.parse(r.result);if(!Array.isArray(d.customers)||!Array.isArray(d.orders))throw 0;db=d;db.customers ||= [];db.orders ||= [];db.expenses ||= [];db.debtEntries ||= [];db.fabricItems ||= [];db.fabricPurchases ||= [];db.fabricSales ||= [];db.orders.forEach(o=>{o.status ||= 'current';o.payments ||= [];o.businessType ||= 'tailoring'});db.expenses.forEach(x=>x.category ||= 'general');save();alert('پشتیبان بازیابی شد')}catch{alert('فایل پشتیبان معتبر نیست')}};r.readAsText(f)}window.restore=restore;
function setPin(){let p=$('newPin').value;if(!/^\d{4,8}$/.test(p))return alert('رمز باید ۴ تا ۸ رقم باشد');localStorage.omidPin=p;$('newPin').value='';alert('رمز ذخیره شد؛ قفل ورود در این نسخه به‌صورت ساده محلی است')}window.setPin=setPin;
render();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js');

// گالری نمونه‌کارها
const sampleDBPromise=new Promise((resolve,reject)=>{const req=indexedDB.open('OmidSamplesDB',1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('samples'))req.result.createObjectStore('samples',{keyPath:'id',autoIncrement:true})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
async function sampleStore(mode,action,value){const d=await sampleDBPromise;return new Promise((resolve,reject)=>{const tx=d.transaction('samples',mode),store=tx.objectStore('samples'),r=action==='all'?store.getAll():action==='add'?store.add(value):store.delete(value);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
window.addSamples=async function(e){const files=[...e.target.files].filter(f=>f.type.startsWith('image/'));if(!files.length)return;for(const file of files){if(file.size>12*1024*1024){alert('هر عکس باید کمتر از ۱۲ مگابایت باشد: '+file.name);continue}await sampleStore('readwrite','add',{name:file.name,blob:file,created:Date.now()})}e.target.value='';renderSamples()};
window.deleteSample=async function(id){if(!confirm('این عکس نمونه‌کار حذف شود؟'))return;await sampleStore('readwrite','delete',Number(id));renderSamples()};
window.openSample=async function(id){try{const rows=await sampleStore('readonly','all');const item=rows.find(x=>String(x.id)===String(id));if(!item)return;const dlg=$('sampleLightbox');$('sampleLightboxImage').src=URL.createObjectURL(item.blob);$('sampleLightboxCaption').textContent=item.name||'نمونه‌کار خیاطی';dlg.showModal()}catch{alert('بازکردن عکس ممکن نشد')}};
window.renderSamples=async function(){const host=$('sampleGallery');if(!host)return;try{const rows=await sampleStore('readonly','all');if(!rows.length){host.innerHTML='<p class="muted">هنوز نمونه‌کاری اضافه نشده است.</p>';return}host.innerHTML=rows.sort((a,b)=>b.created-a.created).map(x=>{const url=URL.createObjectURL(x.blob);return `<article class="sample-card"><img src="${url}" alt="${esc(x.name)}" onclick="openSample('${x.id}')" title="برای نمایش کامل لمس کن"><div class="sample-caption">${esc(x.name)}</div><button type="button" onclick="deleteSample('${x.id}')">حذف عکس</button></article>`}).join('')}catch{host.innerHTML='<p class="muted">ذخیره عکس‌ها در این مرورگر پشتیبانی نشد.</p>'}};
renderSamples();

/* Khayyary: tailoring management, account isolation and daily reports */
db.fabricItems ||= []; db.fabricPurchases ||= []; db.fabricSales ||= [];
db.expenses.forEach(x=>{x.category ||= 'general'});
db.orders.forEach(o=>{o.businessType ||= 'tailoring'; o.payments ||= []});
const money=n=>Number(n||0).toLocaleString('fa-IR',{maximumFractionDigits:2});
const inRange=(d,a,b)=>{const k=dateKey(d);return k!==null&&k>=a&&k<=b};
const v2Save=save;
function renderFabric(){
 const q=($('fabricSearch')?.value||'').trim().toLowerCase(); const rows=db.fabricItems.filter(x=>(x.name+' '+(x.code||'')).toLowerCase().includes(q));
 $('fabricKinds').textContent=db.fabricItems.length.toLocaleString('fa-IR');
 $('fabricMeters').textContent=money(db.fabricItems.reduce((s,x)=>s+Number(x.stock||0),0));
 $('fabricValue').textContent=money(db.fabricItems.reduce((s,x)=>s+Number(x.stock||0)*Number(x.avgCost||0),0));
 $('fabricLow').textContent=db.fabricItems.filter(x=>Number(x.stock||0)<=5).length.toLocaleString('fa-IR');
 $('fabricList').innerHTML=rows.map(x=>`<article class="item"><b>${esc(x.name)}</b><small>${esc(x.code||'بدون کد')}</small><p>موجودی: <strong>${money(x.stock)} متر</strong> · میانگین خرید: ${money(x.avgCost)} افغانی/متر</p><div class="actions"><button onclick="adjustFabric('${x.id}')">اصلاح موجودی</button><button onclick="deleteFabric('${x.id}')">حذف نوع پارچه</button></div></article>`).join('')||'<p class="muted">هنوز پارچه‌ای ثبت نشده است.</p>';
 $('saleFabric').innerHTML='<option value="">انتخاب پارچه</option>'+db.fabricItems.map(x=>`<option value="${x.id}">${esc(x.name)} — ${money(x.stock)} متر</option>`).join('');
}
window.renderFabric=renderFabric;
window.openFabricDialog=()=>{$('fabricForm').reset();$('fabricDate').value=faDate();$('fabricDialog').showModal()};
$('fabricForm').addEventListener('submit',e=>{e.preventDefault();const name=$('fabricName').value.trim(),qty=Number($('fabricQty').value),cost=Number($('fabricCost').value),code=$('fabricCode').value.trim(),date=$('fabricDate').value.trim()||faDate();if(!name||qty<=0||cost<0||dateKey(date)===null)return alert('اطلاعات خرید پارچه را بررسی کن.');let item=db.fabricItems.find(x=>x.name.toLowerCase()===name.toLowerCase()&&(x.code||'')===code);if(!item){item={id:String(Date.now()),name,code,stock:0,avgCost:0};db.fabricItems.push(item)}const oldQty=Number(item.stock||0),newQty=oldQty+qty;item.avgCost=newQty?((oldQty*Number(item.avgCost||0)+qty*cost)/newQty):cost;item.stock=newQty;db.fabricPurchases.unshift({id:String(Date.now()+1),fabricId:item.id,name,qty,cost,total:qty*cost,date});v2Save();$('fabricDialog').close();tab('fabric')});
window.adjustFabric=id=>{const x=db.fabricItems.find(y=>y.id===id);if(!x)return;const val=prompt('موجودی جدید به متر را وارد کن:',String(x.stock));if(val===null)return;const n=Number(val);if(!Number.isFinite(n)||n<0)return alert('مقدار نامعتبر است');x.stock=n;v2Save()};
window.deleteFabric=id=>{const x=db.fabricItems.find(y=>y.id===id);if(!x)return;if(confirm('نوع پارچه از فهرست حذف شود؟ سوابق فروش حفظ می‌شود.')){db.fabricItems=db.fabricItems.filter(y=>y.id!==id);v2Save()}};
$('fabricSaleForm').addEventListener('submit',e=>{e.preventDefault();const item=db.fabricItems.find(x=>x.id===$('saleFabric').value),qty=Number($('saleMeters').value),price=Number($('salePrice').value),paid=Number($('salePaid').value||0),date=$('saleDate').value.trim()||faDate();if(!item||qty<=0||price<=0||paid<0||dateKey(date)===null)return alert('اطلاعات فروش را بررسی کن.');if(qty>Number(item.stock||0))return alert('موجودی این پارچه کافی نیست.');const cost=Number(item.avgCost||0);const sale={id:String(Date.now()),fabricId:item.id,fabricName:item.name,customer:$('saleCustomer').value.trim()||'مشتری حضوری',qty,unitPrice:price,total:qty*price,paid,costPerMeter:cost,cogs:qty*cost,date};item.stock=Number(item.stock)-qty;db.fabricSales.unshift(sale);e.target.reset();$('salePaid').value='0';$('saleDate').value=faDate();v2Save();alert('فروش پارچه ثبت شد و موجودی به‌روز شد.')});
function renderFabricSales(){const host=$('fabricSaleList');if(!host)return;host.innerHTML=db.fabricSales.map(x=>`<article class="item"><b>${esc(x.fabricName)} · ${esc(x.customer)}</b><small>${esc(x.date)} · ${money(x.qty)} متر</small><p>فروش: ${money(x.total)} افغانی · دریافتی: ${money(x.paid)} · بهای خرید: ${money(x.cogs)} · سود ناخالص: ${money(x.total-x.cogs)}</p></article>`).join('')||'<p class="muted">فروشی ثبت نشده است.</p>'}
function renderFinance(){
 let from=$('financeFrom').value.trim()||faDate(),to=$('financeTo').value.trim()||from;let a=dateKey(from),b=dateKey(to);if(a===null||b===null)return alert('تاریخ را به شکل سال/ماه/روز وارد کن.');if(a>b)[a,b]=[b,a];
 const orders=db.orders.filter(o=>inRange(o.received,a,b)),expenses=db.expenses.filter(x=>inRange(x.date,a,b));
 const tailoring=orders.reduce((s,x)=>s+Number(x.price||0),0),expenseTotal=expenses.reduce((s,x)=>s+Number(x.amount||0),0),cash=orders.reduce((s,x)=>s+Number(x.paid||0),0),profit=tailoring-expenseTotal;
 $('finTailoring').textContent=money(tailoring);if($('finFabric'))$('finFabric').textContent=money(0);$('finExpenses').textContent=money(expenseTotal);if($('finCogs'))$('finCogs').textContent=money(0);$('finProfit').textContent=money(profit);$('finCash').textContent=money(cash);
 $('financeBreakdown').innerHTML='<article class="item"><b>خیاطی</b><p>'+orders.length+' سفارش · فروش ثبت‌شده '+money(tailoring)+' افغانی</p></article><article class="item"><b>هزینه‌ها</b><p>خیاطی: '+money(expenses.filter(x=>x.category==='tailoring').reduce((s,x)=>s+Number(x.amount||0),0))+' · عمومی: '+money(expenses.filter(x=>!x.category||x.category==='general').reduce((s,x)=>s+Number(x.amount||0),0))+'</p></article>';
 drawFinanceChart(orders,[],expenses);
}
window.renderFinance=renderFinance;window.financeToday=()=>{let d=faDate();$('financeFrom').value=d;$('financeTo').value=d;renderFinance()};
function drawFinanceChart(orders,fabric,expenses){const c=$('financeChart');if(!c)return;const ctx=c.getContext('2d'),w=c.clientWidth||600,h=220,dpr=window.devicePixelRatio||1;c.width=w*dpr;c.height=h*dpr;ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);const vals=[orders.reduce((s,x)=>s+Number(x.price||0),0),expenses.reduce((s,x)=>s+Number(x.amount||0),0)];const labels=['فروش خیاطی','هزینه‌ها'],max=Math.max(1,...vals),barW=Math.min(70,(w-70)/3);ctx.font='12px Tahoma';ctx.textAlign='center';vals.forEach((v,i)=>{const x=35+i*(w-50)/3+10,bh=(h-65)*v/max;ctx.fillStyle=['#277b78','#d3a94e','#547b9b'][i];ctx.fillRect(x,h-42-bh,barW,bh);ctx.fillStyle='#334155';ctx.fillText(money(v),x+barW/2,h-48-bh);ctx.fillText(labels[i],x+barW/2,h-18)})}
const oldExpenseSubmit=$('expenseForm').onsubmit;
$('expenseForm').onsubmit=function(e){const cat=$('expenseCategory').value;oldExpenseSubmit.call(this,e);if(db.expenses[0]){db.expenses[0].category=cat;localStorage.omidDB=JSON.stringify(db)}};
const oldRender=render;render=function(){oldRender();renderFabric();renderFabricSales()};
db.fabricItems ||= [];db.fabricPurchases ||= [];db.fabricSales ||= [];db.expenses.forEach(x=>x.category ||= 'general');db.orders.forEach(o=>o.businessType ||= 'tailoring');
$('saleDate').value=faDate();$('financeFrom').value=faDate();$('financeTo').value=faDate();
render();renderFinance();

/* Google Drive backup: Native Android + Web OAuth */
(()=>{
 const el=id=>document.getElementById(id);
 const input=el('driveClientId');
 if(!input)return;

 let tokenClient=null,accessToken=null,expiresAt=0,pending=null;

 const status=s=>{
   if(el('driveStatus'))el('driveStatus').textContent=s;
 };

 const ready=ok=>{
   ['driveBackup','driveRestore'].forEach(id=>{
     if(el(id))el(id).disabled=!ok;
   });
 };

 const isNative=()=>!!window.Capacitor?.isNativePlatform?.();

 const configuredId=String(window.OMID_GOOGLE_CLIENT_ID||'').trim();
 const savedId=String(localStorage.getItem('omidGoogleClientId')||'').trim();
 const validId=id=>id.endsWith('.apps.googleusercontent.com');
 input.value=validId(configuredId)?configuredId:(validId(savedId)?savedId:'');
 if(savedId&&!validId(savedId))localStorage.removeItem('omidGoogleClientId');

 function init(){
   if(!window.google?.accounts?.oauth2){
     status('کتابخانه ورود گوگل هنوز بارگذاری نشده؛ چند ثانیه صبر کن.');
     return false;
   }

   const id=input.value.trim();
   if(!id){
     status('تنظیمات ورود گوگل کامل نیست؛ لطفاً برنامه را به‌روز کن.');
     return false;
   }

   tokenClient=google.accounts.oauth2.initTokenClient({
     client_id:id,
     scope:'https://www.googleapis.com/auth/drive.file',
     callback:r=>{
       if(r.error){
         pending=null;ready(false);
         status('اتصال گوگل ناموفق بود: '+r.error);
         return;
       }
       accessToken=r.access_token;
       expiresAt=Date.now()+(Number(r.expires_in||3600)-60)*1000;
       ready(true);
       status('حساب گوگل وصل شد.');
       if(pending){
         const fn=pending;
         pending=null;
         fn();
       }
     }
   });

   return true;
 }

 async function authorize(fn){
   if(isNative()){
     try{
       if(!window.omidNativeGoogleLogin){
         throw Error('ماژول ورود گوگل اندروید بارگذاری نشده است.');
       }

       if(!accessToken||Date.now()>=expiresAt){
         status('در حال اتصال به حساب گوگل در اندروید…');
         accessToken=await window.omidNativeGoogleLogin();

         if(!accessToken){
           throw Error('توکن Google Drive دریافت نشد.');
         }

         expiresAt=Date.now()+40*60*1000;
         ready(true);
         status('حساب گوگل وصل شد.');
       }

       await fn();
     }catch(e){
       status('اتصال گوگل ناموفق بود: '+(e.message||e));
       console.error(e);
     }
     return;
   }

   pending=fn;

   if(!tokenClient&&!init())return;

   if(!accessToken||Date.now()>=expiresAt){
     tokenClient.requestAccessToken({prompt:'consent'});
     return;
   }

   pending=null;
   await fn();
 }

 async function api(url,opts={}){
   if(!accessToken||Date.now()>=expiresAt){
     throw Error('نشست گوگل منقضی شده؛ دوباره حساب گوگل را وصل کن.');
   }

   const r=await fetch(url,{
     ...opts,
     headers:{
       ...(opts.headers||{}),
       Authorization:'Bearer '+accessToken
     }
   });

   if(!r.ok){
     throw Error('Google Drive '+r.status+': '+(await r.text()).slice(0,180));
   }

   return r;
 }

 async function latest(){
   const q=encodeURIComponent("name='OMID_TAILOR_Backup.json' and trashed=false");
   const r=await api(
     'https://www.googleapis.com/drive/v3/files?q='+q+'&orderBy=modifiedTime%20desc&pageSize=1&fields=files(id,name,modifiedTime)'
   );
   return (await r.json()).files?.[0]||null;
 }

 async function backup(){
   try{
     status('در حال ذخیره پشتیبان در Google Drive…');

     const liveDb=window.omidGetDB?.()||JSON.parse(localStorage.getItem('omidDB')||'{}');
     localStorage.setItem('omidDB',JSON.stringify(liveDb));
     const data=JSON.stringify(liveDb,null,2);

     const f=await latest();

     if(f){
       await api(
         'https://www.googleapis.com/upload/drive/v3/files/'+f.id+'?uploadType=media',
         {
           method:'PATCH',
           headers:{'Content-Type':'application/json'},
           body:data
         }
       );
     }else{
       const boundary='omid_backup_'+Date.now();
       const meta={
         name:'OMID_TAILOR_Backup.json',
         mimeType:'application/json'
       };

       const body=
         '--'+boundary+'\r\n'+
         'Content-Type: application/json; charset=UTF-8\r\n\r\n'+
         JSON.stringify(meta)+'\r\n'+
         '--'+boundary+'\r\n'+
         'Content-Type: application/json\r\n\r\n'+
         data+'\r\n'+
         '--'+boundary+'--';

       await api(
         'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
         {
           method:'POST',
           headers:{
             'Content-Type':'multipart/related; boundary='+boundary
           },
           body
         }
       );
     }

     status('پشتیبان با موفقیت در Google Drive ذخیره شد.');
   }catch(e){
     status(e.message);
     console.error(e);
   }
 }

 async function restore(){
   if(!confirm('اطلاعات فعلی این دستگاه با آخرین پشتیبان Google Drive جایگزین شود؟ ابتدا از اطلاعات فعلی پشتیبان بگیر.')){
     return;
   }

   try{
     status('در حال جستجوی پشتیبان…');

     const f=await latest();

     if(!f){
       throw Error('فایل پشتیبان OMID TAILOR در این حساب پیدا نشد.');
     }

     const d=await(
       await api('https://www.googleapis.com/drive/v3/files/'+f.id+'?alt=media')
     ).json();

     if(!Array.isArray(d.customers)||!Array.isArray(d.orders)){
       throw Error('فایل پشتیبان معتبر نیست.');
     }

     d.expenses||=[];
     d.debtEntries||=[];
     d.fabricItems||=[];
     d.fabricPurchases||=[];
     d.fabricSales||=[];

     localStorage.setItem('omidDB',JSON.stringify(d));

     status('بازیابی انجام شد؛ برنامه دوباره بارگذاری می‌شود.');
     setTimeout(()=>location.reload(),700);

   }catch(e){
     status(e.message);
     console.error(e);
   }
 }

 el('driveConnect')?.addEventListener('click',()=>{
   if(isNative()){
     authorize(async()=>{
       status('حساب گوگل اندروید وصل شد.');
     });
     return;
   }

   if(!input.value.trim()){
     return status('اتصال گوگل آماده نیست؛ برنامه را به‌روز کن و دوباره تلاش کن.');
   }

   if(!init())return;
   authorize(async()=>{});
 });

 el('driveBackup')?.addEventListener('click',()=>{
   authorize(backup);
 });

 el('driveRestore')?.addEventListener('click',()=>{
   authorize(restore);
 });

})();


/* Reversible Persian-English interface translation */
(function(){
 const dict={
 'خانه':'Home','مشتریان و اندازه‌ها':'Customers & Measurements','سفارشات جاری':'Current Orders','تکمیل‌شده':'Completed','طلب‌ها':'Debts','گزارش و هزینه‌ها':'Reports & Expenses','تاریخچه روزانه':'Daily History','سود و نمودارها':'Profit & Charts','تنظیمات':'Settings','داشبورد':'Dashboard','مشتریان':'Customers','سفارش‌ها':'Orders','طلب مشتریان':'Customer Debts','مشتریان ثبت‌شده امروز':'Customers Registered Today','دسترسی سریع':'Quick Access','مشاهده سفارش‌ها':'View Orders','نمونه‌کارهای خیاطی':'Tailoring Portfolio','گالری مدل لباس‌ها':'Clothing Models Gallery','ثبت مشتری جدید':'Add New Customer','ثبت مشتری و اندازه جدید':'Add Customer & Measurements','مشتری جدید':'New Customer','بازگشت به مشتریان':'Back to Customers','ویرایش پرونده':'Edit Profile','ویرایش اندازه‌ها':'Edit Measurements','چاپ اندازه‌ها':'Print Measurements','چاپ اندازه و مدل':'Print Measurements & Styles','حذف مشتری':'Delete Customer','جستجوی نام یا شماره تماس':'Search name or phone','نام مشتری':'Customer Name','شماره تماس':'Phone Number','اندازه‌های مشتری':'Customer Measurements','مدل و توضیحات':'Styles & Notes','مدل لباس':'Clothing Style','مدل یخن':'Collar Style','مدل آستین':'Sleeve Style','مدل کیسه':'Pocket Style','ذخیره اندازه‌ها':'Save Measurements','انصراف':'Cancel','مرحله بعد':'Next','مرحله قبل':'Previous','ثبت سفارش جدید':'New Order','تاریخ تحویل (شمسی)':'Delivery Date (Solar Hijri)','انتخاب از تقویم':'Choose from calendar','انتخاب تاریخ شمسی':'Choose Solar Hijri Date','انتخاب تاریخ تحویل':'Choose delivery date','ثبت سفارش':'Save Order','جستجوی مشتری یا شماره سفارش':'Search customer or order number','انتخاب نوع رسید':'Receipt Options','ثبت پرداخت':'Add Payment','تکمیل شد':'Complete','حذف سفارش':'Delete Order','چاپ رسید':'Print Receipt','پرونده سفارش':'Order File','بازگشت':'Back','بستن':'Close','سفارشات تکمیل‌شده':'Completed Orders','ثبت هزینه جدید':'Add New Expense','عنوان هزینه':'Expense Title','مبلغ (افغانی)':'Amount (AFN)','تاریخ هزینه (شمسی)':'Expense Date (Solar Hijri)','توضیحات (اختیاری)':'Notes (optional)','ثبت هزینه':'Save Expense','جستجوی گزارش روزهای گذشته':'Search Past Reports','از تاریخ':'From Date','تا تاریخ':'To Date','جستجوی گزارش':'Search Report','گزارش امروز':"Today's Report",'تنظیمات خیاط‌یار':'Khayyary Settings','هویت خیاطی':'Shop Profile','نام و لوگوی اختصاصی':'Shop name and logo','اندازه‌ها و مدل‌ها':'Measurements & Styles','مدیریت فیلدها و گزینه‌ها':'Manage fields and options','نمایش برنامه':'App Appearance','پوسته و ظاهر':'Theme and appearance','پشتیبان‌گیری':'Backup','ذخیره پشتیبان در سرور':'Save Backup to Server','شروع ارسال پشتیبان به سرور':'Start Server Backup','بازیابی آخرین پشتیبان سرور':'Restore Latest Server Backup','دریافت نسخه پشتیبان به دستگاه':'Download Backup to Device','بازیابی فایل پشتیبان':'Restore Backup File','چاپ و پرینتر':'Printing & Printer','پشتیبانی':'Support','زبان / Language':'Language','زبان برنامه':'App Language','فارسی':'Persian','انگلیسی':'English','مشتری پیدا نشد':'No customer found','هنوز مشتری‌ای امروز ثبت نشده است.':'No customers registered today.','هنوز مشتری ثبت نشده است.':'No customers yet.','سفارش جاری وجود ندارد.':'No current orders.','هنوز سفارشی تکمیل نشده است.':'No completed orders yet.','هیچ طلب باقی‌مانده‌ای ثبت نشده است.':'No outstanding debts.','هنوز بدهکاری ثبت نشده است؛ برای شروع «افزودن بدهکار» را بزن.':'No debtors yet. Tap “Add Debtor” to begin.','افزودن بدهکار':'Add Debtor','افزودن بدهکار جدید':'Add New Debtor','نام بدهکار':'Debtor Name','مبلغ طلب (افغانی)':'Debt Amount (AFN)','شرح طلب (اختیاری)':'Debt Description (optional)','ذخیره بدهکار':'Save Debtor','طلب جدید':'New Debt','ثبت رسید':'Record Payment','ثبت رسید پرداخت':'Record Payment','سابقه کامل تراکنش‌ها':'Full Transaction History','مجموع طلب فعلی':'Current Debt Total','ساخت PDF پرونده':'Create Account PDF','مشاهده پرونده و سابقه تراکنش‌ها ←':'View File & Transaction History →','تاریخ و ساعت دقیق به‌صورت خودکار هنگام ذخیره ثبت می‌شود.':'Exact date and time are saved automatically.','مبلغ را درست وارد کن.':'Enter a valid amount.','روشن':'Light','تیره':'Dark','نام خیاطی':'Shop Name','لوگوی خیاطی':'Shop Logo','ذخیره نام و لوگو':'Save Name & Logo','جستجوی چاپگرهای جفت‌شده':'Find Paired Printers','انتخاب چاپگر':'Select Printer','اتصال به چاپگر انتخاب‌شده':'Connect Selected Printer','قطع اتصال':'Disconnect','چاپ آزمایشی':'Test Print','مدل چاپگر':'Printer Model','عرض کاغذ':'Paper Width','نوع اتصال':'Connection Type','کاربرد':'Usage','مشتریان ثبت‌شده':'Registered Customers','سفارش‌های ثبت‌شده':'Registered Orders','سفارش‌های این بازه':'Orders in This Period','دریافتی‌های این بازه':'Payments in This Period','مجموع فروش':'Total Sales','مجموع هزینه‌ها':'Total Expenses','دریافتی':'Payments Received','سود خالص':'Net Profit','مشتری':'Customer','شماره سفارش':'Order Number','تاریخ ثبت':'Created Date','تاریخ تحویل':'Delivery Date','مبلغ کل':'Total Amount','پیش‌پرداخت':'Deposit','باقی‌مانده':'Remaining Balance','متراژ پارچه':'Fabric Length','افغانی':'AFN','مدیریت انبار پارچه':'Fabric Inventory','ثبت خرید پارچه':'Add Fabric Purchase','ثبت فروش پارچه':'Save Fabric Sale','گزارش روزانه و هزینه‌ها':'Daily Reports & Expenses','سفارش‌ها':'Orders','طلب مشتریان':'Customer Debts','مشتریان و اندازه‌ها':'Customers & Measurements','نام کاربری یا شماره تلفن':'Username or phone number','رمز عبور':'Password','ورود به حساب':'Sign In','ساخت حساب رایگان':'Create Free Account','پروفایل':'Profile','خروج':'Log Out'
 };
 let lang='fa',busy=false;
 function applyText(root){
  if(!root)return;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  let node;
  while((node=walker.nextNode())){
   const current=node.nodeValue;
   let original=node.__khayyaryFaText;
   if(original===undefined||current!==node.__khayyaryLastText){original=current;node.__khayyaryFaText=original}
   const trimmed=original.trim(),translated=lang==='en'?(dict[trimmed]||trimmed):trimmed;
   const leading=original.match(/^\\s*/)?.[0]||'',trailing=original.match(/\\s*$/)?.[0]||'';
   const output=leading+translated+trailing;
   if(node.nodeValue!==output){node.nodeValue=output;node.__khayyaryLastText=output}else node.__khayyaryLastText=output;
  }
  if(root.querySelectorAll)root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(el=>{
   ['placeholder','aria-label','title'].forEach(attr=>{
    if(!el.hasAttribute(attr))return;
    const current=el.getAttribute(attr),prop='__khayyaryFa_'+attr;
    if(el[prop]===undefined||current!==el['__khayyaryLast_'+attr])el[prop]=current;
    const original=el[prop],translated=lang==='en'?(dict[original]||original):original;
    el.setAttribute(attr,translated);el['__khayyaryLast_'+attr]=translated;
   });
  });
 }
 window.applyKhayyaryLanguage=function(value){
  lang=value==='en'?'en':'fa';
  document.documentElement.lang=lang;
  document.documentElement.dir=lang==='en'?'ltr':'rtl';
  applyText(document.body);
  const button=document.getElementById('sideLanguageButton');
  if(button)button.innerHTML='<span aria-hidden="true">🌐</span><b>'+(lang==='en'?'فارسی':'English')+'</b>';
 };
 const observer=new MutationObserver(records=>{
  if(busy)return;
  records.forEach(record=>record.addedNodes.forEach(node=>{
   if(node.nodeType===1)applyText(node);
   else if(node.nodeType===3&&node.parentElement)applyText(node.parentElement);
  }));
 });
 if(document.body)observer.observe(document.body,{childList:true,subtree:true});
 const id=localStorage.getItem('omidBoundUser'),key=id?'khayyaryLanguage:'+id:'khayyaryLanguage';
 window.applyKhayyaryLanguage(localStorage.getItem(key)||'fa');
})();

/* Unified line icons for app sections */
(function(){
 const p={home:'<path d="m3 10 9-7 9 7v10H4z"/>',customers:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3 2-5 6-5s6 2 6 5m2-9a3 3 0 1 0 0-6m1 9c2 1 3 2 3 5"/>',orders:'<path d="M6 3h9l4 4v14H6zM15 3v5h4M9 13h7M9 17h7"/>',completed:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',debts:'<circle cx="12" cy="12" r="9"/><path d="M15 8H11a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9m3-11v14"/>',daily:'<path d="M4 4h16v16H4zM8 8h8M8 12h8M8 16h5"/>',dailyHistory:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',finance:'<path d="M4 19V5M4 19h17M7 15l4-4 3 2 5-7"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M19 13l2 1-2 4-2-1-2 1v2H9v-2l-2-1-2 1-2-4 2-1v-2L3 9l2-4 2 1 2-1V3h6v2l2 1 2-1 2 4-2 1z"/>',print:'<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v7H6z"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 3-6 8-6s7 2 8 6"/>',measure:'<path d="M4 5h16v14H4zM8 5v4m4-4v2m4-2v4m-8 6v2m4-4v4m4-2v2"/>',backup:'<path d="M12 16V4m-4 4 4-4 4 4M4 15v5h16v-5"/>',appearance:'<circle cx="12" cy="12" r="9"/><path d="M12 3v18a9 9 0 0 0 0-18"/>',support:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5m0 3h.01"/>',admin:'<path d="M4 20V5l8-3 8 3v15zM9 10h6m-6 4h6"/>'};
 const icon=k=>'<svg class="section-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(p[k]||p.settings)+'</svg>';
 function apply(){document.querySelectorAll('[data-tab]').forEach(e=>{if(!e.querySelector('.section-icon'))e.insertAdjacentHTML('afterbegin',icon(e.dataset.tab))});document.querySelectorAll('.settings-tile').forEach(e=>{const m=e.getAttribute('onclick')||'',k=m.includes("'profile'")?'profile':m.includes("'measure'")?'measure':m.includes("'appearance'")?'appearance':m.includes("'backup'")?'backup':m.includes("'printer'")?'print':m.includes("'admin'")?'admin':m.includes('openSupport')?'support':'settings',s=e.querySelector('span');if(s){s.innerHTML=icon(k);s.classList.add('settings-icon-wrap')}});document.querySelectorAll('.print-action').forEach(e=>{e.innerHTML=icon('print')+e.textContent.replace('▤','').trim()});const b=document.getElementById('openJalaliCalendar');if(b)b.innerHTML=icon('calendar')+' انتخاب تاریخ شمسی'}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply,{once:true});else apply();
})();
