import { registerPlugin } from '@capacitor/core';
const OmidPrinter=registerPlugin('OmidPrinter');
let connectedAddress='';
const el=id=>document.getElementById(id);
const status=m=>{const n=el('printerStatus');if(n)n.textContent='وضعیت: '+m;const t=el('printerTest');if(t)t.disabled=!connectedAddress;};
async function findPrinters(){
 try{
  if(!window.Capacitor?.isNativePlatform?.())throw Error('این قابلیت فقط در نسخه APK اندروید فعال است.');
  status('در حال جستجوی دستگاه‌های جفت‌شده…');
  const r=await OmidPrinter.getBondedDevices(),ds=r.devices||[],s=el('printerDevices');s.innerHTML='';
  if(!ds.length){s.add(new Option('چاپگر جفت‌شده پیدا نشد',''));status('ابتدا چاپگر را از تنظیمات بلوتوث گوشی جفت کن.');return;}
  ds.forEach(d=>s.add(new Option((d.name||'Bluetooth Printer')+' — '+d.address,d.address)));
  status(ds.length+' دستگاه پیدا شد؛ چاپگر PT2103BE را انتخاب کن.');
 }catch(e){status(e.message||String(e));}
}
async function connectPrinter(){
 try{const address=el('printerDevices')?.value;if(!address)throw Error('ابتدا چاپگر را انتخاب کن.');
  status('در حال اتصال…');await OmidPrinter.connect({address});connectedAddress=address;status('به چاپگر وصل شدی؛ آماده چاپ رسید هستی.');
 }catch(e){connectedAddress='';status(e.message||String(e));}
}
async function disconnectPrinter(){try{await OmidPrinter.disconnect();}catch(e){}connectedAddress='';status('اتصال قطع شد.');}
async function testPrint(){try{if(!connectedAddress)throw Error('ابتدا چاپگر را متصل کن.');status('در حال چاپ آزمایشی…');await OmidPrinter.print({text:['خیاطی و پارچه‌فروشی امید','OMID TAILOR','================================','چاپ آزمایشی - متن درشت','PT2103BE | کاغذ ۵۸ میلی‌متر','0791884210','اسلام‌قلعه، روبروی کابل‌بانک','================================',''].join('\n')});status('چاپ آزمایشی ارسال شد؛ کاغذ چاپگر را بررسی کن.');}catch(e){status(e.message||String(e));}}
function receiptText(o,type){
 const line=(label,value)=>label+': '+(value===undefined||value===null||value===''?'—':value);
 const a=['خیاطی و پارچه‌فروشی امید','OMID TAILOR','ظرافت در دوخت زیبایی در پوشش','رسید '+(type==='customer'?'مشتری':'خیاط'),''];
 if(type==='customer'){
  const balance=Math.max(0,Number(o.price||0)-Number(o.paid||0));
  const description=o.details||[o.collar&&('یخن '+o.collar),o.sleeve&&('آستین '+o.sleeve),o.bag&&('کیسه '+o.bag)].filter(Boolean).join('، ')||'—';
  a.push(line('شماره سفارش',o.orderNo||o.id),line('نام مشتری',o.customerName),line('شماره مشتری',o.phone||'—'),line('شرح سفارش',description),line('متراژ پارچه',o.meters||'—'),line('مبلغ کل',Number(o.price||0).toLocaleString('en-US')+' افغانی'),line('پیش‌پرداخت',Number(o.paid||0).toLocaleString('en-US')+' افغانی'),line('باقی‌مانده',balance.toLocaleString('en-US')+' افغانی'),line('تاریخ ثبت',o.received||'—'),line('تاریخ تحویل',o.delivery||'—'));
 }else{
  const m=o.measures||{},v=i=>m[i]||'—';
  a.push(line('شماره سفارش',o.orderNo||o.id),line('نام مشتری',o.customerName),line('شماره مشتری',o.phone||'—'),
   'قد: '+v(0)+'       شانه: '+v(1),'آستین: '+v(2)+'       بغل: '+v(3),'شلوار: '+v(4)+'       یخن: '+v(5),'دم پاچه: '+v(6)+'       دم آستین: '+v(7),
   line('مدل یخن',o.collar||'—'),line('مدل آستین',o.sleeve||'—'),line('مدل کیسه',o.bag||'—'),line('شرح دوخت',o.details||'—'),line('تاریخ تحویل',o.delivery||'—'));
 }
 a.push('','با تشکر از اعتماد شما','0791884210','اسلام‌قلعه، روبروی کابل‌بانک');
 return a.join('\\n');
}
async function nativePrint(type){
 const o=window.omidGetDB?.()?.orders?.find(x=>x.id===window.__omidPendingReceiptOrderId);
 if(!o)throw Error('اطلاعات سفارش پیدا نشد.');
 if(!connectedAddress)throw Error('چاپگر وصل نیست؛ ابتدا از بخش تنظیمات متصل شو.');
 status('در حال چاپ رسید…');await OmidPrinter.print({text:receiptText(o,type)});status('رسید به چاپگر ارسال شد.');
}
el('printerFind')?.addEventListener('click',findPrinters);
el('printerConnect')?.addEventListener('click',connectPrinter);
el('printerDisconnect')?.addEventListener('click',disconnectPrinter);
el('printerTest')?.addEventListener('click',testPrint);
const original=window.printChosenReceipt;
window.printChosenReceipt=async type=>{
 el('receiptChoiceDialog')?.close();
 try{await nativePrint(type);}
 catch(e){status(e.message||String(e));if(!connectedAddress&&original)original(type);}
};
