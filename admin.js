import {result} from './backend.js';
import {editor,mapField} from './map.js';
import {button,date,dialog,escape as e,form,input,money,option,picker,rowTable,text} from './ui.js';
import {quoteStates} from './catalog.js';
import {saveProduct} from './products.js';

const requiredText = 'required maxlength="100"';
const moneyInput = 'type="number" min="0" max="1000000000000" step="1"';
const idAttr = value => 'data-id="' + e(value) + '"';
export const serviceDialog = () => dialog('إضافة خدمة',form('service',input('اسم الخدمة','name',requiredText) +
  input('تفاصيل الخدمة','description','required maxlength="650"'),'حفظ الخدمة'));
export const branchDialog = () => dialog('إضافة فرع',form('branch',input('اسم الفرع','name',requiredText) +
  input('العنوان التفصيلي','address','required maxlength="300"') + mapField(),'حفظ الفرع'),editor);

export async function adminSubmit(kind,db,profile,data) {
  const value = key => text(data,key);
  if (kind === 'quick' || kind === 'standard') {
    await saveProduct(db,profile,data,kind === 'quick');
    return 'تم حفظ المنتج.';
  }
  if (kind === 'branch') {
    if (!value('latitude') || !value('longitude')) throw new Error('حدد موقع الفرع على الخريطة أو اكتب الإحداثيات.');
    result(await db.from('bunyan_branches').insert({name:value('name'),address:value('address'),latitude:Number(value('latitude')),longitude:Number(value('longitude'))}));
    return 'تم حفظ الفرع.';
  }
  if (kind === 'category') {
    result(await db.from('bunyan_categories').insert({name:value('name')}));
    return 'تم حفظ القسم.';
  }
  if (kind === 'service') {
    result(await db.from('bunyan_services').insert({name:value('name'),description:value('description')}));
    return 'تم حفظ الخدمة.';
  }
  if (kind === 'price') {
    const status = value('status');
    const price = value('price') ? Number(value('price')) : null;
    if (['priced','accepted'].includes(status) && price === null) throw new Error('أدخل السعر قبل تحديث الحالة.');
    result(await db.from('bunyan_quotes').update({status,price}).eq('id',value('id')).select('id').single());
    return 'تم تحديث الطلب.';
  }
  throw new Error('الإجراء غير معروف.');
}
export async function requests(db) {
  const quotes = result(await db.from('bunyan_quotes').select('id,subject,details,status,price,created_at,bunyan_profiles(fullname,phone)').order('created_at',{ascending:false}));
  return '<h1>طلبات عروض السعر</h1>' + rowTable(['التاريخ','الطلب','الزبون','الهاتف','التفاصيل','الحالة','السعر','الإجراء'],
    quotes.map(item => [date(item.created_at),e(item.subject),e(item.bunyan_profiles?.fullname),e(item.bunyan_profiles?.phone),e(item.details),
      quoteStates[item.status],item.price === null ? '—' : money(item.price),button('تحديث','price',idAttr(item.id))]));
}
export async function priceDialog(db,id) {
  const item = result(await db.from('bunyan_quotes').select('id,subject,price,status').eq('id',id).single());
  dialog('تعديل عرض السعر','<p>' + e(item.subject) + '</p>' + form('price','<input type="hidden" name="id" value="' + e(item.id) + '">' +
    input('مبلغ العرض بالدينار','price',moneyInput + ' value="' + e(item.price) + '"') +
    picker('الحالة','status',Object.entries(quoteStates).map(([key,label]) => option(key,label)).join('')),'حفظ العرض'),
    element => { element.querySelector('[name=status]').value = item.status; });
}
export function settings(catalog) {
  return '<h1>الفروع والخدمات</h1><div class="actions">' + button('إضافة فرع','branch','class="primary"') + button('إضافة خدمة','service') +
    '</div><section class="panel"><h2>الفروع</h2>' + rowTable(['الفرع','العنوان','الإحداثيات'],catalog.branches.map(item => [e(item.name),e(item.address),e(item.latitude + ', ' + item.longitude)])) +
    '</section><section class="panel"><h2>الخدمات</h2>' + rowTable(['الخدمة','التفاصيل'],catalog.services.map(item => [e(item.name),e(item.description)])) + '</section>';
}
