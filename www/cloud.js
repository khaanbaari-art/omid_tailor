/* Khayyary cloud identity, per-account data isolation, 30-day trial and server backup. */
(() => {
  const URL = 'https://eidhxcjyrvtzccbopfco.supabase.co';
  const KEY = 'sb_publishable_XBfKf7h3XOCv6ohNwhkeFg_s5AUlhFE';
  const $ = id => document.getElementById(id);
  const client = window.supabase?.createClient(URL, KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  let user = null, profile = null, busy = false, authMode = 'login', activeLoadUserId = null, loadedUserId = null, sessionEpoch = 0;
  const say = (msg, bad=false) => { const n=$('authStatus'); if(n){n.textContent=msg;n.dataset.error=bad?'1':'0';} };
  const cloudSay = msg => { const n=$('cloudBackupStatus'); if(n)n.textContent=msg; };
  const setSubscriptionBadge = (active,plan='trial') => {
    const badge=$('subscriptionBadge');if(!badge)return;
    const label=$('subscriptionBadgeText');if(label)label.textContent=plan==='admin'?'مدیر':(active?'اشتراک فعال':'منقضی');
    badge.classList.toggle('expired',!active&&plan!=='admin');
  };
  function getSubscriptionSummary(){
    const id=user?.id||localStorage.getItem('omidBoundUser');if(!id)return null;
    let cached=null;try{cached=JSON.parse(localStorage.getItem(licenseKey(id))||'null')}catch{}
    if(!cached||cached.user_id!==id)return null;
    const expiry=Date.parse(cached.expires_at||'');
    const daysRemaining=Number.isFinite(expiry)?Math.max(0,Math.ceil((expiry-Date.now())/86400000)):0;
    return {plan:cached.plan||'trial',active:cached.plan==='admin'||(cached.active===true&&daysRemaining>0),expires_at:cached.expires_at||null,daysRemaining};
  }
  const gate = (show, license=false) => {
    document.documentElement.classList.add('auth-ready');
    document.documentElement.classList.remove('ky-offline-start');
    document.body.classList.toggle('authenticated',!show);
    if($('authGate')) $('authGate').hidden=!show;
    if($('licenseGate')) $('licenseGate').hidden=!license;
    if($('authForm')) $('authForm').hidden=license;
    if($('authModeToggle')) $('authModeToggle').hidden=license;
  };
  const emptyDb = () => ({customers:[],orders:[],expenses:[],debtEntries:[],fabricItems:[],fabricPurchases:[],fabricSales:[],nextOrderNumber:1,settings:{}});
  const localData = () => { try{return JSON.parse(localStorage.getItem('omidDB')||'{}')}catch{return emptyDb()} };
  const userDbKey = id => 'khayyaryDB:'+id;
  const userDbUpdatedKey = id => 'khayyaryDBUpdatedAt:'+id;
  const userDbSyncedKey = id => 'khayyaryDBSyncedAt:'+id;
  const licenseKey = id => 'khayyaryLicense:'+id;
  const profileKey = id => 'khayyaryProfile:'+id;
  const profilePendingKey = id => 'khayyaryProfilePending:'+id;
  const hasLocalData = d => ['customers','orders','expenses','debtEntries','fabricItems','fabricPurchases','fabricSales'].some(k=>Array.isArray(d?.[k])&&d[k].length>0);
  const isNetworkError = e => navigator.onLine===false || /failed to fetch|network|timeout|load failed|connection|fetch/i.test(String(e?.message||e||''));
  function applyProfile(){
    const shop=$('shopNameInput'); if(shop)shop.value=profile?.shop_name||'';
    const address=$('shopAddressInput');if(address)address.value=profile?.shop_address||'';
    const phone=$('shopPhoneInput');if(phone)phone.value=profile?.shop_phone||'';
    const logo=profile?.logo_data||'';
    if(profile?.shop_name)localStorage.setItem('khayyaryShopName',profile.shop_name);else localStorage.removeItem('khayyaryShopName');
    if(logo)localStorage.setItem('khayyaryLogoData',logo);else localStorage.removeItem('khayyaryLogoData');
    if($('shopLogoPreview'))$('shopLogoPreview').src=logo||'icon.svg';
    if($('shopLogoSettingPreview'))$('shopLogoSettingPreview').src=logo||'icon.svg';
    if($('shopHeading'))$('shopHeading').textContent=profile?.shop_name||'خیاط‌یار';
    if($('heroShopName'))$('heroShopName').textContent=profile?.shop_name||'مدیریت هوشمند خیاطی';
    if($('topbarShopName'))$('topbarShopName').textContent=profile?.shop_name||'مدیریت خیاطی';
    if($('sidebarShopName'))$('sidebarShopName').textContent=profile?.shop_name||'خیاط‌یار';
    ['topbarShopLogo','sidebarShopLogo'].forEach(id=>{const el=$(id);if(el)el.src=logo||'icon.svg'});
    if($('headerUserInitial'))$('headerUserInitial').textContent=(profile?.shop_name||'خ')[0]||'خ';
    if($('shopLogoPreview'))$('shopLogoPreview').hidden=!logo;
    if(Array.isArray(profile?.measurement_fields)) window.applyCloudMeasurements?.(profile.measurement_fields,profile.model_options||{});
     const lang=profile?.language==='en'?'en':'fa';
     if(user?.id)localStorage.setItem('khayyaryLanguage:'+user.id,lang);
     window.khayyaryI18n?.setLanguage(lang,{persist:false});
  }
  function restoreCachedProfile(id=user?.id){
    if(!id)return;
    try{profile=JSON.parse(localStorage.getItem(profileKey(id))||'{}')||{}}
    catch{profile={}}
    applyProfile();
  }
  async function getProfile(){
    const profileUserId=user?.id;
    if(!profileUserId)return;
    if(localStorage.getItem(profilePendingKey(profileUserId))==='1'){
      const cached=(()=>{try{return JSON.parse(localStorage.getItem(profileKey(profileUserId))||'{}')||{}}catch{return {}}})();
      const {error:pendingError}=await client.from('omid_profiles').update({
        shop_name:cached.shop_name||'',
        logo_data:cached.logo_data??null,
        shop_address:cached.shop_address||'',
        shop_phone:cached.shop_phone||'',
        measurement_fields:cached.measurement_fields||[],
        model_options:cached.model_options||{},
        language:cached.language==='en'?'en':'fa'
      }).eq('user_id',profileUserId);
      if(pendingError)throw pendingError;
      if(user?.id!==profileUserId)return;
      localStorage.removeItem(profilePendingKey(profileUserId));
    }
    const {data,error}=await client.from('omid_profiles').select('*') .eq('user_id',profileUserId).maybeSingle();
    if(error) throw error;
    if(user?.id!==profileUserId)return;
    profile=data||{};
    localStorage.setItem(profileKey(profileUserId),JSON.stringify(profile));
    applyProfile();
  }
  async function expireAccount(){
    if(!user)return false;
    const expiredId=user.id;
    try{localStorage.setItem(userDbKey(expiredId),JSON.stringify(localData()))}catch{}
    localStorage.setItem('khayyaryExpiredUser',expiredId);
    try{await client.auth.signOut({scope:'local'})}catch{}
    user=null;
    gate(true,true);
    say('اشتراک شما پایان یافته است. برای خرید یا تمدید، از گزینه‌های زیر استفاده کن.',true);
    return false;
  }
  async function checkLicense(){
    const key=licenseKey(user.id);
    let data=null;
    try{
      const result=await client.rpc('omid_my_license');
      if(result.error)throw result.error;
      data=result.data||{};
      localStorage.setItem(key,JSON.stringify({user_id:user.id,plan:data.plan||'trial',expires_at:data.expires_at||null,active:!!data.active,checked_at:new Date().toISOString()}));
    }catch(e){
      const cached=(()=>{try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}})();
      const expiry=Date.parse(cached?.expires_at||'');
      const valid=cached?.user_id===user.id && (cached.plan==='admin' || (cached.active===true && Number.isFinite(expiry) && expiry>Date.now()));
      if(isNetworkError(e)&&valid){
        window.KHAYYARY_ADMIN=cached.plan==='admin';
        setSubscriptionBadge(true,cached.plan);
        if($('adminSettingsTile'))$('adminSettingsTile').hidden=!window.KHAYYARY_ADMIN;
        if(localStorage.getItem('khayyaryExpiredUser'))localStorage.removeItem('khayyaryExpiredUser');
        return true;
      }
      if(isNetworkError(e)&&cached?.user_id===user.id&&Number.isFinite(expiry)&&expiry<=Date.now()){
        if(localStorage.getItem('khayyaryExpiredUser')===user.id){gate(true,true);say('اشتراک شما پایان یافته است. برای تمدید، ابتدا وارد حساب شو.',true);return false}
        return expireAccount();
      }
      throw e;
    }
    window.KHAYYARY_ADMIN=data.plan==='admin';
    setSubscriptionBadge(!!data.active,data.plan);
    if($('adminSettingsTile'))$('adminSettingsTile').hidden=!window.KHAYYARY_ADMIN;
    if(data.active){
      if(localStorage.getItem('khayyaryExpiredUser'))localStorage.removeItem('khayyaryExpiredUser');
      return true;
    }
    if(localStorage.getItem('khayyaryExpiredUser')===user.id){
      gate(true,true);say('اشتراک شما پایان یافته است. کد تمدید را وارد کن یا با سازنده تماس بگیر.',true);return false;
    }
    return expireAccount();
  }
  async function packBackup(data){
    const json=JSON.stringify(data);
    if(typeof CompressionStream==='undefined')return data;
    try{
      const stream=new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'));
      const bytes=new Uint8Array(await new Response(stream).arrayBuffer());
      let binary='';for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
      return {__khayyary_gzip:true,encoding:'base64',data:btoa(binary),originalBytes:json.length,compressedBytes:bytes.length};
    }catch(e){return data}
  }
  async function unpackBackup(payload){
    if(!payload||payload.__khayyary_gzip!==true)return payload;
    if(typeof DecompressionStream==='undefined')throw new Error('این مرورگر بازیابی پشتیبان فشرده را پشتیبانی نمی‌کند.');
    const binary=atob(payload.data),bytes=new Uint8Array(binary.length);
    for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return JSON.parse(await new Response(stream).text());
  }
  async function syncBackup(){
    const syncUserId=user?.id;
    if(!syncUserId||busy||localStorage.getItem('omidBoundUser')!==syncUserId)return false;
    busy=true;
    try{
      // Freeze this account's snapshot before any asynchronous compression.
      const snapshot=JSON.parse(JSON.stringify(localData()));
      cloudSay('آماده‌سازی و فشرده‌سازی اطلاعات...');
      const payload=await packBackup(snapshot);
      // A login/logout may happen while compression is running. Never write
      // an old account's payload with a different account's JWT.
      if(user?.id!==syncUserId||localStorage.getItem('omidBoundUser')!==syncUserId)return false;
      const {data:sessionData,error:sessionError}=await client.auth.getSession();
      if(sessionError)throw sessionError;
      if(sessionData?.session?.user?.id!==syncUserId)return false;
      cloudSay('در حال ارسال پشتیبان به سرور...');
      const encoded=new TextEncoder().encode(JSON.stringify(payload));
      const digest=await crypto.subtle.digest('SHA-256',encoded);
      const checksum=Array.from(new Uint8Array(digest)).map(v=>v.toString(16).padStart(2,'0')).join('');
      if(user?.id!==syncUserId||localStorage.getItem('omidBoundUser')!==syncUserId)return false;
      // Pin this upload to the exact account token captured above. If the
      // customer switches accounts while the request is in flight, the
      // snapshot still cannot be sent using the next account's session.
      const response=await fetch(URL+'/rest/v1/rpc/omid_store_backup',{
        method:'POST',
        headers:{
          apikey:KEY,
          Authorization:'Bearer '+sessionData.session.access_token,
          'Content-Type':'application/json'
        },
        body:JSON.stringify({p_payload:payload,p_checksum:checksum})
      });
      let saveResult=null;
      try{saveResult=await response.json()}catch{}
      if(!response.ok)throw new Error(saveResult?.message||saveResult?.error||('HTTP '+response.status));
      if(!saveResult?.ok)throw new Error('تأیید ذخیره پشتیبان از سرور دریافت نشد.');
      if(user?.id!==syncUserId)return false;
      localStorage.setItem(userDbSyncedKey(syncUserId),new Date().toISOString());
      cloudSay('پشتیبان امن حساب شما ذخیره و تأیید شد · '+new Date().toLocaleString('fa-IR'));return true;
    }catch(e){cloudSay('ذخیره در سرور ناموفق بود: '+(e.message||'خطای اتصال'));return false}
    finally{busy=false}
  }
  async function loadAccount(epoch=sessionEpoch){
    const accountId=user?.id;
    const isCurrent=()=>epoch===sessionEpoch&&user?.id===accountId;
    if(!accountId)return;
    if(!await checkLicense()||!isCurrent())return;
    try{await getProfile();if(!isCurrent())return}catch(e){if(!isCurrent())return;
      if(!isNetworkError(e))throw e;
      restoreCachedProfile();
    }
    let bound=localStorage.getItem('omidBoundUser');
    if(bound && bound!==accountId){
      // Preserve the previous owner's local database under that owner's key,
      // then clear the shared working slot before another account can use it.
      try{localStorage.setItem(userDbKey(bound),JSON.stringify(localData()))}catch{}
      const empty=emptyDb();
      localStorage.setItem('omidDB',JSON.stringify(empty));
      window.omidReplaceDB?.(empty);
      localStorage.removeItem('omidBoundUser');
      bound=null;
    }
    if(!bound){
      // An unbound legacy database has no provable owner. Quarantine it instead
      // of assigning it to the next account that signs in.
      const orphaned=localData();
      if(hasLocalData(orphaned)&&!localStorage.getItem('khayyaryUnassignedLocalData')){
        try{localStorage.setItem('khayyaryUnassignedLocalData',JSON.stringify(orphaned))}catch{}
      }
      const empty=emptyDb();
      localStorage.setItem('omidDB',JSON.stringify(empty));
      window.omidReplaceDB?.(empty);
      const cachedDb=localStorage.getItem(userDbKey(accountId));
      if(cachedDb){
        try{const cached=JSON.parse(cachedDb);localStorage.setItem('omidDB',JSON.stringify(cached));window.omidReplaceDB?.(cached)}
        catch{localStorage.setItem('omidDB',JSON.stringify(empty));window.omidReplaceDB?.(empty)}
      }
      localStorage.setItem('omidBoundUser',accountId);
      bound=accountId;
    }
    let backupResult;
    try{
      backupResult=await client.from('omid_backups').select('payload,updated_at').eq('user_id',accountId).maybeSingle();
      if(backupResult.error)throw backupResult.error;
      // If the latest snapshot row is missing, recover this account's newest immutable version.
      if(!backupResult.data?.payload){
        const versionResult=await client.from('omid_backup_versions').select('payload,created_at').eq('user_id',accountId).order('created_at',{ascending:false}).limit(1).maybeSingle();
        if(versionResult.error)throw versionResult.error;
        if(versionResult.data?.payload)backupResult={data:{payload:versionResult.data.payload,updated_at:versionResult.data.created_at},error:null};
      }
    }catch(e){
      if(!isNetworkError(e))throw e;
      if(!isCurrent())return;
      localStorage.setItem('omidBoundUser',accountId);
      localStorage.setItem('omidOfflineEnabled',accountId);
      cloudSay('برنامه در حالت آفلاین است؛ اطلاعات روی همین دستگاه ذخیره می‌شود.');
      gate(false);
      if(window.render)window.render();
      return;
    }
    if(!isCurrent())return;
    const data=backupResult.data;
    if(data?.payload){
      const local=localData();
      const remoteAt=Date.parse(data.updated_at||'')||0;
      const localAt=Date.parse(localStorage.getItem(userDbUpdatedKey(accountId))||'')||0;
      const syncedAt=Date.parse(localStorage.getItem(userDbSyncedKey(accountId))||'')||0;
      const localHasData=hasLocalData(local);
      const remoteIsNewer=remoteAt>localAt&&remoteAt>syncedAt;
      const remoteSnapshot=await unpackBackup(data.payload);
      const remoteHasData=hasLocalData(remoteSnapshot);
      // A cached but empty local database must never block restoring a real cloud backup.
      // Only offer replacement when this device already contains records and the cloud copy is newer.
      if((!localHasData&&remoteHasData)||(localHasData&&remoteIsNewer)){
        let restoreRemote=!localHasData&&remoteHasData;
        if(localHasData&&remoteIsNewer){
          restoreRemote=confirm('یک پشتیبان تازه‌تر روی سرور وجود دارد. برای بازیابی نسخه تازه‌تر «تأیید» و برای نگه‌داشتن اطلاعات همین دستگاه «لغو» را بزن.');
        }
        if(restoreRemote){
          const restored=remoteSnapshot;
          if(!isCurrent())return;
          localStorage.setItem('omidDB',JSON.stringify(restored));
          window.omidReplaceDB?.(restored);
          localStorage.setItem(userDbKey(accountId),JSON.stringify(restored));
          localStorage.setItem(userDbUpdatedKey(accountId),data.updated_at||new Date().toISOString());
          localStorage.setItem(userDbSyncedKey(accountId),data.updated_at||new Date().toISOString());
          localStorage.setItem('omidBoundUser',accountId);
          location.reload();return;
        }
        localStorage.setItem(userDbUpdatedKey(accountId),new Date().toISOString());
      }
      localStorage.setItem('omidBoundUser',accountId);
    }else{
      localStorage.setItem('omidBoundUser',accountId);
    }
    if(!isCurrent())return;
    localStorage.setItem('omidOfflineEnabled',accountId);
    gate(false);
    if(window.render)window.render();
  }
  async function onSession(session){
    const sessionUser=session?.user||null;
    // Supabase emits SIGNED_IN after setSession. submitAuth also hands the same
    // confirmed session to this function directly. Ignore that duplicate event
    // BEFORE incrementing sessionEpoch, otherwise it invalidates the active
    // loadAccount() request and leaves the login screen stuck forever.
    if(sessionUser && activeLoadUserId===sessionUser.id){user=sessionUser;return}
    if(sessionUser && loadedUserId===sessionUser.id && document.body.classList.contains('authenticated')){user=sessionUser;return}
    const epoch=++sessionEpoch;
    user=sessionUser;
    if(!sessionUser){
      activeLoadUserId=null;loadedUserId=null;
      const bound=localStorage.getItem('omidBoundUser');
      const offlineUser=localStorage.getItem('omidOfflineEnabled');
      const cachedLicense=(()=>{try{return JSON.parse(localStorage.getItem('khayyaryLicense:'+bound)||'null')}catch{return null}})();
      const cachedExpiry=Date.parse(cachedLicense?.expires_at||'');
      const cachedLicenseValid=cachedLicense?.user_id===bound&&(cachedLicense.plan==='admin'||(cachedLicense.active===true&&Number.isFinite(cachedExpiry)&&cachedExpiry>Date.now()));
      if(bound&&offlineUser===bound&&cachedLicenseValid&&!localStorage.getItem('khayyaryExpiredUser')){
        window.KHAYYARY_ADMIN=cachedLicense.plan==='admin';
        restoreCachedProfile(bound);
        gate(false);
        cloudSay('حالت آفلاین؛ اطلاعات فقط روی همین دستگاه ذخیره می‌شود.');
        if(window.render)window.render();
        return;
      }
      gate(true,!!localStorage.getItem('khayyaryExpiredUser'));
      return;
    }
    activeLoadUserId=sessionUser.id;
    try{
      await loadAccount(epoch);
      if(epoch===sessionEpoch&&user?.id===sessionUser.id&&document.body.classList.contains('authenticated'))loadedUserId=sessionUser.id;
    }catch(e){
      if(epoch!==sessionEpoch||user?.id!==sessionUser.id)return;
      gate(true);
      say('خطا در اتصال حساب: '+(e.message||'دوباره تلاش کن'),true);
    }finally{
      if(epoch===sessionEpoch&&activeLoadUserId===sessionUser.id)activeLoadUserId=null;
    }
  }
  async function submitAuth(e){
    e.preventDefault();
    if(!client){say('اتصال سرویس حساب کاربری برقرار نیست.',true);return}
    const identifier=$('authEmail').value.trim(),password=$('authPassword').value;
    const button=$('authSubmit'),buttonLabel=button?.textContent||'ورود به حساب';
    if(button){button.disabled=true;button.textContent='در حال ورود...'}
    try{
      const {data,error}=await client.functions.invoke('khayyary-auth',{body:{action:authMode,identifier,password}});
      if(error){
        let message=data?.error;
        try{if(!message&&error.context?.json){const body=await error.context.json();message=body?.error}}catch{}
        throw new Error(message||error.message||'ورود انجام نشد.');
      }
      if(data?.session){
        const {data:sessionData,error:sessionError}=await client.auth.setSession({
          access_token:data.session.access_token,
          refresh_token:data.session.refresh_token
        });
        if(sessionError)throw sessionError;
        if(!sessionData?.session)throw new Error('نشست ورود ساخته نشد. دوباره تلاش کن.');
        say(authMode==='signup'?'حساب ساخته شد. در حال ورود به برنامه...':'ورود موفق بود. در حال باز کردن حساب...');
        // Explicitly hand the confirmed session to the account loader. The listener remains as a fallback.
        await onSession(sessionData.session);
      }else if(data?.created){
        say('حساب ساخته شد. اکنون از گزینه ورود استفاده کن.');
        setAuthMode('login');
      }else throw new Error(data?.error||'ورود انجام نشد.');
    }catch(err){say(err.message||'ورود انجام نشد.',true)}
    finally{if(button){button.disabled=false;button.textContent=buttonLabel}}
  }
  $('shopLogoInput')?.addEventListener('change',e=>{
    const file=e.target.files?.[0];if(!file)return;
    if(!file.type.startsWith('image/')){say('فایل لوگو باید تصویر باشد.',true);e.target.value='';return}
    const reader=new FileReader();reader.onload=()=>{const src=String(reader.result||'');if($('shopLogoSettingPreview'))$('shopLogoSettingPreview').src=src;if($('shopLogoPreview')){$('shopLogoPreview').src=src;$('shopLogoPreview').hidden=false}};reader.readAsDataURL(file);
  });
  async function saveProfile(){
    if(!user)throw new Error('ابتدا وارد حساب شو.');
    const shop=($('shopNameInput')?.value||'').trim();
    const address=($('shopAddressInput')?.value||'').trim();
    const phone=($('shopPhoneInput')?.value||'').trim();
    let logo=profile?.logo_data||null;
    const file=$('shopLogoInput')?.files?.[0];
    if(file){
      if(!file.type.startsWith('image/'))throw new Error('فایل لوگو باید تصویر باشد.');
      if(file.size>8*1024*1024)throw new Error('حجم تصویر باید کمتر از ۸ مگابایت باشد.');
      logo=await new Promise((resolve,reject)=>{
        const reader=new FileReader();reader.onerror=()=>reject(new Error('خواندن لوگو ناموفق بود.'));
        reader.onload=()=>{const img=new Image();img.onerror=()=>reject(new Error('تصویر معتبر نیست.'));
          img.onload=()=>{const c=document.createElement('canvas'),max=500,scale=Math.min(1,max/Math.max(img.width,img.height));c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);c.getContext('2d').drawImage(img,0,0,c.width,c.height);resolve(c.toDataURL('image/jpeg',.78))};img.src=reader.result};
        reader.readAsDataURL(file);
      });
    }
    const update={user_id:user.id,shop_name:shop,logo_data:logo,shop_address:address,shop_phone:phone,language:profile?.language==='en'?'en':'fa'};
    profile={...profile,...update};
    localStorage.setItem(profileKey(user.id),JSON.stringify(profile));
    localStorage.setItem('khayyaryShopName',shop);
    if(logo)localStorage.setItem('khayyaryLogoData',logo);else localStorage.removeItem('khayyaryLogoData');
    try{
      const {error}=await client.from('omid_profiles').upsert({user_id:user.id,shop_name:shop,logo_data:logo,shop_address:address,shop_phone:phone,measurement_fields:profile.measurement_fields||[],model_options:profile.model_options||{},language:profile.language==='en'?'en':'fa'},{onConflict:'user_id'});
      if(error)throw error;
      localStorage.removeItem(profilePendingKey(user.id));
    }catch(e){
      if(!isNetworkError(e))throw e;
      localStorage.setItem(profilePendingKey(user.id),'1');
    }
    if($('shopHeading'))$('shopHeading').textContent=shop||'خیاط‌یار';
    if($('heroShopName'))$('heroShopName').textContent=shop||'مدیریت هوشمند خیاطی';
    if($('topbarShopName'))$('topbarShopName').textContent=shop||'مدیریت خیاطی';
    if($('sidebarShopName'))$('sidebarShopName').textContent=shop||'خیاط‌یار';
    if($('headerUserInitial'))$('headerUserInitial').textContent=(shop||'خ')[0]||'خ';
    if(logo){$('shopLogoPreview').src=logo;$('shopLogoPreview').hidden=false;$('shopLogoSettingPreview').src=logo}
    ['topbarShopLogo','sidebarShopLogo'].forEach(id=>{const el=$(id);if(el)el.src=logo||'icon.svg'});
    $('profileStatus').textContent=localStorage.getItem(profilePendingKey(user.id))==='1'?'مشخصات خیاطی روی دستگاه ذخیره شد و پس از اتصال اینترنت همگام می‌شود.':'مشخصات خیاطی ذخیره شد.';
  }
  async function redeemCode(){
    if(!user){say('برای فعال‌سازی، ابتدا با حساب قبلی وارد شو.',true);renewLogin();return}
    const code=$('activationCode')?.value.trim();if(!code){say('کد فعال‌سازی را وارد کن.',true);return}
    const {data,error}=await client.rpc('omid_redeem_code',{p_code:code});
    if(error||!data?.active){say('کد فعال‌سازی معتبر نیست یا قبلاً استفاده شده است.',true);return}
    localStorage.removeItem('khayyaryExpiredUser');
    say('اشتراک فعال شد.');activeLoadUserId=null;await loadAccount();
  }
  async function restoreNow(){
    const restoreUserId=user?.id;
    if(!restoreUserId||localStorage.getItem('omidBoundUser')!==restoreUserId)return;
    if(!confirm('اطلاعات فعلی این دستگاه با پشتیبان سرور جایگزین شود؟'))return;
    let {data,error}=await client.from('omid_backups').select('payload').eq('user_id',restoreUserId).maybeSingle();
    if(error){cloudSay('خواندن پشتیبان از سرور ناموفق بود: '+(error.message||''));return}
    if(!data?.payload){
      const versionResult=await client.from('omid_backup_versions').select('payload').eq('user_id',restoreUserId).order('created_at',{ascending:false}).limit(1).maybeSingle();
      if(versionResult.error){cloudSay('خواندن نسخه‌های پشتیبان ناموفق بود: '+(versionResult.error.message||''));return}
      data=versionResult.data;
    }
    if(!data?.payload){cloudSay('برای این حساب پشتیبان قابل بازیابی پیدا نشد.');return}
    const restored=await unpackBackup(data.payload);
    if(user?.id!==restoreUserId||localStorage.getItem('omidBoundUser')!==restoreUserId)return;
    localStorage.setItem('omidDB',JSON.stringify(restored));window.omidReplaceDB?.(restored);localStorage.setItem(userDbKey(restoreUserId),JSON.stringify(restored));localStorage.setItem(userDbUpdatedKey(restoreUserId),new Date().toISOString());localStorage.setItem(userDbSyncedKey(restoreUserId),new Date().toISOString());localStorage.setItem('omidBoundUser',restoreUserId);location.reload();
  }
  async function signOut(){
    if(user&&localStorage.getItem('omidBoundUser')===user.id){
      try{localStorage.setItem(userDbKey(user.id),JSON.stringify(localData()))}catch{}
    }
    try{await client.auth.signOut({scope:'local'})}catch{}
    localStorage.removeItem('omidBoundUser');
    localStorage.removeItem('omidOfflineEnabled');
    localStorage.removeItem('khayyaryShopName');
    localStorage.removeItem('khayyaryLogoData');
    localStorage.removeItem('khayyaryExpiredUser');
    localStorage.setItem('omidDB',JSON.stringify(emptyDb()));
    gate(true);location.reload();
  }
  function renewLogin(){
    authMode='login';
    setAuthMode('login');
    gate(true,false);
    say('برای تمدید اشتراک، با همان حساب قبلی وارد شو.',false);
  }
  async function loadLicenses(){
    if(!window.KHAYYARY_ADMIN)throw new Error('فقط مدیر برنامه دسترسی دارد.');
    const {data,error}=await client.rpc('omid_admin_list_licenses');if(error)throw error;return data||[];
  }
  async function deleteUser(userId){
    if(!window.KHAYYARY_ADMIN)throw new Error('فقط مدیر برنامه دسترسی دارد.');
    if(!userId)throw new Error('شناسه کاربر معتبر نیست.');
    const {data,error}=await client.rpc('omid_admin_delete_user',{p_user_id:userId});
    if(error)throw error;
    return data===true;
  }
  async function createActivationCode(days){
    if(!window.KHAYYARY_ADMIN)throw new Error('فقط مدیر برنامه دسترسی دارد.');
    const {data,error}=await client.rpc('omid_admin_create_code',{p_days:Number(days)});if(error)throw error;return data;
  }
  async function saveLanguage(language){
     const lang=language==='en'?'en':'fa';
     const id=user?.id||localStorage.getItem('omidBoundUser');
     if(!id)return false;
     const key=profileKey(id);
     let cached={};try{cached=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
     cached.language=lang;
     if(user)profile={...profile,language:lang};
     localStorage.setItem(key,JSON.stringify(cached));
     localStorage.setItem('khayyaryLanguage:'+id,lang);
     window.khayyaryI18n?.setLanguage(lang,{persist:false});
     if(!user||!navigator.onLine){localStorage.setItem(profilePendingKey(id),'1');return true}
     try{
       const {error}=await client.from('omid_profiles').upsert({user_id:id,shop_name:cached.shop_name||'',logo_data:cached.logo_data??null,shop_address:cached.shop_address||'',shop_phone:cached.shop_phone||'',measurement_fields:cached.measurement_fields||[],model_options:cached.model_options||{},language:lang},{onConflict:'user_id'});
       if(error)throw error;
       localStorage.removeItem(profilePendingKey(id));
       return true;
     }catch(e){
       if(!isNetworkError(e))throw e;
       localStorage.setItem(profilePendingKey(id),'1');
       return true;
     }
   }
   async function savePreferences(fields,models){
    if(!user)throw new Error('ابتدا وارد حساب شو.');
    profile={...profile,measurement_fields:fields,model_options:models};
    localStorage.setItem(profileKey(user.id),JSON.stringify(profile));
    try{
      const {error}=await client.from('omid_profiles').update({shop_name:profile.shop_name||'',logo_data:profile.logo_data??null,measurement_fields:fields,model_options:models}).eq('user_id',user.id);
      if(error)throw error;
      localStorage.removeItem(profilePendingKey(user.id));
    }catch(e){
      if(!isNetworkError(e))throw e;
      localStorage.setItem(profilePendingKey(user.id),'1');
    }
  }

  async function authAction(action,payload={},requireManager=false){
    const headers={'Content-Type':'application/json','apikey':KEY};
    if(requireManager){
      const {data}=await client.auth.getSession();
      const token=data?.session?.access_token;
      if(!token)throw new Error('ابتدا با حساب مدیر وارد شو.');
      headers.Authorization='Bearer '+token;
    }
    const response=await fetch(URL+'/functions/v1/khayyary-auth',{method:'POST',headers,body:JSON.stringify({action,...payload})});
    const result=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(result.error||'درخواست انجام نشد.');
    return result;
  }
  async function requestPasswordReset(){
    const identifier=prompt('نام کاربری یا شماره تماس حساب را وارد کن:');
    if(!identifier?.trim())return;
    const button=$('forgotPasswordButton');if(button)button.disabled=true;
    try{const result=await authAction('request_password_reset',{identifier:identifier.trim()});say(result.message||'درخواست بازیابی برای مدیر ارسال شد.')}
    catch(error){say(error.message||'ثبت درخواست انجام نشد.',true)}
    finally{if(button)button.disabled=false}
  }
  async function loadPasswordResetRequests(){
    const status=$('passwordResetAdminStatus'),list=$('passwordResetRequestList');
    if(!window.KHAYYARY_ADMIN){if(status)status.textContent='فقط مدیر اصلی دسترسی دارد.';return}
    if(status)status.textContent='در حال بارگذاری...';
    if(list)list.replaceChildren();
    try{
      const result=await authAction('admin_list_password_resets',{},true),rows=result.requests||[];
      if(!rows.length){if(status)status.textContent='درخواستی ثبت نشده است.';return}
      if(status)status.textContent='تعداد درخواست‌ها: '+rows.length;
      for(const row of rows){
        const card=document.createElement('div');card.className='password-reset-card';
        const heading=document.createElement('b');heading.textContent=row.identifier||'حساب کاربری';
        const meta=document.createElement('small');meta.textContent=new Date(row.created_at).toLocaleString('fa-IR')+' · '+(row.status==='completed'?'انجام‌شده':'در انتظار بررسی');
        card.append(heading,meta);
        if(row.status!=='completed'&&row.target_user_id){
          const input=document.createElement('input');input.type='password';input.minLength=8;input.autocomplete='new-password';input.placeholder='رمز جدید (حداقل ۸ نویسه)';
          const button=document.createElement('button');button.type='button';button.className='gold';button.textContent='تعیین رمز جدید';
          button.addEventListener('click',async()=>{
            if(input.value.length<8){if(status)status.textContent='رمز جدید باید حداقل ۸ نویسه باشد.';return}
            button.disabled=true;
            try{const done=await authAction('admin_reset_password',{target_user_id:row.target_user_id,request_id:row.id,password:input.value},true);input.value='';if(status)status.textContent=done.message||'رمز تغییر کرد.';await loadPasswordResetRequests()}
            catch(error){if(status)status.textContent=error.message||'تغییر رمز انجام نشد.';button.disabled=false}
          });
          card.append(input,button);
        }
        list?.append(card);
      }
    }catch(error){if(status)status.textContent=error.message||'بارگذاری درخواست‌ها ناموفق بود.'}
  }

  window.omidCloud={
    savePreferences,saveLanguage,loadLicenses,deleteUser,createActivationCode,requestPasswordReset,loadPasswordResetRequests,getSubscriptionSummary,
    queueSave(data){
      // Local-only save. Never change account ownership here and never upload
      // in the background; server backup is exclusively user-triggered.
      if(!user||localStorage.getItem('omidBoundUser')!==user.id)return;
      try{
        if(data&&typeof data==='object'){
          const json=JSON.stringify(data);
          localStorage.setItem('omidDB',json);
          localStorage.setItem(userDbKey(user.id),json);
        }else{
          localStorage.setItem(userDbKey(user.id),JSON.stringify(localData()));
        }
        localStorage.setItem(userDbUpdatedKey(user.id),new Date().toISOString());
        cloudSay('اطلاعات روی همین دستگاه ذخیره شد؛ برای ارسال به سرور، دکمه «شروع ارسال پشتیبان به سرور» را بزن.');
      }catch{}
    },
    renewLogin,
    backupNow:syncBackup,restoreNow,redeemCode,signOut,
    getProfile:()=>profile,saveProfile
  };
  window.changeAccountPassword=async()=>{
    const password=$('newAccountPassword')?.value||'',confirmPassword=$('confirmAccountPassword')?.value||'';
    const status=$('profileStatus');
    if(password.length<6){if(status)status.textContent='رمز جدید باید حداقل ۶ نویسه باشد.';return}
    if(password!==confirmPassword){if(status)status.textContent='تکرار رمز عبور با رمز جدید برابر نیست.';return}
    const {error}=await client.auth.updateUser({password});
    if(error){if(status)status.textContent='تغییر رمز انجام نشد: '+error.message;return}
    $('newAccountPassword').value='';$('confirmAccountPassword').value='';
    if(status)status.textContent='رمز عبور حساب با موفقیت تغییر کرد.';
  };
  window.saveShopProfile=async()=>{try{await saveProfile()}catch(e){if($('profileStatus'))$('profileStatus').textContent=e.message}};
  window.sendSupportMessage=async()=>{
    const subject=($('supportSubject')?.value||'درخواست پشتیبانی خیاط‌یار').trim();
    const message=($('supportMessage')?.value||'').trim();
    if(!subject||!message){if($('supportStatus'))$('supportStatus').textContent='موضوع و متن پیام را وارد کن.';return}
    if(!user){if($('supportStatus'))$('supportStatus').textContent='ابتدا وارد حساب شو.';return}
    const {error}=await client.from('omid_support_messages').insert({user_id:user.id,shop_name:profile?.shop_name||'',subject,message});
    if(error){if($('supportStatus'))$('supportStatus').textContent='ارسال پیام انجام نشد: '+error.message;return}
    $('supportSubject').value='';$('supportMessage').value='';
    if($('supportStatus'))$('supportStatus').textContent='پیام تو با موفقیت برای سازنده ارسال شد.';
  };
  window.loadSupportMessages=async()=>{
    if(!user||!window.KHAYYARY_ADMIN)return [];
    const {data,error}=await client.from('omid_support_messages').select('id,user_id,shop_name,subject,message,status,created_at').order('created_at',{ascending:false}).limit(100);
    if(error)throw error;return data||[];
  };
  window.updateSupportMessage=async(id,status)=>{
    if(!user||!window.KHAYYARY_ADMIN)return;
    const {error}=await client.from('omid_support_messages').update({status}).eq('id',id);
    if(error)throw error;return true;
  };
  window.addEventListener('online',()=>{
    if(!user)return;
    activeLoadUserId=null;
    loadAccount().catch(e=>{activeLoadUserId=null;cloudSay('همگام‌سازی پس از اتصال ناموفق بود: '+(e.message||'خطا'))});
  });
  setInterval(()=>{
    if(!user||localStorage.getItem('khayyaryExpiredUser')===user.id)return;
    try{
      const cached=JSON.parse(localStorage.getItem(licenseKey(user.id))||'null');
      const expiry=Date.parse(cached?.expires_at||'');
      if(cached?.user_id===user.id&&cached.plan!=='admin'&&Number.isFinite(expiry)&&expiry<=Date.now())expireAccount();
    }catch{}
  },60000);
  if($('authForm'))$('authForm').addEventListener('submit',submitAuth);
  function setAuthMode(mode){
    authMode=mode==='signup'?'signup':'login';
    if($('authSubmit'))$('authSubmit').textContent=authMode==='login'?'ورود به حساب':'ساخت حساب رایگان';
    if($('authModeToggle'))$('authModeToggle').textContent=authMode==='login'?'ساخت حساب رایگان':'بازگشت به ورود';
    if($('authPassword'))$('authPassword').autocomplete=authMode==='login'?'current-password':'new-password';
    if($('authEmail')){
      $('authEmail').type='text';
      $('authEmail').inputMode='text';
      $('authEmail').autocomplete='off';
      $('authEmail').placeholder='نام کاربری یا شماره تماس';
    }
    if($('authIdentifierLabel'))$('authIdentifierLabel').childNodes[0].textContent='نام کاربری یا شماره تماس';
    say(authMode==='login'?'برای ورود، نام کاربری یا شماره تماس و رمز عبور را وارد کن.':'برای ثبت‌نام رایگان، نام کاربری یا شماره تماس و رمز عبور را وارد کن.');
  }
  if($('authModeToggle'))$('authModeToggle').onclick=()=>setAuthMode(authMode==='login'?'signup':'login');
  setAuthMode('login');
  if(client) client.auth.onAuthStateChange((event,session)=>{if(event==='INITIAL_SESSION'||event==='SIGNED_IN'||event==='SIGNED_OUT')setTimeout(()=>onSession(session),0)});
  else {gate(true);say('کتابخانه ورود بارگذاری نشد. اتصال اینترنت را بررسی کن.',true)}
})();
