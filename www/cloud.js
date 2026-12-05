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
