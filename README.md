<div align="center">
  <img src="web/logo.svg" alt="DubPulse Logo" width="68" height="68" />
  <h1>DubPulse</h1>
  <p><strong>Local-First, 24-Market Commercial Dubbing &amp; Synced SRT Subtitle Studio</strong></p>
  <p>
    <a href="README_CN.md">简体中文</a> ·
    <a href="#quick-start">Quick Start</a> ·
    <a href="#features">Features</a> ·
    <a href="#supported-markets">24 Markets</a> ·
    <a href="#rest-api">REST API</a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/Python-3.10%2B-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python 3.10+" />
    <img src="https://img.shields.io/badge/Inference-CPU%20ONNX%20(44.1kHz)-FFFF00?style=flat-square&labelColor=111116" alt="CPU ONNX 44.1kHz" />
    <img src="https://img.shields.io/badge/Markets-24%20Languages-3FB950?style=flat-square" alt="24 Markets" />
    <img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" alt="MIT License" />
  </p>
  <br />
  <img src="docs/preview.png" alt="DubPulse Studio Interface" width="100%" />
</div>

---

## Why DubPulse?

Most TTS demos either require an expensive GPU, output raw audio without synchronized subtitles, or drift out of sync across long ad scripts. **DubPulse** is a lightweight, self-hosted studio built specifically for **cross-border short videos (TikTok / Reels / YouTube Shorts), commercial ads, and multilingual localization**:

- **100% Local & Offline-Capable on CPU** — Powered by the 99M-parameter **Supertonic 3** ONNX engine (`44.1 kHz / 16-bit` lossless PCM WAV). No GPU required; runs smoothly on laptops and standard servers.
- **24 Curated Global Markets + 10 Commercial Voices** — Covers Western Europe, Central & Eastern Europe (CEE), and Asia-Pacific with 5 Female (`F1–F5`) & 5 Male (`M1–M5`) personas plus **one-click 2-second native voice auditions**.
- **Millisecond-Accurate Synced SRT & TXT Export** — Synthesizes sentence-by-sentence with RMS silence trimming and **waveform energy-valley snapping** for zero cumulative subtitle drift. Click any SRT line during playback to jump directly to that timestamp; exported `.srt` & `.txt` include **UTF-8 BOM** for CapCut, JianYing, Premiere Pro, and Windows Notepad.
- **Auto Language Detection + One-Click Translation** — Paste Hungarian, Polish, Bulgarian, or Japanese text while another market is selected and DubPulse automatically switches to the right voice engine. Write in Chinese (or any source language), click **Translate**, generate, then click **Restore Original** to batch-dub the same script across multiple countries.
- **Zero-Bloat Obsidian Studio UI** — Pure HTML/CSS/JS frontend with smoked frosted-glass split deck, live synced subtitle highlights, dynamic deep-space gradient, and ultra-low-memory (`< 4 KB`) hyperspace warp particles during synthesis.
- **Built-In REST API** — Automate dubbing and subtitle pipelines from n8n, Python scripts, or AI agents.

---

## Quick Start

### Option 1 — One-Click Launcher (Recommended)

**Windows:**
```bat
git clone https://github.com/KeterFi/DubPulse.git
cd DubPulse
start.bat
```

**macOS / Linux:**
```bash
git clone https://github.com/KeterFi/DubPulse.git
cd DubPulse
chmod +x start.sh && ./start.sh
```

> On first launch, DubPulse automatically downloads the Supertonic 3 ONNX weights (~380 MB) into `./models/supertonic-3`. Every launch after that boots in under 1 second and works completely offline.

### Option 2 — Manual Python Run

Requires **Python 3.10+**.

```bash
git clone https://github.com/KeterFi/DubPulse.git
cd DubPulse
python -m venv .venv
# Windows: .venv\Scripts\activate  |  macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python server.py --open
```

Then open **http://127.0.0.1:4173** in your browser.

### Option 3 — Docker

```bash
docker build -t dubpulse .
docker run -p 4173:4173 -v "$(pwd)/models:/app/models" dubpulse
```

---

## Configuration (`.env`)

DubPulse works out of the box with **zero configuration**. Optionally copy `.env.example` to `.env` to customize:

| Variable | Default | Description |
| :--- | :--- | :--- |
| `DUBPULSE_HOST` | `127.0.0.1` | Server bind address (`0.0.0.0` for LAN/Docker) |
| `DUBPULSE_PORT` | `4173` | HTTP server port |
| `DUBPULSE_THREADS` | `4` | CPU threads for ONNX Runtime (2–4 keeps desktop responsive) |
| `DUBPULSE_MODEL_DIR` | `./models/supertonic-3` | Local directory for cached ONNX model weights |
| `GEMINI_API_KEY` | *(empty)* | Optional. Enables ultra-fast Gemini 3 Flash native ad transcreation; if unset, automatically uses built-in keyless fast translation |

---

## Supported Markets

| Region | Markets (24) |
| :--- | :--- |
| **West & Americas (8)** | `US` English · `ES` Spanish · `DE` German · `FR` French · `IT` Italian · `PT` Portuguese · `NL` Dutch · `SE` Swedish |
| **Central & Eastern Europe (11)** | `PL` Polish · `CZ` Czech · `HU` Hungarian · `RO` Romanian · `SK` Slovak · `SI` Slovenian · `LT` Lithuanian · `BG` Bulgarian · `HR` Croatian · `GR` Greek · `RU` Russian |
| **Asia-Pacific & Emerging (5)** | `JP` Japanese · `KR` Korean · `VN` Vietnamese · `ID` Indonesian · `TR` Turkish |

---

## REST API

### Synthesize Voiceover + Synced SRT/TXT (`POST /api/synthesize`)

```bash
curl -X POST http://127.0.0.1:4173/api/synthesize \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Stop scrolling! Smooth wrinkles in 15 seconds flat.",
    "lang": "en",
    "voiceId": "F1",
    "speed": 1.05,
    "quality": 8,
    "srtMaxChars": 38,
    "silence": 0.25,
    "autoDetect": true
  }'
```

Returns JSON containing `audioUrl` (download via `GET /api/audio/<file>.wav`), `srtText`, `txtText`, structured `cues[]`, `durationSec`, `latencySec`, `rtf`, and `sampleRate`.

### Translate Script (`POST /api/translate`)

```bash
curl -X POST http://127.0.0.1:4173/api/translate \
  -H "Content-Type: application/json" \
  -d '{"text": "别划走！每天早上还在花二十分钟熨衣服吗？", "targetLang": "hu"}'
```

### 2-Second Voice Audition (`GET /api/voice-preview`)

```bash
curl "http://127.0.0.1:4173/api/voice-preview?voice=F2&lang=pl" -o audition.wav
```

---

## Project Structure

```text
DubPulse/
├── server.py          # Lightweight zero-framework HTTP server + Supertonic 3 ONNX runner
├── subtitle_utils.py  # Sentence-aligned synthesis, RMS trim & waveform valley SRT alignment
├── lang_utils.py      # 24-language auto-detector & multi-provider translator
├── web/               # Pure HTML/CSS/JS Obsidian Studio UI + 3D warp particle canvas
├── start.bat          # Windows one-click launcher
├── start.sh           # macOS / Linux one-click launcher
├── Dockerfile         # Containerized deployment
└── requirements.txt   # Minimal Python dependencies
```

---

## Credits & License

- **Code License**: [MIT License](LICENSE) — © 2026 [KeterFi](https://github.com/KeterFi)
- **TTS Model**: Powered by [Supertonic 3](https://huggingface.co/supertone-oss-archive/supertonic-3) by Supertone. Model weights are downloaded automatically at runtime and remain subject to Supertone's **OpenRAIL-M** license.
