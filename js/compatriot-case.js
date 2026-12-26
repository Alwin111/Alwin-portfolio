const pins = [...document.querySelectorAll('.pcb-pin')];
const entries = [...document.querySelectorAll('.pcb-entry')];
function selectPart(id) {
  for (const pin of pins) pin.setAttribute('aria-pressed', String(pin.dataset.pin === id));
  for (const entry of entries) entry.open = entry.dataset.pin === id;
}
for (const pin of pins) pin.addEventListener('click', () => selectPart(pin.dataset.pin));
for (const entry of entries) {
  entry.querySelector('summary').addEventListener('click', event => {
    event.preventDefault();
    selectPart(entry.open ? '' : entry.dataset.pin);
  });
}
const filters = document.querySelector('.track-filters');
const tracks = [...document.querySelectorAll('.track')];
filters.hidden = false;
filters.addEventListener('click', event => {
  const button = event.target.closest('[data-track]');
  if (!button) return;
  for (const choice of filters.querySelectorAll('button')) choice.setAttribute('aria-pressed', String(choice === button));
  let count = 0;
  for (const track of tracks) {
    track.hidden = button.dataset.track !== 'all' && track.dataset.category !== button.dataset.track;
    if (!track.hidden) count += track.querySelectorAll('li').length;
  }
  filters.querySelector('output').value = count + ' challenges';
});

for (const link of document.querySelectorAll('[data-related]')) {
  link.addEventListener('click', () => {
    filters.querySelector('[data-track="' + link.dataset.related + '"]').click();
    document.querySelector('#challenges h2').focus({ preventScroll: true });
  });
}
