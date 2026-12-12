const GAME_SETTINGS = {

  standardGirls: [
    {
      folder: "assets/photos/girls/ec",
      photoNames: ["1.png", "2.png", "3.png", "4.png", "5.png", "6.png"],
    },
    {
      folder: "assets/photos/girls/lg",
      photoNames: ["1.png", "2.png", "3.png", "4.png", "5.png", "6.png"],
    },
    {
      folder: "assets/photos/girls/na",
      photoNames: ["1.png", "2.png", "3.png", "4.png", "5.png", "6.png"],
    },
    {
      folder: "assets/photos/girls/ms",
      photoNames: ["1.png", "2.png", "3.png", "4.png", "5.png", "6.png"],
    },
    {
      folder: "assets/photos/girls/lc",
      photoNames: ["1.png", "2.png", "3.png", "4.png", "5.png", "6.png"],
    },
    {
      folder: "assets/photos/girls/fm",
      photoNames: ["1.png", "2.png", "3.png", "4.png", "5.png", "6.png"],
    },
    {
      folder: "assets/photos/girls/lr",
      photoNames: ["1.png", "2.png", "3.png", "4.png", "5.png", "6.png"],
    },
    {
      folder: "assets/photos/girls/sb",
      photoNames: ["1.png", "2.png", "3.png", "4.png", "5.png", "6.png"],
    },
    {
      folder: "assets/photos/girls/af",
      photoNames: ["1.png", "2.png", "3.png", "4.png", "5.png", "6.png"],
    },
    {
      folder: "assets/photos/girls/nk",
      photoNames: ["1.png", "2.png", "3.png", "4.png", "5.png", "6.png"],
    },
    {
      folder: "assets/photos/girls/sd",
      photoNames: ["1.png", "2.png", "3.png", "4.png", "5.png", "6.png"],
    },
        {
      folder: "assets/photos/girls/er",
      photoNames: ["1.png", "2.png", "3.png", "4.png", "5.png", "6.png"],
    },
      {
      folder: "assets/photos/girls/ad",
      photoNames: ["1.png", "2.png", "3.png", "4.png", "5.png", "6.png"],
    },
      {
      folder: "assets/photos/girls/mm",
      photoNames: ["1.png", "2.png", "3.png", "4.png", "5.png", "6.png"],
    },
      {
      folder: "assets/photos/girls/rr",
      photoNames: ["1.png", "2.png", "3.png", "4.png", "5.png", "6.png"],
    },
      {
      folder: "assets/photos/girls/md",
      photoNames: ["1.png", "2.png", "3.png", "4.png", "5.png", "6.png"],
      
    },
     {
      folder: "assets/photos/girls/pg",
      photoNames: ["1.png", "2.png", "3.png", "4.png", "5.png", "6.png"],
    },
     {
      folder: "assets/photos/girls/al",
      photoNames: ["1.png", "2.png", "3.png", "4.png", "5.png", "6.png"],
    },
    
    

  ],

  menuTagline: {
    fontSize: 50,
    angle: 45,
    top: 180,
    left: 1590,
    width: 330,
  },

  catcherImagePath: "assets/photos/misc/catcher.png",
  lifeBottleImagePath: "assets/photos/misc/beer-red.png",
  catcherWidth: 210,
  catcherHeight: 164,
  crateSpeed: 900,
  beerSpeedMinimum: 200,
  beerSpeedRandomRange: 80,
  beerSpeedPerPoint: 3,
  speedIncreasePerPhoto: 0.2,

  photoChangePauseSeconds: 2,
  targetFallingBottles: 4,
  minimumSpawnDelay: 0.05,

  lives: {
    enabled: true,
    count: 3,
  },


  beerImages: [
    { path: "assets/photos/misc/beer.png", width: 250, height: 450 },
    { path: "assets/photos/misc/beer2.png", width: 100, height: 150 },
    { path: "assets/photos/misc/beer3.png", width: 80, height: 150 },
    { path: "assets/photos/misc/beer4.png", width: 100, height: 150 },
    { path: "assets/photos/misc/beerbig.png", width: 100, height: 150 },
  ],

  photoUnlockPoints: [25, 50, 85, 120, 180, 250],
  bottlePoints: 1,


  mainMusic: {
    id: "ochiitai",
    name: "Ochii Tai",
    src: "assets/music/ochiitai.mp3",
  },

  additionalMusic: [
    { id: "inimamaiars", name: "La inima m-ai ars", src: "assets/music/inimamaiars.mp3" },
    { id: "parroscat", name: "Fata cu par roscat", src: "assets/music/parroscat.mp3" },
    { id: "dragostedintei", name: "Dragoste de intei", src: "assets/music/dragostedintei.mp3" },
    { id: "haiinmercedes", name: "Hai in Mercedes", src: "assets/music/haiinmercedes.mp3" },
    { id: "jumatatetujumatat", name: "Jumatate tu jumatate eu", src: "assets/music/jumatatetujumatateeu.mp3" },
    { id: "nupottraifaratine", name: "Nu pot trai fara tine", src: "assets/music/nupottraifaratine.mp3" },
    { id: "saiubestidouafemei", name: "Sa iubesti doua femei", src: "assets/music/saiubestidouafemei.mp3" },
    { id: "dalibomba", name: "Dali Bomba", src: "assets/music/dalibomba.mp3" },
    { id: "multabranzatelemea", name: "Multa branza telemea", src: "assets/music/multabranzatelemea.mp3" },

  ],
};


const TRANSLATIONS = {
  ro: {
    pageTitle: "Prinde Berea",
    menuTitle: "Prinde Berea",
    loading: "Se incarca...",
    menuSubtitle: "Alege o fata",
    menuTagline: "Dezbraca-ne!",
    settings: "Setari",
    tabDisplay: "Afisare",
    tabMusic: "Muzica",
    language: "Limba",
    music: "Muzica",
    volume: "Volum",
    off: "Oprit",
    backToMenu: "Inapoi la meniu",
    back: "Inapoi",
    resumeGame: "Continua jocul",
    paused: "Pauza",
    mainMenu: "Meniu principal",
    congratulations: "Felicitari!",
    completionMessage: "Ai deblocat toate pozele!",
    backToGirls: "Inapoi la meniu",
    gameOver: "GAME OVER",
    beersCaught: "Beri prinse",
    points: "Puncte",
    lives: "Vieti",
    newGame: "Joc nou",
    close: "Inchide",
    githubLabel: "Viziteaza Claudiu3110 pe GitHub",
    changelogLabel: "Deschide istoricul modificarilor",
    changelogTitle: "Istoric modificari",
    changelogLoading: "Se incarca...",
    photoViewerLabel: "Poza pe tot ecranul",
    closePhotoLabel: "Inchide poza",
    photo: "Poza",
    livesRemaining: (remaining, total) => `Vieti ramase: ${remaining} din ${total}`,
    persistenceError: "Pusca sistemu boss",
  },
  en: {
    pageTitle: "Catch the Beer",
    menuTitle: "Catch The Beer",
    loading: "Loading...",
    menuSubtitle: "Choose a girl",
    menuTagline: "Undress us!",
    settings: "Settings",
    tabDisplay: "Display",
    tabMusic: "Music",
    language: "Language",
    music: "Music",
    volume: "Volume",
    off: "Off",
    backToMenu: "Back to menu",
    back: "Back",
    resumeGame: "Resume game",
    paused: "Paused",
    mainMenu: "Main menu",
    congratulations: "Congratulations!",
    completionMessage: "You unlocked all the photos!",
    backToGirls: "Back to menu",
    gameOver: "GAME OVER",
    beersCaught: "Beers caught",
    points: "Points",
    lives: "Lives",
    newGame: "New game",
    close: "Close",
    githubLabel: "Visit Claudiu3110 on GitHub",
    changelogLabel: "Open the changelog",
    changelogTitle: "Changelog",
    changelogLoading: "Loading...",
    photoViewerLabel: "Full-screen photo",
    closePhotoLabel: "Close full-screen photo",
    photo: "Photo",
    livesRemaining: (remaining, total) => `Lives remaining: ${remaining} of ${total}`,
    persistenceError: "The system broke, boss",
  },
};

let currentLanguage = "ro";

function t(key, ...args) {
  const value = TRANSLATIONS[currentLanguage]?.[key] ?? TRANSLATIONS.ro[key] ?? key;
  return typeof value === "function" ? value(...args) : value;
}

function isKnownLanguage(code) {
  return Object.prototype.hasOwnProperty.call(TRANSLATIONS, code);
}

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



const beerImages = GAME_SETTINGS.beerImages.map(({ path, width, height }) => {
  const image = new Image();
  const beer = { image, width, height, renderedImage: null, renderedWidth: 0, renderedHeight: 0 };
  image.onload = () => {
    const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
    const renderedImage = document.createElement("canvas");
    renderedImage.width = Math.max(1, Math.round(image.naturalWidth * scale));
    renderedImage.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const renderedContext = renderedImage.getContext("2d");
    if (!renderedContext) {
      console.error(`Could not prepare beer image for rendering: ${path}`);
      return;
    }
    renderedContext.drawImage(image, 0, 0, renderedImage.width, renderedImage.height);
    beer.renderedImage = renderedImage;
    beer.renderedWidth = renderedImage.width;
    beer.renderedHeight = renderedImage.height;
  };
  image.onerror = () => console.error(`Could not load beer image: ${path}`);
  image.src = path;
  return beer;
});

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
const W = 1340, H = 1012;

function updateCanvasResolution() {
  const scale = Math.min(1, innerWidth / 1920 * devicePixelRatio, innerHeight / 1080 * devicePixelRatio);
  canvas.width = Math.max(1, Math.round(W * scale));
  canvas.height = Math.max(1, Math.round(H * scale));
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}


let currentGirl, currentGirlIndex, unlockedCount, score, items, crate, running, lastTime, spawnTimer, livesRemaining;
let beerSpawnOrder = [];
let beerSpawnIndex = 0;
let photoPauseUntil = 0;
let gamePaused = false;
const keys = {};

function startGame(girlIndex) {
  resetPauseMenu();
  currentGirlIndex = girlIndex;
  currentGirl   = girls[girlIndex];
  ensureUnlockPoints(currentGirl.photos.length);
  unlockedCount = 1;                       
  score         = 0;
  livesRemaining = GAME_SETTINGS.lives.count;
  items         = [];
  crate         = {
    x: W / 2 - GAME_SETTINGS.catcherWidth / 2,
    w: GAME_SETTINGS.catcherWidth,
    h: GAME_SETTINGS.catcherHeight,
  };
  spawnTimer    = 0;
  photoPauseUntil = 0;
  running       = true;
  lastTime      = performance.now();

  $("score").textContent = "0";
  $("lives").hidden = !livesEnabled;
  $("livesGroup").hidden = !livesEnabled;
  updateLivesDisplay();
  showScreen("gameScreen");
  updateSidePanel(0);
  requestAnimationFrame(gameLoop);
}


function handleMissedBottle() {
  if (!livesEnabled) return;

  livesRemaining--;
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
    t("livesRemaining", livesRemaining, GAME_SETTINGS.lives.count)
  );
  for (let life = 0; life < livesRemaining; life++) {
    const bottle = document.createElement("img");
    bottle.className = "life-bottle";
    bottle.src = GAME_SETTINGS.lifeBottleImagePath;
    bottle.alt = "";
    bottle.setAttribute("aria-hidden", "true");
    lives.appendChild(bottle);
  }
}


function spawnItem() {
  const levelSpeedMultiplier = 1 + (unlockedCount - 1) * GAME_SETTINGS.speedIncreasePerPhoto;
  items.push({
    x: 30 + Math.random() * (W - 90),
    y: -80,
    beer: getNextBeerImage(),
    speed: (GAME_SETTINGS.beerSpeedMinimum +
      Math.random() * GAME_SETTINGS.beerSpeedRandomRange +
      score * GAME_SETTINGS.beerSpeedPerPoint) * levelSpeedMultiplier,
  });
}

function getSpawnDelay() {
  const levelSpeedMultiplier = 1 + (unlockedCount - 1) * GAME_SETTINGS.speedIncreasePerPhoto;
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


function drawBottle(x, y) {
}

function drawFallingItem(item) {
  if (item.beer.renderedImage) {
    ctx.drawImage(
      item.beer.renderedImage,
      item.x + 26 - item.beer.renderedWidth / 2,
      item.y + 59 - item.beer.renderedHeight / 2
    );
  } else {
    drawBottle(item.x, item.y);
  }
}

function drawCrate() {
  const y = H - crate.h - 10;
  if (renderedCatcherImage) {
    ctx.drawImage(renderedCatcherImage, crate.x, y);
    return;
  }
}


function gameLoop(now) {
  if (!running) return;
  if (gamePaused || !$("gameScreen").classList.contains("active") || $("stage").hidden) {
    if (photoPauseUntil > lastTime) photoPauseUntil += now - lastTime;
    lastTime = now;
    requestAnimationFrame(gameLoop);
    return;
  }
  if (now < photoPauseUntil) {
    lastTime = now;
    requestAnimationFrame(gameLoop);
    return;
  }
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (keys.ArrowLeft  || keys.a) crate.x -= GAME_SETTINGS.crateSpeed * dt;
  if (keys.ArrowRight || keys.d) crate.x += GAME_SETTINGS.crateSpeed * dt;
  crate.x = Math.max(0, Math.min(W - crate.w, crate.x));

  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    spawnItem();
    spawnTimer = getSpawnDelay();
  }

  const crateTop = H - crate.h - 10;
  items = items.filter(item => {
    if (!running) return false;
    if (photoPauseUntil > now) return true;
    item.y += item.speed * dt;

    const caught = item.y + 110 >= crateTop && item.y < crateTop + 40 &&
                   item.x + 50 > crate.x && item.x < crate.x + crate.w;
    if (caught) {
      addScore(GAME_SETTINGS.bottlePoints);
      return false;
    }
    if (item.y >= crateTop + 40) {
      handleMissedBottle();
      return false;
    }
    return true;
  });
  if (!running) return;

  ctx.clearRect(0, 0, W, H);
  items.forEach(drawFallingItem);
  drawCrate();

  requestAnimationFrame(gameLoop);
}


function addScore(points) {
  score += points;
  $("score").textContent = `${score}`;

  const target = unlockPoints[unlockedCount - 1];
  if (target !== undefined && score >= target) {
    const previousSpeedMultiplier = 1 + (unlockedCount - 1) * GAME_SETTINGS.speedIncreasePerPhoto;
    unlockedCount++;
    const newSpeedMultiplier = 1 + (unlockedCount - 1) * GAME_SETTINGS.speedIncreasePerPhoto;
    items.forEach(item => {
      item.speed *= newSpeedMultiplier / previousSpeedMultiplier;
    });
    if (unlockedCount >= currentGirl.photos.length) {
      showCompletionScreen();
      return;
    }
    updateSidePanel(unlockedCount - 1);     
    photoPauseUntil = performance.now() + Math.max(0, GAME_SETTINGS.photoChangePauseSeconds) * 1000;
    Object.keys(keys).forEach(key => { keys[key] = false; });
  }
}

function normalizeKey(key) {
  return key.length === 1 ? key.toLowerCase() : key;
}

addEventListener("keydown", e => {
  if (!gamePaused && e.code !== "Space" && $("gameScreen").classList.contains("active") && !$("stage").hidden &&
      performance.now() >= photoPauseUntil) keys[normalizeKey(e.key)] = true;
});
addEventListener("keyup", e => { keys[normalizeKey(e.key)] = false; });

function moveCrateToPointer(e) {
  if (!running || gamePaused || !$("gameScreen").classList.contains("active") ||
      performance.now() < photoPauseUntil) return;
  const rect = canvas.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  crate.x = (clientX - rect.left) * (W / rect.width) - crate.w / 2;
}
canvas.addEventListener("mousemove", moveCrateToPointer);
canvas.addEventListener("touchstart", moveCrateToPointer);
canvas.addEventListener("touchmove", e => { e.preventDefault(); moveCrateToPointer(e); }, { passive: false });

