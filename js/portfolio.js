const hero = document.querySelector(".hero");
const editions = [
  { paint: "olive", paper: "lemon", layout: "right-axis", face: "geometric", label: "Vanguard", image: "assets/vanguard-cutout.webp", url: "projects/vanguard.html" },
  { paint: "red", paper: "cream", layout: "diagonal", face: "slab", label: "Vanguard reverse", image: "assets/vanguard-back-cutout.webp", url: "projects/vanguard.html" },
  { paint: "aqua", paper: "mist", layout: "centred", face: "geometric", label: "Vanguard", image: "assets/vanguard-cutout.webp", url: "projects/vanguard.html" }
];

function showEdition(index) {
  const edition = editions[index];
  hero.dataset.edition = String(index);
  hero.dataset.layout = edition.layout;
  hero.style.setProperty("--hero-paint", "var(--print-" + edition.paint + ")");
  hero.style.setProperty("--panel-bg", "var(--print-stock-" + edition.paper + ")");
  hero.style.setProperty("--headline-font", "var(--font-print-" + edition.face + ")");
  document.documentElement.style.setProperty("--page-plate", "var(--print-" + edition.paint + ")");
  const print = hero.querySelector(".hardware-print");
  print.href = edition.url;
  print.querySelector("img").src = edition.image;
  print.querySelector("img").alt = edition.label;
  print.querySelector("span").textContent = "■ " + edition.label + " ↗";
}
showEdition(0);
hero.querySelector(".shuffle-note").addEventListener("click", () => {
  const index = (Number(hero.dataset.edition) + 1) % editions.length;
  showEdition(index);
  hero.querySelector('[role="status"]').textContent = "Collage " + (index + 1) + " of " + editions.length;
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    hero.querySelector(".stage").animate([{ opacity: .35 }, { opacity: 1 }], { duration: 240 });
  }
});

// A short press follows the project link. A drag rearranges the print on the desk.
function arrangePrint(print) {
  let x = 0, y = 0, gesture;
  let suppressClick = false;
  print.addEventListener("dragstart", event => event.preventDefault());
  print.addEventListener("pointerdown", event => {
    if (event.button !== 0 || event.pointerType === "touch") return;
    suppressClick = false;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY,
      originX: x, originY: y, box: print.getBoundingClientRect(),
      desk: print.parentElement.getBoundingClientRect(), moved: false };
    print.setPointerCapture(event.pointerId);
  });
  print.addEventListener("pointermove", event => {
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
    if (!gesture.moved && Math.hypot(dx, dy) < 6) return;
    if (!gesture.moved) window.dispatchEvent(new CustomEvent("portfolio:interaction", { detail: { kind: "drag" } }));
    gesture.moved = true;
    const { desk, box } = gesture;
    x = gesture.originX + Math.min(desk.right - box.right, Math.max(desk.left - box.left, dx));
    y = gesture.originY + Math.min(desk.bottom - box.bottom, Math.max(desk.top - box.top, dy));
    print.style.translate = x + "px " + y + "px";
  });
  print.addEventListener("lostpointercapture", () => {
    suppressClick = Boolean(gesture?.moved);
    if (suppressClick) window.dispatchEvent(new CustomEvent("portfolio:interaction", { detail: { kind: "drop" } }));
    gesture = null;
  });
  print.addEventListener("click", event => {
    if (suppressClick && event.detail > 0) event.preventDefault();
    suppressClick = false;
  });
  function reset() { x = 0; y = 0; print.style.removeProperty("translate"); }
  hero.querySelector(".shuffle-note").addEventListener("click", reset);
  window.addEventListener("resize", reset);
}
hero.querySelectorAll(".hardware-print, .bench-print").forEach(arrangePrint);
