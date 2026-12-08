import {backend,configured,result} from './backend.js';
import {login,signup,forgot,recover,readProfile,handleAuth} from './auth.js';
import {getCatalog,home,materials,cards,contracting,branches,quote,sendQuote,account} from './catalog.js';
import {serviceDialog,branchDialog,settings,adminSubmit,requests,priceDialog} from './admin.js';
import {productsAdmin,categoryDialog,productDialog} from './products.js';
import {approvals,review} from './approvals.js';
import {publish} from './publishing.js';
import {ledger,movement,saveMovement} from './accounting.js';
import {mapOn,removeMaps} from './map.js';
import {button,dialogError,drawer,escape,modal,notice,page,platforms} from './ui.js';

const publicNav = [['home','الرئيسية'],['materials','المواد'],['services','المقاولات'],['map','الخريطة'],['account','حسابي']];
const adminNav = [['products','المنتجات'],['approvals','الحسابات'],['requests','الطلبات'],['ledger','المحاسبة'],['settings','الفروع والخدمات']];
const viewButton = ([key,label]) => '<button type="button" data-view="' + key + '"' + (key === state.view ? ' aria-current="page"' : '') + '>' + label + '</button>';
const state = {db:null,profile:null,catalog:null,view:'home',ledgerPage:0};
let revision = 0;
const isAdmin = () => state.profile?.role === 'admin' && state.profile.status === 'approved';
const isAdminView = () => adminNav.some(([key]) => key === state.view);
const modalClose = () => { if (modal.open) modal.close(); };
modal.addEventListener('bunyan-before-dialog',() => removeMaps(modal));
modal.addEventListener('close',() => { if (!modal.open) removeMaps(modal); });
window.addEventListener('pageshow',event => { if (event.persisted && state.db) refreshProfile(); });

function navigation() {
  document.querySelector('#bottom-nav').innerHTML = (isAdmin() && isAdminView() ? adminNav : publicNav).map(viewButton).join('');
  document.querySelector('#session-controls').innerHTML = [
    isAdmin() ? '<button data-view="' + (isAdminView() ? 'home' : 'products') + '">' + (isAdminView() ? 'الموقع' : 'لوحة الإدارة') + '</button>' : '',
    state.profile ? button('خروج','logout') : button('تسجيل الدخول','login','class="primary"')
  ].join('');
}
async function render() {
  const request = ++revision;
  if (!isAdmin() && isAdminView()) state.view = 'home';
  navigation();
  const {db,catalog,profile,view,ledgerPage} = state;
  const screens = {
    home:() => home(catalog),
    materials:() => materials(catalog),
    services:() => contracting(catalog),
    map:() => branches(catalog),
    account:() => account(db,profile),
    products:() => productsAdmin(db,catalog),
    approvals:() => approvals(db),
    requests:() => requests(db),
    ledger:() => ledger(db,ledgerPage),
    settings:() => settings(catalog),
  };
  let body;
  try { body = await screens[view](); }
  catch (error) { body = '<p class="info">' + escape(error.message) + '</p>' + button('إعادة المحاولة','retry'); }
  if (request !== revision) return;
  removeMaps(page);
  page.innerHTML = body;
  if (view === 'map') mapOn(page.querySelector('[data-map]'),catalog.branches);
}
async function go(view) {
  if (view !== state.view) state.ledgerPage = 0;
  if (drawer.open) drawer.close();
  modalClose();
  if (!state.db) return;
  state.view = view;
  notice();
  await render();
  window.scrollTo(0,0);
}
async function refreshProfile() {
  try {
    state.profile = await readProfile(state.db);
    if (state.catalog) await render();
  } catch (error) { notice(error.message); }
}
async function reloadCatalog() {
  state.catalog = await getCatalog(state.db);
}
function drawerMenu() {
  if (!state.db) return;
  drawer.innerHTML = '<div class="dialog-head"><h2>الاختصارات</h2>' + button('×','close-drawer','aria-label="إغلاق"') +
    '</div><nav class="stack" aria-label="القائمة الجانبية">' + (isAdmin() ? publicNav.concat(adminNav) : publicNav).map(viewButton).join('') +
    '<a class="button" href="./privacy-policy.html">سياسة الخصوصية</a></nav>';
  drawer.showModal();
}
function filterCatalog() {
  if (state.view !== 'materials') return;
  const filter = document.querySelector('#filter').value;
  const query = document.querySelector('#search').value.trim().toLowerCase();
  document.querySelector('#products').innerHTML = cards(state.catalog.products.filter(product =>
    (!filter || product.category_id === filter) && (product.name + ' ' + (product.description || '')).toLowerCase().includes(query)));
}
const adminActions = new Set(['quick','standard','category','branch','service','approve','reject','price','movement','ledger-page']);
const authForms = new Set(['login','register','forgot','recover']);
document.querySelector('#menu-button').addEventListener('click',drawerMenu);
document.addEventListener('click',async event => {
  const control = event.target.closest('button');
  if (!control) return;
  const {view,action,id,kind,index} = control.dataset;
  if (view) { await go(view); return; }
  if (!state.db || (adminActions.has(action) && !isAdmin())) return;
  try {
    switch (action) {
      case 'close': modal.close(); break;
      case 'close-drawer': drawer.close(); break;
      case 'login': login(); break;
      case 'register': signup(); break;
      case 'forgot': forgot(); break;
      case 'retry':
        if (!state.catalog) { await reloadCatalog(); }
        await render();
        break;
      case 'logout':
        result(await state.db.auth.signOut());
        state.profile = null;
        await go('home');
        notice('تم تسجيل الخروج.');
        break;
      case 'quote': {
        if (state.profile?.status !== 'approved') { login(); dialogError('سجّل الدخول بحساب مؤكد حتى ترسل طلب عرض سعر.'); break; }
        const list = kind === 'product' ? state.catalog.products : state.catalog.services;
        const subject = list.find(item => item.id === id);
        if (subject) quote(subject,kind);
        break;
      }
      case 'category': categoryDialog(); break;
      case 'quick': productDialog(true,state.catalog); break;
      case 'standard': productDialog(false,state.catalog); break;
      case 'branch': branchDialog(); break;
      case 'service': serviceDialog(); break;
      case 'movement': movement(); break;
      case 'ledger-page':
        state.ledgerPage = Number(index);
        await render();
        break;
      case 'price': await priceDialog(state.db,id); break;
      case 'approve':
      case 'reject':
        control.disabled = true;
        await review(state.db,id,action === 'approve' ? 'approved' : 'rejected');
        notice(action === 'approve' ? 'تم تأكيد الحساب.' : 'تم رفض الحساب.');
        await render();
        break;
    }
  } catch (error) { notice(error.message || 'تعذّر إكمال العملية.'); }
  finally { if (['approve','reject'].includes(action)) control.disabled = false; }
});
document.addEventListener('input',event => { if (event.target.id === 'search') filterCatalog(); });
document.addEventListener('change',async event => {
  const field = event.target;
  if (field.id === 'filter') filterCatalog();
  if (field.matches('[data-show-password]')) field.form.querySelectorAll('[name=password],[name=repeat]').forEach(input => {
    input.type = field.checked ? 'text' : 'password';
  });
  if (field.dataset.publish && isAdmin()) {
    const value = field.checked;
    field.disabled = true;
    try {
      await publish(state.db,field.dataset.id,field.dataset.publish,value);
      field.nextElementSibling.textContent = platforms[field.dataset.publish] + ' · ' + (value ? 'منشور' : 'غير منشور');
    } catch (error) { field.checked = !value; notice(error.message); }
    finally { field.disabled = false; }
  }
});
document.addEventListener('submit',async event => {
  const form = event.target;
  const kind = form.dataset.form;
  if (!kind) return;
  event.preventDefault();
  if (!state.db || form.dataset.busy || (!authForms.has(kind) && kind !== 'quote' && !isAdmin())) return;
  form.dataset.busy = '1';
  const data = new FormData(form);
  const submit = form.querySelector('button[type=submit]');
  submit.disabled = true;
  dialogError('');
  let message;
  try {
    if (authForms.has(kind)) {
      message = await handleAuth(kind,data,state.db);
      if (kind === 'login') {
        state.profile = await readProfile(state.db);
        await go(isAdmin() ? 'products' : 'account');
      }
    } else if (kind === 'quote') {
      await sendQuote(state.db,state.profile,data);
      message = 'تم إرسال طلب عرض السعر.';
    } else if (kind === 'movement') {
      await saveMovement(state.db,data);
      message = 'تم تسجيل الحركة.';
    } else {
      message = await adminSubmit(kind,state.db,state.profile,data);
    }
  } catch (error) {
    if (form.isConnected && modal.open) dialogError(error.message || 'تعذّر إكمال العملية.');
    else notice(error.message || 'تعذّر إكمال العملية.');
    return;
  } finally {
    submit.disabled = false;
    delete form.dataset.busy;
  }
  if (form.isConnected) modalClose();
  notice(message);
  try {
    if (['quick','standard','category','branch','service'].includes(kind)) await reloadCatalog();
    await render();
  } catch { notice(message + ' أعد تحميل الصفحة لتحديث العرض.'); }
});

async function start() {
  if (!configured) {
    page.innerHTML = '<h1>السبطين</h1><p class="info">الموقع بانتظار تهيئة قاعدة البيانات.</p>';
    document.querySelector('#menu-button').disabled = true;
    return;
  }
  try {
    state.db = await backend();
    const recoveryLink = new URLSearchParams(location.hash.slice(1)).get('type') === 'recovery';
    state.db.auth.onAuthStateChange(event => {
      if (event === 'PASSWORD_RECOVERY') recover();
      if (event === 'SIGNED_OUT') setTimeout(refreshProfile,0);
    });
    const [,profile] = await Promise.all([reloadCatalog(),readProfile(state.db)]);
    state.profile = profile;
    await render();
    if (recoveryLink && state.profile && !modal.open) recover();
  } catch (error) {
    page.innerHTML = '<h1>السبطين</h1><p class="info">' + escape(error.message || 'تعذّر الاتصال بالموقع.') + '</p>' +
      (state.db ? button('إعادة المحاولة','retry') : '<a href="./">إعادة تحميل الصفحة</a>');
  }
}
start();
