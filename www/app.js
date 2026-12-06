const $=id=>document.getElementById(id); let keys=['قد','شانه','آستین','بغل','شلوار','یخن','دم پاچه','دم آستین'];
const collars=['انتخاب کنید','واسکتی','شعبازی','چپه یخن','دیزاین','ملی','عربی','سرشانه','خامک'], sleeves=['انتخاب کنید','ساده','ساده کمبر','کفک','چاک دار','بلوتوث','محراب','چتکه دار'], bags=['انتخاب کنید','کیسه رو','کیسه ملایی','کیسه جاقلمی','کیسه پرک دار'];
let db=JSON.parse(localStorage.omidDB||'{"customers":[],"orders":[],"expenses":[],"nextOrderNumber":1}');
db.customers ||= [];db.orders ||= [];db.expenses ||= [];db.debtEntries ||= [];db.settings ||= {};db.nextOrderNumber ||= Math.max(1,...db.orders.map(o=>Number(o.orderNo)||0))+1;db.orders.forEach(o=>{if(!o.orderNo){o.orderNo=String(db.nextOrderNumber++).padStart(3,'0')}o.status ||= 'current';o.payments ||= []});const save=()=>{localStorage.omidDB=JSON.stringify(db);render();window.omidCloud?.queueSave(db)};
function faDate(d=new Date()){let p=new Intl.DateTimeFormat('en-u-ca-persian-nu-latn',{year:'numeric',month:'numeric',day:'numeric'}).formatToParts(d),v={};p.forEach(x=>v[x.type]=x.value);return `${v.year}/${Number(v.month)}/${Number(v.day)}`}
$('today').textContent=faDate();setInterval(()=>$('today').textContent=faDate(),60000);
let khayyaryTabHistory=['home'];
function tab(id){const previous=document.querySelector('.tab.active')?.id||'home';if(previous!==id){khayyaryTabHistory.push(id);if(khayyaryTabHistory.length>30)khayyaryTabHistory.shift()}document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x.id===id));document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x.dataset.tab===id))}
window.tab=tab;
window.handleKhayyaryBack=()=>{
 const openDialog=[...document.querySelectorAll('dialog[open]')].pop();if(openDialog){openDialog.close();return true}
 if(document.body.classList.contains('menu-open')){closeSideMenu();return true}
 const detail=$('settingDetail');if(detail&&!detail.hidden){window.closeSetting?.();return true}
 if(khayyaryTabHistory.length>1){khayyaryTabHistory.pop();const prev=khayyaryTabHistory[khayyaryTabHistory.length-1]||'home';document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x.id===prev));document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x.dataset.tab===prev));return true}
 if((document.querySelector('.tab.active')?.id||'home')!=='home'){tab('home');return true}
 return false;
};
window.addEventListener('popstate',()=>{if(window.handleKhayyaryBack())history.pushState({khayyary:true},'','#app')});
history.replaceState({khayyary:true},'','#app');history.pushState({khayyary:true},'','#app');
document.addEventListener('DOMContentLoaded',()=>{
 const cap=window.KhayyaryApp||window.Capacitor?.Plugins?.App;
 cap?.addListener?.('backButton',()=>{if(!window.handleKhayyaryBack())cap.exitApp?.()});
});
document.querySelectorAll('nav button,.side-menu [data-tab]').forEach(b=>b.onclick=()=>{tab(b.dataset.tab);closeSideMenu()});
function openSideMenu(){const menu=$('sideMenu'),backdrop=$('sideMenuBackdrop');if(menu){menu.classList.add('open');menu.setAttribute('aria-hidden','false')}if(backdrop)backdrop.hidden=false;document.body.classList.add('menu-open')}window.openSideMenu=openSideMenu;
function closeSideMenu(){const menu=$('sideMenu'),backdrop=$('sideMenuBackdrop');if(menu){menu.classList.remove('open');menu.setAttribute('aria-hidden','true')}if(backdrop)backdrop.hidden=true;document.body.classList.remove('menu-open')}window.closeSideMenu=closeSideMenu;
async function toggleAppLanguage(){
 const id=localStorage.getItem('omidBoundUser');if(!id)return alert('ابتدا وارد حساب شو.');
 const key='khayyaryLanguage:'+id,current=localStorage.getItem(key)||'fa',next=current==='fa'?'en':'fa';
 try{const ok=await window.omidCloud?.saveLanguage?.(next);if(!ok)throw new Error('ذخیره زبان در حساب انجام نشد.');localStorage.setItem(key,next);window.applyKhayyaryLanguage?.(next)}
 catch(e){alert('تغییر زبان ذخیره نشد: '+(e.message||'خطا'))}
}window.toggleAppLanguage=toggleAppLanguage;
function showSubscriptionInfo(){const dialog=$('subscriptionDialog');if(!dialog)return;const info=window.omidCloud?.getSubscriptionSummary?.();const plan=$('subscriptionPlanText'),remaining=$('subscriptionRemainingText');if(!info){if(plan)plan.textContent='اطلاعات اشتراک هنوز از سرور دریافت نشده است.';if(remaining)remaining.textContent='';}else if(info.plan==='admin'){if(plan)plan.textContent='طرح مدیر اصلی';if(remaining)remaining.textContent='اعتبار: دائمی و بدون انقضا';}else{if(plan)plan.textContent=info.active?'اشتراک فعال':'اشتراک غیرفعال';if(remaining)remaining.textContent=info.daysRemaining>0?'زمان باقی‌مانده: '+info.daysRemaining+' روز':'اعتبار باقی‌مانده: پایان یافته';}dialog.showModal()}window.showSubscriptionInfo=showSubscriptionInfo;
function fillSelect(id,arr){$(id).innerHTML=arr.map((x,i)=>`<option value="${i?x:''}">${x}</option>`).join('')}fillSelect('collar',collars);fillSelect('sleeve',sleeves);fillSelect('bag',bags);
function newCustomer(){ $('customerForm').reset();$('customerId').value='';$('customerTitle').textContent='ثبت مشتری و اندازه‌ها';$('customerDialog').showModal()}window.newCustomer=newCustomer;
function editCustomer(id){let c=db.customers.find(x=>x.id===id);if(!c)return;$('customerForm').reset();$('customerId').value=id;$('cName').value=c.name;$('cPhone').value=c.phone||'';c.measures.forEach((v,i)=>$('m'+i).value=v||'');$('collar').value=c.collar||'';$('sleeve').value=c.sleeve||'';$('bag').value=c.bag||'';$('customerDetails').value=c.details||'';$('customerTitle').textContent='ویرایش پرونده مشتری';$('customerDialog').showModal()}window.editCustomer=editCustomer;
$('customerForm').onsubmit=e=>{e.preventDefault();if(Number($('customerForm').dataset.step||1)<3){window.customerWizardNext?.();return}let id=$('customerId').value||String(Date.now()),old=db.customers.find(x=>x.id===id),c={id,name:$('cName').value.trim(),phone:$('cPhone').value,measures:keys.map((_,i)=>$('m'+i)?.value||''),measureLabels:[...keys],measureData:window.buildMeasureData?.(old,keys.map((_,i)=>$('m'+i)?.value||''))||{},collar:$('collar').value,sleeve:$('sleeve').value,bag:$('bag').value,details:$('customerDetails').value.trim(),createdAt:old?.createdAt||new Date().toISOString()};if(old)Object.assign(old,c);else db.customers.unshift(c);save();closeDialog('customerDialog')};
function newOrder(id){let c=db.customers.find(x=>x.id===id);if(!c)return;$('orderForm').reset();$('orderCustomer').value=id;$('orderCustomerName').textContent='مشتری: '+c.name;$('measureSummary').textContent='اندازه‌ها: '+keys.map((k,i)=>k+' '+(c.measures[i]||'—')).join('، ')+' | یخن: '+(c.collar||'—')+' | آستین: '+(c.sleeve||'—')+' | کیسه: '+(c.bag||'—')+(c.details?' | جزئیات اضافی: '+c.details:'');$('orderDialog').showModal()}window.newOrder=newOrder;
$('orderForm').onsubmit=e=>{e.preventDefault();let c=db.customers.find(x=>x.id===$('orderCustomer').value);if(!c)return;let o={id:String(Date.now()),createdAt:new Date().toISOString(),orderNo:String(db.nextOrderNumber++).padStart(3,'0'),status:'current',customerId:c.id,customerName:c.name,phone:c.phone,measures:window.measureValuesFor?.(c)||[...c.measures],measureLabels:[...keys],collar:c.collar,sleeve:c.sleeve,bag:c.bag,details:c.details||'',meters:$('meters').value,price:Number($('price').value),paid:Number($('paid').value||0),payments:[],received:faDate(),delivery:$('delivery').value.trim()};db.orders.unshift(o);save();closeDialog('orderDialog');chooseReceipt(o)};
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
 '<div class="customer-detail-actions"><button class="gold" onclick="newOrder(\''+safeId+'\')">＋ ثبت سفارش جدید</button><button onclick="editCustomer(\''+safeId+'\')">ویرایش اندازه‌ها</button></div>';
 tab('customerDetailPage');
};
window.closeCustomerDetail=function(){tab('customers');window.currentCustomerDetailId=null};

function orderCard(o,done=false){let balance=Math.max(0,Number(o.price||0)-Number(o.paid||0));return `<article class="item"><b>${esc(o.customerName)}</b><small>سفارش ${o.orderNo||o.id} · وصول ${o.received}</small><p>متراژ: ${esc(o.meters)} | کل: ${Number(o.price).toLocaleString('fa-IR')} | پرداخت: ${Number(o.paid||0).toLocaleString('fa-IR')} | باقی: ${balance.toLocaleString('fa-IR')}</p><p>تحویل: ${esc(o.delivery||'تعیین نشده')} · وضعیت: ${done?'تکمیل‌شده':'در حال انجام'}</p><div class="actions"><button onclick="openReceiptChoices('${o.id}')">انتخاب نوع رسید</button>${!done?`<button onclick="addPayment('${o.id}')">ثبت پرداخت</button><button class="gold" onclick="completeOrder('${o.id}')">تکمیل شد</button>`:''}</div></article>`}
function renderOrders(){let q=$('orderSearch').value.toLowerCase();$('orderList').innerHTML=db.orders.filter(o=>o.status!=='completed'&&(o.customerName+(o.orderNo||o.id)).toLowerCase().includes(q)).map(o=>orderCard(o)).join('')||'<p class="muted">سفارش جاری وجود ندارد.</p>'; $('completedList').innerHTML=db.orders.filter(o=>o.status==='completed').map(o=>orderCard(o,true)).join('')||'<p class="muted">هنوز سفارشی تکمیل نشده است.</p>';let balances={};db.orders.forEach(o=>{balances[o.customerId]=(balances[o.customerId]||0)+Math.max(0,Number(o.price)-Number(o.paid||0))});renderDebts();}

/* Customer and non-tailoring debt ledger */
db.debtEntries ||= [];
const debtMoney=n=>Number(n||0).toLocaleString('fa-IR',{maximumFractionDigits:2});
function customerDebtData(id){
 const customer=db.customers.find(c=>c.id===id),orders=db.orders.filter(o=>o.customerId===id),entries=db.debtEntries.filter(x=>x.customerId===id);
 const orderBalance=orders.reduce((s,o)=>s+Math.max(0,Number(o.price||0)-Number(o.paid||0)),0),extra=entries.reduce((s,x)=>s+Number(x.balance||0),0);
 return {customer,orders,entries,orderBalance,extra,total:orderBalance+extra};
}
window.openDebtDialog=id=>{
 const form=$('debtForm');if(!form)return;form.reset();
 $('debtCustomer').innerHTML='<option value="">طلب خارج از خیاطی / شخص دیگر</option>'+db.customers.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>').join('');
 $('debtCustomer').value=id||'';const c=db.customers.find(x=>x.id===id);
 $('debtParty').value=c?.name||'';$('debtPhone').value=c?.phone||'';$('debtDate').value=faDate();$('debtDialog').showModal();
};
$('debtForm')?.addEventListener('submit',e=>{
 e.preventDefault();const id=$('debtCustomer').value,c=db.customers.find(x=>x.id===id),party=c?c.name:$('debtParty').value.trim(),phone=c?.phone||$('debtPhone').value.trim();
 const amount=Number($('debtAmount').value),type=$('debtKind').value,date=$('debtDate').value.trim()||faDate(),note=$('debtNote').value.trim();
 if(!party||amount<=0||dateKey(date)===null)return alert('نام، مبلغ و تاریخ را درست وارد کن.');
 db.debtEntries.unshift({id:String(Date.now()),customerId:id||null,party,phone,description:note||'طلب ثبت‌شده',balance:type==='increase'?amount:-amount,created:date,transactions:[{type,amount,date,note:note||'ثبت اولیه'}]});
 save();$('debtDialog').close();
});
window.adjustDebt=(id,type)=>{
 const x=db.debtEntries.find(v=>v.id===id);if(!x)return;const amount=Number(prompt(type==='increase'?'مبلغ طلب جدید:':'مبلغ تسویه:',''));
 if(!Number.isFinite(amount)||amount<=0)return alert('مبلغ معتبر نیست.');
 if(type==='decrease'&&amount>Number(x.balance||0))return alert('مبلغ تسویه از مانده بیشتر است.');
 const note=prompt('شرح تراکنش:','')||'بدون شرح';x.balance=Number(x.balance||0)+(type==='increase'?amount:-amount);
 x.transactions||=[];x.transactions.push({type,amount,date:faDate(),note});save();
};
window.adjustCustomerDebt=(id,type)=>{
 const d=customerDebtData(id),c=d.customer;if(!c)return;const amount=Number(prompt(type==='increase'?'مبلغ طلب جدید:':'مبلغ تسویه:',''));
 if(!Number.isFinite(amount)||amount<=0)return alert('مبلغ معتبر نیست.');
 if(type==='decrease'&&amount>d.total)return alert('مبلغ تسویه از مجموع بدهی بیشتر است.');
 const note=prompt('شرح تراکنش:','')||(type==='increase'?'طلب جدید':'تسویه');
 db.debtEntries.unshift({id:String(Date.now()),customerId:id,party:c.name,phone:c.phone||'',description:note,balance:type==='increase'?amount:-amount,created:faDate(),transactions:[{type,amount,date:faDate(),note}]});save();
};
window.deleteDebtEntry=id=>{if(confirm('این حساب و سابقه آن حذف شود؟')){db.debtEntries=db.debtEntries.filter(x=>x.id!==id);save()}};
function debtFileText(id){
 const d=customerDebtData(id);if(!d.customer)return '';
 const out=['پرونده حساب مشتری - خیاط‌یار','نام: '+d.customer.name,'شماره تماس: '+(d.customer.phone||'ثبت نشده'),'طلب سفارش‌ها: '+debtMoney(d.orderBalance)+' افغانی','طلب‌های اضافی: '+debtMoney(d.extra)+' افغانی','مجموع بدهی: '+debtMoney(d.total)+' افغانی','','تراکنش‌ها:'];
 d.orders.forEach(o=>{out.push('سفارش '+(o.orderNo||'')+' | مبلغ '+debtMoney(o.price)+' | پرداخت '+debtMoney(o.paid)+' | مانده '+debtMoney(Math.max(0,Number(o.price||0)-Number(o.paid||0))));(o.payments||[]).forEach(p=>out.push('پرداخت '+debtMoney(p.amount)+' در '+(p.date||'—')))});
 d.entries.forEach(x=>{out.push((x.description||'طلب')+' | مانده '+debtMoney(x.balance));(x.transactions||[]).forEach(t=>out.push((t.type==='increase'?'طلب':'تسویه')+' '+debtMoney(t.amount)+' | '+(t.date||'—')+' | '+(t.note||'')))});
 return out.join('\n');
}
function debtEntryFileText(id){
 const x=db.debtEntries.find(v=>String(v.id)===String(id)&&!v.customerId);if(!x)return '';
 const out=['پرونده بدهکار - خیاط‌یار','نام: '+(x.party||'ثبت نشده'),'شماره تماس: '+(x.phone||'ثبت نشده'),'شرح: '+(x.description||'طلب ثبت‌شده'),'مانده: '+debtMoney(x.balance)+' افغانی','','تاریخچه تراکنش‌ها:'];
 (x.transactions||[]).forEach(t=>out.push((t.type==='increase'?'طلب جدید':'تسویه')+' | '+debtMoney(t.amount)+' افغانی | '+(t.date||'—')+' | '+(t.note||'')));
 return out.join('\n');
}
window.openDebtFile=id=>{
 const d=customerDebtData(id),dialog=$('debtFileDialog');let rows=[];
 if(!d.customer){
  const x=db.debtEntries.find(v=>String(v.id)===String(id)&&!v.customerId);if(!x)return;
  $('debtFileTitle').textContent='پرونده بدهکار: '+(x.party||'بدون نام');
  $('debtFileSummary').innerHTML='<p>شماره تماس: '+esc(x.phone||'ثبت نشده')+'</p><p>شرح: '+esc(x.description||'طلب ثبت‌شده')+'</p><h3>مانده طلب: '+debtMoney(x.balance)+' افغانی</h3>';
  (x.transactions||[]).forEach(t=>rows.push('<article class="item"><b>'+(t.type==='increase'?'طلب جدید':'تسویه')+' · '+debtMoney(t.amount)+' افغانی</b><p>'+esc(t.date||'—')+' · '+esc(t.note||'')+'</p></article>'));
  dialog.dataset.customerId='';dialog.dataset.debtEntryId=String(id);
 }else{
  $('debtFileTitle').textContent='پرونده بدهکار: '+d.customer.name;
  $('debtFileSummary').innerHTML='<p>شماره تماس: '+esc(d.customer.phone||'ثبت نشده')+'</p><p>طلب سفارش‌ها: <b>'+debtMoney(d.orderBalance)+' افغانی</b></p><p>طلب‌های اضافی: <b>'+debtMoney(d.extra)+' افغانی</b></p><h3>مجموع مانده: '+debtMoney(d.total)+' افغانی</h3>';
  d.orders.forEach(o=>{rows.push('<article class="item"><b>سفارش '+esc(o.orderNo||'—')+'</b><p>مبلغ '+debtMoney(o.price)+' · پرداخت '+debtMoney(o.paid)+' · مانده '+debtMoney(Math.max(0,Number(o.price||0)-Number(o.paid||0)))+'</p>');(o.payments||[]).forEach(p=>rows.push('<small>پرداخت '+debtMoney(p.amount)+' · '+esc(p.date||'—')+'</small>'));rows.push('</article>')});
  d.entries.forEach(x=>{rows.push('<article class="item"><b>'+esc(x.description||'طلب اضافی')+'</b><p>مانده '+debtMoney(x.balance)+' · '+esc(x.created||'—')+'</p>');(x.transactions||[]).forEach(t=>rows.push('<p class="muted">'+(t.type==='increase'?'طلب':'تسویه')+' '+debtMoney(t.amount)+' · '+esc(t.date||'—')+' · '+esc(t.note||'')+'</p>'));rows.push('</article>')});
  dialog.dataset.customerId=String(id);dialog.dataset.debtEntryId='';
 }
 $('debtFileTransactions').innerHTML=rows.join('')||'<p class="muted">هنوز تراکنشی ثبت نشده است.</p>';dialog.showModal();
};
window.shareDebtFile=async()=>{
 const dialog=$('debtFileDialog'),id=dialog.dataset.customerId,text=dialog.dataset.debtEntryId?debtEntryFileText(dialog.dataset.debtEntryId):debtFileText(id);if(!text)return;
 try{if(navigator.share)await navigator.share({title:'پرونده بدهکار',text});else if(navigator.clipboard){await navigator.clipboard.writeText(text);alert('گزارش کپی شد؛ می‌توانی آن را ارسال کنی.')}else alert(text)}catch(e){if(e.name!=='AbortError')alert('اشتراک‌گذاری انجام نشد.')}
};
window.printDebtFile=()=>{
 const dialog=$('debtFileDialog'),entryId=dialog.dataset.debtEntryId,id=dialog.dataset.customerId;
 const d=entryId?db.debtEntries.find(x=>String(x.id)===String(entryId)):customerDebtData(id),text=entryId?debtEntryFileText(entryId):debtFileText(id);
 if(!text||!d)return;
 const name=entryId?(d.party||'بدهکار'):(d.customer?.name||'مشتری'),body=text.split('\n').map(x=>'<p>'+esc(x)+'</p>').join(''),w=window.open('','_blank');
 if(!w)return alert('اجازه بازکردن پنجره چاپ را بده.');
 w.document.write('<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><title>پرونده بدهی</title><style>body{font-family:Tahoma;padding:24px;line-height:1.9;color:#173e61}p{border-bottom:1px solid #eee;padding:4px}</style><h2>پرونده بدهکار - '+esc(name)+'</h2>'+body+'<button onclick="window.print()">چاپ / ذخیره PDF</button></html>');w.document.close();
};
function renderDebts(){
 const host=$('debtList');if(!host)return;
 const customers=db.customers.map(c=>{const d=customerDebtData(c.id);if(d.total<=0)return '';
 return '<article class="item debt-customer-card" role="button" tabindex="0" data-debtor-id="'+esc(c.id)+'" onclick="if(!event.target.closest(\'button\'))openDebtFile(this.dataset.debtorId)" onkeydown="if((event.key===\'Enter\'||event.key===\' \')&&!event.target.closest(\'button\')){event.preventDefault();openDebtFile(this.dataset.debtorId)}"><b>'+esc(c.name)+'</b><small>'+esc(c.phone||'بدون شماره')+'</small><p>طلب سفارش‌ها: '+debtMoney(d.orderBalance)+' · طلب‌های اضافی: '+debtMoney(d.extra)+'</p><strong>مجموع طلب: '+debtMoney(d.total)+' افغانی</strong><div class="actions"><button class="gold" onclick="event.stopPropagation();openDebtFile(\''+c.id+'\')">پرونده بدهکار</button><button onclick="event.stopPropagation();openDebtDialog(\''+c.id+'\')">طلب جدید</button><button onclick="event.stopPropagation();adjustCustomerDebt(\''+c.id+'\',\'decrease\')">تسویه</button></div></article>'}).join('');
 const others=db.debtEntries.filter(x=>!x.customerId).map(x=>'<article class="item debt-customer-card" role="button" tabindex="0" data-debtor-entry-id="'+esc(x.id)+'" onclick="openDebtFile(this.dataset.debtorEntryId)" onkeydown="if(event.keyCode===13||event.keyCode===32){event.preventDefault();openDebtFile(this.dataset.debtorEntryId)}"><b>'+esc(x.party)+'</b><small>'+esc(x.phone||'بدون شماره')+' · '+esc(x.created||'')+'</small><p>مانده: '+debtMoney(x.balance)+' افغانی</p><div class="actions"><button class="gold" data-entry-id="'+esc(x.id)+'" onclick="event.stopPropagation();openDebtFile(this.dataset.entryId)">پرونده بدهکار</button><button data-entry-id="'+esc(x.id)+'" data-action="increase" onclick="event.stopPropagation();adjustDebt(this.dataset.entryId,this.dataset.action)">طلب جدید</button><button data-entry-id="'+esc(x.id)+'" data-action="decrease" onclick="event.stopPropagation();adjustDebt(this.dataset.entryId,this.dataset.action)">تسویه</button><button data-entry-id="'+esc(x.id)+'" onclick="event.stopPropagation();deleteDebtEntry(this.dataset.entryId)">حذف</button></div></article>').join('');
 host.innerHTML='<div class="heading"><h2>دفتر بدهکاران</h2><button class="gold" onclick="openDebtDialog()">＋ ثبت طلب جدید</button></div>'+(customers+others||'<p class="muted">هیچ طلبی ثبت نشده است.</p>');
}

window.printById=id=>window.openReceiptChoices(id);window.completeOrder=id=>{let o=db.orders.find(x=>x.id===id);if(o&&confirm('این سفارش تکمیل شد و به فهرست تکمیل‌شده منتقل شود؟')){o.status='completed';o.completedDate=faDate();save()}};window.addPayment=id=>{let o=db.orders.find(x=>x.id===id);if(!o)return;let amount=Number(prompt('مبلغ پرداخت جدید را وارد کن:',''));if(!Number.isFinite(amount)||amount<=0)return alert('مبلغ معتبر نیست');if(amount>Number(o.price)-Number(o.paid||0))return alert('مبلغ از باقی‌مانده بیشتر است');o.paid=Number(o.paid||0)+amount;o.payments ||= [];o.payments.push({amount,date:faDate()});save()};window.printerInfo=()=>alert('برای چاپ مستقیم مانند برنامه نمونه، باید نسخه APK اندروید با پشتیبانی بلوتوث کلاسیک SPP و فرمان‌های ESC/POS ساخته شود. نسخه وب/Netlify به‌تنهایی نمی‌تواند این اتصال را روی همه پرینترها برقرار کند.');
function dateKey(s){let m=String(s||'').trim().replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).match(/^(\d{3,4})\/(\d{1,2})\/(\d{1,2})$/);return m?Number(m[1])*10000+Number(m[2])*100+Number(m[3]):null}
function reportRows(from,to){let a=dateKey(from),b=dateKey(to);if(a===null)a=dateKey(faDate());if(b===null)b=a;if(a>b)[a,b]=[b,a];const inside=d=>{let k=dateKey(d);return k!==null&&k>=a&&k<=b};let payments=[];db.orders.forEach(o=>{(o.payments||[]).forEach(x=>{if(inside(x.date))payments.push({name:o.customerName,orderNo:o.orderNo,amount:Number(x.amount)||0,date:x.date})});if(inside(o.received)&&Number(o.paid||0)>0&&!(o.payments||[]).some(x=>x.date===o.received))payments.push({name:o.customerName,orderNo:o.orderNo,amount:Number(o.paid)||0,date:o.received})});return {orders:db.orders.filter(o=>inside(o.received)),expenses:db.expenses.filter(x=>inside(x.date)),payments}}
function drawReport(from,to){let r=reportRows(from,to),expenseSum=r.expenses.reduce((s,x)=>s+Number(x.amount||0),0),paymentSum=r.payments.reduce((s,x)=>s+Number(x.amount||0),0),sales=r.orders.reduce((s,o)=>s+Number(o.price||0),0);$('dailyOrders').textContent=r.orders.length.toLocaleString('fa-IR');$('dailySales').textContent=sales.toLocaleString('fa-IR');$('dailyPayments').textContent=paymentSum.toLocaleString('fa-IR');$('dailyExpenses').textContent=expenseSum.toLocaleString('fa-IR');$('dailyExpenseCount').textContent=r.expenses.length.toLocaleString('fa-IR');$('dailyNet').textContent=(paymentSum-expenseSum).toLocaleString('fa-IR');$('reportHeading').textContent=`هزینه‌ها از ${from} تا ${to}`;$('dailyExpenseList').innerHTML=r.expenses.slice().sort((a,b)=>(dateKey(b.date)||0)-(dateKey(a.date)||0)).map(x=>`<article class="item"><b>${esc(x.title)}</b><small>${esc(x.date)} · ${Number(x.amount).toLocaleString('fa-IR')} افغانی</small><p>${esc(x.note||'بدون توضیحات')}</p><button onclick="deleteExpense('${x.id}')">حذف هزینه</button></article>`).join('')||'<p class="muted">در این بازه هزینه‌ای ثبت نشده است.</p>';$('dailyOrderList').innerHTML=r.orders.map(o=>`<article class="item"><b>${esc(o.customerName)}</b><p>سفارش ${esc(o.orderNo)} · فروش ${Number(o.price||0).toLocaleString('fa-IR')} افغانی</p></article>`).join('')||'<p class="muted">سفارشی در این بازه ثبت نشده است.</p>';$('dailyPaymentList').innerHTML=r.payments.map(x=>`<article class="item"><b>${esc(x.name)}</b><p>${esc(x.date)} · دریافت ${x.amount.toLocaleString('fa-IR')} افغانی</p></article>`).join('')||'<p class="muted">دریافتی ثبت نشده است.</p>'}
function searchDailyReport(){let f=$('reportFrom').value.trim()||faDate(),t=$('reportTo').value.trim()||f;if(dateKey(f)===null||dateKey(t)===null)return alert('تاریخ را به شکل سال/ماه/روز وارد کن؛ مانند ۱۴۰۵/۸/۳۰');drawReport(f,t)}window.searchDailyReport=searchDailyReport;function showTodayReport(){let t=faDate();$('reportFrom').value=t;$('reportTo').value=t;drawReport(t,t)}window.showTodayReport=showTodayReport;
$('expenseForm').onsubmit=e=>{e.preventDefault();let date=$('expenseDate').value.trim()||faDate();if(dateKey(date)===null)return alert('تاریخ را به شکل سال/ماه/روز وارد کن');db.expenses.unshift({id:String(Date.now()),title:$('expenseTitle').value.trim(),amount:Number($('expenseAmount').value),date,note:$('expenseNote').value.trim()});e.target.reset();$('expenseDate').value=faDate();save();$('reportFrom').value=date;$('reportTo').value=date;drawReport(date,date);alert('هزینه ثبت شد')};window.deleteExpense=id=>{if(confirm('این هزینه حذف شود؟')){db.expenses=db.expenses.filter(x=>x.id!==id);save();searchDailyReport()}};
function renderDaily(){if(!$('dailyExpenses'))return;$('expenseDate').value ||= faDate();$('reportFrom').value ||= faDate();$('reportTo').value ||= faDate();drawReport(faDate(),faDate())}window.renderDaily=renderDaily;
function render(){renderCustomers();renderOrders();renderDebts();renderDaily();if($('customerCount'))$('customerCount').textContent=db.customers.length;$('orderCount').textContent=db.orders.filter(o=>o.status!=='completed').length;$('completedCount').textContent=db.orders.filter(o=>o.status==='completed').length;const debtorNames=new Set();db.debtEntries.filter(x=>Number(x.balance)>0).forEach(x=>debtorNames.add(String(x.customerId||x.party||x.id)));db.orders.filter(o=>o.status!=='completed'&&Number(o.price)>Number(o.paid||0)).forEach(o=>debtorNames.add(String(o.customerId||o.customerName||o.id)));if($('debtorCount'))$('debtorCount').textContent=debtorNames.size.toLocaleString('fa-IR');$('debtTotal').textContent=(db.orders.reduce((s,o)=>s+Math.max(0,Number(o.price)-Number(o.paid||0)),0)+db.debtEntries.reduce((s,x)=>s+Math.max(0,Number(x.balance)||0),0)).toLocaleString('fa-IR')}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function closeDialog(id){$(id).close()}window.closeDialog=closeDialog;
function backup(){let a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}));a.href=u;a.download='omid-backup.json';a.click();URL.revokeObjectURL(u)}window.backup=backup;
function restore(e){let f=e.target.files[0];if(!f)return;let r=new FileReader();r.onload=()=>{try{let d=JSON.parse(r.result);if(!Array.isArray(d.customers)||!Array.isArray(d.orders))throw 0;db=d;db.customers ||= [];db.orders ||= [];db.expenses ||= [];db.debtEntries ||= [];db.fabricItems ||= [];db.fabricPurchases ||= [];db.fabricSales ||= [];db.orders.forEach(o=>{o.status ||= 'current';o.payments ||= [];o.businessType ||= 'tailoring'});db.expenses.forEach(x=>x.category ||= 'general');save();alert('پشتیبان بازیابی شد')}catch{alert('فایل پشتیبان معتبر نیست')}};r.readAsText(f)}window.restore=restore;
function setPin(){let p=$('newPin').value;if(!/^\d{4,8}$/.test(p))return alert('رمز باید ۴ تا ۸ رقم باشد');localStorage.omidPin=p;$('newPin').value='';alert('رمز ذخیره شد؛ قفل ورود در این نسخه به‌صورت ساده محلی است')}window.setPin=setPin;
render();if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js');

// گالری نمونه‌کارها
const sampleDBPromise=new Promise((resolve,reject)=>{
 if(!window.indexedDB)return reject(new Error('IndexedDB unavailable'));
 const req=indexedDB.open('OmidSamplesDB',1);
 req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains('samples'))db.createObjectStore('samples',{keyPath:'id',autoIncrement:true})};
 req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>db.close();resolve(db)};
 req.onerror=()=>reject(req.error||new Error('Database open failed'));
 req.onblocked=()=>reject(new Error('Database upgrade blocked'));
});
async function sampleStore(mode,action,value){const d=await sampleDBPromise;return new Promise((resolve,reject)=>{const tx=d.transaction('samples',mode),store=tx.objectStore('samples'),r=action==='all'?store.getAll():action==='add'?store.add(value):store.delete(value);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
window.addSamples=async function(e){
 const input=e?.target,files=[...(input?.files||[])].filter(f=>f.type.startsWith('image/'));
 if(!files.length)return;
 try{
  for(const file of files){
   if(file.size>12*1024*1024){alert('هر عکس باید کمتر از ۱۲ مگابایت باشد: '+file.name);continue}
   const blob=new Blob([await file.arrayBuffer()],{type:file.type||'image/jpeg'});
   await sampleStore('readwrite','add',{name:file.name,blob,created:Date.now()});
  }
  if(input)input.value='';
  await renderSamples();
 }catch(err){console.error('Sample gallery save failed',err);alert('ذخیره عکس انجام نشد. فضای گوشی و اجازه دسترسی را بررسی کن؛ سپس دوباره تلاش کن.')}
};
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

// Admin user list: display shop name and subscription validity, with guarded deletion.
window.loadAdminLicenses=async function(){
 const host=$('adminLicenseList');if(!host)return;
 host.innerHTML='<p class="muted">در حال دریافت فهرست کاربران…</p>';
 try{
  const rows=await window.omidCloud?.loadLicenses?.()||[];
  if(!rows.length){host.innerHTML='<p class="muted">کاربری ثبت نشده است.</p>';return}
  host.innerHTML=rows.map(row=>{
   const id=row.user_id||row.id,shop=row.shop_name||row.business_name||row.username||'نام خیاطی ثبت نشده';
   const expiry=row.expires_at?new Date(row.expires_at).toLocaleDateString('fa-IR'):(row.plan==='admin'?'دائمی':'بدون اعتبار ثبت‌شده');
   const state=row.plan==='admin'?'مدیر اصلی':(row.active===false?'غیرفعال':'اعتبار تا '+expiry);
   return '<article class="item admin-user-card"><b>'+esc(shop)+'</b><small>شناسه: '+esc(String(id||''))+'</small><p>اعتبار اشتراک: '+esc(state)+'</p><button type="button" class="danger" onclick="deleteAdminUser(\''+String(id||'').replace(/'/g,'')+'\')">حذف کاربر</button></article>';
  }).join('');
 }catch(e){host.innerHTML='<p class="muted">بارگذاری کاربران ناموفق بود: '+esc(e.message||'خطا')+'</p>'}
};
window.deleteAdminUser=async function(id){
 if(!id)return alert('شناسه کاربر معتبر نیست.');
 if(String(id)===String(localStorage.getItem('omidBoundUser')||''))return alert('حساب مدیر اصلی قابل حذف نیست.');
 if(!confirm('این کاربر و دسترسی حساب او حذف شود؟ این عمل برگشت‌پذیر نیست.'))return;
 try{const ok=await window.omidCloud?.deleteUser?.(id);if(!ok)throw new Error('سرور حذف کاربر را تأیید نکرد.');await window.loadAdminLicenses();alert('کاربر حذف شد.')}
 catch(e){alert('حذف کاربر انجام نشد: '+(e.message||'خطا'))}
};
window.createAdminCode=async function(){
 const days=Number($('codeDays')?.value||30);
 try{const code=await window.omidCloud?.createActivationCode?.(days);$('newActivationCode').textContent=typeof code==='string'?code:JSON.stringify(code); }
 catch(e){alert('ساخت کد انجام نشد: '+(e.message||'خطا'))}
};

/* Khayyary bilingual interface. Customer-entered data and the approved login page stay unchanged. */
(function(){
const D={
'مدیریت هوشمند خیاطی':'Smart Tailoring Management','تاریخ امروز':'Today','منوی اصلی':'Main Menu','بستن منو':'Close Menu','باز کردن منو':'Open Menu','پروفایل':'Profile','اشتراک':'Subscription','زبان / Language':'Language','Language / زبان':'Language','خیاطی و دوخت حرفه‌ای':'Professional Tailoring','مشاهده تاریخچه روزانه':'View Daily History','دسترسی سریع':'Quick Access','＋ ثبت مشتری و اندازه جدید':'＋ Add Customer & Measurements','مشاهده سفارش‌ها':'View Orders','نمونه‌کارهای خیاطی':'Tailoring Portfolio','گالری مدل لباس‌ها':'Clothing Models Gallery','عکس مدل لباس‌ها و دوخت‌های انجام‌شده را اضافه کن تا همیشه در همین گوشی قابل مشاهده باشند.':'Add photos of clothing models and completed work to view them on this device anytime.','＋ افزودن عکس نمونه‌کار':'＋ Add Portfolio Photo','جستجوی نام یا شماره تماس':'Search name or phone number','جستجوی مشتری یا شماره سفارش':'Search customer or order number','طلب جدید':'New Debt','تسویه / کاهش طلب':'Payment / Reduce Debt','تاریخ (شمسی)':'Date','شرح تراکنش':'Transaction Details','ذخیره':'Save','انصراف':'Cancel','مبلغ دریافتی':'Amount Received','تاریخ فروش (شمسی)':'Sale Date','ثبت فروش پارچه':'Record Fabric Sale','فروش‌های ثبت‌شده':'Recorded Sales','نام خیاطی خود را وارد کنید':'Enter your shop name','پیش‌نمایش لوگو':'Logo Preview','نام اندازه جدید':'New Measurement Name','ابتدا جستجو کن':'Search first','اتصال به چاپگر انتخاب‌شده':'Connect Selected Printer','قطع اتصال':'Disconnect','مراحل ثبت مشتری':'Customer Registration Steps','مرحله اول: مشخصات مشتری':'Step 1: Customer Details','نام مشتری':'Customer Name','شماره تماس':'Phone Number','مرحله بعد':'Next','مرحله قبل':'Previous','مرحله دوم: اندازه‌های مشتری (سانتی‌متر)':'Step 2: Customer Measurements (cm)','مرحله سوم: مدل لباس و توضیحات':'Step 3: Clothing Style & Notes','مدل یخن':'Collar Style','مدل آستین':'Sleeve Style','مدل کیسه':'Pocket Style','توضیحات تکمیلی':'Additional Notes','ذخیره مشتری':'Save Customer','اعتبار اشتراک خیاط‌یار':'Khayyat Yar Subscription','در حال دریافت اطلاعات اشتراک...':'Loading subscription information...','تمدید اشتراک':'Renew Subscription','تاریخ تحویل (شمسی: ۱۴۰۵/۸/۲۹)':'Delivery Date','تاریخ وصول به‌صورت خودکار، تاریخ امروز هنگام ثبت سفارش است.':'The receipt date is automatically set to today when the order is saved.','ثبت سفارش':'Save Order','چاپ رسید مشتری':'Print Customer Receipt','چاپ رسید خیاط':'Print Tailor Receipt','ثبت خرید / ورود پارچه':'Record Fabric Purchase','نام یا نوع پارچه':'Fabric Name or Type','کد یا رنگ (اختیاری)':'Code or Color (optional)','مقدار خرید (متر)':'Purchased Quantity (meters)','قیمت خرید هر متر (افغانی)':'Purchase Price per Meter (AFN)','تاریخ خرید':'Purchase Date','ذخیره خرید':'Save Purchase','قد':'Height','شانه':'Shoulder','آستین':'Sleeve','بغل':'Side','شلوار':'Trousers','یخن':'Collar','دم پاچه':'Trouser Hem','دم آستین':'Sleeve Cuff','انتخاب کنید':'Select','واسکتی':'Waistcoat','شعبازی':'Shabazi','چپه یخن':'Cross Collar','دیزاین':'Design','ملی':'National','عربی':'Arabic','سرشانه':'Shoulder','خامک':'Embroidery','ساده':'Plain','ساده کمبر':'Plain Kamar','کفک':'Cuff','چاک دار':'Slit','بلوتوث':'Bluetooth','محراب':'Mehrab','چتکه دار':'Buttoned','کیسه رو':'Front Pocket','کیسه ملایی':'Mulla Pocket','کیسه جاقلمی':'Pen Pocket','کیسه پرک دار':'Pleated Pocket','تعداد سفارش‌ها':'Total Orders','اندازه‌های مشتری':'Customer Measurements','مدل و توضیحات':'Style & Notes','سفارش‌های مشتری':'Customer Orders','تکمیل‌شده':'Completed','در حال انجام':'In Progress','＋ ثبت سفارش جدید':'＋ Add New Order','ویرایش اندازه‌ها':'Edit Measurements','تعیین نشده':'Not Set','انتخاب نوع رسید':'Select Receipt Type','ثبت پرداخت':'Record Payment','تکمیل شد':'Completed','طلب خارج از خیاطی / شخص دیگر':'Debt Outside the Shop / Other Person','پرونده بدهکار':'Debtor File','دفتر بدهکاران':'Debtors Ledger','＋ ثبت طلب جدید':'＋ Add New Debt','هیچ طلبی ثبت نشده است.':'No debts have been recorded.','پرونده بدهی مشتری':'Customer Debt File','پرونده حساب مشتری - خیاط‌یار':'Customer Account File - Khayyat Yar','مجموع بدهی: ':'Total Debt: ','تراکنش‌ها:':'Transactions:','طلب سفارش‌ها: ':'Order Debt: ','طلب‌های اضافی: ':'Additional Debt: ','گزارش کپی شد؛ می‌توانی آن را ارسال کنی.':'Report copied. You can share it.','اشتراک‌گذاری انجام نشد.':'Sharing failed.','بدون شماره':'No Number','طلب':'Debt','تسویه':'Payment','حذف':'Delete','هزینه‌ها':'Expenses','هزینه ثبت شد':'Expense saved','حذف هزینه':'Delete Expense','فروش خیاطی':'Tailoring Sales','مشتری حضوری':'Walk-in Customer','اطلاعات خرید پارچه را بررسی کن.':'Please check the fabric purchase details.','موجودی جدید به متر را وارد کن:':'Enter the new stock in meters:','مقدار نامعتبر است':'Invalid quantity','نوع پارچه از فهرست حذف شود؟ سوابق فروش حفظ می‌شود.':'Remove this fabric type? Sales history will be preserved.','اطلاعات فروش را بررسی کن.':'Please check the sale details.','موجودی این پارچه کافی نیست.':'Insufficient fabric stock.','پروفایل خیاطی':'Shop Profile','مدیریت اندازه‌ها و مدل‌ها':'Manage Measurements & Styles','نمایش برنامه':'App Appearance','پشتیبان‌گیری':'Backup','چاپ و پرینتر':'Printing & Printer','مدیریت اشتراک‌ها':'Subscription Management','تنظیمات':'Settings','پشتیبانی':'Support','فقط مدیر برنامه دسترسی دارد.':'Only the app administrator has access.','دسترسی مدیر لازم است.':'Administrator access required.','در حال دریافت کاربران...':'Loading users...','کاربری ثبت نشده است.':'No users registered.','نام خیاطی ثبت نشده':'Shop name not set','دائمی':'Lifetime','بدون اعتبار ثبت‌شده':'No expiry recorded','مدیر اصلی':'Main Administrator','غیرفعال':'Inactive','فعال':'Active','اعتبار تا ':'Expires on ','حذف کاربر':'Delete User','شناسه کاربر معتبر نیست.':'Invalid user ID.','این کاربر و دسترسی حساب او حذف شود؟ این عمل برگشت‌پذیر نیست.':'Delete this user and their account access? This cannot be undone.','کاربر حذف شد.':'User deleted.','صندوق پیام‌ها فقط برای مدیر برنامه فعال است.':'The message inbox is available to the app administrator only.','در حال دریافت پیام‌ها...':'Loading messages...','خیاطی بدون نام':'Unnamed Shop','وضعیت: ':'Status: ','علامت‌گذاری به‌عنوان خوانده‌شده':'Mark as Read','هنوز پیامی دریافت نشده است.':'No messages received yet.','پشتیبان بازیابی شد':'Backup restored','فایل پشتیبان معتبر نیست':'Invalid backup file','رمز باید ۴ تا ۸ رقم باشد':'PIN must be 4 to 8 digits','این عکس نمونه‌کار حذف شود؟':'Delete this portfolio photo?','نمونه‌کار خیاطی':'Tailoring Portfolio','بازکردن عکس ممکن نشد':'Could not open image','هنوز نمونه‌کاری اضافه نشده است.':'No portfolio items added yet.','حذف عکس':'Delete Photo','اصلاح موجودی':'Adjust Stock','حذف نوع پارچه':'Delete Fabric Type','انتخاب پارچه':'Select Fabric','نام، مبلغ و تاریخ را درست وارد کن.':'Enter a valid name, amount, and date.','مبلغ معتبر نیست.':'Invalid amount.','مبلغ تسویه از مانده بیشتر است.':'Payment exceeds the remaining balance.','این حساب و سابقه آن حذف شود؟':'Delete this account and its history?','برای چاپ، اجازه بازشدن پنجره چاپ را بده.':'Allow the print window to open.','اجازه بازکردن پنجره چاپ را بده.':'Allow the print window to open.','کتابخانه ورود گوگل هنوز بارگذاری نشده؛ چند ثانیه صبر کن.':'Google sign-in library has not loaded yet. Please wait.','تنظیمات ورود گوگل کامل نیست؛ لطفاً برنامه را به‌روز کن.':'Google sign-in is not fully configured. Please update the app.','حساب گوگل وصل شد.':'Google account connected.','ماژول ورود گوگل اندروید بارگذاری نشده است.':'Android Google sign-in module is not loaded.','در حال اتصال به حساب گوگل در اندروید…':'Connecting to Google account on Android…','توکن Google Drive دریافت نشد.':'Google Drive token was not received.','نشست گوگل منقضی شده؛ دوباره حساب گوگل را وصل کن.':'Google session expired. Please reconnect your Google account.','در حال ذخیره پشتیبان در Google Drive…':'Saving backup to Google Drive…','پشتیبان با موفقیت در Google Drive ذخیره شد.':'Backup saved to Google Drive successfully.','در حال جستجوی پشتیبان…':'Searching for backup…','بازیابی انجام شد؛ برنامه دوباره بارگذاری می‌شود.':'Restore completed. The app will reload.','مشتری':'Customer','خیاط':'Tailor','ثبت اولیه':'Initial Entry','مبلغ طلب جدید:':'New Debt Amount:','مبلغ تسویه:':'Payment Amount:','شرح تراکنش:':'Transaction Details:','مبلغ تسویه از مجموع بدهی بیشتر است.':'Payment exceeds total debt.','فقط تاریخ امروز و ۳۰ روز گذشته قابل مشاهده است.':'Only today and the previous 30 days are available.','برای پشتیبانی خیاط‌یار راهنمایی می‌خواهم.':'I need help with Khayyat Yar support.',"خانه":"Home","مشتریان و اندازه‌ها":"Customers & Measurements","سفارشات جاری":"Current Orders","تکمیل‌شده":"Completed","طلب‌ها":"Debts","گزارش و هزینه‌ها":"Reports & Expenses","تاریخچه روزانه":"Daily History","سود و نمودارها":"Profit & Charts","از ثبت مشتری تا مدیریت سفارش و حسابداری":"From customer registration to orders and accounting","＋ ثبت مشتری جدید":"＋ Add New Customer","داشبورد":"Dashboard","سفارش‌ها":"Orders","بدهکاران":"Debtors","طلب مشتریان":"Customer Debts","مشتریان ثبت‌شده امروز":"Customers Registered Today","هنوز مشتری‌ای امروز ثبت نشده است.":"No customers registered today yet.","＋ مشتری جدید":"＋ New Customer","بازگشت به مشتریان":"Back to Customers","ویرایش پرونده":"Edit File","سفارشات تکمیل‌شده":"Completed Orders","ثبت طلب جدید":"Record New Debt","انتخاب مشتری (اختیاری)":"Select Customer (optional)","نام بدهکار":"Debtor Name","مبلغ (افغانی)":"Amount (AFN)","تاریخچه سفارش‌ها و تراکنش‌ها":"Order & Transaction History","اشتراک‌گذاری":"Share","تهیه PDF / چاپ":"Create PDF / Print","بستن":"Close","گزارش روزانه و هزینه‌ها":"Daily Report & Expenses","دفتر مالی خیاطی":"Tailoring Accounts","＋ ثبت هزینه جدید":"＋ Add New Expense","بخش هزینه":"Expense Category","عمومی":"General","عنوان هزینه":"Expense Title","تاریخ هزینه (شمسی)":"Expense Date","جستجوی گزارش روزهای گذشته":"Search Past Reports","یک تاریخ برای گزارش همان روز یا دو تاریخ برای گزارش یک بازه وارد کن. فرمت: سال/ماه/روز":"Enter one date for a daily report or two dates for a range. Format: year/month/day","از تاریخ":"From Date","تا تاریخ":"To Date","جستجوی گزارش":"Search Reports","گزارش امروز":"Today’s Report","مجموع فروش":"Total Sales","دریافتی":"Received","مجموع هزینه‌ها":"Total Expenses","تعداد هزینه‌ها":"Number of Expenses","دریافتی پس از هزینه":"Net Receipts","هزینه‌های امروز":"Today’s Expenses","سفارش‌های این بازه":"Orders in This Period","دریافتی‌های این بازه":"Receipts in This Period","مدیریت انبار پارچه":"Fabric Inventory","＋ ثبت خرید پارچه":"＋ Record Fabric Purchase","خریدها به موجودی اضافه می‌شوند و میانگین قیمت خرید برای محاسبه سود فروش نگهداری می‌شود.":"Purchases increase stock. Average purchase cost is kept to calculate sales profit.","انواع پارچه":"Fabric Types","موجودی کل (متر)":"Total Stock (meters)","ارزش موجودی":"Stock Value","کم‌موجودی":"Low Stock","فروش مستقل از سفارش خیاطی":"Sale independent of tailoring orders","مقدار (متر)":"Quantity (meters)","قیمت فروش هر متر (افغانی)":"Selling Price per Meter (AFN)","سود خالص و تحلیل مالی":"Net Profit & Financial Analysis","محاسبه گزارش":"Calculate Report","بهای پارچه فروخته‌شده":"Cost of Fabric Sold","سود خالص":"Net Profit","دریافتی نقدی":"Cash Received","نمودار فروش و هزینه‌ها":"Sales & Expenses Chart","نمودار بر اساس تاریخ ثبت فروش و هزینه‌هاست. سود خالص = فروش خیاطی − هزینه‌ها.":"Chart based on sales and expense dates. Net profit = tailoring sales − expenses.","تفکیک عملکرد":"Performance Breakdown","تنظیمات خیاط‌یار":"Khayyat Yar Settings","هویت خیاطی":"Shop Identity","نام و لوگوی اختصاصی":"Custom Name & Logo","اندازه‌ها و مدل‌ها":"Measurements & Styles","مدیریت فیلدها و گزینه‌ها":"Manage Fields & Options","پوسته و ظاهر":"Theme & Appearance","ذخیره و بازیابی از سرور":"Save & Restore from Server","چاپ رسیدها":"Print Receipts","کاربران و کدهای فعال‌سازی":"Users & Activation Codes","بازگشت":"Back","نام خیاطی":"Shop Name","خروج از حساب کاربری":"Log Out","ذخیره نام و لوگو":"Save Name & Logo","نام اندازه‌ها و مدل‌های فرم مشتری را اضافه، ویرایش یا حذف کن. تغییرات برای حساب خودت ذخیره می‌شود.":"Add, edit, or remove measurement fields and customer form styles. Changes are saved to your account.","اندازه‌ها":"Measurements","افزودن اندازه":"Add Measurement","مدل لباس":"Clothing Style","رنگ‌بندی":"Color Theme","روشن":"Light","تیره":"Dark","پشتیبان اختصاصی حساب تو روی سرور ذخیره می‌شود و فقط با همان حساب قابل بازیابی است.":"Your account backup is stored on the server and can only be restored with the same account.","ذخیره پشتیبان در سرور":"Save Backup to Server","شروع ارسال پشتیبان به سرور":"Start Uploading Backup","آماده‌سازی داده‌ها":"Preparing Data","فشرده‌سازی داده‌ها":"Compressing Data","ارسال به سرور":"Uploading to Server","تکمیل و تأیید":"Complete & Verify","بازیابی آخرین پشتیبان سرور":"Restore Latest Server Backup","دریافت نسخه پشتیبان به دستگاه":"Download Backup to Device","بازیابی فایل پشتیبان":"Restore Backup File","وضعیت پشتیبان‌گیری: آماده":"Backup Status: Ready","مدل چاپگر":"Printer Model","عرض کاغذ":"Paper Width","۵۸ میلی‌متر":"58 mm","نوع اتصال":"Connection Type","کاربرد":"Use","رسید مشتری و خیاط":"Customer and Tailor Receipts","وضعیت: چاپگر را از بلوتوث گوشی جفت کن، سپس جستجو را بزن.":"Status: Pair the printer in your phone Bluetooth settings, then search.","جستجوی چاپگرهای جفت‌شده":"Search Paired Printers","انتخاب چاپگر":"Select Printer","چاپ آزمایشی":"Test Print","برای ارتباط با پشتیبانی، واتساپ باز می‌شود.":"WhatsApp will open to contact support.","ورود به واتساپ":"Open WhatsApp","مدیریت اشتراک کاربران":"Manage User Subscriptions","مدت اشتراک":"Subscription Duration","۳۰ روز":"30 Days","۹۰ روز":"90 Days","۳۶۵ روز":"365 Days","ساخت کد فعال‌سازی":"Create Activation Code","بارگذاری فهرست کاربران":"Load User List","درخواست‌های بازیابی رمز":"Password Reset Requests","فقط مدیر اصلی می‌تواند رمز حساب‌ها را دوباره تعیین کند.":"Only the main administrator can reset account passwords.","بارگذاری درخواست‌های بازیابی":"Load Reset Requests","انتخاب روز":"Select Day","سوابق ۳۰ روز اخیر نمایش داده می‌شود.":"Records from the last 30 days are displayed.","نمایش تاریخچه":"Show History","مشتریان ثبت‌شده":"Registered Customers","سفارش‌های ثبت‌شده":"Registered Orders","ثبت مشتری و اندازه‌ها":"Register Customer & Measurements","ثبت سفارش جدید":"Create New Order","متراژ پارچه":"Fabric Length","قیمت کل":"Total Price","پیش‌پرداخت":"Advance Payment","سفارش با موفقیت ثبت شد":"Order saved successfully","بعداً چاپ می‌کنم":"Print Later","اعتبار اشتراک خیاط‌یار":"Khayyat Yar Subscription","اشتراک خیاط‌یار پایان یافته است":"Your Khayyat Yar subscription has expired","برای ادامه استفاده، اشتراک را تمدید کن. اطلاعات حساب و سوابق تو حذف نمی‌شود.":"Renew your subscription to continue. Your account information and records will not be deleted.","خرید اشتراک":"Purchase Subscription","ارتباط با سازنده":"Contact Developer","ورود برای فعال‌سازی اشتراک":"Sign in to activate subscription","کد فعال‌سازی":"Activation Code","فعال‌سازی اشتراک":"Activate Subscription","مشتریان":"Customers","سفارشات":"Orders","افزودن":"Add","ویرایش":"Edit","در حال بارگذاری...":"Loading...","ذخیره تغییرات":"Save Changes","ثبت هزینه":"Save Expense"};
const attrs={'نام کاربری یا شماره تلفن':'Username or phone number','نام کاربری یا شماره تماس':'Username or phone number','رمز عبور':'Password','حداقل ۶ نویسه':'At least 6 characters','مثلاً تترون یا فاستونی':'e.g. Tetron or broadcloth'};

let lang='fa',observer;const originalText=new WeakMap(),originalAttrs=new WeakMap();
function tr(s){if(Object.prototype.hasOwnProperty.call(D,s))return D[s];let v=s;for(const k of Object.keys(D).sort((a,b)=>b.length-a.length))if(v.includes(k))v=v.split(k).join(D[k]);return v}
function translate(root){
 if(!root)return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),ns=[];while(w.nextNode())ns.push(w.currentNode);
 for(const n of ns){
  if(n.parentElement?.closest('#authGate,[data-no-translate],script,style'))continue;
  if(!originalText.has(n))originalText.set(n,n.nodeValue);
  const original=originalText.get(n),trimmed=original.trim();
  if(!trimmed)continue;
  const value=lang==='en'?tr(trimmed):trimmed;
  if(value!==trimmed)n.nodeValue=original.replace(trimmed,value);else if(lang==='fa'&&n.nodeValue!==original)n.nodeValue=original;
 }
 root.querySelectorAll?.('input,textarea,[aria-label],[title]').forEach(e=>{
  if(e.closest('#authGate'))return;
  for(const attr of ['placeholder','aria-label','title']){
   if(!e.hasAttribute(attr))continue;
   let cache=originalAttrs.get(e);if(!cache){cache={};originalAttrs.set(e,cache)}
   if(cache[attr]===undefined)cache[attr]=e.getAttribute(attr);
   const original=cache[attr],value=lang==='en'?(attrs[original]||D[original]||original):original;
   e.setAttribute(attr,value);
  }
 });
}
window.applyKhayyaryLanguage=function(l){
 lang=l==='en'?'en':'fa';document.documentElement.lang=lang;document.documentElement.dir=lang==='en'?'ltr':'rtl';
 document.body.classList.toggle('english-interface',lang==='en');
 const b=document.getElementById('languageToggle');if(b)b.innerHTML='🌐 <span>'+lang.toUpperCase()+'</span>';
 const s=document.getElementById('sideLanguageButton');if(s)s.innerHTML='<span aria-hidden="true">🌐</span><b>'+(lang==='en'?'Language / زبان':'زبان / Language')+'</b>';
 document.title=lang==='en'?'Khayyat Yar | Smart Tailoring Management':'خیاط‌یار | مدیریت هوشمند خیاطی';
 translate(document.body);
};
function restore(){const id=localStorage.getItem('omidBoundUser');if(id){const saved=localStorage.getItem('khayyaryLanguage:'+id)||'fa';if(saved!==lang)window.applyKhayyaryLanguage(saved)}}
document.addEventListener('DOMContentLoaded',()=>{
 restore();
 observer=new MutationObserver(rs=>{
  restore();
  for(const r of rs){
   if(r.type==='childList')r.addedNodes.forEach(n=>{if(n.nodeType===Node.TEXT_NODE)translate(n.parentElement||document.body);else if(n.nodeType===Node.ELEMENT_NODE)translate(n)});
   else if(r.type==='characterData')translate(r.target.parentElement||document.body);
  }
 });
 observer.observe(document.body,{subtree:true,childList:true,characterData:true});
});

})();
