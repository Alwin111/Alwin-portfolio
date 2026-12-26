(() => {
  const slider = document.querySelector('#load-step');
  const canvas = document.querySelector('.control-scope canvas');
  const ctx = canvas.getContext('2d');
  let reference = null;
  function draw() {
    const load = Number(slider.value)/100;
    const width = Math.max(260, canvas.clientWidth);
    const height = Math.round(width*.48);
    const scale = devicePixelRatio || 1;
    canvas.width = Math.round(width*scale);
    canvas.height = Math.round(height*scale);
    ctx.scale(scale,scale);
    const x = time => 42 + time/10*(width-50);
    const y = output => 12 + (1.03-output)/.43*(height-40);
    function simulate(load) {
      let output = 1, correction = 0, lowest = 1;
      const trace = new Path2D();
      // Integral bias starts at equilibrium. A sustained load subtracts from plant input.
      for(let step=0;step<=1000;step++) {
        const time = step*.01;
        if(step===0) trace.moveTo(x(time),y(output)); else trace.lineTo(x(time),y(output));
        lowest = Math.min(lowest,output);
        const error = 1-output;
        const gainFactor = 1 + Math.min(.65,Math.abs(error)*3);
        correction += .01*1.7*gainFactor*error;
        const drive = 1 + 1.6*gainFactor*error + correction;
        output += .01*(drive-output-(time>=2 ? load : 0));
      }
      return { trace, lowest, output };
    }
    const {trace, lowest, output} = simulate(load);
    ctx.font='11px monospace';ctx.fillStyle='#d9e7d4';
    for(const tick of [1,.9,.8,.7]){
      ctx.strokeStyle=tick===1?'#f3cd81':'#43594e';
      ctx.beginPath();ctx.moveTo(x(0),y(tick));ctx.lineTo(x(10),y(tick));ctx.stroke();
      ctx.fillText(Math.round(tick*100)+'%',2,y(tick)+4);
    }
    ctx.strokeStyle='#b4c8b4';ctx.setLineDash([3,4]);
    ctx.beginPath();ctx.moveTo(x(2),12);ctx.lineTo(x(2),height-24);ctx.stroke();ctx.setLineDash([]);
    ctx.fillText('2 s',x(2)-9,height-6);ctx.fillText('10 s',x(10)-28,height-6);
    ctx.strokeStyle='#ade79b';ctx.lineWidth=2.5;ctx.stroke(trace);
    if (reference !== null) {
      const saved = simulate(reference / 100);
      ctx.strokeStyle = '#ffd387';
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 2;
      ctx.stroke(saved.trace);
      ctx.setLineDash([]);
      document.querySelector('#comparison').textContent = 'A · Dashed: ' + reference + '% load, minimum ' + (saved.lowest * 100).toFixed(1) + '%. B · Solid: ' + slider.value + '% load.';
    }
    document.querySelector('#load-value').value=slider.value+'%';
    document.querySelector('#trace-description').textContent='Minimum output '+(lowest*100).toFixed(1)+'% · Final output '+(output*100).toFixed(1)+'% of target.';
  }
  const comparison = document.querySelector('#comparison');
  const instructions = comparison.textContent;
  const clear = document.querySelector('#clear-trace');
  document.querySelector('#save-trace').addEventListener('click', () => {
    reference = Number(slider.value);
    clear.hidden = false;
    draw();
  });
  clear.addEventListener('click', () => {
    reference = null;
    clear.hidden = true;
    comparison.textContent = instructions;
    draw();
  });
  slider.addEventListener('input',draw);
  window.addEventListener('resize',draw);
  draw();
})();
