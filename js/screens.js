const SETTINGS_DB_NAME = "catch-the-bottles-settings";
const SETTINGS_STORE_NAME = "settings";
let settingsDatabase;
let settingsSaveTimer;
let persistenceErrorShown = false;
const livesEnabled = GAME_SETTINGS.lives.enabled;
let musicTrackId = GAME_SETTINGS.mainMusic.id;
let musicVolume = 0.5;
let musicAudioContext;
let musicTimer;
let musicStep = 0;
let fileMusicAudio;
let musicPlaybackGeneration = 0;
let musicUnlocked = false;

function reportPersistenceError(error) {
  console.error("Could not persist game settings:", error);
  if (!persistenceErrorShown) {
    persistenceErrorShown = true;
    alert(t("persistenceError"));
  }
}

function openSettingsDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(SETTINGS_DB_NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(SETTINGS_STORE_NAME);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("Settings database is blocked"));
  });
}

function loadSettings() {
  return new Promise((resolve, reject) => {
    const transaction = settingsDatabase.transaction(SETTINGS_STORE_NAME, "readonly");
    const request = transaction.objectStore(SETTINGS_STORE_NAME).get("current");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

function saveSettings() {
  return new Promise((resolve, reject) => {
    const transaction = settingsDatabase.transaction(SETTINGS_STORE_NAME, "readwrite");
    transaction.objectStore(SETTINGS_STORE_NAME).put({
      musicTrackId,
      musicVolume,
      language: currentLanguage,
    }, "current");
    transaction.oncomplete = () => {
      persistenceErrorShown = false;
      resolve();
    };
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

function scheduleSettingsSave() {
  clearTimeout(settingsSaveTimer);
  settingsSaveTimer = setTimeout(() => {
    saveSettings().catch(reportPersistenceError);
  }, 300);
}

function restoreSettings(saved) {
  if (!saved) {
    return;
  }
  const availableTracks = [GAME_SETTINGS.mainMusic, ...GAME_SETTINGS.additionalMusic];
  const savedTrackExists = availableTracks.some(track => track.id === saved.musicTrackId);
  musicTrackId = savedTrackExists ? saved.musicTrackId : GAME_SETTINGS.mainMusic.id;
  musicVolume = Number.isFinite(saved.musicVolume) && saved.musicVolume >= 0 && saved.musicVolume <= 1
    ? saved.musicVolume
    : 0.5;
  currentLanguage = isKnownLanguage(saved.language) ? saved.language : "ro";
}


function buildMusicOptions() {
  const select = $("musicTrackSelect");
  select.innerHTML = "";

  const noMusicOption = document.createElement("option");
  noMusicOption.value = "none";
  noMusicOption.textContent = t("off");
  select.appendChild(noMusicOption);

  [GAME_SETTINGS.mainMusic, ...GAME_SETTINGS.additionalMusic].forEach(track => {
    const option = document.createElement("option");
    option.value = track.id;
    option.textContent = track.name;
    select.appendChild(option);
  });

  select.value = musicTrackId;
  $("musicVolume").value = String(musicVolume);
  $("musicVolumeValue").textContent = `${Math.round(musicVolume * 100)}%`;
}


function applyLanguage() {
  document.documentElement.lang = currentLanguage;
  document.title = t("pageTitle");

  const setText = (id, key) => { $(id).textContent = t(key); };
  setText("chooseTitle", "menuTitle");
  setText("menuTagline", "menuTagline");
  setText("settingsBtn", "settings");
  setText("settingsTitle", "settings");
  setText("tabDisplay", "tabDisplay");
  setText("tabMusic", "tabMusic");
  setText("languageLabel", "language");
  setText("musicLabel", "music");
  setText("volumeLabel", "volume");
  setText("settingsBackBtn", "backToMenu");
  setText("backBtn", "mainMenu");
  setText("completionTitle", "congratulations");
  setText("completionMessage", "completionMessage");
  setText("completionBackBtn", "backToGirls");
  setText("gameOverTitle", "gameOver");
  setText("gameOverScoreLabel", "beersCaught");
  setText("gameOverNewGameBtn", "newGame");
  setText("gameOverBackBtn", "mainMenu");
  setText("photoViewerClose", "close");

  $("githubLink").setAttribute("aria-label", t("githubLabel"));
  $("photoViewer").setAttribute("aria-label", t("photoViewerLabel"));
  $("photoViewerClose").setAttribute("aria-label", t("closePhotoLabel"));
  $("languageSelect").value = currentLanguage;

  buildMusicOptions();
  if (typeof livesRemaining === "number") {
    $("lives").setAttribute(
      "aria-label",
      t("livesRemaining", livesRemaining, GAME_SETTINGS.lives.count)
    );
  }
}

function showSettingsTab(tab) {
  document.querySelectorAll(".settingsTab").forEach(button => {
    const active = button.dataset.tab === tab;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
  });
  document.querySelectorAll(".settingsPanel").forEach(panel => {
    panel.hidden = panel.id !== `${tab}Panel`;
  });
}


function buildViewportBeerBackground() {
  const container = $("viewportBeerBackground");
  container.replaceChildren();
  const settings = GAME_SETTINGS.menuBeerBackground;
  if (!beerImages.length) return;

  settings.placements.forEach((placement, index) => {
    const beer = beerImages[index % beerImages.length];
    const decoration = document.createElement("img");
    decoration.src = beer.image.src;
    decoration.alt = "";
    decoration.draggable = false;
    decoration.dataset.left = String(placement.left);
    decoration.dataset.top = String(placement.top);
    decoration.dataset.angle = String(placement.angle);
    decoration.dataset.width = String(beer.width);
    decoration.dataset.height = String(beer.height);
    decoration.style.opacity = String(settings.opacity);
    container.appendChild(decoration);
  });
  updateBeerBackgroundVisibility();
  positionViewportBeerBackground();
}

function positionViewportBeerBackground() {
  const container = $("viewportBeerBackground");
  if (container.hidden || !container.children.length) return;

  const scale = Math.min(innerWidth / 1920, innerHeight / 1080);
  container.querySelectorAll("img").forEach(decoration => {
    decoration.style.width = `${Number(decoration.dataset.width) * scale}px`;
    decoration.style.height = `${Number(decoration.dataset.height) * scale}px`;
    decoration.style.left = `${innerWidth * Number(decoration.dataset.left) / 100}px`;
    decoration.style.top = `${innerHeight * Number(decoration.dataset.top) / 100}px`;
    decoration.style.transform = `translate(-50%, -50%) rotate(${decoration.dataset.angle}deg)`;
  });
}

function updateBeerBackgroundVisibility() {
  const activeScreen = document.querySelector(".screen.active");
  $("viewportBeerBackground").hidden = !activeScreen;
}


async function initializeSettings() {
  const tagline = $("menuTagline");
  tagline.style.fontSize = `${GAME_SETTINGS.menuTagline.fontSize}px`;
  tagline.style.top = `${GAME_SETTINGS.menuTagline.top}px`;
  tagline.style.left = `${GAME_SETTINGS.menuTagline.left}px`;
  tagline.style.width = `${GAME_SETTINGS.menuTagline.width}px`;
  tagline.style.transform = `rotate(${GAME_SETTINGS.menuTagline.angle}deg)`;
  applyLanguage();
  showSettingsTab("display");
  buildViewportBeerBackground();
  buildChooseScreen();
  startMusic();

  try {
    settingsDatabase = await openSettingsDatabase();
    const saved = await loadSettings();
    const initialTrackId = musicTrackId;
    restoreSettings(saved);
    applyLanguage();
    if (musicTrackId !== initialTrackId) {
      startMusic();
    } else if (fileMusicAudio) {
      fileMusicAudio.volume = musicVolume;
    }
    if (saved && (
      "customGirls" in saved ||
      "girls" in saved ||
      "selectedPreset" in saved ||
      "customPresetVersion" in saved
    )) {
      await saveSettings();
    }
  } catch (error) {
    reportPersistenceError(error);
  }
}


function photoElement(girl, index, className) {
  const src = girl.photos[index];
  if (src) {
    const img = document.createElement("img");
    img.src = src;
    if (className) img.className = className;
    return img;
  }
  const ph = document.createElement("div");
  ph.className = "ph " + (className || "");
  ph.textContent = `${t("photo")} ${index + 1}`;
  return ph;
}

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  $(id).classList.add("active");
  $("githubLink").hidden = id !== "chooseScreen";
  updateBeerBackgroundVisibility();
  positionViewportBeerBackground();
}

function fitStage() {
  const scale = Math.min(innerWidth / 1920, innerHeight / 1080);
  $("stage").style.transform = `translate(-50%, -50%) scale(${scale})`;
  updateCanvasResolution();
  positionViewportBeerBackground();
}
addEventListener("resize", fitStage);

function buildChooseScreen() {
  $("cards").innerHTML = "";

  girls.forEach((girl, i) => {
    const card = document.createElement("div");
    card.className = "card";
    card.appendChild(photoElement(girl, 0));
    card.onclick = () => startGame(i);
    $("cards").appendChild(card);
  });
}


$("settingsBtn").onclick = () => showScreen("settingsScreen");
$("settingsBackBtn").onclick = () => showScreen("chooseScreen");
$("githubLink").onclick = () => window.open("https://github.com/Claudiu3110", "_blank", "noopener,noreferrer");
document.querySelectorAll(".settingsTab").forEach(button => {
  button.onclick = () => showSettingsTab(button.dataset.tab);
});
$("languageSelect").onchange = () => {
  const chosen = $("languageSelect").value;
  currentLanguage = isKnownLanguage(chosen) ? chosen : "ro";
  applyLanguage();
  if (settingsDatabase) saveSettings().catch(reportPersistenceError);
};
$("musicTrackSelect").onchange = () => {
  musicTrackId = $("musicTrackSelect").value;
  startMusic();
  if (settingsDatabase) saveSettings().catch(reportPersistenceError);
};
$("musicVolume").oninput = () => {
  musicVolume = Number($("musicVolume").value);
  $("musicVolumeValue").textContent = `${Math.round(musicVolume * 100)}%`;
  if (fileMusicAudio) fileMusicAudio.volume = musicVolume;
  if (settingsDatabase) scheduleSettingsSave();
};

$("backBtn").onclick = () => { running = false; buildChooseScreen(); showScreen("chooseScreen"); };
$("completionBackBtn").onclick = () => { buildChooseScreen(); showScreen("chooseScreen"); };
$("gameOverNewGameBtn").onclick = () => startGame(currentGirlIndex);
$("gameOverBackBtn").onclick = () => { buildChooseScreen(); showScreen("chooseScreen"); };


function setMusicUnlocked() {
  musicUnlocked = true;
  removeEventListener("pointerdown", unlockMusic);
  removeEventListener("keydown", unlockMusic);
}

function unlockMusic() {
  if (musicUnlocked) return;
  startMusic();
}
addEventListener("pointerdown", unlockMusic);
addEventListener("keydown", unlockMusic);

function stopMusic() {
  musicPlaybackGeneration++;
  clearInterval(musicTimer);
  musicTimer = undefined;
  if (fileMusicAudio) {
    fileMusicAudio.pause();
    fileMusicAudio.currentTime = 0;
    fileMusicAudio = undefined;
  }
}

function startMusic() {
  stopMusic();
  const tracks = [GAME_SETTINGS.mainMusic, ...GAME_SETTINGS.additionalMusic];
  const track = tracks.find(item => item.id === musicTrackId);
  if (!track || musicTrackId === "none") return;
  const generation = musicPlaybackGeneration;

  if (track.src) {
    fileMusicAudio = new Audio();
    fileMusicAudio.preload = "auto";
    fileMusicAudio.loop = true;
    fileMusicAudio.volume = musicVolume;
    fileMusicAudio.src = track.src;
    fileMusicAudio.load();
    fileMusicAudio.play().catch(error => {
      if (error.name === "NotAllowedError") {
        musicUnlocked = false;
      } else if (error.name !== "AbortError") {
        console.error(`Could not play music file "${track.src}":`, error);
      }
    });
    fileMusicAudio.addEventListener("playing", setMusicUnlocked, { once: true });
    return;
  }

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass || !Array.isArray(track.notes) || track.notes.length === 0) {
    console.error(`Music track "${track.id}" has no playable audio.`);
    return;
  }
  if (!musicAudioContext) musicAudioContext = new AudioContextClass();
  const context = musicAudioContext;
  musicStep = 0;
  context.resume().then(() => {
    if (generation !== musicPlaybackGeneration || context !== musicAudioContext) return;
    const playNextNote = () => {
      const midiNote = track.notes[musicStep % track.notes.length];
      musicStep++;
      if (midiNote == null) return;

      const oscillator = context.createOscillator();
      const volume = context.createGain();
      const now = context.currentTime;
      oscillator.type = "sine";
      oscillator.frequency.value = 440 * Math.pow(2, (midiNote - 69) / 12);
      volume.gain.setValueAtTime(0.0001, now);
      volume.gain.exponentialRampToValueAtTime(0.08, now + 0.03);
      volume.gain.exponentialRampToValueAtTime(0.0001, now + track.beatSeconds * 0.85);
      oscillator.connect(volume);
      volume.connect(context.destination);
      oscillator.start(now);
      oscillator.stop(now + track.beatSeconds * 0.9);
    };
    playNextNote();
    musicTimer = setInterval(playNextNote, track.beatSeconds * 1000);
  }).catch(error => console.error("Could not start background music:", error));
}


function updateSidePanel(photoToShow) {
  $("mainPhotoWrap").innerHTML = "";
  const big = photoElement(currentGirl, photoToShow);
  big.id = "mainPhoto";
  $("mainPhotoWrap").appendChild(big);
}


function showCompletionScreen() {
  running = false;
  const photos = $("completionPhotos");
  photos.innerHTML = "";
  const photoFrames = [];

  for (let p = 0; p < currentGirl.photos.length; p++) {
    const frame = document.createElement("div");
    frame.className = "completionPhoto";
    const photo = photoElement(currentGirl, p);
    if (photo instanceof HTMLImageElement) {
      photo.onclick = () => openPhotoViewer(photo.src, t("photo"));
      photo.addEventListener("load", layoutCompletionPhotos, { once: true });
    }
    frame.appendChild(photo);
    photos.appendChild(frame);
    photoFrames.push(frame);
  }

  function layoutCompletionPhotos() {
    if (!photoFrames.length) return;
    const columns = Math.min(3, photoFrames.length);
    for (let start = 0; start < photoFrames.length; start += columns) {
      const row = photoFrames.slice(start, start + columns);
      const ratios = row.map(frame => {
        const image = frame.querySelector("img");
        return image?.naturalWidth && image.naturalHeight
          ? image.naturalWidth / image.naturalHeight
          : 2 / 3;
      });
      const cellWidth = photos.clientWidth / 3;
      const rowHeight = Math.min(450, cellWidth / Math.max(...ratios));
      row.forEach((frame, index) => {
        frame.style.width = `${rowHeight * ratios[index]}px`;
        frame.style.height = `${rowHeight}px`;
      });
    }
  }

  layoutCompletionPhotos();
  showScreen("completionScreen");
}

function openPhotoViewer(src, alt) {
  const viewer = $("photoViewer");
  const image = $("photoViewerImage");
  image.src = src;
  image.alt = alt;
  viewer.hidden = false;
  $("photoViewerClose").focus();
}

function closePhotoViewer() {
  $("photoViewer").hidden = true;
  $("photoViewerImage").removeAttribute("src");
}

$("photoViewer").onclick = closePhotoViewer;
$("photoViewerClose").onclick = closePhotoViewer;
addEventListener("keydown", event => {
  if (event.key === "Escape" && !$("photoViewer").hidden) {
    closePhotoViewer();
  }
});


function showGameOverScreen() {
  running = false;
  $("gameOverScoreValue").textContent = String(score);
  $("gameOverPhotoWrap").replaceChildren();
  const photo = photoElement(currentGirl, Math.max(0, unlockedCount - 1));
  photo.id = "gameOverPhoto";
  $("gameOverPhotoWrap").appendChild(photo);
  showScreen("gameOverScreen");
}