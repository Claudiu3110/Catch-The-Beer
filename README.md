<h1 align="center">
  <img src="assets/icons/catch-the-beer-wordmark.svg" alt="Catch The Beer" width="560">
</h1>

<p align="center">
  A fun browser game where you catch falling bottles, keep your run going, and unlock new photos of hot girls as you progress.
</p>

<p align="center">
  <a href="https://github.com/Claudiu3110/Catch-The-Beer/releases/latest">
    <img alt="Latest release" src="https://img.shields.io/github/v/release/Claudiu3110/Catch-The-Beer?label=latest%20release">
  </a>
  <a href="https://github.com/Claudiu3110/Catch-The-Beer/commits/main">
    <img alt="Latest commit" src="https://img.shields.io/github/last-commit/Claudiu3110/Catch-The-Beer?label=latest%20commit">
  </a>
</p>


<p align="center">
  <a href="https://catchthebeer.xyz/">
    <img src="https://img.shields.io/badge/-PLAY%20ONLINE-2e8b3a?style=for-the-badge" alt="Play Catch The Beer online">
  </a>
</p>

## Table of contents

- [About the game](#about-the-game)
- [Screenshots](#screenshots)
- [Controls](#controls)
- [Features](#features)
- [Download and install](#download-and-install)
- [Project structure](#project-structure)
- [Issues and contributions](#issues-and-contributions)

## About the game

Choose a girl and catch the falling bottles of beer. Each bottle adds one point, while every miss costs one of your three lives. Reach scores of **25, 50, 85, 135, and 200** to complete the set and succesfully undress the chosen girl.

## Screenshots

<hr>

<table width="100%" cellpadding="0" cellspacing="0">
  <thead>
    <tr>
      <th width="49%" align="center">Normal Theme</th>
      <th width="1" bgcolor="#ffffff" style="padding:0"></th>
      <th width="49%" align="center">Christmas Theme</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center">
        <strong>Loading screen</strong><br>
        <img src="assets/screenshots/normal-loading.png" alt="Normal theme loading screen" width="100%">
      </td>
      <td width="1" bgcolor="#ffffff" style="padding:0" rowspan="5"></td>
      <td align="center">
        <strong>Loading screen</strong><br>
        <img src="assets/screenshots/christmas-loading.png" alt="Christmas theme loading screen" width="100%">
      </td>
    </tr>
    <tr>
      <td align="center">
        <strong>Main menu</strong><br>
        <img src="assets/screenshots/normal-main-menu.png" alt="Normal theme main menu" width="100%">
      </td>
      <td align="center">
        <strong>Main menu</strong><br>
        <img src="assets/screenshots/christmas-main-menu.png" alt="Christmas theme main menu" width="100%">
      </td>
    </tr>
    <tr>
      <td align="center">
        <strong>Gameplay</strong><br>
        <img src="assets/screenshots/normal-gameplay.png" alt="Normal theme gameplay" width="100%">
      </td>
      <td align="center">
        <strong>Gameplay</strong><br>
        <img src="assets/screenshots/christmas-gameplay.png" alt="Christmas theme gameplay" width="100%">
      </td>
    </tr>
    <tr>
      <td align="center">
        <strong>Game over</strong><br>
        <img src="assets/screenshots/normal-game-over.png" alt="Normal theme game over screen" width="100%">
      </td>
      <td align="center">
        <strong>Game over</strong><br>
        <img src="assets/screenshots/christmas-game-over.png" alt="Christmas theme game over screen" width="100%">
      </td>
    </tr>
    <tr>
      <td align="center">
        <strong>Gallery complete</strong><br>
        <img src="assets/screenshots/normal-gallery-complete.png" alt="Normal theme gallery completion screen" width="100%">
      </td>
      <td align="center">
        <strong>Gallery complete</strong><br>
        <img src="assets/screenshots/christmas-gallery-complete.png" alt="Christmas theme gallery completion screen" width="100%">
      </td>
    </tr>
  </tbody>
</table>

<hr>

<p align="center"><em>More themes coming soon.</em></p>

## Controls

<table border="1" cellpadding="8" cellspacing="0">
  <thead>
    <tr>
      <th align="center">Control</th>
      <th align="center">How to use it</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Move the catcher</td>
      <td>Use the mouse, press <strong>← / →</strong> or <strong>A / D</strong>, or drag on a touchscreen.</td>
    </tr>
    <tr>
      <td>Pause or resume</td>
      <td>Press <strong>Space</strong>.</td>
    </tr>
    <tr>
      <td>Hide or show photos</td>
      <td>Press <strong>F2</strong> or select the eye button.</td>
    </tr>
    <tr>
      <td>Browse photo pages</td>
      <td>Scroll over the gallery to browse its pages, or select a page dot.</td>
    </tr>
    <tr>
      <td>Zoom an opened photo</td>
      <td>Scroll the mouse wheel over an open photo to zoom in or out.</td>
    </tr>
  </tbody>
</table>

You can reassign keys under **Settings → Controls**. Mouse sensitivity can be adjusted there as well.

## Features

| Feature | Description |
| --- | --- |
| Girl galleries | Explore **18 girls**, each with **6 photos**. |
| Golden bottles | Catching a rare golden bottle grants an extra life, up to two per run. |
| Rising challenge | Bottle speed increases as your score rises. |
| Customization | Choose your music, language, and controls, or enable dark mode. |
| Seasonal theme | A dedicated theme is available during the holiday seasons. |

## Download and install

1. Visit the [Releases page](https://github.com/Claudiu3110/Catch-The-Beer/releases).
2. Open the latest release and locate its **Assets** section.
3. Download `Catch-The-Beer.7z`.
4. Extract the archive using 7-Zip or another compatible utility.
5. Open the extracted folder and launch `index.html` in an up-to-date browser.

Keep the extracted folders together so the game can load its images, music, and scripts.

## Project structure

<table border="1" cellpadding="8" cellspacing="0">
  <thead>
    <tr>
      <th align="center">File or folder</th>
      <th align="center">What you'll find</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><a href="index.html">index.html</a></td>
      <td>Main entry point; it loads the game interface, stylesheets, and scripts.</td>
    </tr>
    <tr>
      <td><a href="js/">js/</a></td>
      <td>
        <ul>
          <li><a href="js/game.js">game.js</a> — Handles bottle movement, scoring, lives, and gallery progression.</li>
          <li><a href="js/screens.js">screens.js</a> — Manages menus, gallery selection, settings, and music options.</li>
          <li><a href="js/main.js">main.js</a> — Initializes the game and manages the loading screen and seasonal presentation.</li>
          <li><a href="js/config.js">config.js</a> — Defines game settings, gallery data, music tracks, language text, and unlock milestones.</li>
          <li><a href="js/cards-scroll.js">cards-scroll.js</a> — Manages gallery pagination and photo-card navigation.</li>
          <li><a href="js/session-state.js">session-state.js</a> — Saves and restores the current game and screen state.</li>
          <li><a href="js/changelog.js">changelog.js</a> — Provides the release notes shown in the game.</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td><a href="css/">css/</a></td>
      <td>
        <ul>
          <li><a href="css/game.css">game.css</a> — Styles the playfield, game canvas, and progress display.</li>
          <li><a href="css/main.css">main.css</a> — Styles the main menu, settings, and interface controls.</li>
          <li><a href="css/screen.css">screen.css</a> — Defines screen layouts and theme colors.</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td><a href="assets/">assets/</a></td>
      <td>
        <ul>
          <li><a href="assets/girls/">girls/</a> — Gallery images used in the game.</li>
          <li><a href="assets/misc/">misc/</a> — Beer, catcher, and lives images used in the game.</li>
          <li><a href="assets/music/">music/</a> — Music tracks available in the game.</li>
          <li><a href="assets/icons/">icons/</a> — Language-specific favicons and the README wordmark.</li>
          <li><a href="assets/screenshots/">screenshots/</a> — Normal and Christmas theme screenshots used in the README.</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

## Issues and contributions

Found a bug or have a suggestion? [Open an issue](https://github.com/Claudiu3110/Catch-The-Beer/issues).


> **Photo disclaimer:** The photos are included for entertainment purposes. I do not own or claim rights to them; all rights remain with their respective owners. This disclaimer does not imply permission to use the photos. If you own one and would like credit added or the photo removed, please [open an issue](https://github.com/Claudiu3110/Catch-The-Beer/issues).
