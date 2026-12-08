import {config} from './config.js';

export const configured = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(config.supabaseUrl)
  && /^sb_publishable_/.test(config.publishableKey);
let client;
export function backend() {
  if (!configured) throw new Error('أضف رابط مشروع Supabase ومفتاح Publishable إلى ملف الإعدادات.');
  if (!window.supabase?.createClient) throw new Error('تعذّر تحميل مكتبة Supabase.');
  client ??= window.supabase.createClient(config.supabaseUrl,config.publishableKey);
  return client;
}
export function result({data,error}) {
  if (error) {
    const messages = {'42501':'الصلاحية غير متاحة لهذا الحساب.', '23505':'هذا السجل موجود مسبقاً.', '23514':'تحقق من القيم المدخلة.'};
    throw new Error(messages[error.code] || 'تعذّر إكمال العملية. جرّب مرة ثانية.');
  }
  return data;
}
export async function authRequest(action,fields) {
  const response = await fetch(config.supabaseUrl + '/functions/v1/bunyan-auth',{
    method:'POST', headers:{apikey:config.publishableKey,'Content-Type':'application/json'},
    body:JSON.stringify({action,...fields}),
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.message || 'تعذّر الاتصال بخدمة الحسابات.');
  return body;
}
