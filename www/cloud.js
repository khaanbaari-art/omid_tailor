/* Khayyary cloud identity, per-account data isolation, 30-day trial and server backup. */
(() => {
  const URL = 'https://eidhxcjyrvtzccbopfco.supabase.co';
  const KEY = 'sb_publishable_XBfKf7h3XOCv6ohNwhkeFg_s5AUlhFE';
  const $ = id => document.getElementById(id);
  const client = window.supabase?.createClient(URL, KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  let user = null, profile = null, timer = null, busy = false, authMode = 'login';
  const say = (msg, bad=false) => { const n=$('authStatus'); if(n){n.textContent=msg;n.dataset.error=bad?'1':'0';} };
  const cloudSay = msg => { const n=$('cloudBackupStatus'); if(n)n.textContent=msg; };
  const gate = (show, license=false) => {
    document.body.classList.toggle('authenticated',!show);
    if($('authGate')) $('authGate').hidden=!show;
    if($('licenseGate')) $('licenseGate').hidden=!license;
    if($('authForm')) $('authForm').hidden=license;
    if($('authModeToggle')) $('authModeToggle').hidden=license;
  };
  const localData = () => { try{return JSON.parse(localStorage.getItem('omidDB')||'{}')}catch{return {}} };
  const hasLocalData = d => (d.customers||[]).length+(d.orders||[]).length+(d.expenses||[]).length>0;
  async function getProfile(){
    const {data,error}=await client.from('omid_profiles').select('*').eq('user_id',user.id).maybeSingle();
    if(error) throw error; profile=data||{};
    const shop=$('shopNameInput'); if(shop)shop.value=profile.shop_name||'';
    const logo=profile.logo_data||''; localStorage.setItem('khayyaryShopName',profile.shop_name||''); if(logo)localStorage.setItem('khayyaryLogoData',logo); else localStorage.removeItem('khayyaryLogoData');
    if(logo){if($('shopLogoPreview'))$('shopLogoPreview').src=logo;if($('shopLogoSettingPreview'))$('shopLogoSettingPreview').src=logo}
    if($('shopHeading'))$('shopHeading').textContent=profile.shop_name||'خیاط‌یار';
    if($('heroShopName'))$('heroShopName').textContent=profile.shop_name||'مدیریت هوشمند خیاطی';
    if($('shopLogoPreview'))$('shopLogoPreview').hidden=!logo;
    if(Array.isArray(profile.measurement_fields)) window.applyCloudMeasurements?.(profile.measurement_fields,profile.model_options||{});
  }
  async function checkLicense(){
    const {data,error}=await client.rpc('omid_my_license');
    if(error) throw error;
    window.KHAYYARY_ADMIN=data?.plan==='admin';if($('adminSettingsTile'))$('adminSettingsTile').hidden=!window.KHAYYARY_ADMIN;
    if(data?.active) return true;
    gate(true,true); say('دوره آزمایشی پایان یافته است. برای ادامه کد فعال‌سازی وارد کن.',true); return false;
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
    if(!user||busy)return false; busy=true;
    try{
      cloudSay('آماده‌سازی و فشرده‌سازی اطلاعات...');const payload=await packBackup(localData());
      cloudSay('در حال ارسال پشتیبان به سرور...');
      const {error}=await client.from('omid_backups').upsert({user_id:user.id,payload,updated_at:new Date().toISOString()},{onConflict:'user_id'});
      if(error)throw error;
      cloudSay('پشتیبان سرور با موفقیت به‌روز شد · '+new Date().toLocaleString('fa-IR'));return true;
    }catch(e){cloudSay('ذخیره در سرور ناموفق بود: '+(e.message||'خطای اتصال'));return false}
    finally{busy=false}
  }
  async function loadAccount(){
    if(!user)return;
    if(!await checkLicense())return;
    await getProfile();
    const bound=localStorage.getItem('omidBoundUser');
    if(bound && bound!==user.id){
      localStorage.setItem('omidDB',JSON.stringify({customers:[],orders:[],expenses:[],nextOrderNumber:1,settings:{}}));
    }
    const {data,error}=await client.from('omid_backups').select('payload,updated_at').eq('user_id',user.id).maybeSingle();
    if(error)throw error;
    if(data?.payload){
      const local=localData();
      if(!hasLocalData(local)){
        localStorage.setItem('omidDB',JSON.stringify(await unpackBackup(data.payload)));
        localStorage.setItem('omidBoundUser',user.id);
        location.reload(); return;
      }
      if((bound===user.id || !bound) && data.updated_at){
        const restoreRemote=confirm('یک پشتیبان سروری برای این حساب وجود دارد. برای بازیابی اطلاعات سرور «تأیید» و برای نگه‌داشتن اطلاعات همین دستگاه «لغو» را بزن.');
        if(restoreRemote){
          localStorage.setItem('omidDB',JSON.stringify(await unpackBackup(data.payload)));
          localStorage.setItem('omidBoundUser',user.id);
          location.reload(); return;
        }
      }
      localStorage.setItem('omidBoundUser',user.id);
      if(!bound) await syncBackup();
    } else {
      localStorage.setItem('omidBoundUser',user.id);
      await syncBackup();
    }
    gate(false);
    if(window.render) window.render();
  }
  async function onSession(session){
    user=session?.user||null;
    if(!user){gate(true);return}
    try{await loadAccount()}catch(e){gate(true);say('خطا در اتصال حساب: '+(e.message||'دوباره تلاش کن'),true)}
  }
  async function submitAuth(e){
    e.preventDefault(); if(!client){say('اتصال سرویس حساب کاربری برقرار نیست.',true);return}
    const email=$('authEmail').value.trim(),password=$('authPassword').value;
    const button=$('authSubmit');button.disabled=true;
    try{
      if(authMode==='signup'){
        const shop=$('authShopName').value.trim();
        if(!shop)throw new Error('نام خیاطی را وارد کن.');
        const {data,error}=await client.auth.signUp({email,password,options:{data:{shop_name:shop}}});
        if(error)throw error;
        if(data.session){say('حساب ساخته شد. در حال ورود...');await onSession(data.session)}
        else say('حساب ساخته شد. ایمیل خود را برای تأیید باز کن، سپس وارد شو.');
      }else{
        const {data,error}=await client.auth.signInWithPassword({email,password});
        if(error)throw error; await onSession(data.session);
      }
    }catch(err){say(err.message||'ورود انجام نشد.',true)}
    finally{button.disabled=false}
  }
  async function saveProfile(){
    if(!user)throw new Error('ابتدا وارد حساب شو.');
    const shop=($('shopNameInput')?.value||'').trim();
    if(!shop)throw new Error('نام خیاطی را وارد کن.');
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
    const update={user_id:user.id,shop_name:shop,logo_data:logo};
    const {error}=await client.from('omid_profiles').update({shop_name:shop,logo_data:logo}).eq('user_id',user.id);
    if(error)throw error;
    profile={...profile,...update}; localStorage.setItem('khayyaryShopName',shop); if(logo)localStorage.setItem('khayyaryLogoData',logo); else localStorage.removeItem('khayyaryLogoData');
    if($('shopHeading'))$('shopHeading').textContent=shop;
    if($('heroShopName'))$('heroShopName').textContent=shop;
    if(logo){$('shopLogoPreview').src=logo;$('shopLogoPreview').hidden=false;$('shopLogoSettingPreview').src=logo}
    $('profileStatus').textContent='نام و لوگوی خیاطی ذخیره شد.';
  }
  async function redeemCode(){
    const code=$('activationCode')?.value.trim();if(!code){say('کد فعال‌سازی را وارد کن.',true);return}
    const {data,error}=await client.rpc('omid_redeem_code',{p_code:code});
    if(error){say('کد فعال‌سازی معتبر نیست یا قبلاً استفاده شده است.',true);return}
    say('اشتراک فعال شد.');await loadAccount();
  }
  async function restoreNow(){
    if(!user)return;
    if(!confirm('اطلاعات فعلی این دستگاه با پشتیبان سرور جایگزین شود؟'))return;
    const {data,error}=await client.from('omid_backups').select('payload').eq('user_id',user.id).maybeSingle();
    if(error||!data?.payload){cloudSay('پشتیبان قابل بازیابی پیدا نشد.');return}
    localStorage.setItem('omidDB',JSON.stringify(await unpackBackup(data.payload)));localStorage.setItem('omidBoundUser',user.id);location.reload();
  }
  async function signOut(){
    if(user){const saved=await syncBackup();if(!saved){alert('پشتیبان سرور ذخیره نشد؛ برای جلوگیری از گم‌شدن اطلاعات، از حساب خارج نشدی. اتصال اینترنت را بررسی کن و دوباره تلاش کن.');return}}
    await client.auth.signOut();localStorage.removeItem('omidBoundUser'); localStorage.removeItem('khayyaryShopName'); localStorage.removeItem('khayyaryLogoData');
    localStorage.setItem('omidDB',JSON.stringify({customers:[],orders:[],expenses:[],nextOrderNumber:1,settings:{}}));
    gate(true);location.reload();
  }
  async function loadLicenses(){
    if(!window.KHAYYARY_ADMIN)throw new Error('فقط مدیر برنامه دسترسی دارد.');
    const {data,error}=await client.rpc('omid_admin_list_licenses');if(error)throw error;return data||[];
  }
  async function createActivationCode(days){
    if(!window.KHAYYARY_ADMIN)throw new Error('فقط مدیر برنامه دسترسی دارد.');
    const {data,error}=await client.rpc('omid_admin_create_code',{p_days:Number(days)});if(error)throw error;return data;
  }
  async function savePreferences(fields,models){
    if(!user)throw new Error('ابتدا وارد حساب شو.');
    const {error}=await client.from('omid_profiles').update({measurement_fields:fields,model_options:models}).eq('user_id',user.id);
    if(error)throw error;
    profile={...profile,measurement_fields:fields,model_options:models};
  }
  const authEndpoint=URL+'/functions/v1/khayyary-auth';
  async function authAction(action,payload={},requireManager=false){
    const headers={'Content-Type':'application/json','apikey':KEY};
    if(requireManager){
      const {data}=await client.auth.getSession();
      const token=data?.session?.access_token;
      if(!token)throw new Error('ابتدا با حساب مدیر وارد شو.');
      headers.Authorization='Bearer '+token;
    }
    const response=await fetch(authEndpoint,{method:'POST',headers,body:JSON.stringify({action,...payload})});
    const result=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(result.error||'درخواست انجام نشد.');
    return result;
  }
  async function requestPasswordReset(){
    const identifier=prompt('نام کاربری یا شماره تماس حساب را وارد کن:');
    if(!identifier?.trim())return;
    const button=$('forgotPasswordButton');if(button)button.disabled=true;
    try{
      const result=await authAction('request_password_reset',{identifier:identifier.trim()});
      say(result.message||'درخواست بازیابی برای مدیر ارسال شد.');
    }catch(error){say(error.message||'ثبت درخواست انجام نشد.',true)}
    finally{if(button)button.disabled=false}
  }
  async function loadPasswordResetRequests(){
    const status=$('passwordResetAdminStatus'),list=$('passwordResetRequestList');
    if(!window.KHAYYARY_ADMIN){if(status)status.textContent='فقط مدیر اصلی دسترسی دارد.';return}
    if(status)status.textContent='در حال بارگذاری...';
    if(list)list.replaceChildren();
    try{
      const result=await authAction('admin_list_password_resets',{},true);
      const rows=result.requests||[];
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
    savePreferences,loadLicenses,createActivationCode,requestPasswordReset,loadPasswordResetRequests,
    queueSave(){if(!user)return;localStorage.setItem('omidBoundUser',user.id);clearTimeout(timer);timer=setTimeout(syncBackup,1300)},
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
  if($('authForm'))$('authForm').addEventListener('submit',submitAuth);
  if($('authModeToggle'))$('authModeToggle').onclick=()=>{
    authMode=authMode==='login'?'signup':'login';
    $('authModeToggle').textContent=authMode==='login'?'ساخت حساب رایگان':'بازگشت به ورود';
    $('authSubmit').textContent=authMode==='login'?'ورود به حساب':'ساخت حساب';
    $('loginNameWrap').hidden=authMode!=='signup';
  };
  if(client) client.auth.onAuthStateChange((event,session)=>{if(event==='INITIAL_SESSION'||event==='SIGNED_IN'||event==='SIGNED_OUT')setTimeout(()=>onSession(session),0)});
  else {gate(true);say('کتابخانه ورود بارگذاری نشد. اتصال اینترنت را بررسی کن.',true)}
})();
