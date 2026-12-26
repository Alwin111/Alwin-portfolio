(() => {
  const field = document.querySelector('#airspace');
  const units = [...field.querySelectorAll('.peer-device')];
  const path = field.querySelector('.peer-path');
  const packet = field.querySelector('.peer-packet');
  const phase = document.querySelector('#phase');
  const hint = document.querySelector('#bench-hint');
  const input = document.querySelector('#payload');
  const send = document.querySelector('#send-payload');
  const inboxes = ['#alwin-inbox', '#spartan-inbox'].map(selector => document.querySelector(selector));
  const names = ['Alwin', 'Spartan'];
  const cards = ['Alwin · Electronics researcher · PCB design and radio links', 'Spartan · Ground station · Satellite telemetry'];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const positions = [{ x: .16, y: .70 }, { x: .84, y: .30 }];
  let ready = false;
  let exchanged = false;
  let deliveredMessage = false;
  let transfer = null;
  let frame = 0;
  let drag = null;

  function point(i) {
    return { x: positions[i].x * field.clientWidth, y: positions[i].y * field.clientHeight };
  }
  function status(label, description) {
    if (phase.textContent !== label) {
      phase.textContent = label;
      const log = document.querySelector('#exchange-log');
      const entry = document.createElement('li');
      entry.textContent = label === 'Peer discovered' ? 'Alwin ↔ Spartan · peers discovered' : label;
      log.append(entry);
      if (log.children.length > 4) log.firstElementChild.remove();
    }
    if (hint.textContent !== description) hint.textContent = description;
  }
  function update() {
    const a = point(0), b = point(1);
    const dx = b.x - a.x, dy = b.y - a.y;
    const distance = Math.hypot(dx, dy);
    // Relative thresholds keep the simulated bench usable on a phone or a wide screen.
    const span = Math.min(field.clientWidth, field.clientHeight * 1.9);
    const closeRange = Math.max(span * .29, units[0].offsetWidth + 18);
    ready = distance <= closeRange;
    const discovered = distance <= Math.max(span * .58, closeRange + 18);
    units.forEach((unit, i) => {
      const screen = unit.querySelector('small');
      const label = discovered ? names[1-i] : 'Scanning';
      if (screen.textContent !== label) screen.textContent = label;
      unit.style.left = positions[i].x * 100 + '%';
      unit.style.top = positions[i].y * 100 + '%';
    });
    Object.assign(path.style, { left:a.x+'px', top:a.y+'px', width:distance+'px',
      transform:'rotate('+Math.atan2(dy, dx)+'rad)', opacity:discovered?'1':'.18' });
    if (!ready) {
      exchanged = false;
      deliveredMessage = false;
      if (transfer) {
        cancelAnimationFrame(frame);
        transfer = null;
        packet.style.opacity = '0';
      }
    }
    if (transfer) status('Transferring', transfer.cards ? 'Alwin and Spartan are exchanging contact cards.' : 'Alwin is sending a message to Spartan.');
    else if (ready && exchanged) status(deliveredMessage ? 'Message delivered' : 'Cards exchanged', 'Both peers received a card. You can send an additional message to Spartan.');
    else if (discovered) status('Peer discovered', 'Alwin detected Spartan. Bring the devices closer to exchange their contact cards.');
    else status('Scanning', 'Bring Alwin and Spartan closer to discover each other.');
    send.disabled = !ready || !exchanged || Boolean(transfer) || !input.value.trim();
    if (ready && !exchanged && !transfer) begin(true);
  }
  function begin(isCards = false) {
    if (!ready || transfer || (!isCards && (!exchanged || !input.value.trim()))) return;
    transfer = { cards:isCards, text:input.value.trim(), start:performance.now() };
    update();
    function advance(now) {
      if (!transfer) return;
      const progress = Math.min(1, (now-transfer.start)/(isCards ? 1250 : 750));
      const position = isCards ? 1-Math.abs(2*progress-1) : progress;
      const a = point(0), b = point(1);
      packet.style.opacity = reducedMotion.matches ? '0' : '1';
      packet.style.left = a.x+(b.x-a.x)*position+'px';
      packet.style.top = a.y+(b.y-a.y)*position+'px';
      if (progress < 1) frame=requestAnimationFrame(advance);
      else {
        if (isCards) {
          inboxes[0].textContent = cards[1];
          inboxes[1].textContent = cards[0];
          exchanged = true;
        } else {
          inboxes[1].textContent = cards[0] + ' · Message: ' + transfer.text;
          deliveredMessage = true;
        }
        transfer = null;
        packet.style.opacity = '0';
        update();
      }
    }
    frame=requestAnimationFrame(advance);
  }
  function move(i, x, y) {
    const halfWidth = units[i].offsetWidth/2 + 4;
    const halfHeight = units[i].offsetHeight/2 + 4;
    x = Math.max(halfWidth, Math.min(field.clientWidth-halfWidth, x));
    y = Math.max(halfHeight, Math.min(field.clientHeight-halfHeight, y));
    const peer = point(1-i);
    // Keep the two screens separately reachable, even when a user drops one on the other.
    if (Math.abs(x-peer.x) < halfWidth*1.6 && Math.abs(y-peer.y) < halfHeight*1.5) {
      const edges = [[peer.x-halfWidth*1.6, y], [peer.x+halfWidth*1.6, y],
        [x, peer.y-halfHeight*1.5], [x, peer.y+halfHeight*1.5]];
      const allowed = edges.filter(([px, py]) =>
        px >= halfWidth && px <= field.clientWidth-halfWidth &&
        py >= halfHeight && py <= field.clientHeight-halfHeight);
      if (!allowed.length) return;
      allowed.sort((a,b) => Math.hypot(a[0]-x,a[1]-y) - Math.hypot(b[0]-x,b[1]-y));
      [x,y] = allowed[0];
    }
    positions[i] = { x:x/field.clientWidth, y:y/field.clientHeight };
    update();
  }
  units.forEach((unit,i) => {
    unit.addEventListener('pointerdown', event => {
      if (event.button!==0 || drag) return;
      const box=unit.getBoundingClientRect();
      drag={id:event.pointerId,dx:event.clientX-box.left-box.width/2,dy:event.clientY-box.top-box.height/2};
      unit.setPointerCapture(event.pointerId);
    });
    unit.addEventListener('pointermove', event => {
      if (drag?.id!==event.pointerId || !unit.hasPointerCapture(event.pointerId)) return;
      const box=field.getBoundingClientRect();
      move(i,event.clientX-box.left-drag.dx,event.clientY-box.top-drag.dy);
    });
    unit.addEventListener('lostpointercapture',event=>{ if(drag?.id===event.pointerId) drag=null; });
    unit.addEventListener('keydown',event=>{
      const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
      const step=arrows[event.key];
      if (!step) return;
      event.preventDefault();
      const p=point(i);
      move(i,p.x+step[0]*10,p.y+step[1]*10);
    });
  });
  input.addEventListener('input', update);
  input.addEventListener('keydown',event=>{ if (event.key==='Enter') begin(); });
  send.addEventListener('click',() => begin());
  document.querySelector('#reset-bench').addEventListener('click',()=>{
    cancelAnimationFrame(frame);
    document.querySelector('#exchange-log').replaceChildren();
    phase.textContent='';
    transfer=null; exchanged=false; deliveredMessage=false;
    positions[0]={x:.16,y:.70}; positions[1]={x:.84,y:.30};
    input.value=input.defaultValue;
    for (const inbox of inboxes) inbox.textContent='Waiting for a contact card.';
    packet.style.opacity='0';
    update();
  });
  new ResizeObserver(update).observe(field);
  update();
})();
