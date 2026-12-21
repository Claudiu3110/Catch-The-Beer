const GIRL_IDS = [
  "ec", "lg", "na", "ms", "lc", "fm", "lr", "sb", "af",
  "nk", "sd", "er", "ad", "mm", "rr", "md", "pg", "al",
];
const PHOTO_UNLOCK_POINTS = [25, 50, 85, 135, 200];
const GIRL_PHOTO_COUNT = PHOTO_UNLOCK_POINTS.length + 1;

const MUSIC_FOLDER = "assets/music";
const createMusicTrack = (id, name, fileName = id) => ({
  id,
  name,
  src: `${MUSIC_FOLDER}/${fileName}.mp3`,
});

const MISC = "assets/misc/";
const SMALL_BEER = { width: 100, height: 150 };

const GAME_SETTINGS = {
  standardGirls: GIRL_IDS.map(id => ({
    folder: `assets/girls/${id}`,
    photoNames: Array.from(
      { length: GIRL_PHOTO_COUNT },
      (_, index) => `${index + 1}.webp`
    ),
  })),


  menuTagline: {
    fontSize: 50,
    angle: 45,
    top: 180,
    left: 1590,
    width: 330,
  },

  catcherImagePath:  MISC + "catcher.webp",
  catcherWidth: 210,
  catcherHeight: 164,

  lifeBottleImagePath: MISC + "lives.webp",
  lives: {
    enabled: true,
    count: 3,
  },
  extraLife: {
    path:  MISC + "lives-gold.webp",
    width: 60,
    height: 180,
    firstChance: 0.0032,
    secondChance: 0.000032,
    maxPerGame: 2,
  },

  crateSpeed: 900,
  beerSpeedMinimum: 200,
  beerSpeedRandomRange: 80,
  beerSpeedPerPoint: 3,
  speedIncreasePerPhoto: 0.15,
  photoChangePauseSeconds: 2,
  targetFallingBottles: 4,
  minimumSpawnDelay: 0.05,

  beerImages: [
    { path: MISC + "beer.webp",    width: 250, height: 450 },
    { path: MISC + "beer2.webp",   ...SMALL_BEER },
    { path: MISC + "beer3.webp",   width: 80, height: 150 },
    { path: MISC + "beer4.webp",   ...SMALL_BEER },
    { path: MISC + "beerbig.webp", ...SMALL_BEER },
  ],

  photoUnlockPoints: [...PHOTO_UNLOCK_POINTS],
  bottlePoints: 1,
  mainMusic: createMusicTrack("ochiitai", "Ochii Tai"),
  additionalMusic: [
    createMusicTrack("inimamaiars", "La inima m-ai ars"),
    createMusicTrack("saruptlantudeiubire", "S-a rupt lantul de iubire"),
    createMusicTrack("parroscat", "Fata cu par roscat"),
    createMusicTrack("dragostedintei", "Dragoste din tei"),
    createMusicTrack("haiinmercedes", "Hai in Mercedes"),
    createMusicTrack("jumatatetujumatat", "Jumatate tu jumatate eu", "jumatatetujumatateeu"),
    createMusicTrack("nupottraifaratine", "Nu pot trai fara tine"),
    createMusicTrack("saiubestidouafemei", "Sa iubesti doua femei"),
    createMusicTrack("dalibomba", "Dali Bomba"),
    createMusicTrack("multabranzatelemea", "Multa branza telemea"),
    createMusicTrack("jinglebells", "Jingle Bells"),
    createMusicTrack("murutmargaritar", "Marut Margaritar", "marutmargaritar"),
  ],
};






const translated = (ro, en, hu) => ({ ro, en, hu });

const TRANSLATIONS = {
  pageTitle: translated("Prinde Berea", "Catch the Beer", "Kapd el a sört"),
  menuTitle: translated("Prinde Berea", "Catch The Beer", "Kapd el a sört"),
  loading: translated("Se incarca...", "Loading...", "Betöltés..."),
  menuSubtitle: translated("Alege o fata", "Choose a girl", "Válassz egy lányt"),
  menuTagline: translated("Dezbraca-ne!", "Undress us!", "Vetkőztess le minket!"),
  settings: translated("Setari", "Settings", "Beállítások"),
  tabDisplay: translated("Afisare", "Display", "Megjelenítés"),
  tabMusic: translated("Muzica", "Music", "Zene"),
  tabControls: translated("Comenzi", "Controls", "Irányítás"),
  darkMode: translated("Mod intunecat", "Dark mode", "Sötét mód"),
  language: translated("Limba", "Language", "Nyelv"),
  music: translated("Muzica", "Music", "Zene"),
  volume: translated("Volum", "Volume", "Hangerő"),
  pointerSensitivity: translated("Sensibilitate mouse", "Mouse sensitivity", "Egér érzékenysége"),
  controlActions: translated("Actiuni in joc", "Game actions", "Játékbeli műveletek"),
  hidePhotosAction: translated("Ascunde fotografiile", "Hide photos", "Fotók elrejtése"),
  pauseAction: translated("Pauza / continua", "Pause / resume", "Szünet / folytatás"),
  changeKey: translated("Schimba tasta", "Change key", "Billentyű módosítása"),
  pressKey: translated("Apasa o tasta...", "Press a key...", "Nyomj le egy billentyűt..."),
  keyAlreadyUsed: translated(
    "Tasta este deja folosita.",
    "That key is already assigned.",
    "Ez a billentyű már hozzá van rendelve."
  ),
  bindingCancelled: translated("Modificare anulata.", "Key change cancelled.", "Billentyűcsere megszakítva."),
  spaceKey: translated("Spatiu", "Space", "Szóköz"),
  off: translated("Oprit", "Off", "Ki"),
  backToMenu: translated("Inapoi la meniu", "Back to menu", "Vissza a menübe"),
  back: translated("Inapoi", "Back", "Vissza"),
  resumeGame: translated("Continua jocul", "Resume game", "Játék folytatása"),
  paused: translated("Pauza", "Paused", "Szünet"),
  mainMenu: translated("Meniu principal", "Main menu", "Főmenü"),
  congratulations: translated("Felicitari!", "Congratulations!", "Gratulálunk!"),
  completionMessage: translated(
    "Ai deblocat toate pozele!",
    "You unlocked all the photos!",
    "Feloldottad az összes képet!"
  ),
  backToGirls: translated("Inapoi la meniu", "Back to menu", "Vissza a menübe"),
  gameOver: translated("GAME OVER", "GAME OVER", "JÁTÉK VÉGE"),
  beersCaught: translated("Beri prinse", "Beers caught", "Elkapott sörök"),
  points: translated("Puncte", "Points", "Pontok"),
  lives: translated("Vieti", "Lives", "Életek"),
  newGame: translated("Joc nou", "New game", "Új játék"),
  close: translated("Inchide", "Close", "Bezárás"),
  githubLabel: translated(
    "Viziteaza Claudiu3110 pe GitHub",
    "Visit Claudiu3110 on GitHub",
    "Claudiu3110 megtekintése a GitHubon"
  ),
  changelogLabel: translated(
    "Deschide istoricul modificarilor",
    "Open the changelog",
    "Változásnapló megnyitása"
  ),
  changelogTitle: translated("Istoric modificari", "Changelog", "Változásnapló"),
  changelogLoading: translated("Se incarca...", "Loading...", "Betöltés..."),
  photoViewerLabel: translated("Poza pe tot ecranul", "Full-screen photo", "Teljes képernyős fotó"),
  closePhotoLabel: translated("Inchide poza", "Close full-screen photo", "Teljes képernyős fotó bezárása"),
  blurPhoto: translated("Estompeaza fotografia", "Blur photo", "Fotó elhomályosítása"),
  unblurPhoto: translated("Elimina estomparea fotografiei", "Unblur photo", "Fotó élesítése"),
  blurPhotos: translated("Estompeaza fotografiile", "Blur photos", "Fotók elhomályosítása"),
  unblurPhotos: translated("Elimina estomparea fotografiilor", "Unblur photos", "Fotók élesítése"),
  photo: translated("Poza", "Photo", "Fotó"),
  livesRemaining: translated(
    remaining => `Vieti ramase: ${remaining}`,
    remaining => `Lives remaining: ${remaining}`,
    remaining => `Hátralévő életek: ${remaining}`
  ),
  persistenceError: translated(
    "Pusca sistemu boss",
    "The system broke, boss",
    "Nem sikerült menteni a beállításokat."
  ),
};

let currentLanguage = "ro";

function t(key, ...args) {
  const value = TRANSLATIONS[key]?.[currentLanguage] ?? TRANSLATIONS[key]?.ro ?? key;
  return typeof value === "function" ? value(...args) : value;
}

function isKnownLanguage(code) {
  return Object.prototype.hasOwnProperty.call(TRANSLATIONS.pageTitle, code);
}
