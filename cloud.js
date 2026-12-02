/* OMID TAILOR cloud service. Requires window.OMID_CLOUD_CONFIG in config.js. */
(() => {
  const cfg=window.OMID_CLOUD_CONFIG||{};
  const $=id=>document.getElementById(id);
  const state={client:null,session:null,license:null,timer:null,ready:false};
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const msg=s=>{const n=$('omidCloudStatus');if(n)n.textContent=s;const l=$('omidLockStatus');if(l)l.textContent=s;};
  function panel(){
    const host=$('settings');if(!host||$('omidCloudPanel'))return;
    const p=document.createElement('div');p.className='panel settings-card';p.id='omidCloudPanel';
    p.innerHTML=`
      <div class="settings-heading"><span class="settings-icon">☁</span><div><h3>حساب، اشتراک و پشتیبان سروری</h3><p class="muted">۳۰ روز آزمایشی؛ اطلاعات هر حساب جدا و امن نگهداری می‌شود.</p></div></div>
      <p id="omidCloudStatus" class="muted">در حال آماده‌سازی…</p>
      <div id="omidAuthForm">
        <label>ایمیل<input id="omidEmail" type="email" autocomplete="email" placeholder="name@example.com"></label>
        <label>رمز عبور<input id="omidPassword" type="password" minlength="8" autocomplete="current-password" placeholder="حداقل ۸ نویسه"></label>
        <div class="settings-actions"><button id="omidSignIn" class="gold" type="button">ورود</button><button id="omidSignUp" type="button">ساخت حساب و شروع ۳۰ روز رایگان</button></div>
      </div>
      <div id="omidAccount" hidden>
        <p id="omidAccountEmail" class="muted"></p><p id="omidLicenseInfo" class="muted"></p><p><a id="omidAdminLink" href="./admin.html" hidden>ورود به پنل مدیریت اشتراک</a></p>
        <div class="settings-actions"><button id="omidBackup" class="gold" type="button">ذخیره پشتیبان روی سرور</button><button id="omidRestore" type="button">بازیابی از سرور</button></div>
        <label>کد فعال‌سازی<input id="omidActivationCode" dir="ltr" autocomplete="off" placeholder="کد دریافتی از خیاطی امید"></label>
        <button id="omidRedeem" class="gold" type="button">فعال‌سازی / تمدید اشتراک</button>
        <button id="omidSignOut" type="button">خروج از حساب</button>
      </div>`;
    host.appendChild(p);
  }
  function showAccount(on){if($('omidAuthForm'))$('omidAuthForm').hidden=on;if($('omidAccount'))$('omidAccount').hidden=!on;}
  function lock(text){
    let el=$('omidSubscriptionLock');
    if(!el){el=document.createElement('div');el.id='omidSubscriptionLock';el.style.cssText='position:fixed;inset:0;z-index:99999;background:#f3f6f2f7;display:flex;align-items:center;justify-content:center;padding:18px;overflow:auto';document.body.appendChild(el);}
    el.innerHTML=`<div style="max-width:430px;width:100%;background:white;border:1px solid #e2e9e4;border-radius:20px;padding:22px;box-shadow:0 12px 40px #1233;text-align:center">
      <img src="images/omid-logo.png" alt="OMID TAILOR" style="width:78px;height:78px;object-fit:contain">
      <h2>OMID TAILOR</h2><p>${esc(text)}</p>
      <label style="text-align:right">ایمیل<input id="omidLockEmail" type="email" placeholder="name@example.com"></label>
      <label style="text-align:right">رمز عبور<input id="omidLockPassword" type="password" placeholder="حداقل ۸ نویسه"></label>
      <div class="settings-actions"><button id="omidLockIn" class="gold" type="button">ورود</button><button id="omidLockUp" type="button">ساخت حساب رایگان</button></div>
      <label style="text-align:right">کد فعال‌سازی<input id="omidLockCode" dir="ltr" placeholder="کد اشتراک"></label>
      <button id="omidLockRedeem" class="gold" type="button">فعال‌سازی اشتراک</button>
      <p id="omidLockStatus" class="muted"></p>
    </div>`;
    const act=async fn=>{try{await fn()}catch(e){msg(human(e));}};
    $('omidLockIn').onclick=()=>act(async()=>{const {data,error}=await state.client.auth.signInWithPassword({email:$('omidLockEmail').value.trim(),password:$('omidLockPassword').value});if(error)throw error;await onSession(data.session);});
    $('omidLockUp').onclick=()=>act(async()=>{const {data,error}=await state.client.auth.signUp({email:$('omidLockEmail').value.trim(),password:$('omidLockPassword').value});if(error)throw error;if(data.session)await onSession(data.session);else msg('حساب ثبت شد، اما ورود هنوز فعال نشده است. برای ورود با شماره یا نام کاربری، مدیر باید تأیید ایمیل را در تنظیمات Supabase خاموش کند؛ در غیر این صورت فقط حساب ایمیلیِ تأییدشده قابل ورود است.');});
    $('omidLockRedeem').onclick=()=>act(async()=>{if(!state.session)throw Error('ابتدا وارد حساب شو.');await redeem($('omidLockCode').value);});
  }
  function unlock(){$('omidSubscriptionLock')?.remove();}
  function human(e){const s=String(e?.message||e);if(s.includes('INVALID_CODE'))return 'کد فعال‌سازی معتبر نیست.';if(s.includes('CODE_ALREADY_USED'))return 'این کد قبلاً استفاده شده است.';if(s.includes('ADMIN_REQUIRED'))return 'این حساب دسترسی مدیر ندارد.';if(s.includes('Invalid login'))return 'ایمیل یا رمز عبور درست نیست.';return s;}
  async function license(){
    const {data,error}=await state.client.rpc('omid_my_license');if(error)throw error;
    state.license=data;const active=!!data?.active;const adminLink=$('omidAdminLink');if(adminLink)adminLink.hidden=data?.plan!=='admin';
    if($('omidLicenseInfo'))$('omidLicenseInfo').textContent=data?.plan==='admin'?'مدیر اصلی — دسترسی دائمی و بدون انقضا':active?'فعال تا: '+new Date(data.expires_at).toLocaleString('fa-IR'):'اشتراک منقضی شده؛ کد تمدید وارد کن.';
    if(active)unlock();else lock('دوره آزمایشی یا اشتراک به پایان رسیده است. برای ادامه کد فعال‌سازی وارد کن.');
    return active;
  }
  async function backup(){
    if(!state.session)throw Error('ابتدا وارد حساب شو.');
    if(localStorage.getItem('omidDBOwner')!==state.session.user.id)throw Error('برای جلوگیری از جابه‌جایی اطلاعات، مالک دیتابیس محلی با حساب فعلی مطابقت ندارد.');
    const raw=localStorage.getItem('omidDB')||JSON.stringify(EMPTY_DB);const payload=normalizeDb(JSON.parse(raw));
    if(!hasRecords(payload)){const old=await state.client.from('omid_backups').select('payload').eq('user_id',state.session.user.id).maybeSingle();if(old.error)throw old.error;if(hasRecords(old.data?.payload))throw Error('پشتیبان سرور دارای اطلاعات است؛ ابتدا بازیابی را انجام بده تا اطلاعات پاک نشود.');}
    const {error}=await state.client.from('omid_backups').upsert({user_id:state.session.user.id,payload,updated_at:new Date().toISOString()},{onConflict:'user_id'});
    if(error)throw error;msg('پشتیبان سروری ذخیره شد.');
  }
  async function inspectBackup(){
    const {data,error}=await state.client.from('omid_backups').select('updated_at').eq('user_id',state.session.user.id).maybeSingle();
    if(error)throw error;return data;
  }
  const EMPTY_DB={customers:[],orders:[],expenses:[],debtEntries:[],fabricItems:[],fabricPurchases:[],fabricSales:[],nextOrderNumber:1};
  const DB_KEYS=['customers','orders','expenses','debtEntries','fabricItems','fabricPurchases','fabricSales'];
  function parsedLocal(){try{return JSON.parse(localStorage.getItem('omidDB')||'{}')}catch{return {}}}
  function hasRecords(value){return !!value&&DB_KEYS.some(k=>Array.isArray(value[k])&&value[k].length>0)}
  function normalizeDb(value){const d={...EMPTY_DB,...(value&&typeof value==='object'?value:{})};DB_KEYS.forEach(k=>{if(!Array.isArray(d[k]))d[k]=[]});d.nextOrderNumber=Math.max(1,Number(d.nextOrderNumber)||1);return d}
  function mergeDb(local,remote){
    const a=normalizeDb(local),b=normalizeDb(remote),out={...b,...a};
    for(const key of DB_KEYS){
      const map=new Map();
      for(const item of b[key])map.set(item?.id!=null?String(item.id):JSON.stringify(item),item);
      for(const item of a[key])map.set(item?.id!=null?String(item.id):JSON.stringify(item),item);
      out[key]=Array.from(map.values());
    }
    out.nextOrderNumber=Math.max(Number(a.nextOrderNumber)||1,Number(b.nextOrderNumber)||1,...out.orders.map(x=>(Number(x.orderNo)||0)+1));
    return out;
  }
  function bindLocalDbToUser(userId){
    const owner=localStorage.getItem('omidDBOwner');
    const current=localStorage.getItem('omidDB')||JSON.stringify(EMPTY_DB);
    if(!owner){
      localStorage.setItem('omidDBOwner',userId);
      localStorage.setItem('omidDB_user_'+userId,current);
      return true;
    }
    if(owner!==userId){
      localStorage.setItem('omidDB_user_'+owner,current);
      const next=localStorage.getItem('omidDB_user_'+userId)||JSON.stringify(EMPTY_DB);
      localStorage.setItem('omidDB',next);
      localStorage.setItem('omidDBOwner',userId);
      msg('حساب عوض شد؛ اطلاعات مخصوص همین حساب بارگذاری می‌شود…');
      location.reload();
      return false;
    }
    localStorage.setItem('omidDB_user_'+userId,current);
    return true;
  }
  async function syncBackupOnLogin(){
    const uid=state.session.user.id;
    const {data,error}=await state.client.from('omid_backups').select('payload,updated_at').eq('user_id',uid).maybeSingle();
    if(error)throw error;
    const local=normalizeDb(parsedLocal());
    if(!data){
      if(hasRecords(local))await backup();
      return;
    }
    const remote=normalizeDb(data.payload);
    if(!hasRecords(local)&&hasRecords(remote)){
      const restored=JSON.stringify(remote);
      localStorage.setItem('omidDB',restored);
      localStorage.setItem('omidDB_user_'+uid,restored);
      msg('اطلاعات پشتیبان سرور پیدا شد؛ در حال بازیابی امن…');
      location.reload();
      return;
    }
    const merged=mergeDb(local,remote);
    const needsMerge=DB_KEYS.some(k=>merged[k].length!==local[k].length)||Number(merged.nextOrderNumber)!==Number(local.nextOrderNumber);
    if(needsMerge){
      const value=JSON.stringify(merged);
      localStorage.setItem('omidDB',value);
      localStorage.setItem('omidDB_user_'+uid,value);
      await backup();
      msg('اطلاعات گوشی و پشتیبان سرور با هم ادغام شدند؛ هیچ رکوردی حذف نشد.');
      location.reload();
      return;
    }
    msg('اطلاعات این حساب با پشتیبان سرور هماهنگ است. آخرین پشتیبان: '+new Date(data.updated_at).toLocaleString('fa-IR'));
  }
  async function restore(){
    const {data,error}=await state.client.from('omid_backups').select('payload,updated_at').eq('user_id',state.session.user.id).maybeSingle();
    if(error)throw error;if(!data)throw Error('برای این حساب هنوز پشتیبان سروری وجود ندارد.');
    if(!confirm('اطلاعات فعلی گوشی با پشتیبان سرور جایگزین شود؟ ابتدا از اطلاعات فعلی نسخه محلی بگیر.'))return;
    const restored=JSON.stringify(normalizeDb(data.payload));localStorage.setItem('omidDB',restored);localStorage.setItem('omidDB_user_'+state.session.user.id,restored);localStorage.setItem('omidDBOwner',state.session.user.id);msg('بازیابی انجام شد؛ برنامه دوباره بارگذاری می‌شود.');location.reload();
  }
  async function redeem(code){
    const v=String(code||'').trim();if(!v)throw Error('کد فعال‌سازی را وارد کن.');
    const {error}=await state.client.rpc('omid_redeem_code',{p_code:v});if(error)throw error;
    if($('omidActivationCode'))$('omidActivationCode').value='';
    await license();msg('اشتراک با موفقیت فعال شد.');
  }
  async function onSession(session){
    state.session=session;showAccount(!!session);
    if(!session){lock('برای شروع دوره رایگان ۳۰ روزه، با ایمیل خود حساب بساز یا وارد شو.');return;}
    if(!bindLocalDbToUser(session.user.id))return;
    if($('omidAccountEmail'))$('omidAccountEmail').textContent='حساب: '+session.user.email;
    try{
      const active=await license();
      if(active){
        await syncBackupOnLogin();
      }
    }catch(e){msg('بررسی اشتراک ناموفق: '+human(e));lock('ارتباط با سرور برقرار نشد. اینترنت را بررسی و دوباره تلاش کن.');}
  }
  function bind(){
    $('omidSignIn').onclick=async()=>{try{const {data,error}=await state.client.auth.signInWithPassword({email:$('omidEmail').value.trim(),password:$('omidPassword').value});if(error)throw error;await onSession(data.session);}catch(e){msg(human(e));}};
    $('omidSignUp').onclick=async()=>{try{const {data,error}=await state.client.auth.signUp({email:$('omidEmail').value.trim(),password:$('omidPassword').value});if(error)throw error;if(data.session)await onSession(data.session);else msg('حساب ساخته شد؛ ایمیل تأیید را باز کن و سپس وارد شو.');}catch(e){msg(human(e));}};
    $('omidSignOut').onclick=async()=>{await state.client.auth.signOut();await onSession(null);};
    $('omidBackup').onclick=async()=>{try{await backup();}catch(e){msg('پشتیبان‌گیری ناموفق: '+human(e));}};
    $('omidRestore').onclick=async()=>{try{await restore();}catch(e){msg('بازیابی ناموفق: '+human(e));}};
    $('omidRedeem').onclick=async()=>{try{await redeem($('omidActivationCode').value);}catch(e){msg('فعال‌سازی ناموفق: '+human(e));}};
  }
  function init(){
    panel();
    if(!cfg.url||!cfg.anonKey||!window.supabase?.createClient){
      msg('تنظیمات اتصال Supabase هنوز تکمیل نشده است.');lock('برای فعال‌سازی نسخه تجاری، اتصال امن سرور باید تکمیل شود.');return;
    }
    state.client=window.supabase.createClient(cfg.url,cfg.anonKey);
    bind();state.ready=true;
    state.client.auth.getSession().then(({data,error})=>{if(error)msg(error.message);onSession(data.session);});
    state.client.auth.onAuthStateChange((_event,session)=>setTimeout(()=>onSession(session),0));
  }
  window.omidCloud={
    queueSave(){
      if(!state.session||!state.license?.active||localStorage.getItem('omidDBOwner')!==state.session.user.id)return;
      clearTimeout(state.timer);
      state.timer=setTimeout(()=>backup().catch(e=>msg('پشتیبان خودکار انجام نشد: '+human(e))),2500);
    }
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();