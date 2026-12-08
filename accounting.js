import {result} from './backend.js';
import {button,dialog,escape as e,form,input,money,option,picker,rowTable,text} from './ui.js';

const kinds = {sale:'بيع',purchase:'شراء',expense:'مصروف'};
const currency = 'type="number" max="1000000000000" step="1"';
const formatDate = value => value.split('-').reverse().join('/');
export async function ledger(db,pageIndex=0) {
  const start = pageIndex * 50;
  const [totalsResponse,rowsResponse] = await Promise.all([
    db.rpc('bunyan_ledger_totals').single(),
    db.from('bunyan_ledger').select('*',{count:'exact'}).order('happened_on',{ascending:false}).order('id').range(start,start+49)
  ]);
  const totals = result(totalsResponse);
  const rows = result(rowsResponse);
  const tiles = [['المبيعات',totals.sales],['المشتريات',totals.purchases],['المصاريف',totals.expenses],['مجموع تكلفة المباع',totals.sales_cost],['صافي الربح المسجّل',totals.net_profit]];
  return '<h1>المحاسبة</h1><div class="grid">' + tiles.map(([label,total]) => '<article class="card"><h3>' + label +
    '</h3><div class="metric">' + money(total) + '</div></article>').join('') + '</div><section class="panel">' +
    button('تسجيل حركة','movement','class="primary"') + '</section><section class="panel"><h2>سجل الحركات</h2>' +
    rowTable(['التاريخ','النوع','البيان','المبلغ','تكلفة المباع'],rows.map(row => [formatDate(row.happened_on),kinds[row.kind],e(row.note),money(row.amount),row.sale_cost === null ? '—' : money(row.sale_cost)])) +
    '<div class="actions entry">' + (start > 0 ? button('السابق','ledger-page','data-index="' + (pageIndex-1) + '"') : '') +
    (rowsResponse.count > start+50 ? button('التالي','ledger-page','data-index="' + (pageIndex+1) + '"') : '') + '</div></section>';
}
export function movement() {
  const today = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Baghdad',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  const format = field => today.find(item => item.type === field).value;
  const value = ['year','month','day'].map(format).join('-');
  dialog('تسجيل حركة',form('movement',picker('نوع الحركة','kind',Object.entries(kinds).map(([key,label]) => option(key,label)).join('')) +
    input('التاريخ','happened_on','type="date" value="' + value + '" required') + input('البيان','note','required maxlength="300"') +
    input('المبلغ بالدينار','amount',currency + ' min="1" required') + input('تكلفة البضاعة المباعة بالدينار','sale_cost',currency + ' min="0" required'),'حفظ الحركة'),element => {
      const kind = element.querySelector('[name=kind]');
      const cost = element.querySelector('[name=sale_cost]');
      kind.addEventListener('change',() => {
        const sale = kind.value === 'sale';
        cost.closest('label').hidden = !sale;
        cost.required = sale;
        cost.disabled = !sale;
      });
    });
}
export async function saveMovement(db,data) {
  const kind = text(data,'kind');
  result(await db.from('bunyan_ledger').insert({kind,note:text(data,'note'),amount:Number(text(data,'amount')),
    sale_cost:kind === 'sale' ? Number(text(data,'sale_cost')) : null,happened_on:text(data,'happened_on')}));
}
