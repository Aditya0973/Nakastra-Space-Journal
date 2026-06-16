# <span style="color: #60A5FA;">🌌 NAKASTRA v2.4.0</span>

```
[SYSTEM STATUS: ONLINE]
[AETHER AUDIO: ENGAGED]
[PERSISTENT STORAGE: LOCAL_VAULT_ACTIVE]
```

> **IMPORTANT: PRIVATE OBSERVATIONAL DATA STORAGE.**  
> Access limited to authorized Stargazer units. Unauthorized interception of deep-space transmissions or logs is prohibited under the Cognitive Sky System Accord.

---

## <span style="color: #60A5FA;">🖥️ System Overview</span>

**Nakastra** is a dedicated cognitive sky mapping and stargaze journal terminal. Designed to pair clean, minimalist layout with celestial instrumentation, it lets you translate daily thoughts, emotions, and life events into coordinate points. These points manifest as stars in a dynamically generated constellation sky dome.

Developed utilizing a lightweight, client-side React 19 and Tailwind CSS v4 architecture, the system operates fully locally inside your browser. It features procedural Web Audio synthesizer modules, concentric orbital data graphs, and an interactive sky chart coordinate plotter.

---

## <span style="color: #60A5FA;">🛰️ Operational Modules</span>

### 1. Atmosphere (The Portal)
* **Daily Stargaze Reflection**: Rotating cognitive prompts designed to guide deep-space self-reflection.
* **Stellar Inscription**: An entry system allowing you to write your memory, assign a title, select a mood vibe, and choose magnitude / energy parameters.
* **Current Orbit Sequence**: Streak tracker displaying active alignment streaks with dynamic SVG circular progress visuals.

### 2. Interactive Sky (Sky Dome Map)
* **Astronomical Grid Overlay**: Real-time crosshair coordinate radar plotting stars based on Ascension (RA) and Declination (DEC) positions.
* **Manual Target Plotting**: Click anywhere on the dome to manually draft new coordinates or trigger a randomized Auto Drift.
* **System Inspector**: Click on any plotted star on the map to review its properties (magnitude, vortex resonance energy, description) and handle purge overrides.

### 3. Vault Archive (Stargaze Index)
* **Timeline Indexing**: A chronological ledger showing all logged memories with searchable queries and mood classification filtering.
* **Mobile Reader View**: Fully responsive, mobile-optimized list view that smoothly transitions into a detail inspector with a "Back to List" navigation button.

### 4. Cosmic Alignment (Analytics Console)
* **Resonance Statistics**: Readouts tracking total star indices, average celestial resonance energy, and highest recorded orbit sync intervals.
* **Mood Spectrum Distribution**: Real-time relative bar graphs representing emotional balances (Wonder, Melancholy, Peace, Discovery, etc.).
* **Dominant Vibe Orbit**: Interactive multi-concentric SVG circular progress meters mapping your top mental states around a central moon indicator.

### 5. Celestial Maintenance Deck (Settings)
* **Aether Sound customizer**: Control the Web Audio procedural synthesizer, generating sine wave chimes and sawtooth nebula drones in real-time.
* **Backup & Migration Operations**: Export your entire sky map to a local JSON backup file or import existing databases to restore coordinate layouts.
* **Galactic Reboot Reset**: Hard reset zone to wipe local storage database cache completely.

---

## <span style="color: #60A5FA;">🔊 Aether Procedural Audio Engine</span>

Nakastra uses Web Audio API nodes to synthesize custom soundscapes in real-time without relying on external media files:
* **Pentatonic Scale Chimes**: Interactive hover/click responses playing soft chime tones calibrated to major pentatonic scales.
* **Success Chime Scale**: A rising three-note chord sequence triggering on memory inscription.
* **Aether Drone**: Continuous low-frequency synthesizer generator delivering deep ambient space atmosphere.

---

## <span style="color: #60A5FA;">📸 System Readouts</span>

Here are the terminal captures from the Nakastra Space Journal:

### Atmosphere Control Deck
![Atmosphere Control Deck](./screenshots/Atmosphere.png)

### Interactive Sky Dome Map
![Interactive Sky Dome Map](./screenshots/Interactive%20Sky.png)

### Chronological Vault Archive
![Chronological Vault Archive](./screenshots/Vault%20Archive.png)

### Cosmic Harmony Analytics
![Cosmic Harmony Analytics](./screenshots/Cosmic%20Alignment.png)

### Celestial Maintenance Deck
![Celestial Maintenance Deck](./screenshots/Settings.png)

---

## <span style="color: #60A5FA;">🛠️ Local Installation & Launch</span>

To initialize Nakastra on your local terminal hardware:

```bash
# 1. Clone the intelligence uplink
git clone https://github.com/Aditya0973/Nakastra-Space-Journal.git

# 2. Navigate into the secure vault
cd nakastra-space-journal

# 3. Install core dependencies
npm install

# 4. Initiate the local terminal server
npm run dev
```

*Access terminal at `http://localhost:3000` via secure browser.*
