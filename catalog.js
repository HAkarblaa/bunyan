import {result} from './backend.js';
import {button,dialog,escape as e,form,input,money,option,rowTable,date,text} from './ui.js';

export async function getCatalog(db) {
  const responses = await Promise.all([
    db.from('bunyan_categories').select('id,name').order('name'),
    db.from('bunyan_products').select('id,name,category_id,unit,price,quantity,image_path,description').order('created_at',{ascending:false}),
    db.from('bunyan_services').select('id,name,description').order('name'),
    db.from('bunyan_branches').select('id,name,address,latitude,longitude').order('name')
  ]);
  const [categories,products,services,branches] = responses.map(result);
  const imageUrl = path => db.storage.from('bunyan-products').getPublicUrl(path).data.publicUrl;
  return {categories,products:products.map(item => ({...item,image:item.image_path ? imageUrl(item.image_path) : ''})),services,branches};
}
export function home(catalog) {
  return '<div class="hero"><div class="hero-art" aria-hidden="true"><span class="beam"></span><span class="beam"></span><span class="beam"></span></div><div class="hero-copy"><div class="eyebrow">مواد بناء ومقاولات</div><h1>جهّز مشروعك من الأساس</h1><p>تصفّح مواد البناء وخدمات المقاولات واطلب عرض سعر لمشروعك.</p><div class="actions"><button class="amber" data-view="materials">تصفّح المواد</button><button data-view="services">خدمات المقاولات</button></div></div></div>' +
    '<section class="panel"><h2>مواد البناء</h2><div class="grid">' + cards(catalog.products.slice(0,3)) + '</div></section>';
}
export function cards(products) {
  return products.length ? products.map(item => '<article class="card"><div class="product-media">' +
    (item.image ? '<img src="' + e(item.image) + '" alt="' + e(item.name) + '" loading="lazy">' : '<span>مواد بناء</span>') +
    '</div><h3>' + e(item.name) + '</h3><p>' + e(item.unit || 'وحدة') + ' · ' + (item.quantity > 0 ? 'متوفر' : 'نفد المخزون') +
    '</p>' + (item.description ? '<p>' + e(item.description) + '</p>' : '') + '<div class="product-bottom"><strong>' + money(item.price) + '</strong>' +
    button('طلب سعر','quote','data-kind="product" data-id="' + item.id + '"') + '</div></article>').join('') : '<p class="empty">ماكو مواد معروضة حالياً.</p>';
}
export function materials(catalog) {
  return '<h1>مواد البناء</h1><div class="filters"><input id="search" type="search" placeholder="ابحث باسم المادة" aria-label="اسم المادة"><select id="filter" aria-label="القسم">' +
    option('','كل الأقسام') + catalog.categories.map(item => option(item.id,item.name)).join('') + '</select></div><div id="products" class="grid">' + cards(catalog.products) + '</div>';
}
export function contracting(catalog) {
  return '<h1>البناء والمقاولات</h1><div class="grid">' + (catalog.services.map(service => '<article class="card"><h3>' + e(service.name) + '</h3><p>' + e(service.description) +
    '</p>' + button('طلب عرض سعر','quote','data-kind="service" data-id="' + service.id + '"') + '</article>').join('') || '<p>ماكو خدمات معروضة حالياً.</p>') + '</div>';
}
export function branches(catalog) {
  return '<h1>خريطة الفروع</h1><div class="map" data-map aria-label="خريطة الفروع"></div><div class="grid">' +
    (catalog.branches.map(branch => '<article class="card"><h3>' + e(branch.name) + '</h3><p>' + e(branch.address) + '</p></article>').join('') || '<p>ماكو فروع مضافة حالياً.</p>') + '</div>';
}
export function quote(subject,kind) {
  dialog('طلب عرض سعر','<p>' + e(subject.name) + '</p>' + form('quote',
    '<input type="hidden" name="kind" value="' + kind + '"><input type="hidden" name="id" value="' + subject.id + '">' +
    '<label>تفاصيل الطلب<textarea name="details" required minlength="3" maxlength="1200" rows="4"></textarea></label>','إرسال الطلب'));
}
export async function sendQuote(db,profile,data) {
  if (profile?.status !== 'approved') throw new Error('تسجيل الدخول بحساب مؤكد مطلوب لإرسال الطلب.');
  const kind = text(data,'kind');
  if (!['product','service'].includes(kind)) throw new Error('الطلب غير صالح.');
  result(await db.from('bunyan_quotes').insert({user_id:profile.id,[kind + '_id']:text(data,'id'),details:text(data,'details')}));
}
export const quoteStates = {new:'جديد',priced:'تم التسعير',accepted:'مؤكد',closed:'مغلق'};
export async function account(db,profile) {
  if (!profile) return '<h1>حسابي</h1><div class="actions">' + button('تسجيل الدخول','login') + button('إنشاء حساب','register') + '</div>';
  if (profile.status !== 'approved') return '<h1>حسابي</h1><p>حسابك ' + (profile.status === 'pending' ? 'بانتظار الموافقة.' : 'مرفوض.') + '</p>';
  const quotes = result(await db.from('bunyan_quotes').select('subject,created_at,price,status').eq('user_id',profile.id).order('created_at',{ascending:false}));
  return '<h1>' + e(profile.fullname) + '</h1><h2>طلباتي</h2>' + rowTable(['الطلب','التاريخ','العرض','الحالة'],
    quotes.map(item => [e(item.subject),date(item.created_at),item.price === null ? '—' : money(item.price),quoteStates[item.status]]),'ماكو طلبات مسجلة.');
}
