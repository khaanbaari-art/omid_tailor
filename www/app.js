function normalizeVisibleDigits(root){if(!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const v=englishDigits(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v;}root.querySelectorAll&&root.querySelectorAll('[placeholder],[title]').forEach(el=>{if(el.placeholder)el.placeholder=englishDigits(el.placeholder);if(el.title)el.title=englishDigits(el.title)});}
if(document.body){normalizeVisibleDigits(document.body);new MutationObserver(ms=>ms.forEach(m=>{if(m.type==='characterData'&&m.target){const v=englishDigits(m.target.nodeValue);if(v!==m.target.nodeValue)m.target.nodeValue=v;}m.addedNodes&&m.addedNodes.forEach(n=>{if(n.nodeType===3){const v=englishDigits(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v;}else if(n.nodeType===1)normalizeVisibleDigits(n);});})).observe(document.body,{childList:true,subtree:true,characterData:true});}
const $=id=>document.getElementById(id), keys=['قد','شانه','آستین','بغل','شلوار','یخن','دم پاچه','دم آستین'];
const collars=['انتخاب کنید','واسکتی','شعبازی','چپه یخن','دیزاین','ملی','عربی','سرشانه','خامک'], sleeves=['انتخاب کنید','ساده','ساده کمبر','کفک','چاک دار','بلوتوث','محراب','چتکه دار'], bags=['انتخاب کنید','کیسه رو','کیسه ملایی','کیسه جاقلمی','کیسه پرک دار'];
let db=JSON.parse(localStorage.omidDB||'{"customers":[],"orders":[],"expenses":[],"nextOrderNumber":1}');
db.customers ||= [];db.orders ||= [];db.expenses ||= [];db.debtEntries ||= [];db.nextOrderNumber ||= Math.max(1,...db.orders.map(o=>Number(o.orderNo)||0))+1;db.orders.forEach(o=>{if(!o.orderNo){o.orderNo=String(db.nextOrderNumber++).padStart(3,'0')}o.status ||= 'current';o.payments ||= []});const save=()=>{localStorage.omidDB=JSON.stringify(db);render();window.omidCloud?.queueSave(db)};
function faDate(d=new Date()){let p=new Intl.DateTimeFormat('en-u-ca-persian-nu-latn',{year:'numeric',month:'numeric',day:'numeric'}).formatToParts(d),v={};p.forEach(x=>v[x.type]=x.value);return `${v.year}/${Number(v.month)}/${Number(v.day)}`}
$('today').textContent=faDate();setInterval(()=>$('today').textContent=faDate(),60000);
function tab(id){document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x.id===id));document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('active',x.dataset.tab===id))}window.tab=tab;document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
function fillSelect(id,arr){$(id).innerHTML=arr.map((x,i)=>`<option value="${i?x:''}">${x}</option>`).join('')}fillSelect('collar',collars);fillSelect('sleeve',sleeves);fillSelect('bag',bags);
function newCustomer(){ $('customerForm').reset();$('customerId').value='';$('customerTitle').textContent='ثبت مشتری و اندازه‌ها';$('customerDialog').showModal()}window.newCustomer=newCustomer;
function editCustomer(id){let c=db.customers.find(x=>x.id===id);if(!c)return;$('customerForm').reset();$('customerId').value=id;$('cName').value=c.name;$('cPhone').value=c.phone||'';c.measures.forEach((v,i)=>$('m'+i).value=v||'');$('collar').value=c.collar||'';$('sleeve').value=c.sleeve||'';$('bag').value=c.bag||'';$('customerDetails').value=c.details||'';$('customerTitle').textContent='ویرایش پرونده مشتری';$('customerDialog').showModal()}window.editCustomer=editCustomer;
$('customerForm').onsubmit=e=>{e.preventDefault();let id=$('customerId').value||String(Date.now()),old=db.customers.find(x=>x.id===id),c={id,name:$('cName').value.trim(),phone:$('cPhone').value,measures:keys.map((_,i)=>$('m'+i).value),collar:$('collar').value,sleeve:$('sleeve').value,bag:$('bag').value,details:$('customerDetails').value.trim()};if(old)Object.assign(old,c);else db.customers.unshift(c);save();closeDialog('customerDialog')};
function newOrder(id){let c=db.customers.find(x=>x.id===id);if(!c)return;$('orderForm').reset();$('orderCustomer').value=id;$('orderCustomerName').textContent='مشتری: '+c.name;$('measureSummary').textContent='اندازه‌ها: '+keys.map((k,i)=>k+' '+(c.measures[i]||'—')).join('، ')+' | یخن: '+(c.collar||'—')+' | آستین: '+(c.sleeve||'—')+' | کیسه: '+(c.bag||'—')+(c.details?' | جزئیات اضافی: '+c.details:'');$('orderDialog').showModal()}window.newOrder=newOrder;
$('orderForm').onsubmit=e=>{e.preventDefault();let c=db.customers.find(x=>x.id===$('orderCustomer').value);if(!c)return;let o={id:String(Date.now()),orderNo:String(db.nextOrderNumber++).padStart(3,'0'),status:'current',customerId:c.id,customerName:c.name,phone:c.phone,measures:[...c.measures],collar:c.collar,sleeve:c.sleeve,bag:c.bag,details:c.details||'',meters:$('meters').value,price:Number($('price').value),paid:Number($('paid').value||0),payments:[],received:faDate(),delivery:$('delivery').value.trim()};db.orders.unshift(o);save();closeDialog('orderDialog');chooseReceipt(o)};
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
  rows=[row('شماره سفارش',o.orderNo||o.id),row('نام مشتری',o.customerName),row('شماره مشتری',o.phone||'—'),row('شرح سفارش',o.details||[o.collar&&('یخن '+o.collar),o.sleeve&&('آستین '+o.sleeve),o.bag&&('کیسه '+o.bag)].filter(Boolean).join('، ')||'—'),row('متراژ پارچه',o.meters||'—'),row('مبلغ کل',Number(o.price||0).toLocaleString('en-US')+' ؋'),row('پیش‌پرداخت',Number(o.paid||0).toLocaleString('en-US')+' ؋'),row('باقی‌مانده',left.toLocaleString('en-US')+' ؋'),row('تاریخ ثبت',o.received||'—'),row('تاریخ تحویل',o.delivery||'—')].join('');
 }else{
  const m=o.measures||{},v=i=>m[i]||'—';
  rows=row('شماره سفارش',o.orderNo||o.id)+row('نام مشتری',o.customerName)+row('شماره مشتری',o.phone||'—')+
   '<div class="measure-pair"><b>قد: '+esc(englishDigits(v(0)))+'</b><b>شانه: '+esc(englishDigits(v(1)))+'</b></div>'+
   '<div class="measure-pair"><b>آستین: '+esc(englishDigits(v(2)))+'</b><b>بغل: '+esc(englishDigits(v(3)))+'</b></div>'+
   '<div class="measure-pair"><b>شلوار: '+esc(englishDigits(v(4)))+'</b><b>یخن: '+esc(englishDigits(v(5)))+'</b></div>'+
   '<div class="measure-pair"><b>دم پاچه: '+esc(englishDigits(v(6)))+'</b><b>دم آستین: '+esc(englishDigits(v(7)))+'</b></div>'+
   row('مدل یخن',o.collar||'—')+row('مدل آستین',o.sleeve||'—')+row('مدل کیسه',o.bag||'—')+row('شرح دوخت',o.details||'—')+row('تاریخ تحویل',o.delivery||'—');
 }
 const logoUrl=new URL('images/omid-logo.png',window.location.href).href;
 let w=window.open('','_blank');if(!w){alert('برای چاپ، اجازه بازشدن پنجره چاپ را بده.');return}
 w.document.write(`<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>رسید ${isCustomer?'مشتری':'خیاط'} - خیاطی امید</title><style>
 @page{size:58mm auto;margin:2mm}*{box-sizing:border-box}body{font:600 15px Tahoma,Arial,sans-serif;width:54mm;margin:auto;color:#000;line-height:1.55}
 .receipt{text-align:center;padding:2px}.logo{display:block;width:33mm;height:auto;max-height:22mm;object-fit:contain;margin:0 auto 4px}
 h3{text-align:center;font-size:18px;font-weight:700;margin:2px 0}.tag{font-size:16px;font-weight:700;color:#fff;background:#111;border-radius:5px;margin:6px auto;padding:4px}
 .small{font-size:13px;text-align:center;font-weight:600;margin:3px 0}.receipt-row{display:flex;justify-content:space-between;align-items:baseline;gap:5px;text-align:right;margin:6px 0;font-size:14px;font-weight:600}.receipt-row b{flex:0 0 43%}.receipt-row strong{flex:1;text-align:left;overflow-wrap:anywhere;font-weight:700}
 .measure-pair{display:flex;justify-content:space-between;gap:4px;white-space:nowrap;font-size:14px;font-weight:600;margin:7px 0;padding:1px 0}.measure-pair b{flex:1;text-align:center;font-weight:700}
 .footer{margin-top:7px;padding-top:3px;font-size:13px;font-weight:600;line-height:1.6}
 </style></head><body><section class="receipt"><img class="logo" src="${logoUrl}" alt="لوگوی خیاطی امید"><h3>خیاطی و پارچه‌فروشی امید</h3><p class="small">ظرافت در دوخت زیبایی در پوشش</p><div class="tag">رسید ${isCustomer?'مشتری':'خیاط'}</div>${rows}<div class="footer">با تشکر از اعتماد شما<br>0791884210<br>اسلام‌قلعه، روبروی کابل‌بانک</div></section><script>window.onload=()=>setTimeout(()=>window.print(),450)<\/script></body></html>`);w.document.close()
}
window.omidGetDB=()=>db;
function renderCustomers(){let q=$('customerSearch').value.toLowerCase();$('customerList').innerHTML=db.customers.filter(c=>(c.name+c.phone).toLowerCase().includes(q)).map(c=>{let n=db.customers.indexOf(c)+1;return '<article class="item customer-modern"><div class="customer-number">'+n+'</div><div class="customer-main"><b>'+esc(c.name)+'</b><small>'+esc(c.phone||'بدون شماره')+' · '+db.orders.filter(o=>o.customerId===c.id).length+' سفارش</small><p>اندازه‌ها: '+c.measures.map((v,i)=>keys[i]+': '+(v||'—')).join('، ')+'</p>'+(c.details?'<p>جزئیات اضافی: '+esc(c.details)+'</p>':'')+'<p>یخن: '+esc(c.collar||'—')+' | آستین: '+esc(c.sleeve||'—')+' | کیسه: '+esc(c.bag||'—')+'</p><div class="actions"><button class="gold" onclick="newOrder(\''+c.id+'\')">＋ ثبت سفارش جدید</button><button onclick="editCustomer(\''+c.id+'\')">ویرایش اندازه‌ها</button><button onclick="viewCustomerDebt(\''+c.id+'\')">مشاهده حساب</button></div></div></article>'}).join('')||'<p class="muted">هنوز مشتری ثبت نشده است.</p>'}
function orderCard(o,done=false){let balance=Math.max(0,Number(o.price||0)-Number(o.paid||0));return `<article class="item"><b>${esc(o.customerName)}</b><small>سفارش ${o.orderNo||o.id} · وصول ${o.received}</small><p>متراژ: ${esc(o.meters)} | کل: ${Number(o.price).toLocaleString('en-US')} ؋ | پرداخت: ${Number(o.paid||0).toLocaleString('en-US')} ؋ | باقی: ${balance.toLocaleString('en-US')} ؋</p><p>تحویل: ${esc(o.delivery||'تعیین نشده')} · وضعیت: ${done?'تکمیل‌شده':'در حال انجام'}</p><div class="actions"><button onclick="openReceiptChoices('${o.id}')">انتخاب نوع رسید</button>${balance>0?`<button onclick="addPayment('${o.id}')">ثبت پرداخت / تصفیه حساب</button>`:''}${!done?`<button class="gold" onclick="completeOrder('${o.id}')">تکمیل شد</button>`:''}</div></article>`}
function renderOrders(){let q=$('orderSearch').value.toLowerCase();$('orderList').innerHTML=db.orders.filter(o=>o.status!=='completed'&&(o.customerName+(o.orderNo||o.id)).toLowerCase().includes(q)).map(o=>orderCard(o)).join('')||'<p class="muted">سفارش جاری وجود ندارد.</p>'; $('completedList').innerHTML=db.orders.filter(o=>o.status==='completed').map(o=>orderCard(o,true)).join('')||'<p class="muted">هنوز سفارشی تکمیل نشده است.</p>';let balances={};db.orders.forEach(o=>{balances[o.customerId]=(balances[o.customerId]||0)+Math.max(0,Number(o.price)-Number(o.paid||0))});renderDebts();}

/* Customer and non-tailoring debt ledger */
db.debtEntries ||= [];
window.openDebtDialog=customerId=>{
 $('debtForm').reset();
 $('debtCustomer').innerHTML='<option value="">طلب خارج از خیاطی / شخص دیگر</option>'+db.customers.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.name)+'</option>').join('');
 $('debtCustomer').value=customerId||'';
 $('debtParty').value=db.customers.find(c=>c.id===customerId)?.name||'';
 $('debtDate').value=faDate();
 $('debtDialog').showModal();
};
$('debtForm').addEventListener('submit',e=>{
 e.preventDefault();
 const customerId=$('debtCustomer').value,customer=db.customers.find(c=>c.id===customerId);
 const party=customer?customer.name:$('debtParty').value.trim();
 const amount=Number($('debtAmount').value),kind=$('debtKind').value,date=$('debtDate').value.trim()||faDate(),note=$('debtNote').value.trim();
 if(!party||amount<=0||dateKey(date)===null)return alert('نام، مبلغ و تاریخ را درست وارد کن.');
 const signed=kind==='increase'?amount:-amount;
 const entry={id:String(Date.now()),customerId:customerId||null,party,description:note||'طلب ثبت‌شده',balance:signed,created:date,transactions:[{type:kind,amount,date,note:note||'ثبت اولیه'}]};
 db.debtEntries.unshift(entry);save();$('debtDialog').close();
});
window.adjustDebt=(id,type)=>{
 const x=db.debtEntries.find(v=>v.id===id);if(!x)return;
 const amount=Number(prompt(type==='increase'?'مبلغی که به طلب اضافه می‌شود:':'مبلغی که از طلب کم می‌شود:', ''));
 if(!Number.isFinite(amount)||amount<=0)return alert('مبلغ معتبر نیست.');
 const note=prompt('شرح این تغییر حساب را بنویس:','')||'بدون شرح';
 const signed=type==='increase'?amount:-amount;
 x.balance=Number(x.balance||0)+signed;
 x.transactions||=[];x.transactions.push({type,amount,date:faDate(),note});
 save();
};
window.deleteDebtEntry=id=>{
 const x=db.debtEntries.find(v=>v.id===id);if(!x)return;
 if(confirm('این حساب طلب حذف شود؟ سابقه این حساب نیز حذف می‌شود.')){db.debtEntries=db.debtEntries.filter(v=>v.id!==id);save()}
};
function customerDebtTotal(cid){let orders=db.orders.filter(o=>o.customerId===cid).reduce((s,o)=>s+Math.max(0,Number(o.price||0)-Number(o.paid||0)),0);let extras=db.debtEntries.filter(x=>x.customerId===cid).reduce((s,x)=>s+Number(x.balance||0),0);return orders+extras}
window.viewCustomerDebt=function(cid){let c=db.customers.find(x=>x.id===cid);if(!c)return;let total=customerDebtTotal(cid);let tx=db.debtEntries.filter(x=>x.customerId===cid).map(x=>'<p class="ledger-row">'+esc(x.created||'')+' · '+esc(x.description||x.party)+' · '+Number(x.balance||0).toLocaleString('en-US')+' ؋ <button onclick="adjustDebt(\''+x.id+'\',\'increase\')">افزایش</button><button onclick="adjustDebt(\''+x.id+'\',\'decrease\')">کاهش</button></p>').join('');let orders=db.orders.filter(o=>o.customerId===cid).map(o=>'<p class="ledger-row">سفارش '+esc(o.orderNo||o.id)+' · مانده '+Math.max(0,Number(o.price||0)-Number(o.paid||0)).toLocaleString('en-US')+' ؋ '+(Number(o.price||0)>Number(o.paid||0)?'<button onclick="addPayment(\''+o.id+'\')">ثبت پرداخت</button>':'تسویه شده')+'</p>').join('');$('customerDebtBody').innerHTML='<h3>'+esc(c.name)+'</h3><h2>مانده کل: '+total.toLocaleString('en-US')+' ؋</h2><div class="actions"><button class="gold" onclick="openDebtDialog(\''+cid+'\')">افزایش حساب</button><button onclick="adjustCustomerDebt(\''+cid+'\',\'decrease\')">ثبت پرداخت / کاهش</button></div><h4>سفارش‌ها</h4>'+(orders||'<p>سفارشی ثبت نشده است.</p>')+'<h4>گردش حساب و تغییرات</h4>'+(tx||'<p>تراکنشی ثبت نشده است.</p>');$('customerDebtDialog').showModal()};
window.adjustCustomerDebt=function(cid,type){let amount=Number(prompt('مبلغ پرداخت یا کاهش حساب را وارد کن:',''));if(!Number.isFinite(amount)||amount<=0)return;let note=prompt('عنوان / شرح پرداخت را وارد کن:','پرداخت مشتری')||'پرداخت مشتری';let x={id:String(Date.now()),customerId:cid,party:(db.customers.find(c=>c.id===cid)||{}).name||'',description:note,balance:-amount,created:faDate(),transactions:[{type:'decrease',amount:amount,date:faDate(),note:note}]};db.debtEntries.unshift(x);save();viewCustomerDebt(cid)};
function renderDebts(){let fmt=n=>Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2});let host=$('debtList');if(!host)return;let cards=db.customers.map((c,i)=>{let total=customerDebtTotal(c.id);return total>0?'<article class="item debt-card" onclick="viewCustomerDebt(\''+c.id+'\')"><span class="customer-number">'+(i+1)+'</span><div><b>'+esc(c.name)+'</b><small>'+esc(c.phone||'بدون شماره تماس')+'</small><strong class="debt-total">'+fmt(total)+' ؋</strong><small>برای مشاهده گردش حساب وارد پرونده شو</small></div></article>':''}).join('');let other=db.debtEntries.filter(x=>!x.customerId).map(x=>{let tx=(x.transactions||[]).slice().reverse().map(t=>'<p class="muted">'+esc(t.date)+' · '+(t.type==='increase'?'افزایش طلب':'پرداخت / کاهش')+' '+fmt(t.amount)+' ؋ · '+esc(t.note||'')+'</p>').join('');return '<article class="item"><b>'+esc(x.party)+'</b><small>'+esc(x.description)+' · '+esc(x.created||'')+'</small><p>مانده حساب: <strong>'+fmt(x.balance)+' ؋</strong></p><div class="actions"><button class="gold" onclick="adjustDebt(\''+x.id+'\',\'increase\')">افزایش حساب</button><button onclick="adjustDebt(\''+x.id+'\',\'decrease\')">ثبت پرداخت / کاهش</button></div><details><summary>تاریخچه با تاریخ و عنوان</summary>'+tx+'</details></article>'}).join('');host.innerHTML=(cards+other)||'<p class="muted">هیچ طلبی ثبت نشده است.</p>'}

window.printById=id=>window.openReceiptChoices(id);window.completeOrder=id=>{let o=db.orders.find(x=>x.id===id);if(o&&confirm('این سفارش تکمیل شد و به فهرست تکمیل‌شده منتقل شود؟')){o.status='completed';o.completedDate=faDate();save()}};window.addPayment=id=>{let o=db.orders.find(x=>x.id===id);if(!o)return;let amount=Number(prompt('مبلغ پرداخت جدید را وارد کن:',''));if(!Number.isFinite(amount)||amount<=0)return alert('مبلغ معتبر نیست');if(amount>Number(o.price)-Number(o.paid||0))return alert('مبلغ از باقی‌مانده بیشتر است');o.paid=Number(o.paid||0)+amount;o.payments ||= [];o.payments.push({amount,date:faDate()});save()};window.printerInfo=()=>alert('برای چاپ مستقیم مانند برنامه نمونه، باید نسخه APK اندروید با پشتیبانی بلوتوث کلاسیک SPP و فرمان‌های ESC/POS ساخته شود. نسخه وب/Netlify به‌تنهایی نمی‌تواند این اتصال را روی همه پرینترها برقرار کند.');
function dateKey(s){let m=String(s||'').trim().replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).match(/^(\d{3,4})\/(\d{1,2})\/(\d{1,2})$/);return m?Number(m[1])*10000+Number(m[2])*100+Number(m[3]):null}
function reportRows(from,to){let a=dateKey(from),b=dateKey(to);if(a===null)a=dateKey(faDate());if(b===null)b=a;if(a>b)[a,b]=[b,a];const inside=d=>{let k=dateKey(d);return k!==null&&k>=a&&k<=b};let payments=[];db.orders.forEach(o=>{(o.payments||[]).forEach(x=>{if(inside(x.date))payments.push({name:o.customerName,orderNo:o.orderNo,amount:Number(x.amount)||0,date:x.date})});if(inside(o.received)&&Number(o.paid||0)>0&&!(o.payments||[]).some(x=>x.date===o.received))payments.push({name:o.customerName,orderNo:o.orderNo,amount:Number(o.paid)||0,date:o.received})});return {orders:db.orders.filter(o=>inside(o.received)),expenses:db.expenses.filter(x=>inside(x.date)),payments}}
function drawReport(from,to){let r=reportRows(from,to),expenseSum=r.expenses.reduce((s,x)=>s+Number(x.amount||0),0),paymentSum=r.payments.reduce((s,x)=>s+Number(x.amount||0),0),sales=r.orders.reduce((s,o)=>s+Number(o.price||0),0);$('dailyOrders').textContent=r.orders.length.toLocaleString('en-US');$('dailySales').textContent=sales.toLocaleString('en-US')+' ؋';$('dailyPayments').textContent=paymentSum.toLocaleString('en-US')+' ؋';$('dailyExpenses').textContent=expenseSum.toLocaleString('en-US')+' ؋';$('dailyExpenseCount').textContent=r.expenses.length.toLocaleString('en-US');$('dailyNet').textContent=(paymentSum-expenseSum).toLocaleString('en-US')+' ؋';$('reportHeading').textContent=`هزینه‌ها از ${from} تا ${to}`;$('dailyExpenseList').innerHTML=r.expenses.slice().sort((a,b)=>(dateKey(b.date)||0)-(dateKey(a.date)||0)).map(x=>`<article class="item"><b>${esc(x.title)}</b><small>${esc(x.date)} · ${Number(x.amount).toLocaleString('en-US')} ؋</small><p>${esc(x.note||'بدون توضیحات')}</p><button onclick="deleteExpense('${x.id}')">حذف هزینه</button></article>`).join('')||'<p class="muted">در این بازه هزینه‌ای ثبت نشده است.</p>';$('dailyOrderList').innerHTML=r.orders.map(o=>`<article class="item"><b>${esc(o.customerName)}</b><p>سفارش ${esc(o.orderNo)} · فروش ${Number(o.price||0).toLocaleString('en-US')} ؋</p></article>`).join('')||'<p class="muted">سفارشی در این بازه ثبت نشده است.</p>';$('dailyPaymentList').innerHTML=r.payments.map(x=>`<article class="item"><b>${esc(x.name)}</b><p>${esc(x.date)} · دریافت ${x.amount.toLocaleString('en-US')} ؋</p></article>`).join('')||'<p class="muted">دریافتی ثبت نشده است.</p>'}
function searchDailyReport(){let f=$('reportFrom').value.trim()||faDate(),t=$('reportTo').value.trim()||f;if(dateKey(f)===null||dateKey(t)===null)return alert('تاریخ را به شکل سال/ماه/روز وارد کن؛ مانند ۱۴۰۵/۸/۳۰');drawReport(f,t)}window.searchDailyReport=searchDailyReport;function showTodayReport(){let t=faDate();$('reportFrom').value=t;$('reportTo').value=t;drawReport(t,t)}window.showTodayReport=showTodayReport;
$('expenseForm').onsubmit=e=>{e.preventDefault();let date=$('expenseDate').value.trim()||faDate();if(dateKey(date)===null)return alert('تاریخ را به شکل سال/ماه/روز وارد کن');db.expenses.unshift({id:String(Date.now()),title:$('expenseTitle').value.trim(),amount:Number($('expenseAmount').value),date,note:$('expenseNote').value.trim()});e.target.reset();$('expenseDate').value=faDate();save();$('reportFrom').value=date;$('reportTo').value=date;drawReport(date,date);alert('هزینه ثبت شد')};window.deleteExpense=id=>{if(confirm('این هزینه حذف شود؟')){db.expenses=db.expenses.filter(x=>x.id!==id);save();searchDailyReport()}};
function renderDaily(){if(!$('dailyExpenses'))return;$('expenseDate').value ||= faDate();$('reportFrom').value ||= faDate();$('reportTo').value ||= faDate();drawReport(faDate(),faDate())}window.renderDaily=renderDaily;
function render(){renderCustomers();renderOrders();renderDebts();renderDaily();$('customerCount').textContent=db.customers.length;$('orderCount').textContent=db.orders.filter(o=>o.status!=='completed').length;$('completedCount').textContent=db.orders.filter(o=>o.status==='completed').length;$('debtTotal').textContent=(db.orders.reduce((s,o)=>s+Math.max(0,Number(o.price)-Number(o.paid||0)),0)+db.debtEntries.reduce((s,x)=>s+Math.max(0,Number(x.balance)||0),0)).toLocaleString('en-US')+' ؋'}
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
window.openSample=async function(id){try{const rows=await sampleStore('readonly','all');const item=rows.find(x=>String(x.id)===String(id));if(!item)return;const dlg=$('sampleLightbox');$('sampleLightboxImage').src=URL.createObjectURL(item.blob);$('sampleLightboxCaption').textContent=item.name||'نمونه‌کار خیاطی امید';dlg.showModal()}catch{alert('بازکردن عکس ممکن نشد')}};
window.renderSamples=async function(){const host=$('sampleGallery');if(!host)return;try{const rows=await sampleStore('readonly','all');if(!rows.length){host.innerHTML='<p class="muted">هنوز نمونه‌کاری اضافه نشده است.</p>';return}host.innerHTML=rows.sort((a,b)=>b.created-a.created).map(x=>{const url=URL.createObjectURL(x.blob);return `<article class="sample-card"><img src="${url}" alt="${esc(x.name)}" onclick="openSample('${x.id}')" title="برای نمایش کامل لمس کن"><div class="sample-caption">${esc(x.name)}</div><button type="button" onclick="deleteSample('${x.id}')">حذف عکس</button></article>`}).join('')}catch{host.innerHTML='<p class="muted">ذخیره عکس‌ها در این مرورگر پشتیبانی نشد.</p>'}};
renderSamples();

/* OMID TAILOR V2: inventory, fabric sales, separated accounts and net-profit reports */
db.fabricItems ||= []; db.fabricPurchases ||= []; db.fabricSales ||= [];
db.expenses.forEach(x=>{x.category ||= 'general'});
db.orders.forEach(o=>{o.businessType ||= 'tailoring'; o.payments ||= []});
const money=n=>Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2});
const inRange=(d,a,b)=>{const k=dateKey(d);return k!==null&&k>=a&&k<=b};
const v2Save=save;
function renderFabric(){
 const q=($('fabricSearch')?.value||'').trim().toLowerCase(); const rows=db.fabricItems.filter(x=>(x.name+' '+(x.code||'')).toLowerCase().includes(q));
 $('fabricKinds').textContent=db.fabricItems.length.toLocaleString('en-US');
 $('fabricMeters').textContent=money(db.fabricItems.reduce((s,x)=>s+Number(x.stock||0),0));
 $('fabricValue').textContent=money(db.fabricItems.reduce((s,x)=>s+Number(x.stock||0)*Number(x.avgCost||0),0))+' ؋';
 $('fabricLow').textContent=db.fabricItems.filter(x=>Number(x.stock||0)<=5).length.toLocaleString('en-US');
 $('fabricList').innerHTML=rows.map(x=>`<article class="item"><b>${esc(x.name)}</b><small>${esc(x.code||'بدون کد')}</small><p>موجودی: <strong>${money(x.stock)} متر</strong> · میانگین خرید: ${money(x.avgCost)} ؋/متر</p><div class="actions"><button onclick="adjustFabric('${x.id}')">اصلاح موجودی</button><button onclick="deleteFabric('${x.id}')">حذف نوع پارچه</button></div></article>`).join('')||'<p class="muted">هنوز پارچه‌ای ثبت نشده است.</p>';
 $('saleFabric').innerHTML='<option value="">انتخاب پارچه</option>'+db.fabricItems.map(x=>`<option value="${x.id}">${esc(x.name)} — ${money(x.stock)} متر</option>`).join('');
}
window.renderFabric=renderFabric;
window.openFabricDialog=()=>{$('fabricForm').reset();$('fabricDate').value=faDate();$('fabricDialog').showModal()};
$('fabricForm').addEventListener('submit',e=>{e.preventDefault();const name=$('fabricName').value.trim(),qty=Number($('fabricQty').value),cost=Number($('fabricCost').value),code=$('fabricCode').value.trim(),date=$('fabricDate').value.trim()||faDate();if(!name||qty<=0||cost<0||dateKey(date)===null)return alert('اطلاعات خرید پارچه را بررسی کن.');let item=db.fabricItems.find(x=>x.name.toLowerCase()===name.toLowerCase()&&(x.code||'')===code);if(!item){item={id:String(Date.now()),name,code,stock:0,avgCost:0};db.fabricItems.push(item)}const oldQty=Number(item.stock||0),newQty=oldQty+qty;item.avgCost=newQty?((oldQty*Number(item.avgCost||0)+qty*cost)/newQty):cost;item.stock=newQty;db.fabricPurchases.unshift({id:String(Date.now()+1),fabricId:item.id,name,qty,cost,total:qty*cost,date});v2Save();$('fabricDialog').close();tab('fabric')});
window.adjustFabric=id=>{const x=db.fabricItems.find(y=>y.id===id);if(!x)return;const val=prompt('موجودی جدید به متر را وارد کن:',String(x.stock));if(val===null)return;const n=Number(val);if(!Number.isFinite(n)||n<0)return alert('مقدار نامعتبر است');x.stock=n;v2Save()};
window.deleteFabric=id=>{const x=db.fabricItems.find(y=>y.id===id);if(!x)return;if(confirm('نوع پارچه از فهرست حذف شود؟ سوابق فروش حفظ می‌شود.')){db.fabricItems=db.fabricItems.filter(y=>y.id!==id);v2Save()}};
$('fabricSaleForm').addEventListener('submit',e=>{e.preventDefault();const item=db.fabricItems.find(x=>x.id===$('saleFabric').value),qty=Number($('saleMeters').value),price=Number($('salePrice').value),paid=Number($('salePaid').value||0),date=$('saleDate').value.trim()||faDate();if(!item||qty<=0||price<=0||paid<0||dateKey(date)===null)return alert('اطلاعات فروش را بررسی کن.');if(qty>Number(item.stock||0))return alert('موجودی این پارچه کافی نیست.');const cost=Number(item.avgCost||0);const sale={id:String(Date.now()),fabricId:item.id,fabricName:item.name,customer:$('saleCustomer').value.trim()||'مشتری حضوری',qty,unitPrice:price,total:qty*price,paid,costPerMeter:cost,cogs:qty*cost,date};item.stock=Number(item.stock)-qty;db.fabricSales.unshift(sale);e.target.reset();$('salePaid').value='0';$('saleDate').value=faDate();v2Save();alert('فروش پارچه ثبت شد و موجودی به‌روز شد.')});
function renderFabricSales(){const host=$('fabricSaleList');if(!host)return;host.innerHTML=db.fabricSales.map(x=>`<article class="item"><b>${esc(x.fabricName)} · ${esc(x.customer)}</b><small>${esc(x.date)} · ${money(x.qty)} متر</small><p>فروش: ${money(x.total)} ؋ · دریافتی: ${money(x.paid)} ؋ · بهای خرید: ${money(x.cogs)} ؋ · سود ناخالص: ${money(x.total-x.cogs)} ؋</p></article>`).join('')||'<p class="muted">فروشی ثبت نشده است.</p>'}
function renderFinance(){
 let from=$('financeFrom').value.trim()||faDate(),to=$('financeTo').value.trim()||from;let a=dateKey(from),b=dateKey(to);if(a===null||b===null)return alert('تاریخ را به شکل سال/ماه/روز وارد کن.');if(a>b)[a,b]=[b,a];
 const orders=db.orders.filter(o=>inRange(o.received,a,b)),fabric=db.fabricSales.filter(x=>inRange(x.date,a,b)),expenses=db.expenses.filter(x=>inRange(x.date,a,b));
 const tailoring=orders.reduce((s,x)=>s+Number(x.price||0),0),fabricRevenue=fabric.reduce((s,x)=>s+Number(x.total||0),0),expenseTotal=expenses.reduce((s,x)=>s+Number(x.amount||0),0),cogs=fabric.reduce((s,x)=>s+Number(x.cogs||0),0),cash=orders.reduce((s,x)=>s+Number(x.paid||0),0)+fabric.reduce((s,x)=>s+Number(x.paid||0),0),profit=tailoring+fabricRevenue-expenseTotal-cogs;
 $('finTailoring').textContent=money(tailoring)+' ؋';$('finFabric').textContent=money(fabricRevenue)+' ؋';$('finExpenses').textContent=money(expenseTotal)+' ؋';$('finCogs').textContent=money(cogs)+' ؋';$('finProfit').textContent=money(profit)+' ؋';$('finCash').textContent=money(cash)+' ؋';
 $('financeBreakdown').innerHTML=`<article class="item"><b>خیاطی</b><p>${orders.length} سفارش · فروش ثبت‌شده ${money(tailoring)} ؋</p></article><article class="item"><b>پارچه‌فروشی</b><p>${fabric.length} فروش · درآمد ${money(fabricRevenue)} ؋ · بهای خرید ${money(cogs)} ؋ · سود ناخالص ${money(fabricRevenue-cogs)} ؋</p></article><article class="item"><b>هزینه‌ها به تفکیک بخش</b><p>خیاطی: ${money(expenses.filter(x=>x.category==='tailoring').reduce((s,x)=>s+Number(x.amount||0),0))} ؋ · پارچه‌فروشی: ${money(expenses.filter(x=>x.category==='fabric').reduce((s,x)=>s+Number(x.amount||0),0))} ؋ · عمومی: ${money(expenses.filter(x=>!x.category||x.category==='general').reduce((s,x)=>s+Number(x.amount||0),0))} ؋</p></article>`;
 drawFinanceChart(orders,fabric,expenses);
}
window.renderFinance=renderFinance;window.financeToday=()=>{let d=faDate();$('financeFrom').value=d;$('financeTo').value=d;renderFinance()};
function drawFinanceChart(orders,fabric,expenses){const c=$('financeChart');if(!c)return;const ctx=c.getContext('2d'),w=c.clientWidth||600,h=220,dpr=window.devicePixelRatio||1;c.width=w*dpr;c.height=h*dpr;ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);const vals=[orders.reduce((s,x)=>s+Number(x.price||0),0),fabric.reduce((s,x)=>s+Number(x.total||0),0),expenses.reduce((s,x)=>s+Number(x.amount||0),0)];const labels=['فروش خیاطی','فروش پارچه','هزینه‌ها'],max=Math.max(1,...vals),barW=Math.min(70,(w-70)/3);ctx.font='12px Tahoma';ctx.textAlign='center';vals.forEach((v,i)=>{const x=35+i*(w-50)/3+10,bh=(h-65)*v/max;ctx.fillStyle=['#277b78','#d3a94e','#d87868'][i];ctx.fillRect(x,h-42-bh,barW,bh);ctx.fillStyle='#334155';ctx.fillText(money(v),x+barW/2,h-48-bh);ctx.fillText(labels[i],x+barW/2,h-18)})}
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


/* Persistent appearance settings: light, dark, or follow the device */
(function initOmidTheme(){
  const selector=document.getElementById('themeMode');
  const media=window.matchMedia?window.matchMedia('(prefers-color-scheme: dark)'):null;
  function apply(){
    const mode=localStorage.getItem('omidThemeMode')||'light';
    const dark=mode==='dark'||(mode==='system'&&!!media&&media.matches);
    document.documentElement.dataset.theme=dark?'dark':'light';
    document.documentElement.dataset.themeMode=mode;
    if(selector&&selector.value!==mode)selector.value=mode;
  }
  if(selector){
    selector.value=localStorage.getItem('omidThemeMode')||'light';
    selector.addEventListener('change',()=>{
      const mode=['light','dark','system'].includes(selector.value)?selector.value:'light';
      localStorage.setItem('omidThemeMode',mode);
      apply();
    });
  }
  if(media){
    const changed=()=>{if((localStorage.getItem('omidThemeMode')||'light')==='system')apply()};
    if(media.addEventListener)media.addEventListener('change',changed);
    else if(media.addListener)media.addListener(changed);
  }
  apply();
})();

/* Detailed customer ledger: show every dated transaction and keep completed-order settlement available. */
window.viewCustomerDebt=function(cid){
  const c=db.customers.find(x=>x.id===cid);if(!c)return;
  const fmt=n=>Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2})+' ؋';
  const entries=db.debtEntries.filter(x=>x.customerId===cid);
  const transactions=entries.flatMap(x=>(x.transactions||[]).map(t=>({date:t.date||x.created||'',note:t.note||x.description||'تغییر حساب',type:t.type||'increase',amount:Number(t.amount||0),id:x.id})));
  const orders=db.orders.filter(o=>o.customerId===cid);
  const orderRows=orders.map(o=>{
    const balance=Math.max(0,Number(o.price||0)-Number(o.paid||0));
    const payments=(o.payments||[]).map(p=>'<p class="ledger-history-row">'+esc(p.date||'')+' · پرداخت سفارش · '+fmt(p.amount)+'</p>').join('');
    return '<article class="ledger-entry"><b>سفارش '+esc(o.orderNo||o.id)+'</b><small>مبلغ کل: '+fmt(o.price)+' · پرداخت‌شده: '+fmt(o.paid)+'</small><strong>باقی‌مانده: '+fmt(balance)+'</strong>'+(balance>0?'<button type="button" onclick="addPayment(\''+o.id+'\')">ثبت پرداخت / تصفیه</button>':'<small>تسویه شده</small>')+(payments||'')+'</article>';
  }).join('');
  const history=transactions.sort((a,b)=>String(dateKey(b.date)||0)-String(dateKey(a.date)||0)).map(t=>'<p class="ledger-history-row">'+esc(t.date)+' · '+(t.type==='increase'?'افزایش حساب':'پرداخت / کاهش حساب')+' · '+fmt(t.amount)+' · '+esc(t.note)+'</p>').join('');
  const otherEntries=entries.filter(x=>!(x.transactions||[]).length).map(x=>'<p class="ledger-history-row">'+esc(x.created||'')+' · '+esc(x.description||'تغییر حساب')+' · '+fmt(x.balance)+'</p>').join('');
  $('customerDebtBody').innerHTML='<h3>'+esc(c.name)+'</h3><h2>مانده کل: '+fmt(customerDebtTotal(cid))+'</h2><div class="actions"><button class="gold" onclick="openDebtDialog(\''+cid+'\')">افزایش حساب</button><button onclick="adjustCustomerDebt(\''+cid+'\',\'decrease\')">ثبت پرداخت / کاهش</button></div><h4>سفارش‌ها و تصفیه حساب</h4>'+(orderRows||'<p>سفارشی ثبت نشده است.</p>')+'<h4>گردش حساب با تاریخ و شرح</h4>'+(history+otherEntries||'<p>تراکنشی ثبت نشده است.</p>');
  $('customerDebtDialog').showModal();
};


/* Normalize digits typed into editable fields as well as displayed text. */
document.addEventListener('input',event=>{
  const el=event.target;
  if(!el||!['INPUT','TEXTAREA'].includes(el.tagName)||el.type==='file'||el.type==='checkbox'||el.type==='radio')return;
  const next=englishDigits(el.value);
  if(next!==el.value){const start=el.selectionStart,end=el.selectionEnd;el.value=next;if(typeof start==='number'&&typeof end==='number')try{el.setSelectionRange(start,end)}catch(_){}}
});

/* Prevent accidental over-payment or reducing a ledger below zero. */
const originalAdjustDebt=window.adjustDebt;
window.adjustDebt=(id,type)=>{
  const entry=db.debtEntries.find(x=>x.id===id);if(!entry)return;
  if(type==='decrease'&&Number(entry.balance||0)<=0)return alert('این حساب مانده قابل کاهش ندارد.');
  const amount=Number(prompt(type==='increase'?'مبلغی که به طلب اضافه می‌شود:':'مبلغی که از طلب کم می‌شود:', ''));
  if(!Number.isFinite(amount)||amount<=0)return alert('مبلغ معتبر نیست.');
  if(type==='decrease'&&amount>Number(entry.balance||0))return alert('مبلغ از مانده این حساب بیشتر است.');
  const note=prompt('شرح این تغییر حساب را بنویس:','')||'بدون شرح';
  const signed=type==='increase'?amount:-amount;
  entry.balance=Number(entry.balance||0)+signed;
  entry.transactions||=[];
  entry.transactions.push({type,amount,date:faDate(),note});
  save();
};
window.adjustCustomerDebt=(cid,type)=>{
  const available=customerDebtTotal(cid);
  if(available<=0)return alert('این مشتری مانده حساب ندارد.');
  const amount=Number(prompt('مبلغ پرداخت یا کاهش حساب را وارد کن:',''));
  if(!Number.isFinite(amount)||amount<=0)return alert('مبلغ معتبر نیست.');
  if(amount>available)return alert('مبلغ از مانده کل حساب بیشتر است.');
  const note=prompt('عنوان / شرح پرداخت را وارد کن:','پرداخت مشتری')||'پرداخت مشتری';
  const x={id:String(Date.now()),customerId:cid,party:(db.customers.find(c=>c.id===cid)||{}).name||'',description:note,balance:-amount,created:faDate(),transactions:[{type:'decrease',amount,date:faDate(),note}]};
  db.debtEntries.unshift(x);save();viewCustomerDebt(cid);
};
