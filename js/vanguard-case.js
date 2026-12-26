const diagram = document.querySelector('.vg-diagram');
const readout = document.querySelector('.vg-readout');
const flip = document.querySelector('#vg-flip');
const parts = {
  antenna: ['Radio antenna', 'The antenna connects the badge to its LoRa radio link for communication with another badge.'],
  display: ['Display', 'The TFT displays the badge menus, games and radio chat interface.'],
  controls: ['Control buttons', 'The labeled buttons on this wing provide physical input for navigating the badge interface.']
};
let reverse = false;
let selected = 'display';
function updateReadout(title, description) {
  readout.querySelector('strong').textContent = title;
  readout.querySelector('p').textContent = description;
}
diagram.addEventListener('click', event => {
  const button = event.target.closest('[data-part]');
  if (!button) return;
  selected = button.dataset.part;
  for (const item of diagram.querySelectorAll('button')) item.setAttribute('aria-pressed', String(item === button));
  updateReadout(...parts[selected]);
});
flip.addEventListener('click', () => {
  reverse = !reverse;
  const image = diagram.querySelector('img');
  image.src = reverse ? '../assets/vanguard-back-cutout.webp' : '../assets/vanguard-cutout.webp';
  image.alt = reverse ? 'Reverse side of the Vanguard PCB' : 'Vanguard component side with antenna, screen and control buttons';
  for (const button of diagram.querySelectorAll('button')) button.hidden = reverse;
  flip.textContent = reverse ? 'View front ↻' : 'View reverse ↻';
  if (reverse) updateReadout('Reverse side', 'Turn the board over again to inspect the components on the front.');
  else updateReadout(...parts[selected]);
});

const stages = document.querySelectorAll('[data-stage]');
function markStage() {
  for (const stage of stages) stage.setAttribute('aria-pressed', String(stage.dataset.stage === selected));
}
diagram.addEventListener('click', markStage);
for (const stage of stages) {
  stage.addEventListener('click', () => {
    if (reverse) flip.click();
    diagram.querySelector('[data-part="' + stage.dataset.stage + '"]').click();
  });
}
markStage();
