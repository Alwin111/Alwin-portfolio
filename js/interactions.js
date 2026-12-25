(() => {
  const root = new URL('../', document.currentScript.src);
  const pages = [
    ['Home', 'index.html', 'Portfolio overview'],
    ['Projects', 'projects.html', 'Hardware, firmware and wireless systems'],
    ['Achievements', 'achievements.html', 'Awards and events'],
    ['About', 'about.html', 'Background and experience'],
    ['Contact', 'contact.html', 'Email and social profiles'],
    ['Vanguard', 'projects/vanguard.html', 'Portable hardware security badge'],
    ['D4RK NULL', 'projects/d4rk-null.html', 'Adaptive PI controller'],
    ['Signal lab', 'index.html#signal-lab', 'Explore a PCB and simulate a satellite pass'],
    ['Talks & events', 'index.html#talks', 'Conferences and workshops'],
    ['CompatrIoT', 'projects/compatriot.html', 'Cyber-physical security range'],
    ['BLE Asset Tracking System', 'projects.html#ble-asset-tracking', 'Hospital equipment and BLE receivers'],
    ['PeerDrop', 'projects/peerdrop.html', 'Offline peer-to-peer transfer over Bluetooth Low Energy'],
    ['AutoFuzzer', 'https://github.com/Alwin111/AutoFuzzer', 'Embedded test platform']
  ];
  const navigation = document.querySelector('.site-header nav ul');
  if (!navigation) return;
  const item = document.createElement('li');
  item.innerHTML = '<button type="button" class="finder-trigger" aria-haspopup="dialog">Find <kbd>/</kbd></button>';
  navigation.append(item);
  const trigger = item.firstElementChild;
  const dialog = document.createElement('dialog');
  dialog.className = 'project-finder';
  dialog.setAttribute('aria-labelledby', 'finder-heading');
  dialog.innerHTML = `<div class="finder-top"><h2 id="finder-heading">Find in portfolio</h2><button type="button" aria-label="Close finder">×</button></div>
    <input type="search" aria-label="Search pages and projects" placeholder="Search pages and projects…" autocomplete="off">
    <ul class="finder-results" aria-label="Search results"></ul>
    <p class="finder-hint">↑ ↓ to move · Enter to open · Esc to close</p>`;
  document.body.append(dialog);
  const input = dialog.querySelector('input');
  const list = dialog.querySelector('ul');
  const signal = kind => document.dispatchEvent(new CustomEvent('portfolio:interaction', {bubbles:true, detail:{kind}}));
  function render() {
    list.replaceChildren();
    const query = input.value.trim().toLowerCase();
    for (const [name, path, description] of pages) {
      if (!(name + ' ' + description).toLowerCase().includes(query)) continue;
      const row = document.createElement('li');
      const link = document.createElement('a');
      link.href = new URL(path, root);
      const desc = document.createElement('small');
      desc.textContent = description;
      link.append(name, desc);
      row.append(link);
      list.append(row);
    }
    if (!list.children.length) list.textContent = 'No matching pages or projects.';
  }
  function open() {
    if (dialog.open) return;
    input.value = '';
    render();
    dialog.showModal();
    input.focus();
    signal('open');
  }
  trigger.addEventListener('click', open);
  input.addEventListener('input', render);
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {
    if (e.target === dialog) {
      const box = dialog.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
    }
    if (e.target.closest('a')) dialog.close();
  });
  dialog.addEventListener('keydown', e => {
    const links = [...list.querySelectorAll('a')];
    if (!links.length) return;
    if (e.key === 'Enter' && e.target === input) {
      e.preventDefault();
      links[0].click();
    }
    if (['ArrowDown','ArrowUp'].includes(e.key)) {
      e.preventDefault();
      const index = links.indexOf(document.activeElement);
      const step = e.key === 'ArrowDown' ? 1 : -1;
      links[(index < 0 ? (step > 0 ? 0 : links.length - 1) : (index + step + links.length) % links.length)].focus();
    }
  });
  document.addEventListener('keydown', e => {
    if (dialog.open || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.repeat) return;
    if (e.target.closest('input,textarea,select,[contenteditable],dialog')) return;
    if (e.key === '/') { e.preventDefault(); open(); }
    if (/^[1-5]$/.test(e.key)) location.assign(new URL(pages[Number(e.key)-1][1],root));
  });
  const features = [...document.querySelectorAll('article.feature')];
  if (features.length > 1) {
    features.forEach((feature, index) => {
      const controls = document.createElement('div');
      controls.className = 'case-switcher';
      controls.setAttribute('role', 'group');
      controls.setAttribute('aria-label', 'Browse selected work');
      for (const [direction, glyph, label] of [[-1, '←', 'Previous'], [1, '→', 'Next']]) {
        const target = features[(index + direction + features.length) % features.length];
        const heading = target.querySelector('h3 a');
        if (!heading) continue;
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = glyph;
        button.setAttribute('aria-label', label + ' project: ' + heading.textContent.trim());
        button.addEventListener('click', () => {
          target.scrollIntoView({
            block: 'center',
            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
          });
          heading.focus({preventScroll:true});
          signal('step');
        });
        controls.append(button);
      }
      feature.querySelector('.text')?.append(controls);
    });
  }
  const email = document.querySelector('.site-footer a[href^="mailto:"]');
  if (email && navigator.clipboard?.writeText) {
    const copy = document.createElement('button');
    copy.className = 'email-copy';
    copy.type = 'button';
    copy.textContent = 'Copy email';
    copy.setAttribute('aria-live','polite');
    email.after(copy);
    let reset;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(email.href.slice(7));
        copy.textContent = 'Copied';
        signal('copy');
      } catch { copy.textContent = 'Select email to copy'; }
      clearTimeout(reset);
      reset = setTimeout(() => { copy.textContent = 'Copy email'; }, 2000);
    });
  }
})();
