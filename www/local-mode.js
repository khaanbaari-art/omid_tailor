/* Temporary local-only mode: account login, online sync and server backup are not loaded. */
/* This mode is intentionally reversible; server-side data remains untouched. */
(() => {
  const $ = id => document.getElementById(id);
  document.documentElement.classList.add('auth-ready');
  document.body.classList.add('authenticated');
  window.KHAYYARY_ADMIN = false;
  const emptyProfile = () => ({shop_name:'',logo_data:null,shop_address:'',shop_phone:'',language:'fa',measurement_fields:[],model_options:{}});
  const profileKey = 'khayyaryLocalProfile';
  let profile = (() => {
    try {
      const saved = JSON.parse(localStorage.getItem(profileKey) || 'null');
      if (saved && typeof saved === 'object') return {...emptyProfile(),...saved};
      const owner = localStorage.getItem('omidBoundUser');
      const old = owner ? JSON.parse(localStorage.getItem('khayyaryProfile:'+owner) || 'null') : null;
      return {...emptyProfile(),...(old||{}),shop_name:old?.shop_name||localStorage.getItem('khayyaryShopName')||'',logo_data:old?.logo_data||localStorage.getItem('khayyaryLogoData')||null};
    } catch { return emptyProfile(); }
  })();
  const persist = () => localStorage.setItem(profileKey, JSON.stringify(profile));
  function applyProfile(){
    const name=profile.shop_name||'';
    const logo=profile.logo_data||'icon.svg';
    if($('shopNameInput'))$('shopNameInput').value=name;
    if($('shopAddressInput'))$('shopAddressInput').value=profile.shop_address||'';
    if($('shopPhoneInput'))$('shopPhoneInput').value=profile.shop_phone||'';
    ['shopLogoPreview','shopLogoSettingPreview','topbarShopLogo','sidebarShopLogo'].forEach(id=>{const el=$(id);if(el)el.src=logo});
    if($('shopLogoPreview'))$('shopLogoPreview').hidden=!profile.logo_data;
    if($('shopHeading'))$('shopHeading').textContent=name||'خیاط‌یار';
    if($('heroShopName'))$('heroShopName').textContent=name||'مدیریت هوشمند خیاطی';
    if($('sidebarShopName'))$('sidebarShopName').textContent=name||'خیاط‌یار';
    window.khayyaryI18n?.setLanguage(profile.language==='en'?'en':'fa',{persist:false});
  }
  async function readLogo(file){
    if(!file)return profile.logo_data||null;
    if(!file.type.startsWith('image/'))throw new Error('فایل لوگو باید تصویر باشد.');
    if(file.size>8*1024*1024)throw new Error('حجم تصویر باید کمتر از ۸ مگابایت باشد.');
    return await new Promise((resolve,reject)=>{
      const reader=new FileReader();reader.onerror=()=>reject(new Error('خواندن لوگو ناموفق بود.'));
      reader.onload=()=>{const img=new Image();img.onerror=()=>reject(new Error('تصویر معتبر نیست.'));
        img.onload=()=>{const c=document.createElement('canvas'),scale=Math.min(1,500/Math.max(img.width,img.height));c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);c.getContext('2d').drawImage(img,0,0,c.width,c.height);resolve(c.toDataURL('image/jpeg',.78))};
        img.src=reader.result;
      };reader.readAsDataURL(file);
    });
  }
  window.saveShopProfile=async()=>{
    const status=$('profileStatus');
    try{
      profile={...profile,shop_name:($('shopNameInput')?.value||'').trim(),shop_address:($('shopAddressInput')?.value||'').trim(),shop_phone:($('shopPhoneInput')?.value||'').trim(),logo_data:await readLogo($('shopLogoInput')?.files?.[0])};
      persist();
      if(profile.shop_name)localStorage.setItem('khayyaryShopName',profile.shop_name);else localStorage.removeItem('khayyaryShopName');
      if(profile.logo_data)localStorage.setItem('khayyaryLogoData',profile.logo_data);else localStorage.removeItem('khayyaryLogoData');
      applyProfile();
      if(status)status.textContent='مشخصات خیاطی روی همین دستگاه ذخیره شد.';
    }catch(e){if(status)status.textContent=e.message||'ذخیره مشخصات انجام نشد.'}
  };
  window.omidCloud={
    queueSave(data){try{if(data&&typeof data==='object')localStorage.setItem('omidDB',JSON.stringify(data))}catch{}},
    getProfile(){return profile},
    async savePreferences(fields,models){profile={...profile,measurement_fields:fields,model_options:models};persist();return true},
    async saveLanguage(language){profile.language=language==='en'?'en':'fa';persist();window.khayyaryI18n?.setLanguage(profile.language,{persist:false});return true},
    getSubscriptionSummary(){return null}
  };
  window.downloadLocalBackup=()=>{
    const data=localStorage.getItem('omidDB')||'{}';
    const blob=new Blob([JSON.stringify({app:'خیاط‌یار',backup_type:'local',created_at:new Date().toISOString(),data:JSON.parse(data),profile},null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='khayyary-local-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  window.restoreLocalBackup=async event=>{
    const file=event.target.files?.[0];if(!file)return;
    try{
      const parsed=JSON.parse(await file.text()),data=parsed.data||parsed;
      if(!data||typeof data!=='object'||!Array.isArray(data.customers)||!Array.isArray(data.orders))throw new Error('فایل پشتیبان معتبر نیست.');
      if(!confirm('اطلاعات فعلی با اطلاعات فایل پشتیبان جایگزین شود؟'))return;
      localStorage.setItem('omidDB',JSON.stringify(data));
      if(parsed.profile&&typeof parsed.profile==='object'){profile={...emptyProfile(),...parsed.profile};persist();applyProfile()}
      window.omidReplaceDB?.(data);
      const status=$('cloudBackupStatus');if(status)status.textContent='اطلاعات از فایل پشتیبان بازیابی شد.';
    }catch(e){alert(e.message||'بازیابی انجام نشد.')}
    finally{event.target.value=''}
  };
  applyProfile();
})();
