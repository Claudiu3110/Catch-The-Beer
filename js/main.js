fitStage();
async function randomizeBackgroundProps() {
  const slots = [[14, 8], [48, -7], [85, 8], [97, 43], [91, 85],
    [69, 98], [29, 98], [5, 79], [3, 39]];
  const props = [...document.querySelectorAll(".backgroundProp")];
  await Promise.all(props.map(prop => prop.decode().catch(() => {})));
  for (let i = props.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [props[i], props[j]] = [props[j], props[i]];
  }
  function arrange(remaining, placed = []) {
    if (!remaining.length) return placed;
    for (const prop of remaining) {
      if (placed.at(-1)?.src === prop.src) continue;
      if (remaining.length === 1 && placed[0]?.src === prop.src) continue;
      const result = arrange(remaining.filter(item => item !== prop), [...placed, prop]);
      if (result) return result;
    }
    return null;
  }
  (arrange(props) || props).forEach((prop, index) => {
    const [x, y] = slots[index % slots.length];
    const jitter = () => Math.random() * 4 - 2;
    const baseSize = Number(prop.dataset.baseSize) || parseFloat(prop.style.getPropertyValue("--size"));
    prop.dataset.baseSize = String(baseSize);
    prop.dataset.slot = String(index);
    prop.style.setProperty("--x", `${x + jitter()}%`);
    prop.style.setProperty("--y", `${y + jitter()}%`);
    prop.style.setProperty("--size", `${baseSize * (.7 + Math.random() * .6)}vmin`);
    prop.style.setProperty("--tilt", `${Math.random() * 120 - 60}deg`);
  });
  separateBackgroundProps();
}

function separateBackgroundProps() {
  const props = [...document.querySelectorAll(".backgroundProp")];
  for (let pass = 0; pass < 20; pass++) {
    const crowded = new Set();
    const rects = props.map(prop => prop.getBoundingClientRect());
    for (let i = 0; i < props.length; i++) {
      for (let j = i + 1; j < props.length; j++) {
        const a = rects[i], b = rects[j];
        if (a.left < b.right + 16 && a.right + 16 > b.left &&
            a.top < b.bottom + 16 && a.bottom + 16 > b.top) {
          crowded.add(props[i]);
          crowded.add(props[j]);
        }
      }
    }
    if (!crowded.size) break;
    crowded.forEach(prop => {
      const size = parseFloat(prop.style.getPropertyValue("--size"));
      prop.style.setProperty("--size", `${size * .9}vmin`);
    });
  }
}

addEventListener("resize", separateBackgroundProps);
randomizeBackgroundProps();
initializeSettings().then(restoreSessionState);
