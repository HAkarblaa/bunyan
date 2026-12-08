import {authRequest,backend,result} from './backend.js';
import {button,dialog,form,input,picker,option,provinces,text} from './ui.js';
import {editor,mapField} from './map.js';

const password = (label='كلمة المرور',name='password',mode='current-password') =>
  input(label,name,'type="password" required autocomplete="' + mode + '" minlength="8" maxlength="72"');
const toggle = '<label class="check"><input type="checkbox" data-show-password>إظهار كلمة المرور</label>';
const confirmation = password('كلمة المرور','password','new-password') + password('إعادة كلمة المرور','repeat','new-password') + toggle;
export const login = () => dialog('تسجيل الدخول',
  form('login',input('اسم المستخدم أو البريد أو رقم الهاتف','identifier','required autocomplete="username" maxlength="254"') + password() + toggle,'دخول') +
  '<div class="actions entry">' + button('هل نسيت كلمة المرور؟','forgot') + button('إنشاء حساب','register') + '</div>');
export const signup = () => dialog('إنشاء حساب',form('register',
  '<div class="two">' + input('الاسم الكامل','fullname','required autocomplete="name" maxlength="100"') + input('اسم المستخدم','username','required autocomplete="username" minlength="3" maxlength="32" placeholder="مثال bunyan.ali"') + '</div>' +
  '<div class="two">' + input('رقم الهاتف','phone','required type="tel" autocomplete="tel" maxlength="24"') + input('البريد الإلكتروني (اختياري)','email','type="email" autocomplete="email" maxlength="254"') + '</div>' +
  '<div class="two">' + confirmation + '</div>' + picker('المحافظة','province',option('','اختر المحافظة') + provinces.map(name => option(name)).join('')) +
  input('العنوان التفصيلي','address','maxlength="300" autocomplete="street-address"') +
  '<details><summary>تحديد العنوان على الخريطة</summary>' + mapField() + '</details>',
  'إرسال للموافقة'), element => {
    element.querySelector('details').addEventListener('toggle',event => {
      if (event.target.open && !event.target.dataset.ready) { editor(element); event.target.dataset.ready='1'; }
    });
  });
export const forgot = () => dialog('نسيت كلمة المرور',
  '<p>إذا مسجّل بريد إلكتروني، اكتب بريدك حتى يصلك رابط الاسترجاع. إذا حسابك برقم هاتف فقط، تواصل مع إدارة السبطين.</p>' +
  form('forgot',input('البريد الإلكتروني','email','required type="email" autocomplete="email"'),'إرسال رابط الاسترجاع'));
export const recover = () => dialog('تعيين كلمة مرور جديدة',form('recover',confirmation,'حفظ كلمة المرور'));

export async function readProfile(client) {
  const session = result(await client.auth.getSession()).session;
  if (!session) return null;
  return result(await client.from('bunyan_profiles').select('id,fullname,username,phone,province,status,role').eq('id',session.user.id).maybeSingle());
}

export async function handleAuth(kind,data,client) {
  const value = key => text(data,key);
  if (['register','recover'].includes(kind) && data.get('password') !== data.get('repeat')) throw new Error('كلمتا المرور غير متطابقتين.');
  if (kind === 'register') {
    await authRequest('register',{fullname:value('fullname'),username:value('username'),phone:value('phone'),email:value('email'),
      province:value('province'),address:value('address'),latitude:value('latitude'),longitude:value('longitude'),password:data.get('password')});
    return 'تم إرسال طلب الحساب. انتظر موافقة الإدارة.';
  }
  if (kind === 'login') {
    const {session} = await authRequest('login',{identifier:value('identifier'),password:data.get('password')});
    result(await client.auth.setSession(session));
    return 'تم تسجيل الدخول.';
  }
  if (kind === 'forgot') {
    const redirect = new URL('./index.html',import.meta.url);
    result(await client.auth.resetPasswordForEmail(value('email'),{redirectTo:redirect.href}));
    return 'إذا كان البريد مسجلاً، يصلك رابط التعيين على بريدك.';
  }
  if (kind === 'recover') {
    result(await client.auth.updateUser({password:data.get('password')}));
    return 'تم حفظ كلمة المرور الجديدة.';
  }
}
