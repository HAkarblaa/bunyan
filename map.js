import {config} from './config.js';
import {escape, input, button} from './ui.js';

const center = [33.31,44.36];
const attached = new WeakMap();
export const mapField = () => '<div data-location-editor>' + input('خط العرض','latitude','type="number" step="any" min="-90" max="90"') +
  input('خط الطول','longitude','type="number" step="any" min="-180" max="180"') + button('استخدم موقعي','geolocate') +
  '<div class="map picking" data-map aria-label="خريطة اختيار الموقع"></div><p data-location-status role="status"></p></div>';
export function mapOn(element,branches=[],onPin) {
  if (!element || attached.has(element)) return attached.get(element);
  if (!window.L) { element.textContent = 'تعذّر تحميل الخريطة. تقدر تدخل الإحداثيات كتابةً.'; return; }
  const {L} = window;
  const map = L.map(element,{scrollWheelZoom:false}).setView(center,6);
  attached.set(element,map);
  L.tileLayer(config.mapTiles,{maxNativeZoom:19,maxZoom:20,attribution:config.mapAttribution}).addTo(map);
  const markers = branches.map(branch => L.marker([branch.latitude,branch.longitude]).addTo(map)
    .bindPopup('<strong>' + escape(branch.name) + '</strong><br>' + escape(branch.address)));
  if (markers.length) map.fitBounds(L.featureGroup(markers).getBounds(),{padding:[25,25],maxZoom:14});
  if (onPin) map.on('click',event => onPin(event.latlng.lat,event.latlng.lng));
  requestAnimationFrame(() => map.invalidateSize());
  return map;
}
export function removeMaps(container) {
  container.querySelectorAll('[data-map]').forEach(element => {
    attached.get(element)?.remove();
    attached.delete(element);
  });
}
export function editor(dialogElement) {
  const wrapper = dialogElement.querySelector('[data-location-editor]');
  if (!wrapper) return;
  const lat = wrapper.querySelector('[name=latitude]');
  const lon = wrapper.querySelector('[name=longitude]');
  const status = wrapper.querySelector('[data-location-status]');
  const L = window.L;
  let pin;
  const map = mapOn(wrapper.querySelector('[data-map]'),[],(latitude,longitude) => {
    lat.value = latitude.toFixed(6);
    lon.value = longitude.toFixed(6);
    draw();
  });
  function draw() {
    if (!map || !lat.value || !lon.value || !lat.validity.valid || !lon.validity.valid) return;
    const point = [Number(lat.value),Number(lon.value)];
    if (pin) pin.setLatLng(point);
    else pin = L.marker(point).addTo(map);
    status.textContent = 'تم تحديد النقطة.';
  }
  [lat,lon].forEach(field => field.addEventListener('change',draw));
  wrapper.querySelector('[data-action=geolocate]').addEventListener('click',() => {
    if (!navigator.geolocation) { status.textContent = 'المتصفح لا يتيح تحديد الموقع.'; return; }
    navigator.geolocation.getCurrentPosition(({coords}) => {
      if (!wrapper.isConnected || !dialogElement.open) return;
      lat.value = coords.latitude.toFixed(6);
      lon.value = coords.longitude.toFixed(6);
      draw();
      map?.setView([coords.latitude,coords.longitude],15);
    },() => { status.textContent = 'تعذّر تحديد موقعك. اختَر النقطة على الخريطة أو اكتب الإحداثيات.'; },{timeout:10000});
  });
}
