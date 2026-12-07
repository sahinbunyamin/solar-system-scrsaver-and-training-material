# Helios — 3D Solar System Screensaver & Interactive Learning App

![Helios Solar System Preview](./docs/preview.jpg)

**Helios** is a real-time 3D Solar System experience set against deep black space with physically inspired lighting, procedural textures, and orbital mechanics. It works seamlessly both as a **cinematic screensaver** and as a **zero-setup interactive astronomy learning tool** for students and teachers — with full **offline PWA** support and built-in **`.webm` video recording**.

> **Tip for Embedding a Demo Video on GitHub:**  
> GitHub Markdown does not play relative repository `.webm` files via `<video>` tags. To display a recorded 10-second `.webm` clip inline, open `README.md` on GitHub, click **Edit (pencil icon)**, and **drag and drop** your `.webm` file directly into the editor. GitHub will upload it as a user-attachment and render a native inline video player.

---

## Repository Structure

```text
solar-system-scrsaver-and-training-material/
├── docs/
│   └── preview.jpg         # Application preview image
├── public/                 # PWA icons & manifest assets (192px, 512px, maskable, SVG)
├── src/                    # React 19 + TypeScript + Three.js 3D scene & UI components
├── index.html              # App entry point
├── package.json            # Scripts & dependencies (React 19, Three.js, Vite, TailwindCSS 4)
├── tsconfig.json           # TypeScript configuration
├── vite.config.ts          # Vite + vite-plugin-pwa offline caching configuration
├── .env.example            # Environment variable template (optional)
├── LICENSE                 # MIT License
├── .gitignore              # Excludes node_modules/, dist/, .env*, and *.webm recordings
├── .gitattributes          # Preserves binary assets and LF/CRLF line endings
└── README.md               # Documentation (English)
```

---

## 1. Screensaver Mode

The application launches directly into screensaver mode by default.

* **Auto-Hiding Interface:** After 5 seconds of mouse inactivity, all controls and the cursor fade away cleanly so only space remains on screen.
* **Fullscreen Mode:** Click **Fullscreen** in the bottom dock or press `F`.
* **Recommended Screensaver Settings:**
  * **Speed:** `0.5×` or `1×` for a slow, weightless cosmic glide
  * **Sun Brightness:** `35% – 50%` for a lively molten-orange solar surface that never washes out nearby inner planets
  * **Camera Angle:** **Wide System**, **Sun Out of Frame**, or **Ecliptic Glide**
  * Press `H` at any time to immediately collapse or expand the bottom control dock.
* **Exporting a Screensaver Video (`.webm`):**
  1. Choose your preferred camera angle, speed, and Sun brightness.
  2. Click **Record Video** in the bottom dock (press `H` to collapse the dock while recording clean full-frame footage).
  3. Click **Stop** when ready — the `.webm` video file downloads automatically.
  4. Loop the downloaded video in any desktop video screensaver tool (e.g., Lively Wallpaper, Aerial, or Video Screensaver).

---

## 2. Interactive Education Mode (Students & Teachers)

Students do **not** need to install any extra software — any modern web browser (Chrome, Edge, Safari, Firefox) works right out of the box.

### Getting Started
1. Click **Education Mode** in the bottom dock or press `E`.
2. **Hover Tooltips:** Move your cursor over the Sun, any planet, major moons, or the Asteroid Belt for an instant quick-fact tooltip.
3. **Detailed Fact Cards:** Click any celestial object to open an astronomy fact card showing diameter, distance, orbital period, temperature/moons, and a *"Did you know?"* highlight.
4. **Close-Up Planet Tracking:** Click **Inspect Up Close** inside the card — or select any planet from the bottom dock — to smoothly track that planet in orbit. Drag with the mouse to inspect it from every angle and scroll to zoom.
5. **Quick Camera Recovery:** If manual dragging moves the view into an awkward angle, click **Default View** (or press `R`) to glide straight back to the wide-system framing.

### Interactive Celestial Objects (15 Total)
* **Star:** Sun
* **Planets:** Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune
* **Moons & Belt:** Moon (Earth), Io · Europa · Ganymede (Jupiter), Titan (Saturn), Asteroid Belt

---

## 3. Control Dock & Keyboard Shortcuts

| Control | Function |
| :--- | :--- |
| **Education Mode** | Toggles interactive hover tooltips and clickable astronomy fact cards |
| **Play / Pause** | Pauses or resumes orbital motion |
| **Speed (`0.5×` – `8×`)** | Adjusts planetary orbital glide speed |
| **Sun (`10%` – `150%`)** | Controls Sun brightness and coronal glow |
| **Orbits** | Toggles subtle elliptical orbital guide lines |
| **Default View** | Resets camera smoothly back to the factory default framing |
| **Record Video** | Records the 3D WebGL canvas directly to a downloadable `.webm` video |
| **Install App** | Installs Helios as a standalone offline PWA (auto-hides once installed) |
| **Fullscreen** | Enters or exits fullscreen mode |
| **Wide / Sun-Out / Ecliptic** | Selects wide-angle cosmic camera presets |
| **Mercury – Neptune** | Locks onto and tracks any of the 8 planets up close |

| Key | Action |
| :--- | :--- |
| `Space` | Play / Pause |
| `E` | Toggle Education Mode |
| `H` | Collapse / Expand bottom control dock |
| `F` | Toggle Fullscreen |
| `R` or `0` | Reset to default camera angle |
| `1` – `8` | Close-up focus on Mercury (`1`) through Neptune (`8`) |
| `Esc` | Close the open astronomy fact card |

---

## 4. Step-by-Step Local Installation & Production Build

Requires **[Node.js 18+ (LTS)](https://nodejs.org/)** (or Bun). *(All 3D textures and astronomy facts are generated locally — you do **not** need to configure any API keys from `.env.example`.)*

```bash
# 0. Verify Node.js & npm are installed
node -v
npm -v

# 1. Clone the repository (or extract the downloaded ZIP) and enter the folder
git clone https://github.com/sahinbunyamin/solar-system-scrsaver-and-training-material.git
cd solar-system-scrsaver-and-training-material

# 2. Install dependencies
npm install

# 3. Start local development server (open http://localhost:3000)
npm run dev

# 4. Type-check TypeScript
npm run lint

# 5. Build production offline-ready PWA bundle (outputs to dist/)
npm run build

# 6. Preview the production build locally (open http://localhost:4173)
npm run preview
```

---

## 5. Offline PWA Usage & Testing Procedure

Helios is configured with `vite-plugin-pwa`. Once opened from a built production server (`npm run preview` or deployed over HTTPS/localhost), all procedural 3D textures, shaders, and astronomy data are cached locally via a Service Worker.

* **Desktop (Chrome / Edge) & Android:** Click **Install App** in the bottom dock (or the install icon in the address bar) to run Helios in its own standalone window **100% offline**.
* **iPad / iPhone (Safari):** Tap **Share → Add to Home Screen**.

### Important Technical Notes for Offline Testing
1. **Why Double-Clicking `dist/index.html` (`file:///`) Does Not Work:** Modern browsers block ES module imports (`type="module"`) and Service Workers over `file://` (`CORS policy` error). Always serve `dist/` via HTTP (`npm run preview`, Apache/WAMP, Nginx, or `npx http-server ./dist`).
2. **Browser DevTools (`F12`) Verification:**
   * In **Application → Service Workers**, verify the PWA service worker status is **`activated and is running`**.
   * **Offline Toggle Gotcha:** Do **not** use the DevTools Network *"Offline"* toggle to test `localhost` — Chrome/Edge also blocks loopback `localhost` requests under that mode (`net::ERR_INTERNET_DISCONNECTED`). To test true offline mode, keep DevTools on **"No throttling"**, physically disable Wi-Fi/Ethernet, and reload with **`Ctrl + Shift + R`**.

---

## 6. Troubleshooting

| Issue | Cause | Solution |
| :--- | :--- | :--- |
| `'npm' is not recognized` | Node.js is not installed or terminal was not restarted after setup. | Install Node.js LTS and open a fresh PowerShell/Terminal window. |
| `Port 3000 is already in use` | Another local app is using port `3000`. | Start on another port: `npx vite --port=3005`. |
| Blank screen when opening `dist/index.html` directly | `file://` protocol blocks ES modules & Service Workers. | Serve `dist/` over HTTP using `npm run preview` (`http://localhost:4173`) or a local web server. |
| `net::ERR_INTERNET_DISCONNECTED` on `localhost` | Chrome/Edge DevTools "Offline" mode blocks loopback traffic. | Switch DevTools back to "No throttling" and disable physical Wi-Fi/Ethernet instead. |
| Video export (`.webm`) not supported | Browser lacks `MediaRecorder` / WebGL stream support. | Use Google Chrome or Microsoft Edge desktop. |
| High GPU usage on older laptops | Full-resolution WebGL 3D rendering at high refresh rate. | Lower Sun brightness or pause motion (`Space`) when idle. |

---

## License

Released under the [MIT License](./LICENSE).
