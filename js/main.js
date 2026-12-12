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

async function startApplication() {
  const startedAt = performance.now();
  const loadingBeerImages = [
    "assets/photos/misc/beer.png",
    "assets/photos/misc/beer2.png",
    "assets/photos/misc/beer3.png",
    "assets/photos/misc/beer4.png",
    "assets/photos/misc/beerbig.png",
  ];
  const previousBeerKey = "catch-the-beer:last-loading-beer";
  let previousBeerIndex = -1;
  try {
    const savedIndex = localStorage.getItem(previousBeerKey);
    if (savedIndex !== null && Number.isInteger(Number(savedIndex)) &&
        Number(savedIndex) >= 0 && Number(savedIndex) < loadingBeerImages.length) {
      previousBeerIndex = Number(savedIndex);
    }
  } catch (error) {
    console.warn("Could not restore the previous loading beer:", error);
  }
  const availableBeerIndices = loadingBeerImages
    .map((_, index) => index)
    .filter(index => index !== previousBeerIndex);
  const loadingBeerIndex = availableBeerIndices[
    Math.floor(Math.random() * availableBeerIndices.length)
  ];
  const loadingBeer = $("loadingBeer");
  loadingBeer.src = loadingBeerImages[loadingBeerIndex];
  try {
    localStorage.setItem(previousBeerKey, String(loadingBeerIndex));
  } catch (error) {
    console.warn("Could not save the loading beer selection:", error);
  }

  await Promise.all([
    randomizeBackgroundProps(),
    initializeSettings(),
  ]);
  const remaining = Math.max(0, 3500 - (performance.now() - startedAt));
  await new Promise(resolve => setTimeout(resolve, remaining));
  document.body.classList.remove("is-loading");
  const loadingScreen = $("loadingScreen");
  loadingScreen.classList.add("loaded");
  setTimeout(() => {
    loadingScreen.hidden = true;
    startMusic();
  }, 600);
}

startApplication();
