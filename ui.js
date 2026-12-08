export const page = document.querySelector('#page');
export const modal = document.querySelector('#modal');
export const drawer = document.querySelector('#drawer');
export const provinces = ['بغداد','البصرة','نينوى','أربيل','النجف','كربلاء','بابل','ديالى','الأنبار','كركوك','صلاح الدين','واسط','ذي قار','ميسان','المثنى','القادسية','دهوك','السليمانية','حلبجة'];
export const platforms = {facebook:'فيسبوك',instagram:'إنستغرام',tiktok:'تيك توك'};
export const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export const option = (value,label=value) => '<option value="' + escape(value) + '">' + escape(label) + '</option>';
export const money = amount => new Intl.NumberFormat('en').format(amount) + ' د.ع';
export const date = value => new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Baghdad'}).format(new Date(value));
export const text = (data,key) => String(data.get(key) ?? '').trim();
export const checked = value => value ? ' checked' : '';
export const button = (label, action, extra='') => '<button type="button" data-action="' + action + '" ' + extra + '>' + label + '</button>';
export function notice(message='') { document.querySelector('#notice').textContent = message; }
export function rowTable(headers,rows,empty='ماكو بيانات حالياً.') {
  if (!rows.length) return '<p>' + escape(empty) + '</p>';
  return '<div class="table-wrap"><table><thead><tr>' + headers.map(cell => '<th>' + escape(cell) + '</th>').join('') + '</tr></thead><tbody>' +
    rows.map(row => '<tr>' + row.map(cell => '<td>' + cell + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
}
export function dialog(title,body,afterOpen) {
  modal.dispatchEvent(new Event('bunyan-before-dialog'));
  if (modal.open) modal.close();
  modal.innerHTML = '<div class="dialog-head"><h2>' + escape(title) + '</h2>' + button('×','close','aria-label="إغلاق"') + '</div><p id="dialog-status" role="status"></p>' + body;
  modal.showModal();
  afterOpen?.(modal);
}
export function dialogError(message) {
  const output = modal.querySelector('#dialog-status');
  if (output) output.textContent = message;
}
export const submitButton = label => '<button type="submit" class="primary">' + label + '</button>';
export const form = (name,fields,label) => '<form data-form="' + name + '">' + fields + submitButton(label) + '</form>';
export const input = (label,name,attrs='') => '<label>' + label + '<input name="' + name + '" ' + attrs + '></label>';
export const picker = (label,name,options) => '<label>' + label + '<select name="' + name + '" required>' + options + '</select></label>';
