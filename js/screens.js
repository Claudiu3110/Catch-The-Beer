const SETTINGS_DB_NAME = "catch-the-bottles-settings";
const SETTINGS_STORE_NAME = "settings";
let settingsDatabase;
let settingsSaveTimer;
let persistenceErrorShown = false;
const livesEnabled = GAME_SETTINGS.lives.enabled;
const CHRISTMAS_TRACK_ID = "murutmargaritar";
const ENGLISH_CHRISTMAS_TRACK_ID = "jinglebells";
const CHRISTMAS_TRACK_IDS = new Set([CHRISTMAS_TRACK_ID, ENGLISH_CHRISTMAS_TRACK_ID]);

function getAvailableMusicTracks() {
  const tracks = [GAME_SETTINGS.mainMusic, ...GAME_SETTINGS.additionalMusic];
  return document.body.classList.contains("christmas-mode")
    ? tracks
    : tracks.filter(track => !CHRISTMAS_TRACK_IDS.has(track.id));
}

function syncSeasonalMusicForLanguage() {
  if (!document.body.classList.contains("christmas-mode") ||
      !CHRISTMAS_TRACK_IDS.has(musicTrackId)) {
    return;
  }
  musicTrackId = currentLanguage === "en"
    ? ENGLISH_CHRISTMAS_TRACK_ID
    : CHRISTMAS_TRACK_ID;
}

function pickRandomTrackId(excludeId) {
  const tracks = getAvailableMusicTracks();
  const candidates = tracks.length > 1 ? tracks.filter(track => track.id !== excludeId) : tracks;
  return candidates[Math.floor(Math.random() * candidates.length)].id;
}

let musicTrackId = pickRandomTrackId();
let musicVolume = 0.05;
let controlSensitivity = 1;
let darkMode = false;
let actionKeys = { hidePhotos: "F2", pause: "Space" };
let listeningForActionKey = null;
let actionBindingMessage = "";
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
      controlSensitivity,
      darkMode,
      actionKeys: { ...actionKeys },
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
  if (saved.musicTrackId === "none") {
    musicTrackId = "none";
  }
  musicVolume = Number.isFinite(saved.musicVolume) && saved.musicVolume >= 0 && saved.musicVolume <= 1
    ? saved.musicVolume
    : 0.05;
  darkMode = typeof saved.darkMode === "boolean" ? saved.darkMode : false;
  applyDarkMode();
  currentLanguage = isKnownLanguage(saved.language) ? saved.language : "ro";
  controlSensitivity = Number.isFinite(saved.controlSensitivity) &&
      saved.controlSensitivity >= 0.5 && saved.controlSensitivity <= 2
    ? saved.controlSensitivity
    : 1;
  if (isSupportedActionKey(saved.actionKeys?.hidePhotos) &&
      isSupportedActionKey(saved.actionKeys?.pause) &&
      saved.actionKeys.hidePhotos !== saved.actionKeys.pause) {
    actionKeys = {
      hidePhotos: saved.actionKeys.hidePhotos,
      pause: saved.actionKeys.pause,
    };
  }
}

function isSupportedActionKey(code) {
  return /^(Key[A-Z]|Digit[0-9]|Numpad[0-9]|F(?:[1-9]|1[0-2])|Space)$/.test(code);
}


function buildMusicOptions() {
  const select = $("musicTrackSelect");
  select.innerHTML = "";

  const noMusicOption = document.createElement("option");
  noMusicOption.value = "none";
  noMusicOption.textContent = t("off");
  select.appendChild(noMusicOption);

  getAvailableMusicTracks().forEach(track => {
    const option = document.createElement("option");
    option.value = track.id;
    option.textContent = track.name;
    select.appendChild(option);
  });

  select.value = musicTrackId;
  $("musicVolume").value = String(musicVolume);
  updateMusicVolumeDisplay();
}

function updateMusicVolumeDisplay() {
  const percentage = Math.round(musicVolume * 100);
  $("musicVolumeValue").textContent = `${percentage}%`;
  updateSliderProgress($("musicVolume"));
}

function updateSliderProgress(slider) {
  const min = Number(slider.min);
  const max = Number(slider.max);
  const progress = ((Number(slider.value) - min) / (max - min)) * 100;
  slider.style.setProperty("--slider-progress", `${progress}%`);
}

function applyDarkMode() {
  document.body.classList.toggle("dark-mode", darkMode);
  const toggle = $("darkModeToggle");
  toggle.checked = darkMode;
  toggle.setAttribute("aria-checked", String(darkMode));
}

function formatControlKey(code) {
  if (code === "Space") return t("spaceKey");
  if (code.startsWith("Key")) return code.slice(3);
  if (code.startsWith("Digit")) return code.slice(5);
  if (code.startsWith("Numpad")) return `Numpad ${code.slice(6)}`;
  return code;
}

function updateControlSettingsUI() {
  const sensitivitySlider = $("controlSensitivity");
  sensitivitySlider.value = String(controlSensitivity);
  updateSliderProgress(sensitivitySlider);
  $("controlSensitivityValue").textContent = `${controlSensitivity.toFixed(1)}x`;

  for (const action of ["hidePhotos", "pause"]) {
    const button = $(`bind${action === "hidePhotos" ? "Hide" : "Pause"}Key`);
    const label = t(action === "hidePhotos" ? "hidePhotosAction" : "pauseAction");
    const listening = listeningForActionKey === action;
    button.textContent = listening ? t("pressKey") : formatControlKey(actionKeys[action]);
    button.setAttribute("aria-label", `${label}: ${t("changeKey")}`);
    button.setAttribute("aria-pressed", String(listening));
    button.classList.toggle("listening", listening);
  }

  $("controlBindingStatus").textContent = actionBindingMessage
    ? t(actionBindingMessage)
    : "";
}

function startActionKeyBinding(action) {
  listeningForActionKey = action;
  actionBindingMessage = "";
  updateControlSettingsUI();
}

function cancelActionKeyBinding(message = "") {
  listeningForActionKey = null;
  actionBindingMessage = message;
  updateControlSettingsUI();
}

function captureActionKey(event) {
  if (!listeningForActionKey) return;

  event.preventDefault();
  event.stopImmediatePropagation();

  if (event.code === "Escape") {
    cancelActionKeyBinding("bindingCancelled");
    return;
  }
  if (event.repeat || event.ctrlKey || event.altKey || event.metaKey ||
      !isSupportedActionKey(event.code)) return;

  const otherAction = listeningForActionKey === "hidePhotos" ? "pause" : "hidePhotos";
  if (actionKeys[otherAction] === event.code) {
    actionBindingMessage = "keyAlreadyUsed";
    updateControlSettingsUI();
    return;
  }

  actionKeys[listeningForActionKey] = event.code;
  cancelActionKeyBinding();
  if (settingsDatabase) saveSettings().catch(reportPersistenceError);
}


function applyLanguage() {
  document.documentElement.lang = currentLanguage;
  document.title = t("pageTitle");
  const faviconLetter = currentLanguage === "ro"
    ? "p"
    : currentLanguage === "hu"
      ? "k"
      : "c";
  const faviconColor = document.body.classList.contains("christmas-mode")
    ? "red"
    : "green";
  $("siteFavicon").href = `assets/icons/${faviconColor}-${faviconLetter}.svg`;
  $("loadingTitleLabel").textContent = t("menuTitle");
  $("loadingText").textContent = t("loading");

  const setText = (id, key) => { $(id).textContent = t(key); };
  $("chooseTitleLabel").textContent = t("menuTitle");
  setText("chooseSubtitle", "menuSubtitle");
  setText("menuTagline", "menuTagline");
  setText("settingsBtn", "settings");
  setText("settingsTitle", "settings");
  setText("tabDisplayLabel", "tabDisplay");
  setText("tabMusicLabel", "tabMusic");
  setText("tabControlsLabel", "tabControls");
  setText("darkModeLabel", "darkMode");
  setText("languageLabel", "language");
  setText("musicLabel", "music");
  setText("volumeLabel", "volume");
  setText("controlSensitivityLabel", "pointerSensitivity");
  setText("controlActionsTitle", "controlActions");
  setText("hidePhotosLabel", "hidePhotosAction");
  setText("pauseGameLabel", "pauseAction");
  updateSettingsBackButton();
  setText("pauseTitle", "paused");
  setText("pauseResumeBtn", "resumeGame");
  setText("pauseMainMenuBtn", "mainMenu");
  $("exitToMainMenu").setAttribute("aria-label", t("backToMenu"));
  setText("completionTitle", "congratulations");
  setText("completionMessage", "completionMessage");
  setText("completionBackBtn", "backToGirls");
  setText("gameOverTitle", "gameOver");
  setText("gameOverScoreLabel", "beersCaught");
  setText("gameOverNewGameBtn", "newGame");
  setText("gameOverBackBtn", "mainMenu");
  setText("changelogTitle", "changelogTitle");
  setText("changelogClose", "close");
  $("githubLink").setAttribute("aria-label", t("githubLabel"));
  $("changelogLink").setAttribute("aria-label", t("changelogLabel"));
  $("changelogViewer").setAttribute("aria-label", t("changelogTitle"));
  $("photoViewer").setAttribute("aria-label", t("photoViewerLabel"));
  $("photoViewerClose").setAttribute("aria-label", t("closePhotoLabel"));
  updatePhotoVisibility();
  $("languageSelect").value = currentLanguage;

  syncSeasonalMusicForLanguage();
  buildMusicOptions();
  updateControlSettingsUI();
  if (typeof livesRemaining === "number") {
    $("lives").setAttribute(
      "aria-label",
      t("livesRemaining", livesRemaining)
    );
  }
}

function showSettingsTab(tab) {
  if (listeningForActionKey) cancelActionKeyBinding();
  document.querySelectorAll(".settingsTab").forEach(button => {
    const active = button.dataset.tab === tab;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
  });
  document.querySelectorAll(".settingsPanel").forEach(panel => {
    panel.hidden = panel.id !== `${tab}Panel`;
  });
}


function updateBeerBackgroundVisibility() {
  const activeScreen = document.querySelector(".screen.active");
  $("viewportBeerBackground").hidden = !activeScreen;
}


async function initializeSettings() {
  musicTrackId = document.body.classList.contains("christmas-mode")
    ? CHRISTMAS_TRACK_ID
    : pickRandomTrackId();
  const tagline = $("menuTagline");
  tagline.style.fontSize = `${GAME_SETTINGS.menuTagline.fontSize}px`;
  tagline.style.top = `${GAME_SETTINGS.menuTagline.top}px`;
  tagline.style.left = `${GAME_SETTINGS.menuTagline.left}px`;
  tagline.style.width = `${GAME_SETTINGS.menuTagline.width}px`;
  tagline.style.transform = `rotate(${GAME_SETTINGS.menuTagline.angle}deg)`;
  applyLanguage();
  showSettingsTab("display");
  updateBeerBackgroundVisibility();
  buildChooseScreen();

  try {
    settingsDatabase = await openSettingsDatabase();
    const saved = await loadSettings();
    restoreSettings(saved);
    applyLanguage();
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


function photoElement(girl, index, className, deferred = false) {
  const src = girl.photos[index];
  if (src) {
    const img = document.createElement("img");
    img.decoding = "async";
    if (deferred) {
      img.dataset.src = src;
    } else {
      img.src = src;
    }
    if (className) img.className = className;
    return img;
  }
  const ph = document.createElement("div");
  ph.className = "ph " + (className || "");
  ph.textContent = `${t("photo")} ${index + 1}`;
  return ph;
}

const completionShortcutSequence = ["1", "0", "8", "9", "2"];
let completionShortcutPosition = 0;
let completionShortcutLastPress = 0;
let settingsReturnScreen = "chooseScreen";
let settingsWillResumeGame = false;
const SCREEN_CLOSE_ANIMATION_MS = 550;
const FINISH_CLOSE_ANIMATION_MS = 900;

function updateSettingsBackButton() {
  $("settingsBackBtn").textContent = t("close");
}

function openSettings() {
  if (!$("changelogViewer").hidden) {
    closeChangelog(openSettings);
    return;
  }
  if (!$("photoViewer").hidden) closePhotoViewer();
  const activeScreen = document.querySelector(".screen.active");
  if (activeScreen?.id === "settingsScreen") return;
  settingsReturnScreen = activeScreen?.id || "chooseScreen";
  settingsWillResumeGame = settingsReturnScreen === "gameScreen" && !gamePaused;
  if (settingsWillResumeGame) showPauseMenu();
  clearGameKeys();
  updateSettingsBackButton();
  showScreen("settingsScreen");
}

function closeScreenWithAnimation(id, returnScreen, onClose) {
  const screen = $(id);
  if (screen.classList.contains("closing")) return;
  if (!screen.classList.contains("active") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches) {
    showScreen(returnScreen);
    onClose?.();
    return;
  }

  screen.classList.add("closing");
  showScreen(returnScreen, id);
  setTimeout(() => {
    if (!screen.classList.contains("closing")) return;
    screen.classList.remove("closing");
    if (id === "changelogViewer") screen.hidden = true;
    onClose?.();
  }, ["completionScreen", "gameOverScreen"].includes(id)
    ? FINISH_CLOSE_ANIMATION_MS
    : SCREEN_CLOSE_ANIMATION_MS);
}

function showScreen(id, closingScreenId = null) {
  if (id !== "gameScreen" && resumeCountdownTimer) {
    clearInterval(resumeCountdownTimer);
    resumeCountdownTimer = null;
    showPauseMenu();
  }
  completionShortcutPosition = 0;
  $("gameStats").hidden = id !== "gameScreen";
  $("gameControls").hidden = id !== "gameScreen";
  $("changelogViewer").hidden =
    id !== "changelogViewer" && closingScreenId !== "changelogViewer";
  document.querySelectorAll(".screen").forEach(s => {
    if (s.id === closingScreenId) {
      s.classList.remove("active");
      return;
    }
    s.classList.remove("active", "closing");
  });
  if (id !== "chooseScreen") {
    $("chooseScreen").classList.remove(
      "fading-from-game",
      "leaving-to-game",
      "fading-from-finish"
    );
  } else {
    $("chooseScreen").classList.toggle(
      "fading-from-finish",
      ["completionScreen", "gameOverScreen"].includes(closingScreenId)
    );
  }
  $(id).classList.add("active");
  const inGame = id === "gameScreen";
  $("githubLink").hidden = inGame;
  $("changelogLink").hidden = inGame;
  $("settingsLink").classList.toggle("inGame", inGame);
  $("exitToMainMenu").hidden = !inGame;
  updateBeerBackgroundVisibility();
  if (inGame && running && !gamePaused) wakeGameLoop();
  else if (!inGame) stopGameLoop();
}

function fitStage() {
  const scale = Math.min(innerWidth / 1920, innerHeight / 1080);
  $("stage").style.transform = `translate(-50%, -50%) scale(${scale})`;
  document.documentElement.style.setProperty("--stage-scale", String(scale));
  const stageLeft = (innerWidth - 1920 * scale) / 2;
  const fullscreen = Boolean(document.fullscreenElement) ||
    matchMedia("(display-mode: fullscreen)").matches ||
    (innerHeight >= screen.height - 2 && innerWidth >= screen.width - 2);
  $("gameControls").classList.toggle("fullscreenStats", fullscreen);
  $("gameControls").style.left = `${fullscreen ? stageLeft + 36 * scale : 12}px`;
  $("gameControls").style.top = `${fullscreen ? (innerHeight - 1080 * scale) / 2 + 36 * scale : 24}px`;
  updateCanvasResolution();
}

let stageResizeFrame = 0;
function scheduleStageFit() {
  if (stageResizeFrame) return;
  stageResizeFrame = requestAnimationFrame(() => {
    stageResizeFrame = 0;
    fitStage();
  });
}
addEventListener("resize", scheduleStageFit);
document.addEventListener("fullscreenchange", scheduleStageFit);

function buildChooseScreen() {
  $("cards").innerHTML = "";

  girls.forEach((girl, i) => {
    const card = document.createElement("div");
    card.className = "card";
    const cover = photoElement(girl, 0, undefined, true);
    card.appendChild(cover);
    card.onclick = () => beginGameFromMenu(i);
    $("cards").appendChild(card);
  });
}

function showChooseScreen() {
  $("cards").dispatchEvent(new CustomEvent("restore-page", { detail: 0 }));
  const activeFinishScreen = ["completionScreen", "gameOverScreen"].find(id =>
    $(id).classList.contains("active")
  );
  if (activeFinishScreen) closeScreenWithAnimation(activeFinishScreen, "chooseScreen");
  else showScreen("chooseScreen");
}

let enteringGameFromMenu = false;
function beginGameFromMenu(girlIndex) {
  if (enteringGameFromMenu) return;
  enteringGameFromMenu = true;
  const chooseScreen = $("chooseScreen");
  const finishTransition = event => {
    if (event && (event.target !== chooseScreen || event.animationName !== "menu-to-game")) return;
    if (!enteringGameFromMenu) return;
    clearTimeout(transitionFallback);
    chooseScreen.removeEventListener("animationend", finishTransition);
    enteringGameFromMenu = false;
    startGame(girlIndex);
  };
  chooseScreen.addEventListener("animationend", finishTransition);
  chooseScreen.classList.add("leaving-to-game");
  const transitionFallback = setTimeout(() => finishTransition(), 450);
}

$("settingsBtn").onclick = openSettings;
$("settingsLink").onclick = openSettings;
$("settingsBackBtn").onclick = () => closeScreenWithAnimation(
  "settingsScreen",
  settingsReturnScreen,
  () => {
    if (settingsWillResumeGame && settingsReturnScreen === "gameScreen") resumeFromPause();
    settingsWillResumeGame = false;
  }
);
addEventListener("keydown", captureActionKey, true);
for (const action of ["hidePhotos", "pause"]) {
  const button = $(`bind${action === "hidePhotos" ? "Hide" : "Pause"}Key`);
  button.onclick = () => startActionKeyBinding(action);
  button.onblur = () => {
    if (listeningForActionKey === action) cancelActionKeyBinding();
  };
}
$("githubLink").onclick = () => window.open("https://github.com/Claudiu3110/Catch-The-Beer", "_blank", "noopener,noreferrer");
$("changelogLink").onclick = () => openChangelog();
$("changelogClose").onclick = () => closeChangelog();
document.querySelectorAll(".settingsTab").forEach(button => {
  button.onclick = () => showSettingsTab(button.dataset.tab);
});
$("languageSelect").onchange = () => {
  const previousMusicTrackId = musicTrackId;
  const chosen = $("languageSelect").value;
  currentLanguage = isKnownLanguage(chosen) ? chosen : "ro";
  applyLanguage();
  if (musicTrackId !== previousMusicTrackId) startMusic();
  if (settingsDatabase) saveSettings().catch(reportPersistenceError);
};
$("darkModeToggle").onchange = () => {
  darkMode = $("darkModeToggle").checked;
  applyDarkMode();
  if (settingsDatabase) saveSettings().catch(reportPersistenceError);
};
$("musicTrackSelect").onchange = () => {
  if ($("musicTrackSelect").value !== "none" &&
      !getAvailableMusicTracks().some(track => track.id === $("musicTrackSelect").value)) {
    $("musicTrackSelect").value = musicTrackId;
    return;
  }
  musicTrackId = $("musicTrackSelect").value;
  startMusic();
  if (settingsDatabase) saveSettings().catch(reportPersistenceError);
};
$("musicVolume").oninput = () => {
  musicVolume = Number($("musicVolume").value);
  updateMusicVolumeDisplay();
  if (fileMusicAudio) fileMusicAudio.volume = musicVolume;
  if (settingsDatabase) scheduleSettingsSave();
};
$("controlSensitivity").oninput = () => {
  controlSensitivity = Number($("controlSensitivity").value);
  updateControlSettingsUI();
  if (settingsDatabase) scheduleSettingsSave();
};
$("controlSensitivity").onchange = () => {
  if (settingsDatabase) saveSettings().catch(reportPersistenceError);
};

let resumeCountdownTimer = null;

function showPauseMenu() {
  const now = performance.now();
  if (photoPauseUntil > lastTime) photoPauseUntil += now - lastTime;
  lastTime = now;
  gamePaused = true;
  stopGameLoop();
  $("pausePanel").classList.remove("counting-down");
  clearGameKeys();
  $("pauseMenu").hidden = false;
  $("pauseActions").hidden = false;
  $("resumeCountdown").hidden = true;
}

function resetPauseMenu() {
  clearInterval(resumeCountdownTimer);
  resumeCountdownTimer = null;
  gamePaused = false;
  $("pausePanel").classList.remove("counting-down");
  $("pauseMenu").hidden = true;
}

function resumeFromPause() {
  if (!gamePaused || resumeCountdownTimer) return;
  $("pausePanel").classList.add("counting-down");
  $("pauseActions").hidden = true;
  $("resumeCountdown").hidden = false;
  $("resumeCountdown").textContent = "2";
  const endsAt = performance.now() + 2000;
  resumeCountdownTimer = setInterval(() => {
    const remaining = Math.ceil((endsAt - performance.now()) / 1000);
    if (remaining > 0) {
      $("resumeCountdown").textContent = String(remaining);
    } else {
      // Preserve any remaining photo-unlock pause up to this exact resume time.
      const now = performance.now();
      if (photoPauseUntil > lastTime) photoPauseUntil += now - lastTime;
      lastTime = now;
      resetPauseMenu();
      wakeGameLoop();
      $("pauseResumeBtn").blur();
    }
  }, 50);
}

$("pauseResumeBtn").onclick = resumeFromPause;
let leavingGameForMenu = false;
function returnToMainMenu() {
  if (leavingGameForMenu) return;
  resetPauseMenu();
  running = false;
  const gameScreen = $("gameScreen");
  if (!gameScreen.classList.contains("active")) {
    showChooseScreen();
    return;
  }

  leavingGameForMenu = true;
  const finishTransition = event => {
    if (event && (event.target !== gameScreen || event.animationName !== "game-to-menu")) return;
    if (!leavingGameForMenu) return;
    clearTimeout(transitionFallback);
    gameScreen.removeEventListener("animationend", finishTransition);
    leavingGameForMenu = false;
    $("chooseScreen").classList.add("fading-from-game");
    showChooseScreen();
    gameScreen.classList.remove("leaving-to-menu");
  };
  gameScreen.addEventListener("animationend", finishTransition);
  gameScreen.classList.add("leaving-to-menu");
  const transitionFallback = setTimeout(() => finishTransition(), 450);
}
$("pauseMainMenuBtn").onclick = returnToMainMenu;
$("exitToMainMenu").onclick = returnToMainMenu;

addEventListener("keydown", event => {
  if (event.code !== actionKeys.pause || event.ctrlKey || event.altKey || event.metaKey ||
      !running || !$("gameScreen").classList.contains("active") ||
      !$("photoViewer").hidden ||
      event.target.closest?.("input, textarea, select, [contenteditable]")) return;
  event.preventDefault();
  if (event.repeat) return;
  if (gamePaused) resumeFromPause();
  else {
    showPauseMenu();
    $("pauseResumeBtn").focus();
  }
});
$("completionBackBtn").onclick = showChooseScreen;
$("gameOverNewGameBtn").onclick = () => {
  startGame(currentGirlIndex);
};
$("gameOverBackBtn").onclick = showChooseScreen;


function setMusicUnlocked() {
  musicUnlocked = true;
  removeEventListener("pointerdown", unlockMusic);
  removeEventListener("keydown", unlockMusic);
}

function unlockMusic() {
  if (musicUnlocked || !$("loadingScreen").hidden) return;
  startMusic();
}
addEventListener("pointerdown", unlockMusic);
addEventListener("keydown", unlockMusic);

function playRandomTrack() {
  if (musicTrackId === "none") return;
  musicTrackId = pickRandomTrackId(musicTrackId);
  $("musicTrackSelect").value = musicTrackId;
  startMusic();
}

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
  const tracks = getAvailableMusicTracks();
  const track = tracks.find(item => item.id === musicTrackId);
  if (!track || musicTrackId === "none") {
    stopMusic();
    return;
  }
  if (track.src && fileMusicAudio &&
      fileMusicAudio.src === new URL(track.src, document.baseURI).href &&
      !fileMusicAudio.paused && !fileMusicAudio.ended) {
    return;
  }
  stopMusic();
  const generation = musicPlaybackGeneration;

  if (track.src) {
    const audio = new Audio();
    fileMusicAudio = audio;
    audio.preload = "metadata";
    audio.loop = false;
    audio.volume = musicVolume;
    audio.src = track.src;
    audio.load();
    audio.addEventListener("ended", () => {
      if (generation === musicPlaybackGeneration && fileMusicAudio === audio) {
        playRandomTrack();
      }
    });
    audio.play().catch(error => {
      if (error.name === "NotAllowedError") {
        musicUnlocked = false;
      } else if (error.name !== "AbortError") {
        console.error(`Could not play music file "${track.src}":`, error);
      }
    });
    audio.addEventListener("playing", setMusicUnlocked, { once: true });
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


addEventListener("keydown", event => {
  if (event.repeat) return;

  const editing = event.target instanceof Element &&
    event.target.closest("input, textarea, select, [contenteditable]");
  if (!running || gamePaused || !$("gameScreen").classList.contains("active") || editing ||
      event.ctrlKey || event.altKey || event.metaKey) {
    completionShortcutPosition = 0;
    return;
  }

  const now = performance.now();
  if (completionShortcutPosition > 0 && now - completionShortcutLastPress > 2000) {
    completionShortcutPosition = 0;
  }

  if (event.key !== completionShortcutSequence[completionShortcutPosition]) {
    completionShortcutPosition = 0;
    return;
  }

  completionShortcutLastPress = now;
  completionShortcutPosition++;

  if (completionShortcutPosition === completionShortcutSequence.length) {
    completionShortcutPosition = 0;
    unlockedCount = currentGirl.photos.length;
    clearGameKeys();
    showCompletionScreen();
  }
});

function showCompletionScreen() {
  running = false;
  const photos = $("completionPhotos");
  photos.innerHTML = "";

  for (let p = 0; p < currentGirl.photos.length; p++) {
    const frame = document.createElement("div");
    frame.className = "completionPhoto";
    const photo = photoElement(currentGirl, p, undefined, true);
    if (photo instanceof HTMLImageElement) {
      photo.onclick = () => openPhotoViewer(photo.src, t("photo"));
    }
    frame.appendChild(photo);
    photos.appendChild(frame);
  }
  updatePhotoVisibility();
  showScreen("completionScreen");
}

function openPhotoViewer(src, alt) {
  const viewer = $("photoViewer");
  const image = $("photoViewerImage");
  resetPhotoZoom();
  image.src = src;
  image.alt = alt;
  viewer.hidden = false;
  $("photoViewerClose").focus();
}

function closePhotoViewer() {
  const viewer = $("photoViewer");
  if (viewer.hidden || viewer.classList.contains("closing")) return;

  const finishClose = () => {
    viewer.classList.remove("closing");
    viewer.hidden = true;
    $("photoViewerImage").removeAttribute("src");
    resetPhotoZoom();
  };

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    finishClose();
    return;
  }

  const handleAnimationEnd = event => {
    if (event.target !== viewer || event.animationName !== "photo-viewer-fade-out") return;
    viewer.removeEventListener("animationend", handleAnimationEnd);
    finishClose();
  };

  viewer.addEventListener("animationend", handleAnimationEnd);
  viewer.classList.add("closing");
}

let changelogRequest = 0;
let changelogReturnScreen = "chooseScreen";
let photoZoom = 1;
const PHOTO_VISIBILITY_KEY = "catch-the-beer:photos-blurred";
const PHOTO_VISIBILITY_TARGETS = {
  chooseScreen: {
    container: "cards",
    button: "choosePhotosVisibility",
    className: "photos-blurred",
    blurLabel: "blurPhotos",
    unblurLabel: "unblurPhotos",
  },
  gameScreen: {
    container: "hud",
    button: "gamePhotoVisibility",
    className: "photo-blurred",
    blurLabel: "blurPhoto",
    unblurLabel: "unblurPhoto",
  },
  gameOverScreen: {
    container: "gameOverPhotoPanel",
    button: "gameOverPhotoVisibility",
    className: "photo-blurred",
    blurLabel: "blurPhoto",
    unblurLabel: "unblurPhoto",
  },
  completionScreen: {
    container: "completionPhotos",
    button: "completionPhotosVisibility",
    className: "photos-blurred",
    blurLabel: "blurPhotos",
    unblurLabel: "unblurPhotos",
  },
};
let photosBlurred = false;
try {
  photosBlurred = localStorage.getItem(PHOTO_VISIBILITY_KEY) === "true";
} catch (error) {
  console.warn("Could not restore photo visibility preference:", error);
}

function updatePhotoVisibility() {
  Object.values(PHOTO_VISIBILITY_TARGETS).forEach(target => {
    const button = $(target.button);
    $(target.container).classList.toggle(target.className, photosBlurred);
    button.setAttribute("aria-pressed", String(photosBlurred));
    button.setAttribute("aria-label", t(photosBlurred ? target.unblurLabel : target.blurLabel));
  });
}

function setPhotosBlurred(blurred) {
  photosBlurred = blurred;
  updatePhotoVisibility();
  try {
    localStorage.setItem(PHOTO_VISIBILITY_KEY, String(photosBlurred));
  } catch (error) {
    console.warn("Could not save photo visibility preference:", error);
  }
}

function updatePhotoZoom() {
  $("photoViewerImage").style.setProperty("--photo-zoom", String(photoZoom));
}

function changePhotoZoom(amount) {
  photoZoom = Math.min(4, Math.max(1, photoZoom + amount));
  updatePhotoZoom();
}

function resetPhotoZoom() {
  photoZoom = 1;
  $("photoViewerImage").style.removeProperty("transform-origin");
  updatePhotoZoom();
}

async function translateLine(line, lang, translator) {
  if (!line.trim()) return line;
  if (translator) return translator.translate(line);
  const url = "https://api.mymemory.translated.net/get?q=" +
    encodeURIComponent(line) + "&langpair=en|" + lang;
  const response = await fetch(url);
  const data = await response.json();
  if (data.responseStatus !== 200) throw new Error("Translation service error");
  return data.responseData.translatedText;
}

function splitTranslationChunks(text, maxLength = 400) {
  const chunks = [];
  let lines = [];
  let length = 0;

  for (const line of text.split("\n")) {
    const lineLength = line.length + (lines.length ? 1 : 0);
    if (lines.length && length + lineLength > maxLength) {
      chunks.push(lines.join("\n"));
      lines = [];
      length = 0;
    }
    length += line.length + (lines.length ? 1 : 0);
    lines.push(line);
  }
  if (lines.length) chunks.push(lines.join("\n"));
  return chunks;
}

async function translateChangelog(english, lang) {
  if (lang === "en") return english;
  const bundledText = lang === "ro"
    ? window.CHANGELOG_TEXT_RO
    : lang === "hu"
      ? window.CHANGELOG_TEXT_HU
      : null;
  if (bundledText) {
    const bundled = bundledText.trim();
    try { localStorage.setItem(`changelog:${lang}:${english}`, bundled); } catch (error) { /* ignore */ }
    return bundled;
  }

  const cacheKey = `changelog:${lang}:${english}`;
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) return cached;
  } catch (error) { /* storage unavailable */ }

  let translator = null;
  try {
    if ("Translator" in self) {
      const options = { sourceLanguage: "en", targetLanguage: lang };
      if ((await Translator.availability(options)) !== "unavailable") {
        translator = await Translator.create(options);
      }
    }
  } catch (error) { translator = null; }

  let result;
  if (translator) {
    result = await translator.translate(english);
  } else {
    const chunks = splitTranslationChunks(english);
    const translatedChunks = new Array(chunks.length);
    let nextChunk = 0;
    async function translateNextChunk() {
      while (nextChunk < chunks.length) {
        const index = nextChunk++;
        translatedChunks[index] = await translateLine(chunks[index], lang, null);
      }
    }
    const workers = Math.min(4, chunks.length);
    await Promise.all(Array.from({ length: workers }, () => translateNextChunk()));
    result = translatedChunks.join("\n");
  }

  if (lang === "ro") result = result.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  try { localStorage.setItem(cacheKey, result); } catch (error) { /* ignore */ }
  return result;
}

function animateChangelogVersionContent(versionSection) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const content = versionSection.querySelector(".changelog-version-content");
  if (!content || typeof content.animate !== "function") return;

  content.getAnimations().forEach(animation => animation.cancel());
  const style = getComputedStyle(content);
  content.animate(
    [
      {
        height: "0px",
        paddingTop: "0px",
        paddingBottom: "0px",
        opacity: 0,
        overflow: "hidden",
        transform: "translateY(-12px)",
      },
      {
        height: style.height,
        paddingTop: style.paddingTop,
        paddingBottom: style.paddingBottom,
        opacity: 1,
        overflow: "hidden",
        transform: "translateY(0)",
      },
    ],
    { duration: 500, easing: "linear" }
  );
}

function renderChangelog(content) {
  const container = $("changelogText");
  container.replaceChildren();

  let versionSection = null;
  let versionContent = null;
  let entryList = null;
  let pendingCategory = null;
  let versionCount = 0;

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    if (!line.startsWith("==") && /\d+(?:\.\d+)+\s*$/.test(line)) {
      versionSection = document.createElement("details");
      versionSection.className = "changelog-version";
      versionSection.open = versionCount === 0;
      versionCount++;
      const currentVersion = versionSection;
      currentVersion.addEventListener("toggle", () => {
        if (!currentVersion.open) return;
        animateChangelogVersionContent(currentVersion);
        container.querySelectorAll(".changelog-version[open]").forEach(otherSection => {
          if (otherSection !== currentVersion) otherSection.open = false;
        });
      });

      const heading = document.createElement("summary");
      heading.className = "changelog-version-title";
      heading.textContent = line;
      versionContent = document.createElement("div");
      versionContent.className = "changelog-version-content";
      versionSection.append(heading, versionContent);
      container.append(versionSection);
      entryList = null;
      pendingCategory = null;
      continue;
    }

    const normalized = line.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const category = [
      {
        kind: "fixed",
        labels: [
          "fixed", "fixes", "fixes / adjustments", "adjustments",
          "reparat", "reparata", "reparari", "corectari",
          "corectari / ajustari", "ajustari", "javitva", "javitasok",
          "modositasok", "javitasok / modositasok"
        ]
      },
      {
        kind: "changes",
        labels: [
          "added", "added / removed", "adaugat", "adaugari", "adaugiri",
          "adaugari / eliminari", "adaugiri / eliminari", "hozzaadva",
          "hozzaadasok", "hozzaadasok / eltavolitasok", "ujdonsagok"
        ]
      },
      { kind: "removed", labels: ["removed", "eliminat", "eliminari", "eltavolitva", "eltavolitasok"] }
    ].find(item => item.labels.includes(normalized));

    if (category && versionSection) {
      pendingCategory = { ...category, label: line };
      entryList = null;
      continue;
    }

    const entry = line.match(/^==\s*(.*)$/);
    if (entry) {
      if (!versionSection) {
        const paragraph = document.createElement("p");
        paragraph.textContent = entry[1];
        container.append(paragraph);
        continue;
      }

      if (!entryList && pendingCategory) {
        const group = document.createElement("div");
        group.className = "changelog-category-group";

        const label = document.createElement("h3");
        label.className = `changelog-category changelog-category--${pendingCategory.kind}`;
        label.textContent = pendingCategory.label;

        entryList = document.createElement("ul");
        entryList.className = "changelog-entry-list";
        group.append(label, entryList);
        versionContent.append(group);
        pendingCategory = null;
      } else if (!entryList) {
        entryList = document.createElement("ul");
        entryList.className = "changelog-entry-list";
        versionContent.append(entryList);
      }

      const item = document.createElement("li");
      item.textContent = entry[1];
      entryList.append(item);
      continue;
    }

    const paragraph = document.createElement("p");
    paragraph.textContent = line;
    if (versionContent) versionContent.append(paragraph);
    else container.append(paragraph);
    entryList = null;
    pendingCategory = null;
  }
}

function openChangelog() {
  const activeScreen = document.querySelector(".screen.active");
  if (activeScreen?.id === "changelogViewer") return;
  changelogReturnScreen = activeScreen?.id || "chooseScreen";
  if (!$("photoViewer").hidden) closePhotoViewer();
  clearGameKeys();
  const text = $("changelogText");
  const english = (window.CHANGELOG_TEXT || "").trim();
  const request = ++changelogRequest;

  text.textContent = currentLanguage === "en" ? "" : t("changelogLoading");
  text.scrollTop = 0;
  showScreen("changelogViewer");
  $("changelogClose").focus();

  if (currentLanguage === "en") {
    renderChangelog(english);
    return;
  }
  translateChangelog(english, currentLanguage)
    .then(result => { if (request === changelogRequest) renderChangelog(result); })
    .catch(error => {
      console.error("Could not translate the changelog:", error);
      if (request === changelogRequest) renderChangelog(english);
    });
}

function closeChangelog(afterClose) {
  const onClose = () => {
    $("changelogLink").focus();
    afterClose?.();
  };
  if ($("changelogViewer").hidden) {
    onClose();
    return;
  }
  closeScreenWithAnimation("changelogViewer", changelogReturnScreen, onClose);
}

addEventListener("keydown", event => {
  if (event.key === "Escape" && !$("changelogViewer").hidden) {
    closeChangelog();
  }
});

$("photoViewer").onclick = event => {
  if (event.target === $("photoViewer")) closePhotoViewer();
};
$("photoViewerClose").onclick = closePhotoViewer;
Object.values(PHOTO_VISIBILITY_TARGETS).forEach(({ button }) => {
  $(button).onclick = () => setPhotosBlurred(!photosBlurred);
});
addEventListener("keydown", event => {
  if (event.code !== actionKeys.hidePhotos || event.repeat || event.ctrlKey ||
      event.altKey || event.metaKey) return;

  const activeScreen = document.querySelector(".screen.active");
  const visibilityTarget = PHOTO_VISIBILITY_TARGETS[activeScreen?.id];
  if (!visibilityTarget) return;

  event.preventDefault();
  $(visibilityTarget.button).click();
});
$("photoViewerImage").addEventListener("wheel", event => {
  event.preventDefault();
  const image = event.currentTarget;
  const bounds = image.getBoundingClientRect();
  const originX = ((event.clientX - bounds.left) / bounds.width) * 100;
  const originY = ((event.clientY - bounds.top) / bounds.height) * 100;
  image.style.transformOrigin = `${originX}% ${originY}%`;
  changePhotoZoom(event.deltaY < 0 ? 0.25 : -0.25);
}, { passive: false });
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
  if (photo instanceof HTMLImageElement) {
    photo.onclick = () => openPhotoViewer(photo.src, t("photo"));
  }
  $("gameOverPhotoWrap").appendChild(photo);
  updatePhotoVisibility();
  showScreen("gameOverScreen");
}
