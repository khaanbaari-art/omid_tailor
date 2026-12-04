/* Khayyary bilingual UI: Persian/Dari + English, offline-capable and account-scoped. */
(() => {
  const $ = id => document.getElementById(id);
  const pairs = [
    ['خیاط‌یار','Khayyary'],['مدیریت هوشمند خیاطی','Smart Tailoring Management'],['مدیریت خیاطی','Tailoring Management'],
    ['صفحه مدیریت','Dashboard'],['مشتریان و اندازه‌ها','Customers & Measurements'],['مشتریان ثبت‌شده امروز','Customers Added Today'],
    ['مشتریان','Customers'],['مشتری جدید','New Customer'],['ثبت مشتری جدید','Add New Customer'],['ثبت مشتری و اندازه‌ها','Add Customer & Measurements'],
    ['ثبت مشتری و اندازه جدید','Add Customer & Measurements'],['سفارش‌ها','Orders'],['سفارشات جاری','Current Orders'],['سفارشات تکمیل‌شده','Completed Orders'],
    ['تکمیل‌شده','Completed'],['طلب مشتریان','Customer Debts'],['طلب‌ها','Debts'],['مصارف و گزارش‌ها','Expenses & Reports'],
    ['گزارش روزانه و هزینه‌ها','Daily Reports & Expenses'],['تاریخچه روزانه','Daily History'],['سود و نمودارها','Profit & Charts'],
    ['تنظیمات','Settings'],['اصلی','Main'],['تنظیمات خیاط‌یار','Khayyary Settings'],['هویت خیاطی','Shop Identity'],
    ['نام و لوگوی اختصاصی','Shop Name & Logo'],['اندازه‌ها و مدل‌ها','Measurements & Models'],['نمایش برنامه','Appearance'],
    ['پوسته و ظاهر','Theme & Appearance'],['پشتیبان‌گیری','Backup'],['ذخیره و بازیابی از سرور','Save & Restore from Server'],
    ['چاپ و پرینتر','Printing & Printer'],['چاپ رسیدها','Print Receipts'],['پشتیبانی','Support'],['ارتباط با سازنده','Contact Developer'],
    ['مدیریت اشتراک‌ها','Subscription Management'],['کاربران و کدهای فعال‌سازی','Users & Activation Codes'],
    ['داشبورد','Dashboard'],['از ثبت مشتری تا مدیریت سفارش و حسابداری','From customer registration to orders and accounting'],
    ['خیاطی مردانه','Men’s Tailoring'],['دوخت لباس مردانه و افغانی','Men’s and Afghan Clothing'],['نمونه‌کارها','Portfolio'],
    ['گالری دوخت‌های امید','Tailoring Gallery'],['＋ ثبت مشتری جدید','＋ Add New Customer'],['مشتریان','Customers'],
    ['جستجوی نام یا شماره تماس','Search name or phone'],['جستجوی مشتری یا شماره سفارش','Search customer or order number'],
    ['هنوز مشتری‌ای امروز ثبت نشده است.','No customers have been added today.'],['مشاهده تاریخچه روزانه','View Daily History'],
    ['دسترسی سریع','Quick Access'],['＋ ثبت مشتری و اندازه جدید','＋ Add Customer & Measurements'],['مشاهده سفارش‌ها','View Orders'],
    ['نمونه‌کارهای خیاطی','Tailoring Portfolio'],['گالری مدل لباس‌ها','Clothing Model Gallery'],
    ['عکس مدل لباس‌ها و دوخت‌های انجام‌شده را اضافه کن تا همیشه در همین گوشی قابل مشاهده باشند.','Add photos of clothing models and completed work to view them on this device anytime.'],
    ['＋ افزودن عکس نمونه‌کار','＋ Add Portfolio Photos'],['هنوز نمونه‌کاری اضافه نشده است.','No portfolio photos yet.'],
    ['ثبت هزینه جدید','Add Expense'],['بخش هزینه','Expense Category'],['عمومی','General'],['خیاطی','Tailoring'],
    ['عنوان هزینه','Expense Title'],['مبلغ (افغانی)','Amount (AFN)'],['تاریخ هزینه (شمسی)','Expense Date (Solar Hijri)'],
    ['توضیحات (اختیاری)','Notes (optional)'],['ثبت هزینه','Save Expense'],['جستجوی گزارش روزهای گذشته','Search Previous Reports'],
    ['یک تاریخ برای گزارش همان روز یا دو تاریخ برای گزارش یک بازه وارد کن. فرمت: سال/ماه/روز','Enter one date for a daily report or two dates for a date range. Format: year/month/day'],
    ['از تاریخ','From Date'],['تا تاریخ','To Date'],['جستجوی گزارش','Search Report'],['گزارش امروز','Today’s Report'],
    ['تعداد سفارش‌ها','Number of Orders'],['مجموع فروش','Total Sales'],['دریافتی','Received'],['مجموع هزینه‌ها','Total Expenses'],
    ['تعداد هزینه‌ها','Number of Expenses'],['دریافتی پس از هزینه','Net Receipts'],['هزینه‌های امروز','Today’s Expenses'],
    ['سفارش‌های این بازه','Orders in This Period'],['دریافتی‌های این بازه','Payments in This Period'],
    ['مدیریت انبار پارچه','Fabric Inventory'],['＋ ثبت خرید پارچه','＋ Add Fabric Purchase'],['خریدها به موجودی اضافه می‌شوند و میانگین قیمت خرید برای محاسبه سود فروش نگهداری می‌شود.','Purchases are added to inventory; average purchase cost is used to calculate sales profit.'],
    ['جستجوی نام یا کد پارچه','Search fabric name or code'],['انواع پارچه','Fabric Types'],['موجودی کل (متر)','Total Stock (meters)'],
    ['ارزش موجودی','Inventory Value'],['کم‌موجودی','Low Stock'],['ثبت فروش پارچه','Record Fabric Sale'],
    ['فروش مستقل از سفارش خیاطی','Sales separate from tailoring orders'],['نوع پارچه','Fabric Type'],['نام مشتری','Customer Name'],
    ['اختیاری','Optional'],['مقدار (متر)','Quantity (meters)'],['قیمت فروش هر متر (افغانی)','Selling Price per Meter (AFN)'],
    ['مبلغ دریافتی','Amount Received'],['تاریخ فروش (شمسی)','Sale Date (Solar Hijri)'],['فروش‌های ثبت‌شده','Recorded Sales'],
    ['سود خالص و تحلیل مالی','Net Profit & Financial Analysis'],['محاسبه گزارش','Calculate Report'],['امروز','Today'],
    ['فروش خیاطی','Tailoring Sales'],['فروش پارچه','Fabric Sales'],['هزینه‌ها','Expenses'],['بهای پارچه فروخته‌شده','Cost of Goods Sold'],
    ['سود خالص','Net Profit'],['دریافتی نقدی','Cash Received'],['نمودار فروش و هزینه‌ها','Sales & Expenses Chart'],
    ['نمودار بر اساس تاریخ ثبت فروش و هزینه‌هاست. سود خالص = فروش خیاطی − هزینه‌ها.','The chart uses sales and expense dates. Net profit = tailoring sales − expenses.'],
    ['تفکیک عملکرد','Performance Breakdown'],['نام خیاطی','Shop Name'],['لوگوی خیاطی','Shop Logo'],['آدرس خیاطی','Shop Address'],
    ['شماره تلفن خیاط','Shop Phone'],['پیش‌نمایش لوگو','Logo Preview'],['ذخیره مشخصات خیاطی','Save Shop Details'],
    ['خروج از حساب کاربری','Sign Out'],['نام اندازه جدید','New Measurement Name'],['افزودن اندازه','Add Measurement'],
    ['اندازه‌ها','Measurements'],['مدل لباس','Clothing Models'],['رنگ‌بندی','Color Theme'],['روشن','Light'],['تیره','Dark'],
    ['پشتیبان اختصاصی حساب تو روی سرور ذخیره می‌شود و فقط با همان حساب قابل بازیابی است.','Your account backup is stored on the server and can only be restored by the same account.'],
    ['ذخیره پشتیبان در سرور','Save Backup to Server'],['شروع ارسال پشتیبان به سرور','Upload Backup to Server'],
    ['آماده‌سازی داده‌ها','Preparing data'],['فشرده‌سازی داده‌ها','Compressing data'],['ارسال به سرور','Uploading to server'],
    ['تکمیل و تأیید','Complete & Verify'],['بازیابی آخرین پشتیبان سرور','Restore Latest Server Backup'],
    ['دریافت نسخه پشتیبان به دستگاه','Download Backup to Device'],['بازیابی فایل پشتیبان','Restore Backup File'],
    ['برای دریافت راهنمایی یا گزارش مشکل، پیام خود را آماده کن.','Prepare a message to request help or report a problem.'],
    ['گفت‌وگو در واتساپ پشتیبانی','Chat with Support on WhatsApp'],['برای گفت‌وگوی مستقیم، دکمه واتساپ را بزن.','Tap the WhatsApp button to start a direct chat.'],
    ['پیام‌های دریافتی کاربران','User Messages'],['بارگذاری پیام‌ها','Load Messages'],['مدیریت اشتراک کاربران','Manage User Subscriptions'],
    ['مدت اشتراک','Subscription Duration'],['۳۰ روز','30 days'],['۹۰ روز','90 days'],['۳۶۵ روز','365 days'],
    ['ساخت کد فعال‌سازی','Create Activation Code'],['بارگذاری فهرست کاربران','Load User List'],['جستجوی کاربر','Search User'],
    ['شماره تلفن یا نام خیاطی','Phone number or shop name'],['انتخاب روز','Select Date'],['سوابق ۳۰ روز اخیر نمایش داده می‌شود.','Records from the last 30 days are shown.'],
    ['نمایش تاریخچه','Show History'],['مشتریان ثبت‌شده','Registered Customers'],['سفارش‌های ثبت‌شده','Recorded Orders'],
    ['مراحل ثبت مشتری','Customer Registration Steps'],['افزودن مشتری','Add Customer'],['اندازه‌های مشتری','Customer Measurements'],
    ['انتخاب مدل‌ها','Choose Models'],['اطلاعات کلی مشتری','Customer Information'],['نام و نام خانوادگی','Full Name'],
    ['شماره تلفن','Phone Number'],['اندازه‌ها را به سانتی‌متر وارد کن.','Enter measurements in centimeters.'],
    ['انتخاب مدل و یادداشت','Choose Models & Notes'],['مدل یخن','Collar Style'],['مدل آستین','Sleeve Style'],
    ['مدل کیسه','Pocket Style'],['یادداشت مشتری','Customer Notes'],['توضیحات و خواسته‌های مشتری...','Customer notes and requests...'],
    ['قبلی','Previous'],['بعدی','Next'],['ثبت نهایی مشتری','Save Customer'],['انصراف','Cancel'],
    ['ثبت سفارش جدید','New Order'],['مشتری: ','Customer: '],['اندازه‌ها: ','Measurements: '],['متراژ پارچه','Fabric Length'],
    ['قیمت کل','Total Price'],['پیش‌پرداخت','Deposit'],['تاریخ تحویل (شمسی: ۱۴۰۵/۸/۲۹)','Delivery Date (Solar Hijri)'],
    ['تاریخ وصول به‌صورت خودکار، تاریخ امروز هنگام ثبت سفارش است.','The received date is automatically set to today when the order is saved.'],
    ['ثبت سفارش','Save Order'],['سفارش با موفقیت ثبت شد','Order Saved Successfully'],['چاپ رسید مشتری','Print Customer Receipt'],
    ['چاپ رسید خیاط','Print Tailor Receipt'],['بعداً چاپ می‌کنم','Print Later'],['ثبت خرید / ورود پارچه','Add Fabric Purchase'],
    ['نام یا نوع پارچه','Fabric Name or Type'],['کد یا رنگ (اختیاری)','Code or Color (optional)'],['مقدار خرید (متر)','Purchase Quantity (meters)'],
    ['قیمت خرید هر متر (افغانی)','Purchase Price per Meter (AFN)'],['تاریخ خرید','Purchase Date'],['ذخیره خرید','Save Purchase'],
    ['زبان برنامه','App Language'],['فارسی / دری','Persian / Dari'],['انتخاب زبان','Choose Language'],
    ['مدیر','Admin'],['اشتراک فعال','Active Subscription'],['اشتراک','Subscription'],['منقضی','Expired'],
    ['ورود موفق بود.','Signed in successfully.'],['حساب ساخته شد. در حال ورود...','Account created. Signing in...'],
    ['برای ورود، نام کاربری یا شماره تلفن و رمز عبور را وارد کن.','Enter your username or phone number and password to sign in.'],
    ['ذخیره مشخصات خیاطی','Save Shop Profile'],['تغییر حالت روشن و تاریک','Toggle light/dark mode'],
    ['باز کردن فهرست','Open menu'],['بستن فهرست','Close menu'],['مشخصات خیاط','Tailor Profile'],
    ['وضعیت اتصال: آماده','Connection Status: Ready'],['جستجوی چاپگرها','Search for Printers'],['چاپگر پیدا‌شده','Found Printer'],
    ['ابتدا جستجو کن','Search First'],['اتصال به چاپگر انتخاب‌شده','Connect to Selected Printer'],['قطع اتصال','Disconnect'],
    ['چاپ آزمایشی','Test Print'],
    ['فهرست برنامه','App Menu'],['مثلاً خرید تکه، کرایه، برق','e.g. fabric purchase, rent, electricity'],
    ['مبلغ هزینه','Expense Amount'],['جزئیات بیشتر','More Details'],['شماره تماس مشتری','Customer Phone Number'],
    ['مثلاً تترون یا فاستونی','e.g. Teteron or suiting fabric'],['۱۴۰۵/۸/۳۰','YYYY/M/D'],['۱۴۰۵/۸/۱','YYYY/M/D'],['۱۴۰۵/۸/۲۹','YYYY/M/D'],
    ['پشتیبانی واتساپ','WhatsApp Support'],['چاپگر','Printer'],['اتصال','Connect'],['رسید','Receipt'],['چاپ','Print'],
    ['انتخاب کنید','Select'],['واسکتی','Waistcoat'],['شعبازی','Shabazi'],['چپه یخن','Cross Collar'],['دیزاین','Design'],
    ['ملی','National'],['عربی','Arabic'],['سرشانه','Shoulder'],['خامک','Embroidery'],['ساده','Plain'],
    ['ساده کمبر','Plain with Cuff'],['کفک','Cuff'],['چاک دار','Slit'],['بلوتوث','Bluetooth'],['محراب','Mihrab'],
    ['چتکه دار','Buttoned'],['کیسه رو','Patch Pocket'],['کیسه ملایی','Mullah Pocket'],['کیسه جاقلمی','Pen Pocket'],['کیسه پرک دار','Flap Pocket'],
    ['ویرایش پرونده مشتری','Edit Customer Record'],['شماره سفارش','Order Number'],['نام مشتری','Customer Name'],['شماره مشتری','Customer Number'],
    ['شرح سفارش','Order Description'],['مبلغ کل','Total Amount'],['باقی‌مانده','Balance Due'],['تاریخ ثبت','Created Date'],['تاریخ تحویل','Delivery Date'],
    ['شرح دوخت','Tailoring Details'],['برای چاپ، اجازه بازشدن پنجره چاپ را بده.','Allow the print window to open.'],
    ['هنوز مشتری ثبت نشده است.','No customers have been registered yet.'],['سفارش جاری وجود ندارد.','There are no current orders.'],
    ['هنوز سفارشی تکمیل نشده است.','No orders have been completed yet.'],['طلب خارج از خیاطی / شخص دیگر','Non-tailoring debt / Other person'],
    ['نام، مبلغ و تاریخ را درست وارد کن.','Enter a valid name, amount, and date.'],['طلب ثبت‌شده','Recorded Debt'],['ثبت اولیه','Initial Entry'],
    ['مبلغی که به طلب اضافه می‌شود:','Amount to add to the debt:'],['مبلغی که از طلب کم می‌شود:','Amount to subtract from the debt:'],
    ['مبلغ معتبر نیست.','Invalid amount.'],['شرح این تغییر حساب را بنویس:','Describe this account adjustment:'],['بدون شرح','No description'],
    ['این حساب طلب حذف شود؟ سابقه این حساب نیز حذف می‌شود.','Delete this debt account? Its history will also be deleted.'],
    ['طلب سفارش‌های خیاطی: ','Tailoring order debt: '],['طلب‌های اضافی: ','Additional debts: '],['مجموع طلب: ','Total debt: '],
    ['＋ افزایش / کاهش طلب این مشتری','＋ Increase / Decrease Customer Debt'],['افزایش','Increase'],['کاهش','Decrease'],
    ['مانده حساب: ','Account Balance: '],['＋ اضافه کردن طلب','＋ Add Debt'],['− کم کردن طلب','− Reduce Debt'],
    ['حذف حساب','Delete Account'],['تاریخچه تغییرات حساب','Account History'],['هیچ طلبی ثبت نشده است.','No debts have been recorded.'],
    ['این سفارش تکمیل شد و به فهرست تکمیل‌شده منتقل شود؟','Mark this order as completed and move it to Completed Orders?'],
    ['مبلغ پرداخت جدید را وارد کن:','Enter the new payment amount:'],['مبلغ از باقی‌مانده بیشتر است','The amount exceeds the remaining balance.'],
    ['در این بازه هزینه‌ای ثبت نشده است.','No expenses were recorded in this period.'],['سفارشی در این بازه ثبت نشده است.','No orders were recorded in this period.'],
    ['دریافتی ثبت نشده است.','No payments were recorded.'],['تاریخ را به شکل سال/ماه/روز وارد کن','Enter the date as year/month/day'],
    ['هزینه ثبت شد','Expense saved.'],['این هزینه حذف شود؟','Delete this expense?'],['حذف عکس','Delete Photo'],
    ['اصلاح موجودی','Adjust Inventory'],['حذف نوع پارچه','Delete Fabric Type'],['هنوز پارچه‌ای ثبت نشده است.','No fabric has been added yet.'],
    ['انتخاب پارچه','Select Fabric'],['حساب گوگل اندروید وصل شد.','Android Google account connected.'],
    ['اتصال گوگل آماده نیست؛ برنامه را به‌روز کن و دوباره تلاش کن.','Google connection is not ready. Update the app and try again.'],
    ['پشتیبان با موفقیت در Google Drive ذخیره شد.','Backup saved to Google Drive successfully.'],
    ['اطلاعات فعلی این دستگاه با آخرین پشتیبان Google Drive جایگزین شود؟ ابتدا از اطلاعات فعلی پشتیبان بگیر.','Replace this device’s data with the latest Google Drive backup? Back up current data first.'],
    ['در حال جستجوی پشتیبان…','Searching for backup…'],['فایل پشتیبان OMID TAILOR در این حساب پیدا نشد.','No OMID TAILOR backup was found in this account.'],
    ['فایل پشتیبان معتبر نیست.','The backup file is invalid.'],['بازیابی انجام شد؛ برنامه دوباره بارگذاری می‌شود.','Restore complete. Reloading the app.'],
    ['در این روز مشتری ثبت نشده است.','No customers were added on this day.'],['خیاطی بدون نام','Unnamed Tailor Shop'],
    ['حذف کاربر','Delete User'],['صندوق پیام‌ها فقط برای مدیر برنامه فعال است.','The message inbox is only available to the app administrator.'],
    ['علامت‌گذاری به‌عنوان خوانده‌شده','Mark as Read'],['هنوز پیامی دریافت نشده است.','No messages have been received yet.'],
    ['دریافت پیام‌ها ناموفق بود.','Could not load messages.'],['به‌روزرسانی پیام انجام نشد.','Message could not be updated.'],
    ['بدون شماره تماس','No phone number'],['سفارش شماره ','Order No. '],[' برای ',' for '],[' ثبت شد.',' saved.'],
    ['آدرس: ','Address: '],['شماره تماس: ','Phone: '],['خیاطی','Tailoring'],['پارچه','Fabric'],['افغانی','AFN'],['قد','Height'],['شانه','Shoulder'],['آستین','Sleeve'],['بغل','Side Width'],
    ['شلوار','Trousers'],['یخن','Collar'],['دم پاچه','Trouser Hem'],['دم آستین','Sleeve Cuff'],
    [' | یخن: ',' | Collar: '],[' | آستین: ',' | Sleeve: '],[' | کیسه: ',' | Pocket: '],[' | جزئیات اضافی: ',' | Extra Details: '],
    ['یخن ','Collar '],['آستین ','Sleeve '],['کیسه ','Pocket '],['این مشتری ','This customer '],
    [' سفارش ثبت‌شده دارد. پرونده مشتری حذف می‌شود اما سوابق سفارش حفظ خواهد شد.',' orders are registered. The customer profile will be deleted, but order history will remain.'],
    ['این مشتری حذف شود؟','Delete this customer?'],['مبلغ معتبر نیست','Invalid amount'],['در حال ذخیره پشتیبان در Google Drive…','Saving backup to Google Drive…'],['مشتری','Customer'],['خیاط','Tailor'],['رسید','Receipt'],['ظرافت در دوخت زیبایی در پوشش','Precision in Stitching, Beauty in Style'],['با تشکر از اعتماد شما','Thank you for your trust']
  ];
  const dict = new Map(pairs);
  const keys = [...dict.keys()].sort((a,b)=>b.length-a.length);
  const textState = new WeakMap(), attrState = new WeakMap();
  let language = 'fa';
  function translate(value){
    if(!value || language!=='en')return value;
    let out=value;
    if(dict.has(out.trim())) {
      const lead=out.match(/^\s*/)?.[0]||'', tail=out.match(/\s*$/)?.[0]||'';
      out=lead+dict.get(out.trim())+tail;
    } else {
      for(const key of keys) if(out.includes(key)) out=out.split(key).join(dict.get(key));
    }
    out=out.replace(/،/g,',').replace(/[۰-۹٠-٩]/g,ch=>{const p='۰۱۲۳۴۵۶۷۸۹',a='٠١٢٣٤٥٦٧٨٩',i=p.indexOf(ch);return String(i>=0?i:a.indexOf(ch))});
    return out;
  }
  function processText(node){
    if(!node||!node.parentElement||node.parentElement.closest('#authGate,script,style,textarea,[data-no-translate]'))return;
    let state=textState.get(node),current=node.nodeValue;
    if(!state){state={fa:current,last:current};textState.set(node,state)}
    else if(current!==state.last){state.fa=current;state.last=current}
    const next=language==='en'?translate(state.fa):state.fa;
    if(next!==current){node.nodeValue=next;state.last=next}else state.last=current;
  }
  const attrs=['placeholder','title','aria-label','alt'];
  function processElement(el){
    if(!(el instanceof Element)||el.closest('#authGate,[data-no-translate]'))return;
    let state=attrState.get(el);if(!state){state={};attrState.set(el,state)}
    for(const attr of attrs){
      if(!el.hasAttribute(attr))continue;
      const current=el.getAttribute(attr);
      if(!state[attr])state[attr]={fa:current,last:current};
      else if(current!==state[attr].last)state[attr].fa=current;
      const next=language==='en'?translate(state[attr].fa):state[attr].fa;
      if(next!==current)el.setAttribute(attr,next);
      state[attr].last=next;
    }
  }
  function scan(root=document.body){
    if(!root)return;
    if(root.nodeType===Node.TEXT_NODE){processText(root);return}
    if(root.nodeType===Node.ELEMENT_NODE)processElement(root);
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    let node;while((node=walker.nextNode()))processText(node);
    if(root.querySelectorAll)root.querySelectorAll('*').forEach(processElement);
  }
  function refreshMenu(){
    document.querySelectorAll('[data-language]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===language)));
    const menu=$('languageMenu'),button=$('languageTool');
    if(button)button.setAttribute('aria-expanded',String(!!menu&&!menu.hidden));
  }
  function setLanguage(value,options={}){
    language=value==='en'?'en':'fa';
    document.documentElement.lang=language;
    document.documentElement.dir=language==='en'?'ltr':'rtl';
    document.body?.classList.toggle('lang-en',language==='en');
    scan();
    refreshMenu();
    if(options.persist!==false){
      const id=localStorage.getItem('omidBoundUser');
      if(id)localStorage.setItem('khayyaryLanguage:'+id,language);
      window.omidCloud?.saveLanguage?.(language).catch?.(e=>console.warn('Language preference was kept locally:',e));
    }
    return language;
  }
  window.khayyaryI18n={setLanguage,getLanguage:()=>language,translate};
  const menu=$('languageMenu'),tool=$('languageTool');
  tool?.addEventListener('click',()=>{
    if(!menu)return;
    menu.hidden=!menu.hidden;tool.setAttribute('aria-expanded',String(!menu.hidden));refreshMenu();
  });
  menu?.querySelectorAll('[data-language]').forEach(button=>button.addEventListener('click',()=>{
    const lang=button.dataset.language;
    menu.hidden=true;setLanguage(lang);refreshMenu();
  }));
  document.addEventListener('click',event=>{
    if(menu&&!menu.hidden&&!menu.contains(event.target)&&!tool?.contains(event.target)){menu.hidden=true;refreshMenu()}
  });
  const observer=new MutationObserver(records=>{
    for(const record of records){
      if(record.type==='characterData')processText(record.target);
      record.addedNodes?.forEach(node=>scan(node));
      if(record.type==='attributes')processElement(record.target);
    }
  });
  observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs});
  const id=localStorage.getItem('omidBoundUser');
  let saved=id?localStorage.getItem('khayyaryLanguage:'+id):null;
  if(!saved&&id){try{saved=JSON.parse(localStorage.getItem('khayyaryProfile:'+id)||'{}').language}catch{}}
  setLanguage(saved||'fa',{persist:false});
})();