for (const section of document.querySelectorAll(".ph-edit")) {
  const stage = section.querySelector(".ph-visual");
  const frames = stage.querySelectorAll(".ph-frame");
  const controls = section.querySelector(".ph-switch");
  const buttons = controls.querySelectorAll("button");
  const caption = section.querySelector("[aria-live]");
  const original = caption?.textContent;
  const motion = stage.querySelector(".ph-motion");
  let current = 0;

  function select(index) {
    current = (index + frames.length) % frames.length;
    frames.forEach((frame, i) => {
      frame.setAttribute("aria-hidden", i !== current);
      buttons[i].setAttribute("aria-pressed", i === current);
    });
    if (caption)
      caption.textContent = buttons[current].dataset.copy || original;
    if (motion) updateMotion();
  }
  buttons.forEach((button, index) => (button.onclick = () => select(index)));
  controls.hidden = false;
  let start;
  stage.addEventListener(
    "touchstart",
    (e) => {
      start = e.touches.length === 1 ? e.touches[0] : null;
    },
    { passive: true },
  );
  stage.addEventListener("touchend", (e) => {
    if (!start) return;
    const end = e.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (
      Math.abs(dx) > Math.max(45, Math.abs(end.clientY - start.clientY) * 1.5)
    )
      select(current - Math.sign(dx));
    start = null;
  });

  if (!motion) continue;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const sparks = stage.querySelector(".sparks");
  for (let i = 0; i < 38; i++) {
    const ember = document.createElement("i");
    ember.style.left = 42 + Math.random() * 57 + "%";
    ember.style.setProperty("--time", 3 + Math.random() * 5 + "s");
    ember.style.setProperty("--delay", -Math.random() * 8 + "s");
    ember.style.setProperty("--drift", Math.random() * 120 - 60 + "px");
    sparks.append(ember);
  }
  let visible = true;
  let paused = false;
  function updateMotion() {
    motion.hidden = current !== 0 || reduced.matches;
    stage.classList.toggle("ph-running", !motion.hidden && visible);
    stage.classList.toggle("paused", paused);
    motion.textContent = paused ? "▶" : "Ⅱ";
    motion.setAttribute(
      "aria-label",
      paused ? "Play firelight" : "Pause firelight",
    );
  }
  motion.onclick = () => {
    paused = !paused;
    updateMotion();
  };
  reduced.addEventListener("change", updateMotion);
  updateMotion();
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateMotion();
    }).observe(stage);
  }
}
