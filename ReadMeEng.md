# Helios — Solar System Screensaver & Interactive Learning App

**Language / Dil:** [Türkçe](./README.md) | English

![Helios Solar System Preview](./docs/preview.jpg)

> **Adding Your 10-Second `.webm` Demo Video on GitHub:**  
> GitHub Markdown does not play relative repository `.webm` files via `<video>` tags. To display your recorded 10-second `.webm` clip as an inline playable video right here, open this file on GitHub, click **Edit (pencil icon)**, and **drag and drop** your `.webm` file directly into the editor. GitHub will upload it automatically and render a native inline video player.

**Helios** is a real-time 3D Solar System experience set against deep black space with physically inspired lighting effects. It works seamlessly both as a **cinematic screensaver** and as a **zero-setup interactive astronomy learning tool** for students and teachers.

---

## 1. Screensaver Mode

The app launches directly into screensaver mode by default.

- **Auto-Hiding Interface:** After 5 seconds of mouse inactivity, all controls and the cursor fade away cleanly so only space remains on screen.
- **Fullscreen Mode:** Click **Tam Ekran** (Fullscreen) in the bottom dock or press `F`.
- **Recommended Screensaver Settings:**
  - Speed: `0.5×` or `1×` for a slow, weightless cosmic glide
  - Sun Brightness: `35% – 50%` for an eye-friendly, lively molten-orange solar surface that never washes out nearby planets
  - Camera Angle: `Geniş Sistem` (Wide System), `Güneşsiz Açı` (Sun Out of Frame), or `Ekliptik` (Ecliptic Glide)
  - Press `H` at any time to immediately collapse or expand the bottom control dock.
- **Exporting a Screensaver Video (`.webm`):**
  1. Choose your preferred camera angle, speed, and Sun brightness.
  2. Click **Video Kaydet** (Record Video) in the bottom dock (you can press `H` to collapse the dock while recording clean full-frame footage).
  3. Click **Bitir** (Stop) when ready — the `.webm` video file downloads automatically.
  4. Loop the downloaded video in any desktop video screensaver tool (e.g., Lively Wallpaper, Aerial, or Video Screensaver).

---

## 2. Interactive Education Mode (Students & Teachers)

Students do **not** need to install any extra software — any modern web browser (Chrome, Edge, Safari, Firefox) works right out of the box.

### Getting Started in Education Mode
1. Click **Eğitim Modu** (Education Mode) in the bottom dock or press `E`.
2. **Hover Tooltips:** Move your cursor over the Sun, any planet, major moons, or the Asteroid Belt to see an instant quick-fact tooltip.
3. **Detailed Fact Cards:** Click any celestial object to open a clean astronomy fact card showing diameter, distance, orbital period, temperature/moons, and a *"Did you know?"* highlight.
4. **Close-Up Planet Tracking:** Click **Yakından İncele** inside the card—or select any planet from the bottom dock—to smoothly track that planet up close in orbit. Drag with the mouse to inspect it from every angle and scroll to zoom.
5. **Quick Camera Recovery:** If manual dragging moves the view into an awkward angle, click **Varsayılan Açı** (or press `R`) to glide straight back to the factory default wide-system view.

### Interactive Celestial Objects (15 Total)
- **Star:** Sun
- **Planets:** Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune
- **Moons & Belt:** Moon (Earth), Io · Europa · Ganymede (Jupiter), Titan (Saturn), Asteroid Belt

### Standalone Installation & Offline Use (PWA)
Helios is a full **Progressive Web App (PWA)**. Once opened, all procedural 3D textures, shaders, and astronomy data are cached locally on the device.

- **Desktop (Windows / macOS / Chromebook) & Android:** Click **Uygulamayı Kur** (Install App) in the bottom dock (or the install icon in your browser's address bar) to install Helios as a standalone app that launches in its own window and works **100% offline**.
- **iPad / iPhone (Safari):** Tap **Uygulamayı Kur** and follow the on-screen guide (*Share → Add to Home Screen*).

---

## 3. Control Dock Overview

| Control | Function |
| :--- | :--- |
| **Eğitim Modu** | Toggles interactive hover tooltips and clickable astronomy fact cards |
| **Oynat / Duraklat** | Pauses or resumes orbital motion |
| **Speed (`0.5×` – `8×`)** | Adjusts planetary orbital glide speed |
| **Güneş (`10%` – `150%`)** | Potentiometer slider controlling Sun brightness and coronal glow |
| **Yörüngeler** | Toggles subtle elliptical orbital guide lines |
| **Varsayılan Açı** | Resets camera smoothly back to the factory default framing |
| **Video Kaydet** | Records the 3D canvas directly to a downloadable `.webm` video |
| **Uygulamayı Kur** | Installs the app for standalone offline use (auto-hides once installed) |
| **Tam Ekran** | Enters or exits fullscreen mode |
| **Geniş Sistem / Güneşsiz Açı / Ekliptik** | Selects wide-angle cosmic camera views |
| **Merkür – Neptün** | Locks onto and tracks any of the 8 planets up close |

---

## 4. Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| `Space` | Play / Pause |
| `E` | Toggle Education Mode |
| `H` | Collapse / Expand bottom control dock |
| `F` | Toggle Fullscreen |
| `R` or `0` | Reset to factory default camera angle |
| `1` – `8` | Close-up focus on Mercury (`1`) through Neptune (`8`) |
| `Esc` | Close the open astronomy fact card |

---

## 5. Local Development

```bash
npm install
npm run dev      # Start local development server
npm run build    # Build production offline-ready PWA bundle (dist/)
```
