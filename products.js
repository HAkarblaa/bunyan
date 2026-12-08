import {result} from './backend.js';
import {button,dialog,escape as e,form,input,money,option,picker,rowTable,text} from './ui.js';
import {socialControls} from './publishing.js';
const moneyInput = 'type="number" min="0" max="1000000000000" step="1"';
export async function productsAdmin(db,catalog) {
  const privateRows = result(await db.from('bunyan_product_admin').select('*'));
  const settings = new Map(privateRows.map(item => [item.product_id,item]));
  const categories = new Map(catalog.categories.map(item => [item.id,item.name]));
  const rows = catalog.products.map(product => {
    const item = settings.get(product.id);
    const social = item ? socialControls(product.id,item) : '—';
    return [e(product.name),e(categories.get(product.category_id) || 'غير مصنف'),money(product.price),item?.cost == null ? '—' : money(item.cost),
      e(product.quantity),social];
  });
  return '<h1>إدارة المنتجات</h1><div class="actions">' + button('إضافة منتج سريع','quick','class="primary"') + button('إضافة منتج','standard') +
    button('إضافة قسم','category') + '</div><section class="panel"><h2>المنتجات وحالة النشر</h2>' + rowTable(['المنتج','القسم','السعر','التكلفة','الكمية','حالة النشر'],rows) + '</section>';
}
export function productDialog(quick,catalog) {
  const more = quick ? '' : picker('القسم','category',option('','اختَر القسم') + catalog.categories.map(item => option(item.id,item.name)).join('')) +
    input('وحدة البيع','unit','maxlength="80" placeholder="كيس 50 كغم، طن، قطعة"') + input('المواصفات','description','maxlength="650"') +
    input('تكلفة الوحدة للإدارة','cost',moneyInput);
  dialog(quick ? 'إضافة منتج سريع' : 'إضافة منتج',form(quick ? 'quick' : 'standard',
    input('صورة المنتج','image','type="file" accept="image/png,image/jpeg,image/webp"' + (quick ? ' required' : '')) +
    input('اسم المنتج','name','required maxlength="120"') + '<div class="two">' + input('السعر بالدينار','price',moneyInput + ' required') +
    input('الكمية','quantity','type="number" min="0" max="1000000000" step="0.001" required') + '</div>' + more,'حفظ المنتج'));
}
export const categoryDialog = () => dialog('إضافة قسم',form('category',input('اسم القسم','name','required maxlength="80"'),'حفظ القسم'));
export async function saveProduct(db,profile,data,quick) {
  const file = data.get('image');
  const fileType = {'image/png':'png','image/jpeg':'jpg','image/webp':'webp'};
  if (quick && !file?.size) throw new Error('اختَر صورة المنتج.');
  let image = null;
  if (file?.size) {
    if (!fileType[file.type] || file.size > 5 * 1024 * 1024) throw new Error('اختَر صورة PNG أو JPEG أو WebP بحجم 5 ميغابايت أو أقل.');
    image = profile.id + '/' + crypto.randomUUID() + '.' + fileType[file.type];
    result(await db.storage.from('bunyan-products').upload(image,file,{contentType:file.type}));
  }
  try {
    result(await db.rpc('bunyan_save_product',{
      product_name:text(data,'name'),section_id:text(data,'category') || null,
      product_unit:text(data,'unit') || null,product_description:text(data,'description') || null,
      product_price:Number(text(data,'price')),product_quantity:Number(text(data,'quantity')),
      product_image:image,product_cost:text(data,'cost') ? Number(text(data,'cost')) : null
    }));
  } catch (error) {
    if (image) await db.storage.from('bunyan-products').remove([image]);
    throw error;
  }
}
