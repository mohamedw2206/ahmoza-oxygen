/* ============================================================
   Ahmoza Oxygen — shared store logic
   i18n (AR default / EN), cart (localStorage), Supabase RPC
   ============================================================ */
'use strict';

/* ---------- Supabase ---------- */
const SB_URL = 'https://qzjpgxybsfhuycigsoao.supabase.co';
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF6anBneHlic2ZodXljaWdzb2FvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU3ODA4ODgsImV4cCI6MjExMTM1Njg4OH0.TwFC4UVM_uQz4vPzUy_PP_6cAiH6ENm7fypUoBrJg4Y';

async function rpc(name, args) {
  const res = await fetch(SB_URL + '/rest/v1/rpc/' + name, {
    method: 'POST',
    headers: {
      'apikey': SB_KEY,
      'Authorization': 'Bearer ' + SB_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(args || {})
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = (data && data.message) ? data.message : ('HTTP ' + res.status);
    throw new Error(msg);
  }
  return data;
}

/* ---------- Catalogue ---------- */
const PRODUCTS = {
  '5l':  { id: '5l',  price: 1399, puffs: 100, img: () => window.IMG_CAN5,
           name: { ar: 'Ahmoza Oxygen — عبوة 5 لتر', en: 'Ahmoza Oxygen — 5L Can' },
           short: { ar: 'عبوة 5 لتر', en: '5L Can' } },
  '10l': { id: '10l', price: 1999, puffs: 200, img: () => window.IMG_CAN10,
           name: { ar: 'Ahmoza Oxygen — عبوة 10 لتر', en: 'Ahmoza Oxygen — 10L Can' },
           short: { ar: 'عبوة 10 لتر', en: '10L Can' } }
};
const DELIVERY_FLAT = 50;
const FREE_DELIVERY_FROM = 2000;
const WALLET_NUMBER = '01554226944';
const SUPPORT_WHATSAPP = '201212119588';
const SUPPORT_DISPLAY = '01212119588';

function deliveryFee(subtotal) { return subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FLAT; }

/* ---------- i18n ---------- */
const I18N = {
  ar: {
    ribbon: '🚚 شحن لكل محافظات مصر — الدفع عند الاستلام أو تحويل محفظة',
    nav_home: 'الرئيسية', nav_products: 'المنتجات', nav_track: 'تتبع الطلب', nav_support: 'الدعم الفني',
    cart: 'السلة',
    hero_title: 'اتنفّس صح… <span class="hl">وكمّل تمرينك بقوة</span> 💪',
    hero_lead: 'عبوات أكسجين نقي محمولة للرياضيين وروّاد الجيم: شفطات سريعة أثناء التمرين وبعده تساعدك على الاستشفاء أسرع وترجعلك طاقتك وتركيزك — من غير ما توقف تمرينك.',
    chip_egypt: '🇪🇬 متاح الآن في مصر', chip_light: '🎈 خفيفة وتتاخد في أي مكان', chip_cod: '✅ الدفع عند الاستلام', chip_nomask: '😮‍💨 ماسك مدمج جاهز للاستخدام',
    hero_cta_shop: 'تسوق المنتجات', hero_cta_track: 'تتبع طلبك',
    stat_puffs10: 'شفطة في عبوة 10 لتر', stat_puffs5: 'شفطة في عبوة 5 لتر', stat_sizes: 'أحجام: 5 و 10 لتر', stat_zero: 'سكر · كافيين · سعرات',
    why_title: 'ليه Ahmoza Oxygen؟', why_sub: 'نَفَس واحد… فرق كبير في تمرينك',
    b1t: 'استشفاء أسرع', b1d: 'بعد التمرين الشديد عضلاتك بتكون محتاجة أكسجين. شفطات سريعة بعد التمرين تساعد جسمك يرجع لطبيعته أسرع وتقلل إحساس الإجهاد.',
    b2t: 'طاقة ونشاط فوري', b2d: 'دفعة أكسجين نقي بين الجولات أو قبل التمرين تديك إحساس بالانتعاش والنشاط — من غير كافيين ولا سكر ولا منبهات.',
    b3t: 'تركيز أعلى', b3d: 'تنفس أعمق يعني حضور ذهني وتركيز أفضل في كل عدّة وكل جولة.',
    b4t: 'خفيفة وفي جيبك', b4d: 'عبوة ألومنيوم خفيفة بماسك مدمج، تتحط في شنطة الجيم أو العربية وتتاخد معاك في أي تمرينة.',
    featured_title: 'المنتجات المميزة', featured_sub: 'اختار الحجم اللي يناسب تمرينك — والأسعار شاملة كل حاجة من غير مفاجآت',
    how_title: 'طريقة الاستخدام', how_sub: 'أربع خطوات… في ثواني',
    s1t: 'افتح الغطاء', s1d: 'شيل غطاء الأمان وحضّر الماسك المدمج في أعلى العبوة.',
    s2t: 'حط الماسك', s2d: 'قرّب الماسك من الأنف والفم بحيث يغطيهم بشكل مريح.',
    s3t: 'دوس واستنشق', s3d: 'دوس على الزرار واستنشق بعمق لمدة ثانية أو اتنين في كل شفطة.',
    s4t: 'كرر حسب الحاجة', s4d: 'خد من 3 لـ 5 شفطات بين الجولات أو بعد التمرين، وكرر وقت ما تحتاج.',
    faq_title: 'الأسئلة الشائعة',
    view_all_products: 'شوف كل المنتجات',
    best_seller: 'الأكثر قيمة',
    p5_desc: 'العبوة العملية لشنطة الجيم اليومية — مثالية للتجربة الأولى والاستخدام الشخصي.',
    p10_desc: 'العبوة الكبيرة للتمرينات الشديدة والمكثفة — أفضل اختيار للرياضيين المنتظمين والمدربين.',
    f_puffs: 'حتى {n} شفطة أكسجين نقي', f_mask: 'ماسك استنشاق مدمج جاهز للاستخدام', f_light: 'عبوة ألومنيوم خفيفة', f_nostim: 'من غير سكر أو كافيين أو منبهات',
    egp: 'جنيه',
    compare_note: 'أقل من نصف سعر المنافس المستورد في مصر (4,840 جنيه)',
    qty: 'الكمية',
    add_to_cart: 'أضف إلى السلة', added: 'تمت الإضافة ✓', buy_now: 'اشتري الآن',
    products_title: 'منتجاتنا', products_sub: 'أكسجين نقي معلّب بتركيز عالٍ، معمول مخصوص للرياضيين — بماسك مدمج وجاهز للاستخدام فورًا.',
    cart_title: 'سلة الشراء', cart_empty: 'سلتك فاضية دلوقتي.', cart_empty_cta: 'تصفح المنتجات',
    subtotal: 'المجموع الفرعي', delivery: 'الشحن', total: 'الإجمالي', free: 'مجاني',
    free_delivery_hint: 'أضف منتجات بـ {n} جنيه كمان وهيبقى الشحن مجاني 🎉',
    checkout: 'إتمام الشراء', continue_shopping: 'متابعة التسوق', remove: 'حذف', unit_price: 'سعر الوحدة',
    co_title: 'إتمام الشراء', co_sub: 'املأ بياناتك وهنأكد طلبك — من غير أي حساب أو تسجيل.',
    f_name: 'الاسم بالكامل', f_phone: 'رقم الموبايل', f_gov: 'المحافظة', f_address: 'العنوان بالتفصيل', f_notes: 'ملاحظات (اختياري)',
    ph_name: 'مثال: أحمد محمد علي', ph_phone: '01xxxxxxxxx', ph_address: 'الشارع، رقم العمارة، الشقة، علامة مميزة', ph_notes: 'أي حاجة عايز توصلها لنا عن الطلب',
    choose_gov: '— اختر المحافظة —',
    pay_title: 'طريقة الدفع',
    pay_cod: 'الدفع عند الاستلام', pay_cod_d: 'ادفع نقدًا أو بالمحفظة عند وصول طلبك.',
    pay_wallet: 'تحويل محفظة إلكترونية', pay_wallet_d: 'حوّل إجمالي الطلب على رقم المحفظة التالي، وطلبك هيتأكد فور استلام التحويل:',
    pay_card: 'الدفع بالكارت أونلاين', pay_card_d: 'Visa / Mastercard — الخدمة بتتفعل حاليًا وهنعلن عنها قريب.',
    activating: 'بيتم التفعيل الآن',
    order_summary: 'ملخص الطلب',
    place_order: 'تأكيد الطلب',
    err_name: 'من فضلك اكتب الاسم بالكامل.', err_phone: 'من فضلك اكتب رقم موبايل مصري صحيح (11 رقم يبدأ بـ 01).',
    err_gov: 'من فضلك اختر المحافظة.', err_address: 'من فضلك اكتب العنوان بالتفصيل.',
    err_empty_cart: 'سلتك فاضية — أضف منتج الأول.',
    err_order: 'حصلت مشكلة أثناء تسجيل الطلب. تأكد من البيانات وحاول تاني، أو كلمنا على الدعم الفني.',
    placing: 'جاري تسجيل الطلب…',
    success_title: 'تم استلام طلبك بنجاح 🎉',
    success_msg: 'شكرًا لثقتك في Ahmoza Oxygen. ده رقم طلبك — احتفظ بيه عشان تقدر تتابع حالة الطلب في أي وقت:',
    success_track_btn: 'تتبع الطلب', success_home: 'العودة للرئيسية',
    success_note_cod: 'الدفع عند الاستلام — جهّز المبلغ عند وصول المندوب.',
    success_note_wallet: 'حوّل إجمالي الطلب على محفظة {n} وهيتم تأكيد طلبك فور استلام التحويل.',
    track_title: 'تتبع الطلب', track_sub: 'اكتب رقم الطلب ورقم الموبايل اللي طلبت بيه وهيظهر لك حالة طلبك فورًا.',
    f_order_number: 'رقم الطلب', ph_order: 'AHM-00001',
    track_btn: 'عرض حالة الطلب',
    err_track: 'ملقيناش طلب بالبيانات دي. تأكد من رقم الطلب ورقم الموبايل وحاول تاني.',
    st_new: 'جديد', st_confirmed: 'تم التأكيد', st_shipping: 'جاري الشحن', st_delivered: 'تم التسليم', st_cancelled: 'ملغي',
    cancelled_msg: 'الطلب ده تم إلغاؤه. لو عندك أي استفسار كلمنا على الدعم الفني.',
    order_details: 'تفاصيل الطلب', order_date: 'تاريخ الطلب', customer: 'العميل', governorate: 'المحافظة',
    pay_method: 'طريقة الدفع',
    support_title: 'الدعم الفني', support_sub: 'إحنا هنا نساعدك — كلمنا في أي وقت.',
    support_wa: 'دعم فني على واتساب', support_wa_d: 'للاستفسارات ومتابعة الطلبات والمشاكل الفنية — رد سريع في مواعيد العمل.',
    support_wallet_t: 'رقم محفظة الدفع', support_wallet_d: 'رقم استقبال تحويلات المحفظة لطلبات المتجر.',
    chat_now: 'كلمنا دلوقتي',
    footer_about: 'أكسجين نقي محمول للرياضيين وروّاد الجيم في مصر — استشفاء أسرع وطاقة أعلى في كل تمرينة.',
    footer_links: 'روابط سريعة', footer_help: 'مساعدة',
    disclaimer: '⚠️ Ahmoza Oxygen منتج ترفيهي رياضي — ليس دواءً وليس بديلًا عن الأكسجين الطبي، وغير مخصص لتشخيص أو علاج أي حالة مرضية. لو عندك مشكلة صحية أو تنفسية استشير طبيبك والتزم بعلاجك الموصوف.',
    rights: '© 2026 Ahmoza Oxygen — كل الحقوق محفوظة.',
    faq1q: 'إيه هو Ahmoza Oxygen؟', faq1a: 'عبوة ألومنيوم خفيفة فيها أكسجين نقي مضغوط بماسك استنشاق مدمج، بتديك شفطات سريعة من الأكسجين أثناء التمرين أو بعده — فكرة منتشرة عالميًا بين الرياضيين ومتسلقي الجبال.',
    faq2q: 'هل هو علاج أو بديل عن الأكسجين الطبي؟', faq2a: 'لأ، بشكل قاطع: منتج ترفيهي رياضي — ليس دواءً وليس بديلًا عن الأكسجين الطبي، ومش مخصص لعلاج أي حالة مرضية.',
    faq3q: 'العبوة بتكفي قد إيه؟', faq3a: 'عبوة 5 لتر حتى 100 شفطة، وعبوة 10 لتر حتى 200 شفطة (الشفطة من ثانية لاتنين). العدد الفعلي بيختلف حسب طريقة الاستخدام.',
    faq4q: 'إزاي أدفع؟', faq4a: 'الدفع عند الاستلام متاح من أول يوم، أو تحويل محفظة على 01554226944. الشحن 50 جنيه وثابت، ومجاني للطلبات من 2,000 جنيه أو أكتر.',
    admin_title: 'لوحة إدارة الطلبات — Ahmoza Oxygen',
    admin_pass: 'كلمة سر الإدارة', admin_login: 'دخول', admin_wrong: 'كلمة السر غير صحيحة.',
    admin_refresh: 'تحديث', admin_logout: 'خروج', admin_orders: 'طلب', admin_no_orders: 'لا توجد طلبات حتى الآن.',
    th_order: 'رقم الطلب', th_date: 'التاريخ', th_customer: 'العميل', th_phone: 'الموبايل', th_items: 'المنتجات',
    th_total: 'الإجمالي', th_pay: 'الدفع', th_status: 'الحالة', th_actions: 'إجراءات',
    admin_delete: 'حذف', admin_confirm_delete: 'حذف الطلب {n} نهائيًا؟',
    admin_err: 'حصلت مشكلة. حاول تاني.'
  },
  en: {
    ribbon: '🚚 Delivery across Egypt — cash on delivery or wallet transfer',
    nav_home: 'Home', nav_products: 'Products', nav_track: 'Track Order', nav_support: 'Support',
    cart: 'Cart',
    hero_title: 'Breathe right… <span class="hl">finish your workout strong</span> 💪',
    hero_lead: 'Portable pure-oxygen cans made for athletes and gym-goers: quick puffs during and after training to help you recover faster and bring back your energy and focus — without stopping your workout.',
    chip_egypt: '🇪🇬 Now available in Egypt', chip_light: '🎈 Light & portable', chip_cod: '✅ Cash on delivery', chip_nomask: '😮‍💨 Built-in mask, ready to use',
    hero_cta_shop: 'Shop products', hero_cta_track: 'Track your order',
    stat_puffs10: 'puffs in the 10L can', stat_puffs5: 'puffs in the 5L can', stat_sizes: 'sizes: 5L & 10L', stat_zero: 'sugar · caffeine · calories',
    why_title: 'Why Ahmoza Oxygen?', why_sub: 'One breath… a big difference in your workout',
    b1t: 'Faster recovery', b1d: 'After intense training your muscles crave oxygen. Quick puffs after your workout help your body bounce back faster and reduce fatigue.',
    b2t: 'Instant energy', b2d: 'A boost of pure oxygen between sets or before training gives you a fresh, energised feeling — no caffeine, sugar or stimulants.',
    b3t: 'Sharper focus', b3d: 'Deeper breathing means better mental presence and focus in every rep and every set.',
    b4t: 'Light & pocket-sized', b4d: 'A light aluminium can with a built-in mask — fits in your gym bag or car and goes with you to any session.',
    featured_title: 'Featured products', featured_sub: 'Pick the size that fits your training — clear prices, no surprises',
    how_title: 'How to use', how_sub: 'Four steps… in seconds',
    s1t: 'Open the cap', s1d: 'Remove the safety cap and get the built-in mask ready.',
    s2t: 'Place the mask', s2d: 'Hold the mask comfortably over your nose and mouth.',
    s3t: 'Press & inhale', s3d: 'Press the button and inhale deeply for a second or two per puff.',
    s4t: 'Repeat as needed', s4d: 'Take 3–5 puffs between sets or after training, and repeat whenever you need.',
    faq_title: 'Frequently asked questions',
    view_all_products: 'View all products',
    best_seller: 'Best value',
    p5_desc: 'The handy can for your everyday gym bag — perfect for first-timers and personal use.',
    p10_desc: 'The large can for intense training — the best choice for regular athletes and coaches.',
    f_puffs: 'Up to {n} puffs of pure oxygen', f_mask: 'Built-in inhaler mask, ready to use', f_light: 'Light aluminium can', f_nostim: 'No sugar, caffeine or stimulants',
    egp: 'EGP',
    compare_note: 'Less than half the imported competitor\u2019s price in Egypt (EGP 4,840)',
    qty: 'Quantity',
    add_to_cart: 'Add to cart', added: 'Added ✓', buy_now: 'Buy now',
    products_title: 'Our products', products_sub: 'High-purity canned oxygen made for athletes — with a built-in mask, ready to use instantly.',
    cart_title: 'Shopping cart', cart_empty: 'Your cart is empty.', cart_empty_cta: 'Browse products',
    subtotal: 'Subtotal', delivery: 'Delivery', total: 'Total', free: 'FREE',
    free_delivery_hint: 'Add {n} EGP more and delivery becomes FREE 🎉',
    checkout: 'Proceed to checkout', continue_shopping: 'Continue shopping', remove: 'Remove', unit_price: 'Unit price',
    co_title: 'Checkout', co_sub: 'Fill in your details and we will confirm your order — no account or sign-up needed.',
    f_name: 'Full name', f_phone: 'Mobile number', f_gov: 'Governorate', f_address: 'Detailed address', f_notes: 'Notes (optional)',
    ph_name: 'e.g. Ahmed Mohamed Ali', ph_phone: '01xxxxxxxxx', ph_address: 'Street, building no., apartment, landmark', ph_notes: 'Anything we should know about your order',
    choose_gov: '— Choose governorate —',
    pay_title: 'Payment method',
    pay_cod: 'Cash on delivery', pay_cod_d: 'Pay in cash or by wallet when your order arrives.',
    pay_wallet: 'E-wallet transfer', pay_wallet_d: 'Transfer the order total to the wallet number below; your order is confirmed once the transfer is received:',
    pay_card: 'Card payment online', pay_card_d: 'Visa / Mastercard — the service is being activated now and will be announced soon.',
    activating: 'Being activated',
    order_summary: 'Order summary',
    place_order: 'Place order',
    err_name: 'Please enter your full name.', err_phone: 'Please enter a valid Egyptian mobile number (11 digits starting with 01).',
    err_gov: 'Please choose your governorate.', err_address: 'Please enter your detailed address.',
    err_empty_cart: 'Your cart is empty — add a product first.',
    err_order: 'Something went wrong while placing your order. Check your details and try again, or contact support.',
    placing: 'Placing your order…',
    success_title: 'Order received successfully 🎉',
    success_msg: 'Thank you for choosing Ahmoza Oxygen. This is your order number — keep it to track your order status anytime:',
    success_track_btn: 'Track your order', success_home: 'Back to home',
    success_note_cod: 'Cash on delivery — please have the amount ready when the courier arrives.',
    success_note_wallet: 'Transfer the order total to wallet {n} and your order will be confirmed as soon as the transfer is received.',
    track_title: 'Track your order', track_sub: 'Enter your order number and the mobile number you ordered with to see your order status instantly.',
    f_order_number: 'Order number', ph_order: 'AHM-00001',
    track_btn: 'Show order status',
    err_track: 'No order found with these details. Check the order number and mobile number and try again.',
    st_new: 'New', st_confirmed: 'Confirmed', st_shipping: 'Out for delivery', st_delivered: 'Delivered', st_cancelled: 'Cancelled',
    cancelled_msg: 'This order was cancelled. If you have any questions, contact our support team.',
    order_details: 'Order details', order_date: 'Order date', customer: 'Customer', governorate: 'Governorate',
    pay_method: 'Payment method',
    support_title: 'Technical support', support_sub: 'We are here to help — reach out anytime.',
    support_wa: 'WhatsApp support', support_wa_d: 'For questions, order follow-ups and technical issues — fast replies during working hours.',
    support_wallet_t: 'Payment wallet number', support_wallet_d: 'The wallet number that receives transfers for store orders.',
    chat_now: 'Chat now',
    footer_about: 'Portable pure oxygen for athletes and gym-goers in Egypt — faster recovery and higher energy in every workout.',
    footer_links: 'Quick links', footer_help: 'Help',
    disclaimer: '⚠️ Ahmoza Oxygen is a sports recreational product — it is not a medicine and not a substitute for medical oxygen, and it is not intended to diagnose or treat any medical condition. If you have a health or breathing condition, consult your doctor and follow your prescribed treatment.',
    rights: '© 2026 Ahmoza Oxygen — All rights reserved.',
    faq1q: 'What is Ahmoza Oxygen?', faq1a: 'A light aluminium can of compressed pure oxygen with a built-in inhaler mask, giving you quick puffs of oxygen during or after training — a concept popular worldwide among athletes and mountain climbers.',
    faq2q: 'Is it a treatment or a substitute for medical oxygen?', faq2a: 'No, absolutely not: it is a sports recreational product — not a medicine and not a substitute for medical oxygen, and not intended to treat any medical condition.',
    faq3q: 'How long does a can last?', faq3a: 'The 5L can gives up to 100 puffs and the 10L can up to 200 puffs (a puff is 1–2 seconds). The actual count varies with how you use it.',
    faq4q: 'How can I pay?', faq4a: 'Cash on delivery is available from day one, or wallet transfer to 01554226944. Delivery is a flat EGP 50, and free for orders of EGP 2,000 or more.',
    admin_title: 'Ahmoza Oxygen — Orders admin',
    admin_pass: 'Admin passcode', admin_login: 'Sign in', admin_wrong: 'Incorrect passcode.',
    admin_refresh: 'Refresh', admin_logout: 'Log out', admin_orders: 'orders', admin_no_orders: 'No orders yet.',
    th_order: 'Order', th_date: 'Date', th_customer: 'Customer', th_phone: 'Phone', th_items: 'Items',
    th_total: 'Total', th_pay: 'Payment', th_status: 'Status', th_actions: 'Actions',
    admin_delete: 'Delete', admin_confirm_delete: 'Permanently delete order {n}?',
    admin_err: 'Something went wrong. Try again.'
  }
};

const GOVERNORATES = [
  ['القاهرة','Cairo'],['الجيزة','Giza'],['الإسكندرية','Alexandria'],['الدقهلية','Dakahlia'],
  ['البحر الأحمر','Red Sea'],['البحيرة','Beheira'],['الفيوم','Fayoum'],['الغربية','Gharbia'],
  ['الإسماعيلية','Ismailia'],['المنوفية','Monufia'],['المنيا','Minya'],['القليوبية','Qalyubia'],
  ['الوادي الجديد','New Valley'],['السويس','Suez'],['أسوان','Aswan'],['أسيوط','Assiut'],
  ['بني سويف','Beni Suef'],['بورسعيد','Port Said'],['دمياط','Damietta'],['الشرقية','Sharqia'],
  ['جنوب سيناء','South Sinai'],['كفر الشيخ','Kafr El Sheikh'],['مطروح','Matrouh'],['الأقصر','Luxor'],
  ['قنا','Qena'],['شمال سيناء','North Sinai'],['سوهاج','Sohag']
];

const STATUSES = ['جديد','تم التأكيد','جاري الشحن','تم التسليم','ملغي'];
const STATUS_KEY = { 'جديد':'st_new', 'تم التأكيد':'st_confirmed', 'جاري الشحن':'st_shipping', 'تم التسليم':'st_delivered', 'ملغي':'st_cancelled' };
const PAY_LABEL = { cod: 'pay_cod', wallet: 'pay_wallet', card: 'pay_card' };

/* ---------- Language ---------- */
let LANG = localStorage.getItem('ahmoza_lang') || 'ar';
if (!I18N[LANG]) LANG = 'ar';
function t(key) { return (I18N[LANG] && I18N[LANG][key]) || I18N.ar[key] || key; }
function fmt(n) { return Number(n).toLocaleString('en-US'); }

function applyI18n(root) {
  document.documentElement.lang = LANG;
  document.documentElement.dir = (LANG === 'ar') ? 'rtl' : 'ltr';
  (root || document).querySelectorAll('[data-i18n]').forEach(el => {
    el.innerHTML = t(el.getAttribute('data-i18n'));
  });
  (root || document).querySelectorAll('[data-i18n-ph]').forEach(el => {
    el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph')));
  });
}
function setLang(l) {
  LANG = l;
  localStorage.setItem('ahmoza_lang', l);
  applyI18n();
  document.dispatchEvent(new CustomEvent('langchange'));
}

/* ---------- Cart ---------- */
function getCart() {
  try { return JSON.parse(localStorage.getItem('ahmoza_cart') || '{}'); }
  catch (e) { return {}; }
}
function saveCart(c) {
  localStorage.setItem('ahmoza_cart', JSON.stringify(c));
  updateCartBadge();
  document.dispatchEvent(new CustomEvent('cartchange'));
}
function cartCount() { return Object.values(getCart()).reduce((a, b) => a + b, 0); }
function cartSubtotal() {
  const c = getCart();
  return Object.keys(c).reduce((sum, id) => sum + (PRODUCTS[id] ? PRODUCTS[id].price * c[id] : 0), 0);
}
function addToCart(id, qty) {
  const c = getCart();
  c[id] = Math.min(50, (c[id] || 0) + (qty || 1));
  if (c[id] <= 0) delete c[id];
  saveCart(c);
}
function setQty(id, qty) {
  const c = getCart();
  if (qty <= 0) delete c[id]; else c[id] = Math.min(50, qty);
  saveCart(c);
}
function updateCartBadge() {
  const n = cartCount();
  document.querySelectorAll('.cart-count').forEach(el => {
    el.textContent = n;
    el.style.display = n > 0 ? 'flex' : 'none';
  });
}

/* ---------- Header / footer ---------- */
function renderChrome(activePage) {
  const header = document.getElementById('site-header');
  if (header) {
    header.innerHTML =
      '<div class="ribbon" data-i18n="ribbon"></div>' +
      '<header class="site"><div class="container header-in">' +
        '<a class="logo" href="index.html">Ahmoza <span class="o2">Oxygen</span></a>' +
        '<nav class="main-nav">' +
          '<a href="index.html" data-nav="index" data-i18n="nav_home"></a>' +
          '<a href="products.html" data-nav="products" data-i18n="nav_products"></a>' +
          '<a href="track.html" data-nav="track" data-i18n="nav_track"></a>' +
          '<a href="support.html" data-nav="support" data-i18n="nav_support"></a>' +
        '</nav>' +
        '<div class="header-actions">' +
          '<button class="lang-btn" id="langToggle" type="button">' + (LANG === 'ar' ? 'EN' : 'عربي') + '</button>' +
          '<a class="cart-btn" href="cart.html">🛒 <span data-i18n="cart"></span><span class="cart-count">0</span></a>' +
        '</div>' +
      '</div></header>';
    const nav = header.querySelector('[data-nav="' + activePage + '"]');
    if (nav) nav.classList.add('active');
    header.querySelector('#langToggle').addEventListener('click', () => {
      setLang(LANG === 'ar' ? 'en' : 'ar');
      header.querySelector('#langToggle').textContent = (LANG === 'ar' ? 'EN' : 'عربي');
    });
  }
  const footer = document.getElementById('site-footer');
  if (footer) {
    footer.innerHTML =
      '<footer class="site"><div class="container">' +
        '<div class="footer-in">' +
          '<div><h4>Ahmoza Oxygen</h4><p data-i18n="footer_about"></p></div>' +
          '<div><h4 data-i18n="footer_links"></h4><ul>' +
            '<li><a href="index.html" data-i18n="nav_home"></a></li>' +
            '<li><a href="products.html" data-i18n="nav_products"></a></li>' +
            '<li><a href="cart.html" data-i18n="cart"></a></li>' +
          '</ul></div>' +
          '<div><h4 data-i18n="footer_help"></h4><ul>' +
            '<li><a href="track.html" data-i18n="nav_track"></a></li>' +
            '<li><a href="support.html" data-i18n="nav_support"></a></li>' +
            '<li><a href="https://wa.me/' + SUPPORT_WHATSAPP + '" target="_blank" rel="noopener">WhatsApp: <span dir="ltr">' + SUPPORT_DISPLAY + '</span></a></li>' +
          '</ul></div>' +
        '</div>' +
        '<div class="disclaimer"><span data-i18n="disclaimer"></span><br><span data-i18n="rights"></span></div>' +
      '</div></footer>' +
      '<a class="support-fab" href="https://wa.me/' + SUPPORT_WHATSAPP + '" target="_blank" rel="noopener">💬 <span data-i18n="nav_support"></span></a>';
  }
  applyI18n();
  updateCartBadge();
}

/* Product card HTML (used on home + products pages) */
function productCardHTML(p, withDesc) {
  const feats = [t('f_puffs').replace('{n}', p.puffs), t('f_mask'), t('f_light'), t('f_nostim')]
    .map(x => '<li>' + x + '</li>').join('');
  const compare = p.id === '10l' ? '<div class="compare-note">✓ ' + t('compare_note') + '</div>' : '';
  const badge = p.id === '10l' ? '<span class="badge-best">' + t('best_seller') + '</span>' : '';
  const desc = withDesc ? '<p class="specs">' + (p.id === '5l' ? t('p5_desc') : t('p10_desc')) + '</p>' : '';
  return '<article class="product-card">' +
    '<div class="pimg">' + badge + '<img data-prod-img="' + p.id + '" alt="' + p.name[LANG] + '"></div>' +
    '<div class="pbody"><h3>' + p.name[LANG] + '</h3>' + desc +
    '<ul>' + feats + '</ul>' + compare +
    '<div class="price-row"><span class="price">' + fmt(p.price) + ' <small>' + t('egp') + '</small></span></div>' +
    '<div class="qty-row"><span data-i18n="qty"></span>' +
      '<span class="qty-ctrl"><button type="button" data-qminus="' + p.id + '">−</button>' +
      '<input type="number" min="1" max="50" value="1" id="qty-' + p.id + '">' +
      '<button type="button" data-qplus="' + p.id + '">+</button></span></div>' +
    '<button class="btn btn-primary btn-block" type="button" data-add="' + p.id + '">' + t('add_to_cart') + '</button>' +
    '</div></article>';
}
function bindProductCards() {
  document.querySelectorAll('[data-prod-img]').forEach(img => {
    const p = PRODUCTS[img.getAttribute('data-prod-img')];
    if (p) img.src = p.img();
  });
  document.querySelectorAll('[data-qplus]').forEach(b => b.addEventListener('click', () => {
    const inp = document.getElementById('qty-' + b.getAttribute('data-qplus'));
    inp.value = Math.min(50, (parseInt(inp.value) || 1) + 1);
  }));
  document.querySelectorAll('[data-qminus]').forEach(b => b.addEventListener('click', () => {
    const inp = document.getElementById('qty-' + b.getAttribute('data-qminus'));
    inp.value = Math.max(1, (parseInt(inp.value) || 1) - 1);
  }));
  document.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', () => {
    const id = b.getAttribute('data-add');
    const inp = document.getElementById('qty-' + id);
    addToCart(id, parseInt(inp && inp.value) || 1);
    const old = b.textContent;
    b.textContent = t('added');
    setTimeout(() => { b.textContent = old; }, 1200);
  }));
}
