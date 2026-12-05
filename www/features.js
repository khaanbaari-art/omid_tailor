/* Khayyary configurable forms, daily history and compact settings interactions. */
(function(){
 const $=id=>document.getElementById(id);
 const baseNew=window.newCustomer, baseEdit=window.editCustomer;
 const escValue=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let modelOptions=db.settings.modelOptions||{
  'یخن':['واسکتی','شعبازی','چپه یخن','دیزاین','ملی','عربی','سرشانه','خامک'],
  'آستین':['ساده','ساده کمبر','کفک','چاک دار','بلوتوث','محراب','چتکه دار'],
  'کیسه':['کیسه رو','کیسه ملایی','کیسه جاقلمی','کیسه پرک دار']
 };
 db.settings.measurementFields=Array.isArray(db.settings.measurementFields)&&db.settings.measurementFields.length?db.settings.measurementFields:keys;
 keys=db.settings.measurementFields.slice();
 
 window.measureValuesFor=function(customer){
  if(!customer)return keys.map(()=> '');
  const labels=customer.measureLabels||keys;
  return keys.map(k=>customer.measureData&&Object.prototype.hasOwnProperty.call(customer.measureData,k)?customer.measureData[k]:(customer.measures||[])[labels.indexOf(k)]||'');
 };
 window.buildMeasureData=function(old,values){
  const labels=old?.measureLabels||keys;
  const prior=old?.measureData||Object.fromEntries(labels.map((k,i)=>[k,(old?.measures||[])[i]||'']));
  return Object.assign({},prior,Object.fromEntries(keys.map((k,i)=>[k,values[i]||''])));
 };
 function renderFields(values){
  const host=$('measureFields'); if(!host)return;
  host.innerHTML=keys.map((k,i)=>'<label>'+escValue(k)+'<input id="m'+i+'" inputmode="decimal" value="'+escValue(values&&values[i]||'')+'"></label>').join('');
 }
 function fill(id,type){
  const el=$(id); if(!el)return;
  const values=modelOptions[type]||[];
  el.innerHTML='<option value="">انتخاب کنید</option>'+values.map(v=>'<option value="'+escValue(v)+'">'+escValue(v)+'</option>').join('');
 }
 function refreshModels(){fill('collar','یخن');fill('sleeve','آستین');fill('bag','کیسه')}
 window.newCustomer=function(){
  if(!$('measureFields'))return baseNew();
  $('customerForm').reset();$('customerId').value='';renderFields([]);
  $('customerTitle').textContent='ثبت مشتری و اندازه‌ها';window.showCustomerWizardStep(1);$('customerDialog').showModal();
 };
 window.editCustomer=function(id){
  const c=db.customers.find(x=>x.id===id);if(!c)return;
  $('customerForm').reset();$('customerId').value=id;$('cName').value=c.name||'';$('cPhone').value=c.phone||'';if($('customerDetails'))$('customerDetails').value=c.details||'';
  renderFields(window.measureValuesFor(c));window.measureValuesFor(c).forEach((v,i)=>{if($('m'+i))$('m'+i).value=v||''});
  [['collar',c.collar],['sleeve',c.sleeve],['bag',c.bag]].forEach(([id,value])=>{const el=$(id);if(value&&el&&!Array.from(el.options).some(o=>o.value===value))el.add(new Option(value+' (مدل قبلی)',value));if(el)el.value=value||''});
  $('customerTitle').textContent='ویرایش پرونده مشتری';window.showCustomerWizardStep(1);$('customerDialog').showModal();
 };
 function setCustomerWizardStep(step){
  const current=Math.max(1,Math.min(3,Number(step)||1));
  document.querySelectorAll('[data-customer-step]').forEach(section=>{const active=Number(section.dataset.customerStep)===current;section.hidden=!active;section.classList.toggle('active',active)});
  document.querySelectorAll('.wizard-dot').forEach((dot,index)=>{dot.classList.toggle('active',index<current);dot.classList.toggle('current',index+1===current)});
  const form=$('customerForm');if(form)form.dataset.step=String(current);
 }
 window.showCustomerWizardStep=setCustomerWizardStep;
 window.customerWizardNext=function(){
  const step=Number($('customerForm')?.dataset.step||1);
  if(step===1&&!$('cName').reportValidity())return;
  setCustomerWizardStep(step+1);
 };
 window.customerWizardBack=function(){setCustomerWizardStep(Number($('customerForm')?.dataset.step||1)-1)};
 function renderSettings(){
  const measures=$('measureSettingsList');
  if(measures)measures.innerHTML=keys.map((k,i)=>'<span class="model-chip">'+escValue(k)+' <button type="button" onclick="renameMeasure('+i+')">ویرایش</button><button type="button" onclick="deleteMeasure('+i+')">×</button></span>').join('');
  const models=$('modelSettingsList');if(!models)return;
  models.innerHTML=Object.keys(modelOptions).map((type,ti)=>{
   const chips=(modelOptions[type]||[]).map((v,i)=>'<span class="model-chip">'+escValue(v)+' <button type="button" onclick="renameModel('+ti+','+i+')">ویرایش</button><button type="button" onclick="deleteModel('+ti+','+i+')">×</button></span>').join('');
   return '<div class="model-setting"><b>'+escValue(type)+'</b><div class="model-list">'+chips+'</div><div class="inline-add"><input id="newModel'+ti+'" placeholder="مدل جدید"><button type="button" onclick="addModel('+ti+')">افزودن</button></div></div>';
  }).join('');
 }
 function saveSettings(){
  db.settings.measurementFields=keys.slice();db.settings.modelOptions=JSON.parse(JSON.stringify(modelOptions));
  localStorage.omidDB=JSON.stringify(db);window.omidCloud?.queueSave?.();window.omidCloud?.savePreferences?.(keys,modelOptions);renderSettings();refreshModels();
 }
 window.addMeasureField=function(){
  const el=$('newMeasureName'),v=(el?.value||'').trim();if(!v)return alert('نام اندازه را وارد کن.');
  if(keys.includes(v))return alert('این اندازه از قبل وجود دارد.');
  keys.push(v);if(el)el.value='';saveSettings();
 };
 window.renameMeasure=function(i){const oldName=keys[i],v=prompt('نام جدید اندازه:',oldName);if(v&&v.trim()){const newName=v.trim();db.customers.forEach(c=>{const labels=c.measureLabels||keys.slice();const data=c.measureData||Object.fromEntries(labels.map((k,j)=>[k,(c.measures||[])[j]||'']));if(Object.prototype.hasOwnProperty.call(data,oldName)){data[newName]=data[oldName];delete data[oldName]}c.measureData=data;c.measureLabels=labels.map(k=>k===oldName?newName:k)});keys[i]=newName;saveSettings()}};
 window.deleteMeasure=function(i){if(keys.length<2)return alert('حداقل یک اندازه باید باقی بماند.');if(!confirm('این اندازه از فرم‌های جدید حذف شود؟ اندازه‌های ثبت‌شده قبلی حفظ می‌شوند.'))return;keys.splice(i,1);saveSettings()};
 window.addModel=function(ti){
  const type=Object.keys(modelOptions)[ti],el=$('newModel'+ti),v=(el?.value||'').trim();if(!v)return alert('نام مدل را وارد کن.');
  modelOptions[type]||=[];if(modelOptions[type].includes(v))return alert('این مدل قبلاً اضافه شده است.');
  modelOptions[type].push(v);if(el)el.value='';saveSettings();
 };
 window.renameModel=function(ti,i){const type=Object.keys(modelOptions)[ti],v=prompt('نام جدید مدل:',modelOptions[type][i]);if(v&&v.trim()){modelOptions[type][i]=v.trim();saveSettings()}};
 window.deleteModel=function(ti,i){const type=Object.keys(modelOptions)[ti];if(!confirm('این مدل از گزینه‌های جدید حذف شود؟ سوابق قبلی حفظ می‌شوند.'))return;modelOptions[type].splice(i,1);saveSettings()};
 window.applyCloudMeasurements=function(fields,models){
  if(Array.isArray(fields)&&fields.length)keys=fields.slice();
  if(models&&typeof models==='object')modelOptions=models;
  db.settings.measurementFields=keys.slice();db.settings.modelOptions=JSON.parse(JSON.stringify(modelOptions));
  refreshModels();renderSettings();
 };
 window.openSetting=function(name){
  const box=$('settingDetail'),grid=document.querySelector('#settings .settings-grid'),title=$('settingDetailTitle');if(!box)return;
  box.hidden=false;if(grid)grid.hidden=true;
  const names={profile:'پروفایل خیاطی',measure:'مدیریت اندازه‌ها و مدل‌ها',appearance:'نمایش برنامه',backup:'پشتیبان‌گیری',printer:'چاپ و پرینتر',admin:'مدیریت اشتراک‌ها'};
  if(title)title.textContent=names[name]||'تنظیمات';
  ['profile','measure','appearance','backup','printer','support','admin'].forEach(k=>{const el=$(k+'Settings');if(el)el.hidden=k!==name});
  if(name==='measure')renderSettings();
  if(name==='admin'&&window.KHAYYARY_ADMIN)window.loadAdminLicenses?.();
  if(name==='profile'){
   const p=window.omidCloud?.getProfile?.()||{};
   if($('shopNameInput'))$('shopNameInput').value=p.shop_name||'';
   if(p.logo_data&&$('shopLogoSettingPreview'))$('shopLogoSettingPreview').src=p.logo_data;
  }
};
window.closeSetting=function(){if($('settingDetail'))$('settingDetail').hidden=true;const grid=document.querySelector('#settings .settings-grid');if(grid)grid.hidden=false};
window.openSupportWhatsApp=function(){const url='https://wa.me/93791884210?text='+encodeURIComponent('سلام، برای پشتیبانی خیاط‌یار راهنمایی می‌خواهم.');window.open(url,'_blank','noopener')};
window.toggleProfileMenu=function(){const menu=$('profileMenu'),button=$('profileMenuToggle');if(!menu)return;menu.hidden=!menu.hidden;if(button)button.setAttribute('aria-expanded',String(!menu.hidden))};
window.openProfileFromMenu=function(){if($('profileMenu'))$('profileMenu').hidden=true;if($('profileMenuToggle'))$('profileMenuToggle').setAttribute('aria-expanded','false');tab('settings');openSetting('profile')};
window.logoutFromMenu=async function(){if($('profileMenu'))$('profileMenu').hidden=true;if($('profileMenuToggle'))$('profileMenuToggle').setAttribute('aria-expanded','false');if(window.omidCloud?.signOut)await window.omidCloud.signOut()};
 function isoToday(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
 function customerDate(c){if(c.createdAt)return String(c.createdAt).slice(0,10);const n=Number(c.id);return n>100000000000?(()=>{const d=new Date(n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')})():''}
 function renderToday(){
  const host=$('todayCustomerList');if(!host)return;const today=isoToday();
  const rows=db.customers.filter(c=>customerDate(c)===today);
  host.innerHTML=rows.map(c=>'<div class="today-customer"><b>'+escValue(c.name)+'</b><small>'+new Date(c.createdAt||Number(c.id)).toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'})+'</small></div>').join('')||'<p class="muted">امروز هنوز مشتری جدیدی ثبت نشده است.</p>';
 }
 window.renderDailyHistory=function(){
  const input=$('historyDate');if(!input)return;const chosen=input.value||isoToday();
  const today=new Date(isoToday()+'T12:00:00'),selected=new Date(chosen+'T12:00:00'),days=Math.floor((today-selected)/86400000);
  if(!Number.isFinite(days)||days<0||days>29)return alert('فقط تاریخ امروز و ۳۰ روز گذشته قابل مشاهده است.');
  const customers=db.customers.filter(c=>customerDate(c)===chosen);
  const jalali=(()=>{const parts=new Intl.DateTimeFormat('en-u-ca-persian-nu-latn',{year:'numeric',month:'numeric',day:'numeric'}).formatToParts(selected),v={};parts.forEach(p=>v[p.type]=p.value);return v.year+'/'+Number(v.month)+'/'+Number(v.day)})();
  const orders=db.orders.filter(o=>o.createdAt?String(o.createdAt).slice(0,10)===chosen:o.received===jalali);
  $('historyCustomers').innerHTML=customers.map(c=>'<article class="item"><b>'+escValue(c.name)+'</b><small>'+escValue(c.phone||'بدون شماره تماس')+'</small></article>').join('')||'<p class="muted">در این روز مشتری ثبت نشده است.</p>';
  $('historyOrders').innerHTML=orders.map(o=>'<article class="item"><b>'+escValue(o.customerName)+'</b><small>سفارش '+escValue(o.orderNo)+' · '+Number(o.price||0).toLocaleString('fa-IR')+' افغانی</small></article>').join('')||'<p class="muted">در این روز سفارشی ثبت نشده است.</p>';
 };
 if($('historyDate'))$('historyDate').value=isoToday();
 const priorRender=window.render;
 if(typeof priorRender==='function')window.render=function(){priorRender();renderToday()};
 refreshModels();renderSettings();renderToday();setInterval(renderToday,60000);
 
 window.createAdminCode=async function(){
  const out=$('newActivationCode');if(!window.KHAYYARY_ADMIN)return alert('فقط مدیر برنامه دسترسی دارد.');
  try{const code=await window.omidCloud?.createActivationCode?.($('codeDays').value);out.innerHTML='<b>'+escValue(code)+'</b> <button type="button" onclick="copyActivationCode()">کپی کد</button>';}
  catch(e){out.textContent='ساخت کد ناموفق بود: '+(e.message||'خطا')}
 };
 window.copyActivationCode=function(){const code=$('newActivationCode')?.querySelector('b')?.textContent;if(code&&navigator.clipboard)navigator.clipboard.writeText(code).then(()=>alert('کد کپی شد.'))};
 window.loadAdminLicenses=async function(){
  const host=$('adminLicenseList');if(!host)return;
  if(!window.KHAYYARY_ADMIN){host.innerHTML='<p class="muted">دسترسی مدیر لازم است.</p>';return}
  host.innerHTML='<p class="muted">در حال دریافت کاربران...</p>';
  try{
   const rows=await window.omidCloud?.loadLicenses?.()||[];
   host.innerHTML=rows.map(row=>{
    const id=String(row.user_id||row.id||'');
    const shop=row.shop_name||row.business_name||row.username||row.email||'نام خیاطی ثبت نشده';
    const expiry=row.plan==='admin'?'دائمی':(row.expires_at?new Date(row.expires_at).toLocaleDateString('fa-IR'):'ثبت نشده');
    const state=row.plan==='admin'?'مدیر اصلی':(row.active===false?'غیرفعال':'فعال');
    const deleteAction=(row.plan==='admin'||id===String(localStorage.getItem('omidBoundUser')||''))?'':'<button type="button" class="danger" data-user-id="'+escValue(id)+'" onclick="deleteAdminUser(this.dataset.userId)">حذف کاربر</button>';
    return '<article class="item admin-user-card"><b>'+escValue(shop)+'</b><small>'+escValue(row.email||row.login_id||'')+'</small><p>اعتبار اشتراک: '+escValue(expiry)+' · وضعیت: '+escValue(state)+'</p>'+deleteAction+'</article>';
   }).join('')||'<p class="muted">کاربری ثبت نشده است.</p>';
  }catch(e){host.innerHTML='<p class="muted">بارگذاری کاربران ناموفق بود: '+escValue(e.message||'خطا')+'</p>'}
 };

 window.renderSupportInbox=async function(){
  const host=$('supportInboxList');if(!host)return;
  if(!window.KHAYYARY_ADMIN){host.innerHTML='<p class="muted">صندوق پیام‌ها فقط برای مدیر برنامه فعال است.</p>';return}
  host.innerHTML='<p class="muted">در حال دریافت پیام‌ها...</p>';
  try{
   const rows=await window.omidCloud?.loadSupportMessages?.()||[];
   host.innerHTML=rows.map(x=>'<article class="item"><b>'+escValue(x.subject)+'</b><small>'+escValue(x.shop_name||'خیاطی بدون نام')+' · '+new Date(x.created_at).toLocaleString('fa-IR')+'</small><p>'+escValue(x.message)+'</p><small>وضعیت: '+escValue(x.status)+'</small><button type="button" onclick="markSupportRead(\''+escValue(x.id)+'\')">علامت‌گذاری به‌عنوان خوانده‌شده</button></article>').join('')||'<p class="muted">هنوز پیامی دریافت نشده است.</p>';
  }catch(e){host.innerHTML='<p class="muted">دریافت پیام‌ها ناموفق بود.</p>'}
 };
 window.markSupportRead=async function(id){try{await window.omidCloud?.updateSupportMessage?.(id,'read');window.renderSupportInbox()}catch(e){alert('به‌روزرسانی پیام انجام نشد.')}};

 const loadedProfile=window.omidCloud?.getProfile?.();if(loadedProfile&&Array.isArray(loadedProfile.measurement_fields))window.applyCloudMeasurements(loadedProfile.measurement_fields,loadedProfile.model_options||{});
})();
