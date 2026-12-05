import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
const cors = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json"};
const reply = (body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:cors});
function phoneNumber(raw:string){
  let v=raw.replace(/[\s()-]/g,"");
  if(/^0\d{9}$/.test(v))v="+93"+v.slice(1);
  else if(/^0093\d{9}$/.test(v))v="+93"+v.slice(4);
  else if(/^93\d{9}$/.test(v))v="+"+v;
  return /^\+[1-9]\d{7,14}$/.test(v)?v:null;
}
function phoneVariants(raw:string,canonical:string){
  const digits=canonical.replace(/\D/g,"");
  const local=digits.startsWith("93")?"0"+digits.slice(2):raw.replace(/\D/g,"");
  return [...new Set([raw,canonical,digits,local,"+"+digits,"00"+digits])];
}
async function syntheticEmail(username:string){
  const bytes=new TextEncoder().encode(username.toLocaleLowerCase());
  const digest=await crypto.subtle.digest("SHA-256",bytes);
  const hex=Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,"0")).join("");
  return "u"+hex+"@login.omidtailor.invalid";
}
Deno.serve(async(req:Request)=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
  if(req.method!=="POST")return reply({error:"Method not allowed"},405);
  const url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if(!url||!anon||!service)return reply({error:"سرویس حساب کاربری تنظیم نشده است."},500);
  const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
  const client=createClient(url,anon,{auth:{persistSession:false,autoRefreshToken:false}});
  try{
    const body=await req.json(),action=String(body.action||""),identifier=String(body.identifier||body.phone||"").trim(),password=String(body.password||"");
    if(action==="request_password_reset"){
      if(!identifier||identifier.length>120)return reply({error:"نام کاربری یا شماره تماس را وارد کن."},400);
      const phone=phoneNumber(identifier);
      const candidates=phone?phoneVariants(identifier,phone):[identifier.toLocaleLowerCase()];
      let matched:any=null;
      for(const value of candidates){
        const {data,error}=await admin.from("omid_profiles").select("user_id").eq("login_id",value).maybeSingle();
        if(error)return reply({error:"ثبت درخواست انجام نشد. دوباره تلاش کن."},503);
        if(data){matched=data;break;}
      }
      if(matched){
        const {error}=await admin.from("omid_password_reset_requests").insert({identifier,target_user_id:matched.user_id});
        if(error)return reply({error:"ثبت درخواست انجام نشد. با پشتیبانی تماس بگیر."},500);
      }
      return reply({message:"اگر حسابی با این مشخصات وجود داشته باشد، درخواست بازیابی برای مدیر ارسال شد."});
    }
    if(action==="admin_list_password_resets"||action==="admin_reset_password"){
      const token=(req.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
      if(!token)return reply({error:"ورود مدیر لازم است."},401);
      const {data:callerData,error:callerError}=await admin.auth.getUser(token);
      const caller=callerData?.user;
      if(callerError||!caller)return reply({error:"نشست مدیر معتبر نیست."},401);
      const {data:adminRow,error:adminError}=await admin.from("omid_admins").select("user_id").eq("user_id",caller.id).maybeSingle();
      if(adminError||!adminRow)return reply({error:"فقط مدیر اصلی اجازه انجام این کار را دارد."},403);
      if(action==="admin_list_password_resets"){
        const {data,error}=await admin.from("omid_password_reset_requests").select("id,identifier,target_user_id,status,created_at").order("created_at",{ascending:false}).limit(100);
        if(error)return reply({error:"بارگذاری درخواست‌ها انجام نشد."},500);
        return reply({requests:data||[]});
      }
      const targetUserId=String(body.target_user_id||"");
      const requestId=String(body.request_id||"");
      if(!/^[0-9a-f-]{36}$/i.test(targetUserId))return reply({error:"حساب انتخاب‌شده معتبر نیست."},400);
      if(targetUserId===caller.id)return reply({error:"مدیر نمی‌تواند از این بخش رمز حساب خودش را تغییر دهد."},400);
      if(password.length<8)return reply({error:"رمز جدید باید حداقل ۸ نویسه باشد."},400);
      const {data:changed,error:changeError}=await admin.auth.admin.updateUserById(targetUserId,{password});
      if(changeError||!changed.user)return reply({error:"تغییر رمز انجام نشد."},400);
      if(requestId&&/^[0-9a-f-]{36}$/i.test(requestId)){
        const {error}=await admin.from("omid_password_reset_requests").update({status:"completed",resolved_at:new Date().toISOString()}).eq("id",requestId).eq("target_user_id",targetUserId);
        if(error)console.error("reset request update:",error.message);
      }
      return reply({message:"رمز عبور حساب با موفقیت تغییر کرد."});
    }
    if(action==="signup"||action==="login"){
      if(password.length<6)return reply({error:"رمز عبور باید حداقل ۶ نویسه باشد."},400);
    }
    if(action==="signup"){
      if(!identifier||identifier.length>80)return reply({error:"نام کاربری یا شماره تلفن را وارد کن."},400);
      const phone=phoneNumber(identifier);
      let authInput:{phone?:string;email?:string}={},loginId="",profileEmail:string|null=null;
      if(phone){
        authInput={phone};loginId=phone;
      }else{
        const username=identifier.toLocaleLowerCase();
        if(username.includes("@")||!/^[\p{L}\p{N}._-]{3,32}$/u.test(username))
          return reply({error:"نام کاربری باید ۳ تا ۳۲ نویسه و شامل حروف، عدد، نقطه یا خط تیره باشد."},400);
        const escaped=username.replace(/[\\%_*]/g,"\\$&");
        const {data:existing,error:lookupError}=await admin.from("omid_profiles").select("user_id").ilike("login_id",escaped).maybeSingle();
        if(lookupError)return reply({error:"بررسی نام کاربری انجام نشد. دوباره تلاش کن."},503);
        if(existing)return reply({error:"این نام کاربری قبلاً گرفته شده است."},409);
        profileEmail=await syntheticEmail(username);
        authInput={email:profileEmail};loginId=username;
      }
      const {data:created,error:createError}=await admin.auth.admin.createUser({...authInput,password,phone_confirm:!!phone,email_confirm:!!profileEmail});
      if(createError||!created.user){
        const duplicate=/already|exists|registered|duplicate|unique/i.test(String(createError?.message||""));
        return reply({error:duplicate?"این نام کاربری یا شماره قبلاً حساب دارد. وارد حساب شو.":"ساخت حساب انجام نشد. مشخصات را بررسی کن و دوباره تلاش کن."},duplicate?409:400);
      }
      const {error:profileError}=await admin.from("omid_profiles").upsert({user_id:created.user.id,email:profileEmail,login_id:loginId,shop_name:""},{onConflict:"user_id"});
      if(profileError){console.error("profile save:",profileError.message);return reply({error:"حساب ساخته شد، اما ذخیره مشخصات انجام نشد. با پشتیبانی تماس بگیر."},500);}
      const loginCredentials=phone?{phone}:{email:profileEmail!};
      const {data:signed,error:signError}=await client.auth.signInWithPassword({...loginCredentials,password});
      if(signError||!signed.session)return reply({error:"حساب ساخته شد؛ اکنون از گزینه ورود استفاده کن."},200);
      return reply({session:signed.session,user:signed.user,created:true});
    }
    if(action==="login"){
      if(!identifier||identifier.length>120)return reply({error:"نام کاربری یا شماره تلفن را وارد کن."},400);
      let credentials:{phone?:string;email?:string}|null=null;
      const phone=phoneNumber(identifier);
      if(identifier.includes("@")){
        credentials={email:identifier.toLowerCase()};
      }else{
        const lookupValues=phone?phoneVariants(identifier,phone):[identifier.toLocaleLowerCase()];
        let matchedProfile:any=null;
        // Resolve exact login IDs in priority order. This preserves old usernames
        // and handles legacy phone accounts stored in different formats.
        for(const value of lookupValues){
          const {data,error}=await admin.from("omid_profiles").select("user_id,email,login_id").eq("login_id",value).maybeSingle();
          if(error)return reply({error:"بررسی حساب انجام نشد. دوباره تلاش کن."},503);
          if(data){matchedProfile=data;break;}
        }
        if(!matchedProfile){
          if(phone)credentials={phone};
          else return reply({error:"نام کاربری یا رمز عبور نادرست است."},401);
        }else{
          // The profile stores the canonical login identifier. Avoid an
          // extra Auth Admin API round-trip on every username/phone login.
          if(phone)credentials={phone};
          else credentials={email:matchedProfile.email||await syntheticEmail(identifier.toLocaleLowerCase())};
        }
      }
      const {data,error}=await client.auth.signInWithPassword({...credentials!,password});
      if(error||!data.session)return reply({error:"نام کاربری، شماره تلفن یا رمز عبور نادرست است."},401);
      return reply({session:data.session,user:data.user,created:false});
    }
    return reply({error:"درخواست نامعتبر است."},400);
  }catch(error){console.error("khayyary-auth:",error);return reply({error:"خطای موقت در حساب کاربری. دوباره تلاش کن."},500);}
});