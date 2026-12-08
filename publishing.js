import {result} from './backend.js';
import {checked,escape as e,platforms} from './ui.js';

export function socialControls(id,settings) {
  return Object.entries(platforms).map(([key,label]) => '<label class="check"><input type="checkbox" data-publish="' + key +
    '" data-id="' + e(id) + '"' + checked(settings[key]) + '><span>' + label + ' · ' + (settings[key] ? 'منشور' : 'غير منشور') + '</span></label>').join('');
}
export async function publish(db,id,platform,value) {
  if (!Object.hasOwn(platforms,platform)) throw new Error('المنصة غير معروفة.');
  result(await db.from('bunyan_product_admin').update({[platform]:value}).eq('product_id',id).select('product_id').single());
}
