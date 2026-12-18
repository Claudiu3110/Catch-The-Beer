const SESSION_STATE_KEY = "catch-the-beer:session:v1";
let sessionStateReady = false;

function saveSessionState() {
  if (!sessionStateReady) return;
  const game = currentGirl && crate
    ? {
        girlIndex: currentGirlIndex,
        cover: currentGirl.photos[0],
        score,
        unlockedCount,
        livesRemaining,
        extraLives,
        extraLivesCollected,
        extraLifeLevels,
        crateX: crate.x,
        spawnTimer,
        running: Boolean(running),
        paused: gamePaused,
        photoPause: Math.max(0, photoPauseUntil - performance.now()),
        beerSpawnOrder,
        beerSpawnIndex,
        items: items.map(item => ({
          x: item.x,
          y: item.y,
          speed: item.speed,
          beerIndex: item.isExtraLife ? -1 : beerImages.indexOf(item.beer),
        })),
      }
    : null;
  const photo = $("photoViewerImage");
  const state = {
    screen: document.querySelector(".screen.active")?.id || "chooseScreen",
    settingsReturnScreen,
    changelogReturnScreen,
    settingsTab: document.querySelector(".settingsTab.active")?.dataset.tab,
    pages: Object.fromEntries(
      ["cards", "completionPhotos"].map(id => [
        id,
        Number($(id === "cards" ? "cardDots" : "completionDots")
          .querySelector(".active")?.dataset.page || 0),
      ])
    ),
    photo: $("photoViewer").hidden
      ? null
      : { src: photo.getAttribute("src"), alt: photo.alt },
    changelogScroll: $("changelogText").scrollTop,
    game,
  };
  try {
    localStorage.setItem(SESSION_STATE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("Could not save the current view:", error);
  }
}

function getCurrentPhotoPath(path) {
  return typeof path === "string" ? path.replace(/\.png$/i, ".webp") : "";
}

function isValidSavedGame(game) {
  if (!game || !Number.isInteger(game.girlIndex) || !girls[game.girlIndex]) {
    return false;
  }

  const girl = girls[game.girlIndex];
  const hasValidScore = Number.isFinite(game.score) && game.score >= 0;
  const hasValidProgress = Number.isInteger(game.unlockedCount) &&
    game.unlockedCount >= 1 &&
    game.unlockedCount <= girl.photos.length;
  const hasValidLives = Number.isInteger(game.livesRemaining) &&
    game.livesRemaining >= 0 &&
    game.livesRemaining <= GAME_SETTINGS.lives.count + game.score;
  const hasValidExtraLives = game.extraLives === undefined ||
    (Number.isInteger(game.extraLives) &&
      game.extraLives >= 0 &&
      game.extraLives <= game.livesRemaining);
  const hasValidCollectedExtraLives = game.extraLivesCollected === undefined ||
    (Number.isInteger(game.extraLivesCollected) &&
      game.extraLivesCollected >= 0 &&
      game.extraLivesCollected <= GAME_SETTINGS.extraLife.maxPerGame &&
      Array.isArray(game.extraLifeLevels) &&
      game.extraLifeLevels.length <= game.extraLivesCollected &&
      game.extraLifeLevels.every(level =>
        Number.isInteger(level) &&
        level >= 1 &&
        level <= game.unlockedCount
      ));

  return girl.photos[0] === getCurrentPhotoPath(game.cover) &&
    [game.score, game.unlockedCount, game.livesRemaining, game.crateX, game.spawnTimer]
      .every(Number.isFinite) &&
    hasValidScore &&
    hasValidProgress &&
    hasValidLives &&
    hasValidExtraLives &&
    hasValidCollectedExtraLives &&
    Array.isArray(game.items);
}

function restoreSavedGame(game) {
  currentGirlIndex = game.girlIndex;
  currentGirl = girls[currentGirlIndex];
  ensureUnlockPoints(currentGirl.photos.length);
  score = game.score;
  unlockedCount = game.unlockedCount;
  updateGameProgress();
  livesRemaining = game.livesRemaining;
  extraLives = Number.isInteger(game.extraLives)
    ? game.extraLives
    : Math.max(0, game.livesRemaining - GAME_SETTINGS.lives.count);

  if (Number.isInteger(game.extraLivesCollected)) {
    extraLivesCollected = game.extraLivesCollected;
    extraLifeLevels = [...game.extraLifeLevels];
  } else {
    extraLivesCollected = Math.min(
      GAME_SETTINGS.extraLife.maxPerGame,
      Math.max(extraLives, game.livesRemaining - GAME_SETTINGS.lives.count)
    );
    extraLifeLevels = Array(extraLivesCollected).fill(game.unlockedCount);
  }

  crate = {
    x: Math.max(0, Math.min(W - GAME_SETTINGS.catcherWidth, game.crateX)),
    w: GAME_SETTINGS.catcherWidth,
    h: GAME_SETTINGS.catcherHeight,
  };
  spawnTimer = game.spawnTimer;
  photoPauseUntil = performance.now() + Math.max(0, Number(game.photoPause) || 0);
  items = game.items
    .filter(item => Number.isInteger(item.beerIndex) &&
      (item.beerIndex === -1 || beerImages[item.beerIndex]) &&
      [item.x, item.y, item.speed].every(Number.isFinite))
    .map(({ beerIndex, ...item }) => ({
      ...item,
      beer: beerIndex === -1 ? extraLifeBeer : beerImages[beerIndex],
      isExtraLife: beerIndex === -1,
    }));
  beerSpawnOrder = Array.isArray(game.beerSpawnOrder)
    ? game.beerSpawnOrder.filter(index => Number.isInteger(index) && beerImages[index])
    : [];
  beerSpawnIndex = Math.max(
    0,
    Math.min(beerSpawnOrder.length, Number(game.beerSpawnIndex) || 0)
  );
  $("score").textContent = String(score);
  $("lives").hidden = !livesEnabled;
  $("livesGroup").hidden = !livesEnabled;
  updateLivesDisplay();
  updateSidePanel(unlockedCount - 1);
}

async function restoreSessionState() {
  try {
    const saved = JSON.parse(localStorage.getItem(SESSION_STATE_KEY) || "null");
    if (!saved) return;
    const screens = new Set([...document.querySelectorAll(".screen")].map(el => el.id));
    const validScreen = id => screens.has(id) ? id : "chooseScreen";
    let screen = validScreen(saved.screen);
    const game = saved.game;
    const validGame = isValidSavedGame(game);

    if (validGame) {
      restoreSavedGame(game);
    }

    const gameScreens = new Set(["gameScreen", "completionScreen", "gameOverScreen"]);
    const safeScreen = id => !validGame && gameScreens.has(id) ? "chooseScreen" : validScreen(id);
    settingsReturnScreen = safeScreen(saved.settingsReturnScreen);
    if (settingsReturnScreen === "settingsScreen" || settingsReturnScreen === "changelogViewer") {
      settingsReturnScreen = "chooseScreen";
    }
    changelogReturnScreen = safeScreen(saved.changelogReturnScreen);
    if (changelogReturnScreen === "changelogViewer") changelogReturnScreen = "chooseScreen";
    screen = safeScreen(screen);
    const neededScreens = [screen, settingsReturnScreen, changelogReturnScreen];
    if (validGame && neededScreens.includes("completionScreen")) showCompletionScreen();
    if (validGame && neededScreens.includes("gameOverScreen")) showGameOverScreen();
    showSettingsTab(saved.settingsTab === "music" ? "music" : "display");
    updateSettingsBackButton();
    if (screen === "changelogViewer") {
      showScreen(changelogReturnScreen);
      openChangelog();
    } else {
      showScreen(screen);
    }

    await Promise.resolve();
    for (const id of ["cards", "completionPhotos"]) {
      $(id).dispatchEvent(new CustomEvent("restore-page", { detail: saved.pages?.[id] }));
    }
    if (saved.photo && currentGirl?.photos.some(src =>
      new URL(src, location.href).href === new URL(saved.photo.src, location.href).href)) {
      openPhotoViewer(saved.photo.src, saved.photo.alt || t("photo"));
    }
    $("changelogText").scrollTop = Number(saved.changelogScroll) || 0;
    if (screen === "changelogViewer" && saved.changelogScroll > 0 && currentLanguage !== "en") {
      const observer = new MutationObserver(() => {
        $("changelogText").scrollTop = saved.changelogScroll;
        observer.disconnect();
      });
      observer.observe($("changelogText"), { childList: true });
    }
    if (validGame) {
      running = Boolean(game.running) && (!livesEnabled || livesRemaining > 0);
      if (game.paused && running) showPauseMenu();
      lastTime = performance.now();
      if (running) scheduleGameLoop();
    }
  } catch (error) {
    console.warn("Could not restore the previous view:", error);
    running = false;
    showScreen("chooseScreen");
  } finally {
    sessionStateReady = true;
  }
}

addEventListener("pagehide", saveSessionState);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) saveSessionState();
});
for (const event of ["click", "change", "wheel", "touchend", "keydown"]) {
  document.addEventListener(event, () => setTimeout(saveSessionState, 0));
}
setInterval(saveSessionState, 5000);
