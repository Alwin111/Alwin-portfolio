(() => {
  const lab = document.querySelector(".signal-lab");
  const parts = {
    mcu: ["Microcontroller", "The controller runs the firmware that reads inputs and coordinates the board’s peripherals."],
    display: ["Display", "The screen shows the board’s interface directly on the device, so you can follow a challenge at the bench."],
    headers: ["Board headers", "These labeled pins expose connections on the board. They provide a physical place to connect a probe or a jumper."]
  };
  for (const button of lab.querySelectorAll("[data-part]")) {
    button.addEventListener("click", () => {
      for (const peer of lab.querySelectorAll("[data-part]")) peer.setAttribute("aria-pressed", String(peer === button));
      const [name, description] = parts[button.dataset.part];
      lab.querySelector("#part-name").textContent = name;
      lab.querySelector("#part-description").textContent = description;
    });
  }

  const canvas = lab.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const slider = lab.querySelector("#pass-position");
  const play = lab.querySelector("#pass-play");
  const link = lab.querySelector("#link-status");
  let frame = 0;
  function line(x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  function circle(x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
  }
  function spacecraft(x, y, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + .22);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#d9dec5";
    line(-43, 0, 43, 0);
    for (const left of [-53, 18]) {
      ctx.fillStyle = "#426f81";
      ctx.fillRect(left, -10, 35, 20);
      ctx.strokeRect(left, -10, 35, 20);
      ctx.lineWidth = 1;
      line(left, 0, left+35, 0);
      for (const offset of [9,18,27]) line(left+offset, -10, left+offset, 10);
    }
    ctx.fillStyle = "#eed079";
    ctx.fillRect(-12,-14,24,28);
    ctx.strokeRect(-12,-14,24,28);
    ctx.restore();
  }
  function draw(progress) {
    const centerX = 420, centerY = 600, earthRadius = 321, orbitRadius = 463;
    const angle = (progress / 100 - .5) * 2;
    const x = centerX + Math.sin(angle) * orbitRadius;
    const y = centerY - Math.cos(angle) * orbitRadius;
    const stationY = centerY - earthRadius;
    const visible = y <= stationY;
    slider.value = String(Math.round(progress));
    lab.querySelector("#pass-value").value = slider.value + "%";
    link.value = visible ? "Above horizon" : "Below horizon";
    if (!ctx) return;
    ctx.fillStyle = "#162924";
    ctx.fillRect(0,0,840,450);
    ctx.fillStyle = "#829486";
    for (let i=0; i<86; i++) ctx.fillRect((i*197 + 31)%839, (i*i*11 + 21)%440, 1.8, 1.8);
    ctx.strokeStyle = "#a1aa8a";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6,7]);
    circle(centerX, centerY, orbitRadius);
    ctx.stroke();
    line(16,stationY,824,stationY);
    ctx.setLineDash([]);
    circle(centerX,centerY,earthRadius);
    ctx.fillStyle = "#34564a";
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = "#527362";
    for (const radius of [75,175,255]) {
      ctx.beginPath();ctx.ellipse(centerX,centerY,radius,earthRadius,0,0,Math.PI*2);ctx.stroke();
    }
    for (const latitude of [325,382,448]) {
      ctx.beginPath();ctx.ellipse(centerX,latitude,earthRadius,35,0,0,Math.PI);ctx.stroke();
    }
    ctx.restore();
    circle(centerX,centerY,earthRadius);
    ctx.strokeStyle = "#9fae85";ctx.stroke();
    if (visible) {
      ctx.strokeStyle = "#d9f483";ctx.lineWidth = 2.5;
      line(centerX,stationY,x,y);
    }
    ctx.fillStyle = "#dbf48a";
    circle(centerX,stationY,6);ctx.fill();
    spacecraft(x,y,angle);
    ctx.fillStyle = "#f0efd9";ctx.font = "600 16px monospace";
    ctx.fillText("GROUND STATION",centerX+14,stationY+25);
    ctx.font = "14px monospace";ctx.fillStyle = "#b6c8ac";ctx.fillText("LOCAL HORIZON",20,stationY-9);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    play.textContent = "Play pass";
  }
  play.addEventListener("click", () => {
    if (frame) { stop(); return; }
    const initial = Number(slider.value) >= 100 ? 0 : Number(slider.value);
    const start = performance.now();
    play.textContent = "Pause pass";
    function advance(now) {
      const progress = Math.min(100, initial + (now-start)/100);
      draw(progress);
      if (progress >= 100) stop();
      else frame = requestAnimationFrame(advance);
    }
    frame = requestAnimationFrame(advance);
  });
  slider.addEventListener("input", () => { stop(); draw(Number(slider.value)); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  draw(Number(slider.value));
})();
