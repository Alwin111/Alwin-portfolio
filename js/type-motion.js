// Letters respond like a plucked wire, then settle back into the printed heading.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !Element.prototype.animate) return;

  const active = new Map();
  function pluck(letter, strength = 1) {
    if (reduced.matches || active.has(letter)) return;
    const lift = Math.min(14, Math.max(4, letter.offsetHeight * .14)) * strength;
    const animation = letter.animate([
      { transform: 'translateY(0)' },
      { transform: `translateY(${-lift}px) rotate(-4deg)`, offset: .19 },
      { transform: `translateY(${lift * .32}px) rotate(1.5deg)`, offset: .51 },
      { transform: `translateY(${-lift * .12}px)`, offset: .76 },
      { transform: 'translateY(0)' }
    ], { duration: 440, easing: 'ease-in-out' });
    active.set(letter, animation);
    animation.onfinish = animation.oncancel = () => active.delete(letter);
  }

  for (const heading of document.querySelectorAll('main h1, .feature h3 a')) {
    if (heading.querySelector('.resonant-letter')) continue;
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.textContent.trim() && !node.parentElement.closest('.visually-hidden,[aria-hidden="true"],svg')) nodes.push(node);
    }
    if (!nodes.length) continue;
    // Give each semantic heading or link one complete accessible name.
    if (!heading.hasAttribute('aria-label') && heading.matches('h1,a')) {
      heading.setAttribute('aria-label', heading.textContent.trim().replace(/\s+/g, ' '));
    }
    for (const node of nodes) {
      const fragment = document.createDocumentFragment();
      for (const token of node.textContent.split(/(\s+)/)) {
        if (!token.trim()) { fragment.append(token); continue; }
        const word = document.createElement('span');
        word.className = 'resonant-word';
        if (heading.hasAttribute('aria-label')) word.setAttribute('aria-hidden', 'true');
        for (const glyph of token) {
          const letter = document.createElement('span');
          letter.className = 'resonant-letter';
          letter.textContent = glyph;
          word.append(letter);
        }
        fragment.append(word);
      }
      node.replaceWith(fragment);
    }
    const respond = event => {
      const hit = event.target.closest('.resonant-letter');
      if (!hit) return;
      pluck(hit);
      if (hit.nextElementSibling) pluck(hit.nextElementSibling, .42);
    };
    heading.addEventListener('pointerover', respond);
    heading.addEventListener('focus', () => {
      const first = heading.querySelector('.resonant-letter');
      if (first) pluck(first);
    });
  }
  reduced.addEventListener('change', () => {
    if (reduced.matches) for (const animation of active.values()) animation.cancel();
  });
})();
