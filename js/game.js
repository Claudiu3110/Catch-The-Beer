const $ = id => document.getElementById(id);



function cloneGirls(source) {
  return source.map(girl => {
    const photos = Array.isArray(girl.photos)
      ? [...girl.photos]
      : girl.photoNames.map(photoName => {
        const folder = (girl.folder || "").replace(/\\/g, "/").replace(/\/+$/, "");
        return folder ? `${folder}/${photoName}` : photoName;
      });
    return { photos };
  });
}

let girls = cloneGirls(GAME_SETTINGS.standardGirls);



function loadBeerImage({ path, width, height }) {
  const image = new Image();
  const beer = { renderedImage: null, renderedWidth: 0, renderedHeight: 0 };
  image.onload = () => {
    const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
    const renderedImage = document.createElement("canvas");
    renderedImage.width = Math.max(1, Math.round(image.naturalWidth * scale));
    renderedImage.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const renderedContext = renderedImage.getContext("2d");
    if (!renderedContext) {
      console.error(`Could not prepare beer image for rendering: ${path}`);
      image.onload = null;
      image.onerror = null;
      return;
    }
    renderedContext.drawImage(image, 0, 0, renderedImage.width, renderedImage.height);
    beer.renderedImage = renderedImage;
    beer.renderedWidth = renderedImage.width;
    beer.renderedHeight = renderedImage.height;
    image.onload = null;
    image.onerror = null;
  };
  image.onerror = () => {
    console.error(`Could not load beer image: ${path}`);
    image.onload = null;
    image.onerror = null;
  };
  image.src = path;
  return beer;
}

const beerImages = GAME_SETTINGS.beerImages.map(loadBeerImage);
const extraLifeBeer = loadBeerImage(GAME_SETTINGS.extraLife);

const catcherImage = new Image();
catcherImage.onerror = () => console.error(`Could not load catcher image: ${GAME_SETTINGS.catcherImagePath}`);
let renderedCatcherImage;
catcherImage.onload = () => {
  const image = document.createElement("canvas");
  image.width = GAME_SETTINGS.catcherWidth;
  image.height = GAME_SETTINGS.catcherHeight;
  const imageContext = image.getContext("2d");
  if (!imageContext) {
    console.error(`Could not prepare catcher image for rendering: ${GAME_SETTINGS.catcherImagePath}`);
    return;
  }
  imageContext.imageSmoothingQuality = "high";
  imageContext.drawImage(catcherImage, 0, 0, image.width, image.height);
  renderedCatcherImage = image;
};
if (GAME_SETTINGS.catcherImagePath) catcherImage.src = GAME_SETTINGS.catcherImagePath;



let unlockPoints = [...GAME_SETTINGS.photoUnlockPoints];

function getPhotoCount(girl) {
  if (Array.isArray(girl.photos)) return girl.photos.length;
  return Array.isArray(girl.photoNames) ? girl.photoNames.length : 0;
}

function getMaxPhotoCount(girlsList) {
  return girlsList.reduce((maximum, girl) => Math.max(maximum, getPhotoCount(girl)), 0);
}

function ensureUnlockPoints(photoCount) {
  while (unlockPoints.length < Math.max(0, photoCount - 1)) {
    const previousPoint = unlockPoints.length
      ? unlockPoints[unlockPoints.length - 1]
      : 0;
    unlockPoints.push(previousPoint + 15);
  }
}

ensureUnlockPoints(getMaxPhotoCount(GAME_SETTINGS.standardGirls));


const canvas = $("gameCanvas");
const ctx = canvas.getContext("2d");
const gameScreenElement = $("gameScreen");
const stageElement = $("stage");
const W = 1340, H = 1012;

function updateCanvasResolution() {
  const scale = Math.min(1, innerWidth / 1920 * devicePixelRatio, innerHeight / 1080 * devicePixelRatio);
  const width = Math.max(1, Math.round(W * scale));
  const height = Math.max(1, Math.round(H * scale));
  if (canvas.width === width && canvas.height === height) return;
  canvas.width = width;
  canvas.height = height;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}


let currentGirl, currentGirlIndex, unlockedCount, score, items, crate, running, lastTime, spawnTimer, livesRemaining, extraLives;
let extraLivesCollected = 0;
let extraLifeLevels = [];
let nextItems = [];
let beerSpawnOrder = [];
let beerSpawnIndex = 0;
let photoPauseUntil = 0;
let lastPointerX = null;
let gamePaused = false;
let gameFrameRequest = 0;
let gameSleepTimer;
const keys = {};

function clearGameKeys() {
  Object.keys(keys).forEach(key => { keys[key] = false; });
  lastPointerX = null;
}

function stopGameLoop() {
  if (gameFrameRequest) cancelAnimationFrame(gameFrameRequest);
  gameFrameRequest = 0;
  clearTimeout(gameSleepTimer);
  gameSleepTimer = undefined;
}

function scheduleGameLoop() {
  if (document.hidden || !running || gamePaused || !gameScreenElement.classList.contains("active") || stageElement.hidden ||
      gameFrameRequest || gameSleepTimer) {
    return;
  }
  const photoPauseRemaining = photoPauseUntil - performance.now();
  if (photoPauseRemaining > 0) {
    gameSleepTimer = setTimeout(() => {
      gameSleepTimer = undefined;
      lastTime = performance.now();
      scheduleGameLoop();
    }, photoPauseRemaining);
    return;
  }
  gameFrameRequest = requestAnimationFrame(now => {
    gameFrameRequest = 0;
    gameLoop(now);
  });
}

function wakeGameLoop() {
  stopGameLoop();
  scheduleGameLoop();
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    stopGameLoop();
    clearGameKeys();
    return;
  }
  if (running && !gamePaused && gameScreenElement.classList.contains("active")) {
    lastTime = performance.now();
    scheduleGameLoop();
  }
});

function startGame(girlIndex) {
  stopGameLoop();
  resetPauseMenu();
  currentGirlIndex = girlIndex;
  currentGirl = girls[girlIndex];
  ensureUnlockPoints(currentGirl.photos.length);
  unlockedCount = 1;
  score = 0;
  livesRemaining = GAME_SETTINGS.lives.count;
  extraLives = 0;
  extraLivesCollected = 0;
  extraLifeLevels = [];
  items = [];
  nextItems.length = 0;
  crate = {
    x: W / 2 - GAME_SETTINGS.catcherWidth / 2,
    w: GAME_SETTINGS.catcherWidth,
    h: GAME_SETTINGS.catcherHeight,
  };
  lastPointerX = null;
  spawnTimer = 0;
  photoPauseUntil = 0;
  running = true;
  lastTime = performance.now();

  $("score").textContent = "0";
  updateGameProgress();
  $("lives").hidden = !livesEnabled;
  $("livesGroup").hidden = !livesEnabled;
  updateLivesDisplay();
  showScreen("gameScreen");
  updateSidePanel(0);
  scheduleGameLoop();
}


function handleMissedBottle() {
  if (!livesEnabled) return;

  livesRemaining--;
  if (extraLives > 0) extraLives--;
  updateLivesDisplay();
  if (livesRemaining <= 0) {
    showGameOverScreen();
  }
}

function updateLivesDisplay() {
  const lives = $("lives");
  lives.replaceChildren();
  lives.setAttribute(
    "aria-label",
    t("livesRemaining", livesRemaining)
  );
  for (let life = 0; life < livesRemaining; life++) {
    const bottle = document.createElement("img");
    bottle.className = "life-bottle";
    bottle.src = life < livesRemaining - extraLives
      ? GAME_SETTINGS.lifeBottleImagePath
      : GAME_SETTINGS.extraLife.path;
    bottle.alt = "";
    bottle.setAttribute("aria-hidden", "true");
    lives.appendChild(bottle);
  }
}

function updateGameProgress() {
  const maximumScore = unlockPoints[Math.max(0, currentGirl.photos.length - 2)] || 0;
  const thresholds = unlockPoints.slice(0, Math.max(0, currentGirl.photos.length - 1));
  const markerSignature = `${maximumScore}:${thresholds.join(",")}`;
  const markers = $("gameProgressMarkers");
  if (markers.dataset.thresholds !== markerSignature) {
    const fragment = document.createDocumentFragment();
    thresholds.forEach(threshold => {
      const marker = document.createElement("span");
      marker.style.left = `${maximumScore > 0 ? threshold / maximumScore * 100 : 0}%`;
      fragment.appendChild(marker);
    });
    markers.replaceChildren(fragment);
    markers.dataset.thresholds = markerSignature;
  }
  const progress = maximumScore > 0
    ? Math.max(0, Math.min(1, score / maximumScore))
    : 1;
  $("gameProgressTrack").setAttribute("aria-valuemax", String(maximumScore));
  $("gameProgressTrack").setAttribute("aria-valuenow", String(Math.min(score, maximumScore)));
  $("gameProgressTrack").setAttribute("aria-valuetext", `${Math.round(progress * 100)}%`);
  $("gameProgressFill").style.width = `${progress * 100}%`;
}

function collectExtraLife() {
  if (!livesEnabled || extraLivesCollected >= GAME_SETTINGS.extraLife.maxPerGame ||
      extraLifeLevels.includes(unlockedCount)) {
    return false;
  }
  livesRemaining++;
  extraLives++;
  extraLivesCollected++;
  extraLifeLevels.push(unlockedCount);
  updateLivesDisplay();
  return true;
}

function getExtraLifeSpawnChance() {
  if (!livesEnabled || extraLivesCollected >= GAME_SETTINGS.extraLife.maxPerGame ||
      items.some(item => item.isExtraLife)) {
    return 0;
  }
  if (extraLivesCollected === 0) return GAME_SETTINGS.extraLife.firstChance;
  return extraLifeLevels.includes(unlockedCount)
    ? 0
    : GAME_SETTINGS.extraLife.secondChance;
}

function getLevelSpeedMultiplier() {
  return 1 + (unlockedCount - 1) * GAME_SETTINGS.speedIncreasePerPhoto;
}

function spawnItem() {
  const levelSpeedMultiplier = getLevelSpeedMultiplier();
  const extraLifeChance = getExtraLifeSpawnChance();
  const isExtraLife = extraLifeChance > 0 && Math.random() < extraLifeChance;
  items.push({
    x: 30 + Math.random() * (W - 90),
    y: -80,
    beer: isExtraLife ? extraLifeBeer : getNextBeerImage(),
    isExtraLife,
    speed: (GAME_SETTINGS.beerSpeedMinimum +
      Math.random() * GAME_SETTINGS.beerSpeedRandomRange +
      score * GAME_SETTINGS.beerSpeedPerPoint) * levelSpeedMultiplier,
  });
}

function getSpawnDelay() {
  const levelSpeedMultiplier = getLevelSpeedMultiplier();
  const averageSpeed = (
    GAME_SETTINGS.beerSpeedMinimum +
    GAME_SETTINGS.beerSpeedRandomRange / 2 +
    score * GAME_SETTINGS.beerSpeedPerPoint
  ) * levelSpeedMultiplier;
  const crateTop = H - GAME_SETTINGS.catcherHeight - 10;
  const fallingDistance = crateTop + 40 + 80;
  return Math.max(
    GAME_SETTINGS.minimumSpawnDelay,
    fallingDistance / averageSpeed / GAME_SETTINGS.targetFallingBottles
  );
}

function getNextBeerImage() {
  if (beerSpawnIndex >= beerSpawnOrder.length) {
    beerSpawnOrder = beerImages.map((_, index) => index);
    for (let index = beerSpawnOrder.length - 1; index > 0; index--) {
      const otherIndex = Math.floor(Math.random() * (index + 1));
      [beerSpawnOrder[index], beerSpawnOrder[otherIndex]] = [beerSpawnOrder[otherIndex], beerSpawnOrder[index]];
    }
    beerSpawnIndex = 0;
  }
  return beerImages[beerSpawnOrder[beerSpawnIndex++]];
}


function drawFallingItem(item) {
  if (!item.beer.renderedImage) return;
  ctx.drawImage(
    item.beer.renderedImage,
    item.x + 26 - item.beer.renderedWidth / 2,
    item.y + 59 - item.beer.renderedHeight / 2
  );
}

function drawCrate() {
  const y = H - crate.h - 10;
  if (renderedCatcherImage) ctx.drawImage(renderedCatcherImage, crate.x, y);
}


function gameLoop(now) {
  if (!running) return;
  if (gamePaused || !gameScreenElement.classList.contains("active") || stageElement.hidden) {
    if (photoPauseUntil > lastTime) photoPauseUntil += now - lastTime;
    lastTime = now;
    scheduleGameLoop();
    return;
  }
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  const leftPressed = keys.ArrowLeft || keys.KeyA;
  const rightPressed = keys.ArrowRight || keys.KeyD;
  if (leftPressed) crate.x -= GAME_SETTINGS.crateSpeed * dt;
  if (rightPressed) crate.x += GAME_SETTINGS.crateSpeed * dt;
  crate.x = Math.max(0, Math.min(W - crate.w, crate.x));

  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    spawnItem();
    spawnTimer = getSpawnDelay();
  }

  const crateTop = H - crate.h - 10;
  const currentItems = items;
  nextItems.length = 0;
  for (let index = 0; index < currentItems.length; index++) {
    const item = currentItems[index];
    if (!running) continue;
    if (photoPauseUntil > now) {
      nextItems.push(item);
      continue;
    }
    item.y += item.speed * dt;

    const caught = item.y + 110 >= crateTop && item.y < crateTop + 40 &&
                   item.x + 50 > crate.x && item.x < crate.x + crate.w;
    if (caught) {
      if (item.isExtraLife) collectExtraLife();
      addScore(GAME_SETTINGS.bottlePoints);
      continue;
    }
    if (item.y >= crateTop + 40) {
      handleMissedBottle();
      continue;
    }
    nextItems.push(item);
  }
  items = nextItems;
  nextItems = currentItems;
  if (!running) return;

  ctx.clearRect(0, 0, W, H);
  for (let index = 0; index < items.length; index++) {
    drawFallingItem(items[index]);
  }
  drawCrate();

  scheduleGameLoop();
}


function addScore(points) {
  score += points;
  $("score").textContent = `${score}`;
  updateGameProgress();

  const target = unlockPoints[unlockedCount - 1];
  if (target !== undefined && score >= target) {
    const previousSpeedMultiplier = getLevelSpeedMultiplier();
    unlockedCount++;
    const newSpeedMultiplier = getLevelSpeedMultiplier();
    items.forEach(item => {
      item.speed *= newSpeedMultiplier / previousSpeedMultiplier;
    });
    if (unlockedCount >= currentGirl.photos.length) {
      showCompletionScreen();
      return;
    }
    updateSidePanel(unlockedCount - 1);     
    photoPauseUntil = performance.now() + Math.max(0, GAME_SETTINGS.photoChangePauseSeconds) * 1000;
    clearGameKeys();
  }
}

addEventListener("keydown", e => {
  if (!gamePaused && e.code !== actionKeys.pause && e.code !== actionKeys.hidePhotos &&
      gameScreenElement.classList.contains("active") && !stageElement.hidden &&
      performance.now() >= photoPauseUntil) keys[e.code] = true;
});
addEventListener("keyup", e => { keys[e.code] = false; });

function moveCrateToPointer(e) {
  if (!running || gamePaused || !gameScreenElement.classList.contains("active") ||
      performance.now() < photoPauseUntil) {
    lastPointerX = null;
    return;
  }
  const rect = canvas.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const pointerX = (clientX - rect.left) * (W / rect.width);
  if (e.type === "touchstart" || lastPointerX === null) {
    crate.x = pointerX - crate.w / 2;
  } else {
    crate.x += (pointerX - lastPointerX) * controlSensitivity;
  }
  lastPointerX = pointerX;
  crate.x = Math.max(0, Math.min(W - crate.w, crate.x));
}
canvas.addEventListener("mousemove", moveCrateToPointer);
canvas.addEventListener("mouseleave", () => { lastPointerX = null; });
canvas.addEventListener("touchstart", moveCrateToPointer);
canvas.addEventListener("touchmove", e => { e.preventDefault(); moveCrateToPointer(e); }, { passive: false });
canvas.addEventListener("touchend", () => { lastPointerX = null; });

