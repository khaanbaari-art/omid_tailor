/* Khayyary Android enhancements */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const fmt=n=>Number(n||0).toLocaleString('fa-IR',{maximumFractionDigits:2});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stamp=()=>{const d=new Date();return {createdAt:d.toISOString(),date:faDate(),time:new Intl.DateTimeFormat('fa-IR',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(d)}};

db.debtors ||= []; db.debtEntries ||= [];
if(!db._debtorsMigrated){
 db.debtEntries.forEach(old=>{
  const id='legacy-'+String(old.id||Date.now());
  if(db.debtors.some(x=>x.id===id))return;
  const tx=(old.transactions||[]).map(t=>({id:String(t.id||Date.now()),type:t.type==='increase'?'debt':'settlement',amount:Number(t.amount)||0,date:t.date||old.created||faDate(),time:t.time||'—',createdAt:t.createdAt||'',note:t.note||'تراکنش قبلی'}));
  if(!tx.length&&Number(old.balance||0)!==0)tx.push({id:'tx-'+Date.now(),type:Number(old.balance)>0?'debt':'settlement',amount:Math.abs(Number(old.balance)),date:old.created||faDate(),time:'—',note:'انتقال از حساب قبلی'});
  db.debtors.push({id,name:old.party||'بدهکار قبلی',phone:old.phone||'',note:old.description||'',transactions:tx,legacyEntryId:old.id||null});
 });
 db._debtorsMigrated=true;localStorage.setItem('omidDB',JSON.stringify(db));
}
const balance=d=>(d.transactions||[]).reduce((s,t)=>s+(t.type==='debt'?1:-1)*Number(t.amount||0),0);
const orderRows=()=>db.customers.map(c=>({c,b:db.orders.filter(o=>o.customerId===c.id).reduce((s,o)=>s+Math.max(0,Number(o.price||0)-Number(o.paid||0)),0)})).filter(x=>x.b>0);
const updateTotal=()=>{const n=orderRows().reduce((s,x)=>s+x.b,0)+db.debtors.reduce((s,d)=>s+Math.max(0,balance(d)),0);if($('debtTotal'))$('debtTotal').textContent=fmt(n)};
const baseRender=render;render=function(){baseRender();updateTotal()};

const css='<style>'+
'#khDebtDialog,#khDebtDetailDialog,#khTxDialog,#khJalaliDialog,#sampleLightbox{width:min(94vw,560px);max-height:90vh;overflow:auto;border:0;border-radius:18px;padding:20px;box-shadow:0 18px 55px #14263835}'+
'#khDebtDialog::backdrop,#khDebtDetailDialog::backdrop,#khTxDialog::backdrop,#khJalaliDialog::backdrop,#sampleLightbox::backdrop{background:#10203388}'+
'.kh-form{display:grid;gap:12px}.kh-form label{display:grid;gap:6px;font-size:13px;color:#33465b}.kh-form input,.kh-form textarea{width:100%;padding:12px;border:1px solid #dce4ed;border-radius:10px;background:#fbfcfe;font:inherit}'+
'.kh-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}.kh-actions button{flex:1;min-width:110px;padding:11px;border:1px solid #dce4ed;background:#f5f7fa;color:#26364a}.kh-actions .primary{background:#176f73;color:white;border:0}'+
'.kh-balance{padding:14px;border-radius:13px;background:#edf7f5;margin:12px 0}.kh-balance strong{font-size:21px;color:#176f73}.kh-tx{border:1px solid #e5ebf1;border-radius:12px;padding:12px;margin:8px 0}.kh-tx small{color:#758396}.kh-tx.debt{border-right:4px solid #176f73}.kh-tx.settlement{border-right:4px solid #d39b42}'+
'.kh-date-row{display:flex;gap:7px;align-items:center}.kh-date-row input{flex:1}.kh-date-row button{padding:9px 12px;white-space:nowrap}.kh-date-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px}.kh-date-grid label{display:grid;gap:5px}.kh-date-grid select,.kh-date-grid input{width:100%;padding:11px;border:1px solid #dce4ed;border-radius:10px;background:#fbfcfe}.sample-card img{cursor:zoom-in}</style>';
const html=css+
'<dialog id="khDebtDialog"><h3>افزودن بدهکار جدید</h3><form id="khDebtForm" class="kh-form"><label>نام بدهکار<input id="khDebtorName" required maxlength="100" placeholder="نام و نام خانوادگی"></label><label>شماره تماس<input id="khDebtorPhone" type="tel" inputmode="tel" placeholder="شماره تلفن"></label><label>مبلغ طلب اولیه (افغانی)<input id="khDebtorInitial" type="number" min="0" step="0.01" required value="0"></label><label>یادداشت (اختیاری)<textarea id="khDebtorNote" rows="2"></textarea></label><div class="kh-actions"><button class="primary" type="submit">ذخیره بدهکار</button><button type="button" onclick="document.getElementById(\'khDebtDialog\').close()">انصراف</button></div></form></dialog>'+
'<dialog id="khDebtDetailDialog"><div id="khDebtDetail"></div></dialog>'+
'<dialog id="khTxDialog"><h3 id="khTxTitle">ثبت تراکنش</h3><form id="khTxForm" class="kh-form"><input type="hidden" id="khTxDebtorId"><input type="hidden" id="khTxType"><label>مبلغ (افغانی)<input id="khTxAmount" type="number" min="0.01" step="0.01" required></label><label>شرح (اختیاری)<textarea id="khTxNote" rows="2"></textarea></label><div class="kh-actions"><button class="primary" type="submit">ثبت تراکنش</button><button type="button" onclick="document.getElementById(\'khTxDialog\').close()">انصراف</button></div></form></dialog>'+
'<dialog id="khJalaliDialog"><h3>انتخاب تاریخ جنتری شمسی</h3><div class="kh-date-grid"><label>سال<input id="khJYear" type="number" min="1300" max="1500"></label><label>ماه<select id="khJMonth"></select></label><label>روز<select id="khJDay"></select></label></div><div class="kh-actions"><button class="primary" id="khJApply" type="button">تأیید تاریخ</button><button type="button" onclick="document.getElementById(\'khJalaliDialog\').close()">انصراف</button></div></dialog>'+
'<dialog id="sampleLightbox"><img id="sampleLightboxImage" alt="نمایش نمونه‌کار" style="display:block;width:100%;max-height:70vh;object-fit:contain;border-radius:12px"><p id="sampleLightboxCaption" class="muted"></p><div class="kh-actions"><button class="primary" type="button" onclick="document.getElementById(\'sampleLightbox\').close()">بستن</button></div></dialog>';
document.body.insertAdjacentHTML('beforeend',html);

/* Reliable image storage and rendering in Android WebView IndexedDB. */
let sampleUrls=[];
window.addSamples=async function(ev){
 const input=ev&&ev.target?ev.target:$('sampleFiles'),files=Array.from(input&&input.files||[]).filter(f=>f.type&&f.type.indexOf('image/')===0);
 if(!files.length){if(input)input.value='';return}
 try{
  const d=await sampleDBPromise;
  for(const file of files){
   if(file.size>15*1024*1024){alert('هر عکس باید کمتر از ۱۵ مگابایت باشد: '+file.name);continue}
   await new Promise((resolve,reject)=>{
    const tx=d.transaction('samples','readwrite');
    tx.objectStore('samples').add({name:file.name||'نمونه‌کار',blob:file.slice(0,file.size,file.type),created:Date.now()});
    tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('ذخیره عکس لغو شد'));
   });
  }
  if(input)input.value='';await window.renderSamples();alert('عکس‌های انتخاب‌شده ذخیره شدند.');
 }catch(err){console.error(err);alert('ذخیره عکس ممکن نشد. دسترسی عکس‌ها را بررسی کن و دوباره تلاش کن.')}
};
window.renderSamples=async function(){
 const host=$('sampleGallery');if(!host)return;
 try{
  sampleUrls.forEach(u=>URL.revokeObjectURL(u));sampleUrls=[];
  const rows=await sampleStore('readonly','all');
  if(!rows.length){host.innerHTML='<p class="muted">هنوز نمونه‌کاری اضافه نشده است.</p>';return}
  host.innerHTML=rows.sort((a,b)=>Number(b.created||0)-Number(a.created||0)).map(x=>{
   const blob=x.blob instanceof Blob?x.blob:new Blob([x.blob],{type:'image/jpeg'}),url=URL.createObjectURL(blob);sampleUrls.push(url);
   return '<article class="sample-card"><img src="'+url+'" alt="'+esc(x.name)+'" data-sample-id="'+esc(x.id)+'"><div class="sample-caption">'+esc(x.name)+'</div><button type="button" data-delete-sample="'+esc(x.id)+'">حذف عکس</button></article>';
  }).join('');
  host.querySelectorAll('[data-sample-id]').forEach(img=>img.addEventListener('click',()=>window.openSample(img.dataset.sampleId)));
  host.querySelectorAll('[data-delete-sample]').forEach(btn=>btn.addEventListener('click',()=>window.deleteSample(btn.dataset.deleteSample)));
 }catch(err){console.error(err);host.innerHTML='<p class="muted">بارگذاری نمونه‌کارها ممکن نشد. برنامه را یک‌بار ببند و دوباره باز کن.</p>'}
};
window.openSample=async function(id){
 try{const rows=await sampleStore('readonly','all'),item=rows.find(x=>String(x.id)===String(id));if(!item)return;
  const old=$('sampleLightboxImage').dataset.url;if(old)URL.revokeObjectURL(old);
  const blob=item.blob instanceof Blob?item.blob:new Blob([item.blob],{type:'image/jpeg'}),url=URL.createObjectURL(blob);
  $('sampleLightboxImage').src=url;$('sampleLightboxImage').dataset.url=url;$('sampleLightboxCaption').textContent=item.name||'نمونه‌کار خیاطی';$('sampleLightbox').showModal();
 }catch(err){console.error(err);alert('بازکردن عکس ممکن نشد.')}
};
window.deleteSample=async function(id){if(!confirm('این عکس نمونه‌کار حذف شود؟'))return;try{await sampleStore('readwrite','delete',Number(id));await window.renderSamples()}catch(err){console.error(err);alert('حذف عکس انجام نشد.')}};
$('sampleFiles')?.removeAttribute('onchange');$('sampleFiles')?.addEventListener('change',window.addSamples);
const sl=$('sampleFiles')?.closest('label');if(sl){sl.insertAdjacentHTML('afterend','<button type="button" id="khPickSample" class="gold" style="margin-top:8px;width:100%">＋ انتخاب عکس از گوشی</button>');$('khPickSample').addEventListener('click',()=>$('sampleFiles').click())}
$('sampleLightbox').addEventListener('close',()=>{const u=$('sampleLightboxImage').dataset.url;if(u)URL.revokeObjectURL(u);$('sampleLightboxImage').removeAttribute('src');$('sampleLightboxImage').dataset.url=''});

/* Debtor register and transaction history. */
const debtHost=$('debtList');
if(debtHost){debtHost.insertAdjacentHTML('beforebegin','<div class="kh-actions"><button type="button" class="primary" id="khAddDebtor">＋ افزودن بدهکار جدید</button></div><p class="muted">برای دیدن جزئیات و ثبت طلب یا تسویه، روی نام بدهکار بزن.</p>');$('khAddDebtor').addEventListener('click',()=>{$('khDebtForm').reset();$('khDebtDialog').showModal()})}
window.openDebtDetail=function(id){
 const d=db.debtors.find(x=>x.id===id);if(!d)return;
 const bal=balance(d),tx=(d.transactions||[]).slice().sort((a,b)=>String(b.createdAt||b.date).localeCompare(String(a.createdAt||a.date)));
 let out='<div class="heading"><h3>'+esc(d.name)+'</h3><button type="button" onclick="document.getElementById(\'khDebtDetailDialog\').close()">بستن</button></div><p class="muted">شماره تماس: '+esc(d.phone||'ثبت نشده')+'</p>'+(d.note?'<p class="muted">'+esc(d.note)+'</p>':'')+
 '<div class="kh-balance"><span>مجموع طلب باقی‌مانده</span><br><strong>'+fmt(Math.max(0,bal))+' افغانی</strong></div><div class="kh-actions"><button class="primary" type="button" onclick="openDebtTransaction(\''+esc(d.id)+'\',\'debt\')">＋ طلب جدید</button><button type="button" onclick="openDebtTransaction(\''+esc(d.id)+'\',\'settlement\')" '+(bal<=0?'disabled':'')+'>− تسویه</button><button type="button" onclick="shareDebtTransactions(\''+esc(d.id)+'\')">اشتراک تراکنش‌ها</button><button type="button" onclick="exportDebtPdf(\''+esc(d.id)+'\')">ساخت PDF</button></div><h4>تاریخچه تراکنش‌ها</h4>';
 out+=tx.length?tx.map(t=>'<article class="kh-tx '+(t.type==='debt'?'debt':'settlement')+'"><b>'+(t.type==='debt'?'طلب جدید':'تسویه / پرداخت')+': '+fmt(t.amount)+' افغانی</b><p>'+esc(t.note||'بدون توضیحات')+'</p><small>تاریخ: '+esc(t.date||'—')+' · ساعت: '+esc(t.time||'—')+'</small></article>').join(''):'<p class="muted">هنوز تراکنشی ثبت نشده است.</p>';
 $('khDebtDetail').innerHTML=out;if(!$('khDebtDetailDialog').open)$('khDebtDetailDialog').showModal();
};
window.renderDebts=function(){
 if(!$('debtList'))return;
 const ds=db.debtors.filter(d=>balance(d)>0||!(d.transactions||[]).length);
 const people=ds.map(d=>'<article class="item"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><div><b>'+esc(d.name)+'</b><small style="display:block">'+esc(d.phone||'شماره ثبت نشده')+'</small></div><b>'+fmt(Math.max(0,balance(d)))+' افغانی</b></div><div class="actions"><button class="gold" type="button" onclick="openDebtDetail(\''+esc(d.id)+'\')">مشاهده حساب و تراکنش‌ها</button></div></article>').join('');
 const orders=orderRows().map(x=>'<article class="item"><b>'+esc(x.c.name)+'</b><small>طلب باقی‌مانده سفارش‌های خیاطی</small><p><strong>'+fmt(x.b)+' افغانی</strong></p></article>').join('');
 $('debtList').innerHTML=(people?'<h3>فهرست بدهکاران</h3>'+people:'<p class="muted">هنوز بدهکاری ثبت نشده است.</p>')+(orders?'<h3>طلب سفارش‌های خیاطی</h3>'+orders:'');
 updateTotal();
};
$('khDebtForm').addEventListener('submit',e=>{
 e.preventDefault();const name=$('khDebtorName').value.trim(),phone=$('khDebtorPhone').value.trim(),initial=Number($('khDebtorInitial').value),note=$('khDebtorNote').value.trim();
 if(!name||!Number.isFinite(initial)||initial<0)return alert('نام و مبلغ اولیه را درست وارد کن.');
 if(phone&&db.debtors.some(d=>String(d.phone||'').replace(/\s/g,'')===phone.replace(/\s/g,'')))return alert('این شماره تماس قبلاً ثبت شده است.');
 const d={id:'debtor-'+Date.now(),name,phone,note,transactions:[]};
 if(initial>0){const s=stamp();d.transactions.push({id:'tx-'+Date.now(),type:'debt',amount:initial,date:s.date,time:s.time,createdAt:s.createdAt,note:'طلب اولیه هنگام ثبت بدهکار'})}
 db.debtors.unshift(d);save();$('khDebtDialog').close();openDebtDetail(d.id);
});
window.openDebtTransaction=function(id,type){
 const d=db.debtors.find(x=>x.id===id);if(!d)return;
 $('khTxForm').reset();$('khTxDebtorId').value=id;$('khTxType').value=type;$('khTxTitle').textContent=(type==='debt'?'ثبت طلب جدید برای ':'ثبت تسویه برای ')+d.name;
 $('khTxAmount').max=type==='settlement'?Math.max(0,balance(d)):'';if(type==='settlement'&&balance(d)<=0)return alert('این بدهکار طلب باقی‌مانده ندارد.');$('khTxDialog').showModal();
};
$('khTxForm').addEventListener('submit',e=>{
 e.preventDefault();const d=db.debtors.find(x=>x.id===$('khTxDebtorId').value),type=$('khTxType').value,amount=Number($('khTxAmount').value),note=$('khTxNote').value.trim();
 if(!d||!Number.isFinite(amount)||amount<=0)return alert('مبلغ معتبر وارد کن.');
 if(type==='settlement'&&amount>balance(d))return alert('مبلغ تسویه نمی‌تواند از مجموع طلب بیشتر باشد.');
 const s=stamp();d.transactions||=[];d.transactions.push({id:'tx-'+Date.now(),type,amount,date:s.date,time:s.time,createdAt:s.createdAt,note:note||(type==='debt'?'طلب جدید':'تسویه طلب')});
 save();$('khTxDialog').close();openDebtDetail(d.id);
});
window.shareDebtTransactions=async function(id){
 const d=db.debtors.find(x=>x.id===id);if(!d)return;const tx=(d.transactions||[]).slice().sort((a,b)=>String(a.createdAt||'').localeCompare(String(b.createdAt||'')));
 const lines=['صورت‌حساب بدهکار: '+d.name,'شماره تماس: '+(d.phone||'—'),'مانده طلب: '+fmt(Math.max(0,balance(d)))+' افغانی','','تراکنش‌ها:'];
 tx.forEach((t,i)=>lines.push((i+1)+'. '+(t.type==='debt'?'طلب':'تسویه')+' | '+fmt(t.amount)+' افغانی | '+t.date+' '+(t.time||'')+' | '+(t.note||'')));
 const text=lines.join('\n');try{if(navigator.share)await navigator.share({title:'تراکنش‌های '+d.name,text});else if(navigator.clipboard){await navigator.clipboard.writeText(text);alert('صورت‌حساب کپی شد؛ آن را در پیام‌رسان بفرست.')}else alert(text)}catch(err){if(err.name!=='AbortError')alert('اشتراک‌گذاری انجام نشد.')}
};
const pdfHtml=d=>{
 const tx=(d.transactions||[]).slice().sort((a,b)=>String(a.createdAt||'').localeCompare(String(b.createdAt||'')));
 return '<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;color:#1f2937;padding:24px;background:white"><h2 style="text-align:center">صورت‌حساب بدهکار</h2><h3>'+esc(d.name)+'</h3><p>شماره تماس: '+esc(d.phone||'—')+'</p><h3>مانده طلب: '+fmt(Math.max(0,balance(d)))+' افغانی</h3><table style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr><th style="border:1px solid #bbb;padding:8px">ردیف</th><th style="border:1px solid #bbb;padding:8px">نوع</th><th style="border:1px solid #bbb;padding:8px">مبلغ</th><th style="border:1px solid #bbb;padding:8px">تاریخ و ساعت</th><th style="border:1px solid #bbb;padding:8px">شرح</th></tr></thead><tbody>'+tx.map((t,i)=>'<tr><td style="border:1px solid #bbb;padding:8px">'+(i+1)+'</td><td style="border:1px solid #bbb;padding:8px">'+(t.type==='debt'?'طلب':'تسویه')+'</td><td style="border:1px solid #bbb;padding:8px">'+fmt(t.amount)+'</td><td style="border:1px solid #bbb;padding:8px">'+esc(t.date)+' '+esc(t.time||'')+'</td><td style="border:1px solid #bbb;padding:8px">'+esc(t.note||'—')+'</td></tr>').join('')+'</tbody></table><p style="margin-top:24px;text-align:center;font-size:11px">گزارش تهیه‌شده توسط خیاط‌یار</p></div>';
};
window.exportDebtPdf=async function(id){
 const d=db.debtors.find(x=>x.id===id);if(!d)return;const markup=pdfHtml(d);
 if(window.html2pdf){
  let host;
  try{
   host=document.createElement('div');host.style.cssText='position:fixed;left:-10000px;top:0;width:760px;background:white';host.innerHTML=markup;document.body.appendChild(host);
   const worker=html2pdf().set({margin:8,filename:'حساب-'+d.name+'.pdf',image:{type:'jpeg',quality:.96},html2canvas:{scale:2,useCORS:true},jsPDF:{unit:'mm',format:'a4',orientation:'portrait'}}).from(host).toPdf();
   const pdf=await worker.get('pdf'),blob=pdf.output('blob'),file=new File([blob],'حساب-'+d.name+'.pdf',{type:'application/pdf'});document.body.removeChild(host);host=null;
   if(navigator.canShare&&navigator.canShare({files:[file]})&&navigator.share){await navigator.share({files:[file],title:'صورت‌حساب '+d.name,text:'گزارش تراکنش‌های بدهکار'});return}
   const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);alert('فایل PDF ساخته و ذخیره شد؛ از پوشه دانلودها می‌توانی آن را به اشتراک بگذاری.');return;
  }catch(err){if(host)host.remove();console.error(err)}
 }
 const w=window.open('','_blank');if(!w)return alert('برای ساخت PDF اجازه بازشدن پنجره را بده.');
 w.document.write('<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><title>صورت‌حساب</title><body>'+markup+'<script>window.onload=()=>setTimeout(()=>window.print(),300)<\/script></body></html>');w.document.close();alert('در پنجره چاپ، گزینه «ذخیره به‌صورت PDF» را انتخاب کن.');
};

/* Jalali date picker; order dates are saved as yyyy/m/d in the Persian calendar. */
const months=['حمل','ثور','جوزا','سرطان','اسد','سنبله','میزان','عقرب','قوس','جدی','دلو','حوت'];
const parts=date=>{const p=new Intl.DateTimeFormat('en-u-ca-persian-nu-latn',{timeZone:'UTC',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(date),v={};p.forEach(x=>v[x.type]=Number(x.value));return v};
const monthDays=(year,month)=>{
 const start=new Date(Date.UTC(year+621,2,15));
 for(let i=0;i<370;i++){const d=new Date(start.getTime()+i*86400000),p=parts(d);if(p.year===year&&p.month===month&&p.day===1){let n=0;for(let j=0;j<32;j++){const q=parts(new Date(d.getTime()+j*86400000));if(q.year!==year||q.month!==month)break;n++}return n}}
 return month<=6?31:month<=11?30:29;
};
let dateTarget=null;
window.openJalaliPicker=function(target){
 dateTarget=typeof target==='string'?$(target):target;if(!dateTarget)return;
 const cur=String(dateTarget.value||faDate()).replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).split('/'),today=parts(new Date());
 const year=Number(cur[0])||today.year,month=Number(cur[1])||today.month,day=Number(cur[2])||today.day;
 $('khJYear').value=year;$('khJMonth').innerHTML=months.map((m,i)=>'<option value="'+(i+1)+'">'+m+'</option>').join('');$('khJMonth').value=String(month);
 const update=()=>{const max=monthDays(Number($('khJYear').value),Number($('khJMonth').value));$('khJDay').innerHTML=Array.from({length:max},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+'</option>').join('');$('khJDay').value=String(Math.min(day,max))};
 $('khJMonth').onchange=update;$('khJYear').onchange=update;update();
 $('khJApply').onclick=()=>{dateTarget.value=$('khJYear').value+'/'+$('khJMonth').value+'/'+$('khJDay').value;dateTarget.dispatchEvent(new Event('change',{bubbles:true}));$('khJalaliDialog').close()};
 $('khJalaliDialog').showModal();
};
const dateControl=(id,label)=>{
 const input=$(id);if(!input||input.dataset.jalaliReady)return;input.dataset.jalaliReady='1';input.readOnly=true;input.placeholder='برای انتخاب تاریخ لمس کن';
 const row=document.createElement('div');row.className='kh-date-row';input.parentNode.insertBefore(row,input);row.appendChild(input);
 const b=document.createElement('button');b.type='button';b.textContent='تقویم';b.addEventListener('click',()=>openJalaliPicker(input));row.appendChild(b);
};
dateControl('delivery','تاریخ تحویل');
const rlabel=document.createElement('label');rlabel.textContent='تاریخ وصول / ثبت سفارش (جنتری شمسی)';const rinput=document.createElement('input');rinput.id='received';rinput.readOnly=true;rinput.value=faDate();rlabel.appendChild(rinput);
const deliveryParent=$('delivery').parentNode;deliveryParent.insertBefore(rlabel,deliveryParent.querySelector('p.muted'));dateControl('received','تاریخ وصول');
const oldOrderSubmit=$('orderForm').onsubmit;
$('orderForm').onsubmit=function(e){
 const before=db.orders.length;if(oldOrderSubmit)oldOrderSubmit.call(this,e);
 if(db.orders.length>before){db.orders[0].received=$('received').value||faDate();db.orders[0].delivery=$('delivery').value.trim();save()}
};
const oldNewOrder=window.newOrder;window.newOrder=function(id){oldNewOrder(id);$('received').value=faDate();$('delivery').value=''};
window.renderSamples();window.renderDebts();updateTotal();
})();