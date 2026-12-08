import {result} from './backend.js';
import {button,escape as e,rowTable} from './ui.js';

const idAttr = value => 'data-id="' + e(value) + '"';
const accountStates = {pending:'بانتظار الموافقة',approved:'مؤكد',rejected:'مرفوض'};
export async function approvals(db) {
  const rows = result(await db.from('bunyan_profiles').select('id,fullname,username,phone,email,province,address,latitude,longitude,status')
    .eq('role','customer').order('created_at',{ascending:false}).limit(100)).map(item => [
      e(item.fullname),e(item.username),e(item.phone),e(item.email || '—'),e(item.province),
      e(item.address || [item.latitude,item.longitude].join(', ')),accountStates[item.status],
      item.status === 'pending' ? button('موافقة','approve',idAttr(item.id)) + ' ' + button('رفض','reject',idAttr(item.id)) : '—'
    ]);
  return '<h1>مراجعة الحسابات</h1>' + rowTable(['الاسم','المستخدم','الهاتف','البريد','المحافظة','العنوان','الحالة','الإجراء'],rows);
}
export async function review(db,id,status) {
  result(await db.from('bunyan_profiles').update({status}).eq('id',id).eq('status','pending').select('id').single());
}
