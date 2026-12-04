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
 let customerWizardStep=1;
 function showCustomerWizardStep(step){
  customerWizardStep=Math.max(1,Math.min(3,step));
  document.querySelectorAll('.customer-wizard-page').forEach(el=>el.classList.toggle('active',Number(el.dataset.page)===customerWizardStep));
  document.querySelectorAll('.wizard-step').forEach(el=>{const n=Number(el.dataset.step);el.classList.toggle('active',n===customerWizardStep);el.classList.toggle('done',n<customerWizardStep)});
  const prev=$('customerWizardPrev'),next=$('customerWizardNext'),save=$('customerWizardSave');
  if(prev)prev.hidden=customerWizardStep===1;
  if(next)next.hidden=customerWizardStep===3;
  if(save)save.hidden=customerWizardStep!==3;
 }
 window.customerWizardNext=function(){
  const name=$('cName');
  if(customerWizardStep===1){
   if(!name||!String(name.value||'').trim()){
    if(name){name.setCustomValidity('لطفاً نام مشتری را وارد کنید.');name.reportValidity();name.focus();name.addEventListener('input',()=>name.setCustomValidity(''),{once:true});}
    return false;
   }
   name.setCustomValidity('');
  }
  if(customerWizardStep<3){showCustomerWizardStep(customerWizardStep+1);$('customerDialog')?.querySelector('.customer-wizard-page.active')?.scrollIntoView?.({block:'nearest'});return true;}
  return false;
 };
 window.customerWizardPrev=function(){if(customerWizardStep>1)showCustomerWizardStep(customerWizardStep-1)};
 // Re-bind the wizard controls after the form is present, avoiding stale inline handlers.
 document.addEventListener('DOMContentLoaded',()=>{
  const next=$('customerWizardNext'),prev=$('customerWizardPrev');
  if(next)next.onclick=e=>{e.preventDefault();window.customerWizardNext()};
  if(prev)prev.onclick=e=>{e.preventDefault();window.customerWizardPrev()};
 });

 window.newCustomer=function(){
  if(!$('measureFields'))return baseNew();
  $('customerForm').reset();$('customerId').value='';renderFields([]);
  $('customerTitle').textContent='ثبت مشتری و اندازه‌ها';showCustomerWizardStep(1);$('customerDialog').showModal();
 };
 window.editCustomer=function(id){
  const c=db.customers.find(x=>x.id===id);if(!c)return;
  $('customerForm').reset();$('customerId').value=id;$('cName').value=c.name||'';$('cPhone').value=c.phone||'';if($('customerDetails'))$('customerDetails').value=c.details||'';
  renderFields(window.measureValuesFor(c));window.measureValuesFor(c).forEach((v,i)=>{if($('m'+i))$('m'+i).value=v||''});if($('customerDetails'))$('customerDetails').value=c.details||'';
  [['collar',c.collar],['sleeve',c.sleeve],['bag',c.bag]].forEach(([id,value])=>{const el=$(id);if(value&&el&&!Array.from(el.options).some(o=>o.value===value))el.add(new Option(value+' (مدل قبلی)',value));if(el)el.value=value||''});
  $('customerTitle').textContent='ویرایش پرونده مشتری';showCustomerWizardStep(1);$('customerDialog').showModal();
 };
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
  if(history.state?.khayyarySetting!==name)history.pushState({...history.state,khayyarySetting:name},'',location.pathname+location.search+location.hash);
  const box=$('settingDetail');if(!box)return;box.hidden=false;box.classList.add('setting-fullscreen');document.body.classList.add('setting-open');
  const names={profile:'مشخصات خیاطی',measure:'مدیریت اندازه‌ها و مدل‌ها',appearance:'نمایش برنامه',backup:'پشتیبان‌گیری سروری',printer:'چاپ و پرینتر',support:'ارتباط با سازنده و پشتیبانی',admin:'مدیریت اشتراک‌ها'};
  $('settingDetailTitle').textContent=names[name]||'تنظیمات';
  ['profile','measure','appearance','backup','printer','support','admin'].forEach(k=>{const el=$(k+'Settings');if(el)el.hidden=k!==name});
  if(name==='measure')renderSettings();
  if($('supportInbox'))$('supportInbox').hidden=!(name==='support'&&window.KHAYYARY_ADMIN);if(name==='support'&&window.KHAYYARY_ADMIN)window.renderSupportInbox?.();
  if(name==='admin'&&window.KHAYYARY_ADMIN)window.loadAdminLicenses?.();
  if(name==='profile'){
   const p=window.omidCloud?.getProfile?.()||{};
   if($('shopNameInput'))$('shopNameInput').value=p.shop_name||'';
   if(p.logo_data){$('shopLogoSettingPreview').src=p.logo_data}
  }
 };
 window.closeSetting=function(fromPopState=false){if(!fromPopState&&history.state?.khayyarySetting){history.back();return}if($('settingDetail')){$('settingDetail').hidden=true;$('settingDetail').classList.remove('setting-fullscreen')}document.body.classList.remove('setting-open')};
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
 let adminUserRows=[];
 function drawAdminUsers(){
  const host=$('adminLicenseList');if(!host)return;
  const q=($('adminUserSearch')?.value||'').trim().toLocaleLowerCase();
  const rows=adminUserRows.filter(x=>[x.phone,x.login_id,x.shop_name,x.email].join(' ').toLocaleLowerCase().includes(q));
  host.innerHTML=rows.map(x=>`<article class="item admin-user-card"><b>${escValue(x.shop_name||'خیاطی بدون نام')}</b><small class="ltr">${escValue(x.phone||x.login_id||'بدون شماره')}</small><p>اشتراک: ${escValue(x.plan)} · پایان: ${(x.expires_at?new Date(x.expires_at).toLocaleDateString('fa-IR'):'بدون انقضا')} · وضعیت: ${(x.active?'فعال':'منقضی')}</p><button type="button" class="danger" onclick="deleteAdminUser('${escValue(x.user_id)}')">حذف کاربر</button></article>`).join('')||'<p class="muted">کاربری با این مشخصات پیدا نشد.</p>';
 }
 window.loadAdminLicenses=async function(){
  const host=$('adminLicenseList');if(!host)return;if(!window.KHAYYARY_ADMIN){host.textContent='دسترسی مدیر لازم است.';return}
  host.innerHTML='<p class="muted">در حال دریافت کاربران...</p>';
  try{adminUserRows=await window.omidCloud?.loadLicenses?.()||[];drawAdminUsers()}
  catch(e){host.innerHTML='<p class="muted">دریافت فهرست ناموفق بود: '+escValue(e.message||'خطا')+'</p>'}
 };
 if($('adminUserSearch'))$('adminUserSearch').addEventListener('input',drawAdminUsers);
 window.deleteAdminUser=async function(id){
  const row=adminUserRows.find(x=>x.user_id===id);if(!row)return;
  const label=row.shop_name||row.phone||row.login_id||'این کاربر';
  if(!confirm('حساب «'+label+'» و پشتیبان‌ها و اطلاعات سروری آن حذف شود؟ این کار برگشت‌پذیر نیست.'))return;
  try{await window.omidCloud?.deleteUser?.(id);adminUserRows=adminUserRows.filter(x=>x.user_id!==id);drawAdminUsers();alert('کاربر حذف شد.')}
  catch(e){alert('حذف کاربر انجام نشد: '+(e.message||'خطا'))}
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
