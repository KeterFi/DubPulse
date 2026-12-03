"""DubPulse — Local 24-Market Commercial Dubbing & Synced SRT Studio Server.

100% local CPU ONNX inference powered by Supertonic 3 (44.1kHz lossless WAV).
Cross-platform (Windows / macOS / Linux) with zero hardcoded paths.

Usage:
    python server.py
    python server.py --port 4173 --open
"""

from __future__ import annotations

import argparse
import ctypes
import json
import os
import tempfile
import threading
import time
import uuid
import wave
import webbrowser
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Dict, List
from urllib.parse import parse_qs, urlparse

import numpy as np

from lang_utils import LANG_TO_MARKET, detect_language_code, load_dotenv_file, translate_script
from subtitle_utils import synthesize_aligned_audio_and_subtitles

ROOT_DIR = Path(__file__).resolve().parent
WEB_DIR = ROOT_DIR / "web"

# Load optional ./.env from project root before reading environment variables
load_dotenv_file(ROOT_DIR / ".env")

DEFAULT_MODEL_DIR = Path(
    os.getenv("DUBPULSE_MODEL_DIR")
    or os.getenv("SUPERTONIC_MODEL_DIR")
    or str(ROOT_DIR / "models" / "supertonic-3")
)
MODEL_REPO = "supertone-oss-archive/supertonic-3"
MODEL_REVISION = "aafc6e32416a594460b32413efc49d7fe4ce6d46"

AUDIO_CACHE_DIR = Path(tempfile.mkdtemp(prefix="dubpulse_audio_"))
AUDITION_CACHE_DIR = ROOT_DIR / ".cache" / "auditions"
AUDITION_CACHE_DIR.mkdir(parents=True, exist_ok=True)
MAX_AUDIO_FILES = 80

VALID_VOICES = {"F1", "F2", "F3", "F4", "F5", "M1", "M2", "M3", "M4", "M5"}

AUDITION_LINES: Dict[str, str] = {
    "en": "Welcome to DubPulse Studio. Crystal clear sound, ready to publish.",
    "es": "Bienvenido a DubPulse Studio. Sonido claro, listo para publicar.",
    "de": "Willkommen bei DubPulse Studio. Klarer Klang, sofort einsatzbereit.",
    "fr": "Bienvenue sur DubPulse Studio. Un son clair, prêt à être publié.",
    "it": "Benvenuti in DubPulse Studio. Audio cristallino, pronto da pubblicare.",
    "pt": "Bem-vindo ao DubPulse Studio. Som cristalino, pronto para publicar.",
    "nl": "Welkom bij DubPulse Studio. Helder geluid, direct klaar voor gebruik.",
    "sv": "Välkommen till DubPulse Studio. Kristallklart ljud, redo att publicera.",
    "pl": "Witamy w DubPulse Studio. Czysty głos, gotowy do publikacji.",
    "cs": "Vítejte v DubPulse Studio. Čistý hlas připravený k publikaci.",
    "hu": "Üdvözöl a DubPulse Studio. Tiszta hangzás, publikálásra kész.",
    "ro": "Bun venit la DubPulse Studio. Sunet clar, gata de publicare.",
    "sk": "Vitajte v DubPulse Studio. Čistý hlas pripravený na publikovanie.",
    "sl": "Dobrodošli v DubPulse Studio. Čist zvok, pripravljen za objavo.",
    "lt": "Sveiki atvykę į DubPulse Studio. Aiškus balsas, paruoštas publikuoti.",
    "bg": "Добре дошли в DubPulse Studio. Ясен глас, готов за публикуване.",
    "hr": "Dobrodošli u DubPulse Studio. Čist glas, spreman za objavu.",
    "el": "Καλώς ήρθατε στο DubPulse Studio. Καθαρός ήχος, έτοιμος για δημοσίευση.",
    "ru": "Добро пожаловать в DubPulse Studio. Чистый звук, готовый к публикации.",
    "ja": "ダブパルス・スタジオへようこそ。クリアな音声をすぐにお届けします。",
    "ko": "덥펄스 스튜디오에 오신 것을 환영합니다. 선명한 음성을 바로 만나보세요.",
    "vi": "Chào mừng đến với DubPulse Studio. Âm thanh rõ nét, sẵn sàng xuất bản.",
    "id": "Selamat datang di DubPulse Studio. Suara jernih, siap dipublikasikan.",
    "tr": "DubPulse Studio'ya hoş geldiniz. Net ve güçlü ses, yayına hazır.",
}

MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".svg": "image/svg+xml",
    ".json": "application/json; charset=utf-8",
    ".wav": "audio/wav",
}


def set_low_impact_priority() -> None:
    """Keep host desktop responsive on Windows during CPU ONNX inference."""
    if os.name != "nt":
        return
    try:
        handle = ctypes.windll.kernel32.GetCurrentProcess()
        ctypes.windll.kernel32.SetPriorityClass(handle, 0x00004000)  # BELOW_NORMAL
    except Exception:
        pass


class DubPulseEngine:
    def __init__(self, model_dir: Path, threads: int) -> None:
        self.model_dir = model_dir
        self.threads = max(1, threads)
        self._lock = threading.Lock()
        self._tts = None
        self._styles: Dict[str, object] = {}
        self.sample_rate = 44100

    def ensure_loaded(self) -> None:
        if self._tts is not None:
            return
        with self._lock:
            if self._tts is not None:
                return
            os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")
            from huggingface_hub import snapshot_download
            from supertonic import TTS

            self.model_dir.mkdir(parents=True, exist_ok=True)
            onnx_check = self.model_dir / "onnx" / "vocoder.onnx"
            if not onnx_check.is_file():
                print(
                    f"[DubPulse] First launch: downloading Supertonic 3 ONNX weights (~380 MB) into {self.model_dir}...",
                    flush=True,
                )
                snapshot_download(
                    repo_id=MODEL_REPO,
                    revision=MODEL_REVISION,
                    local_dir=str(self.model_dir),
                    allow_patterns=[
                        "onnx/*.onnx",
                        "onnx/*.json",
                        "voice_styles/*.json",
                        "LICENSE",
                        "config.json",
                    ],
                    token=False,
                )

            print(f"[DubPulse] Loading Supertonic 3 ONNX on CPU (threads={self.threads})...", flush=True)
            t0 = time.perf_counter()
            self._tts = TTS(
                model="supertonic-3",
                model_dir=str(self.model_dir),
                auto_download=False,
                intra_op_num_threads=self.threads,
                inter_op_num_threads=1,
            )
            sr = getattr(self._tts, "sample_rate", None)
            if isinstance(sr, int) and sr > 0:
                self.sample_rate = sr
            print(
                f"[DubPulse] Ready in {time.perf_counter() - t0:.2f}s (44.1kHz CPU ONNX, offline-capable)",
                flush=True,
            )

    def _get_style(self, voice_id: str):
        safe_v = voice_id if voice_id in VALID_VOICES else "F1"
        if safe_v not in self._styles:
            self._styles[safe_v] = self._tts.get_voice_style(voice_name=safe_v)
        return self._styles[safe_v]

    def _prune_audio_cache(self) -> None:
        try:
            files = sorted(AUDIO_CACHE_DIR.glob("*.wav"), key=lambda p: p.stat().st_mtime)
            while len(files) > MAX_AUDIO_FILES:
                files.pop(0).unlink(missing_ok=True)
        except OSError:
            pass

    def get_or_create_audition(self, voice_id: str, lang: str) -> Path:
        safe_v = voice_id if voice_id in VALID_VOICES else "F1"
        safe_l = lang if lang in AUDITION_LINES else "en"
        cache_file = AUDITION_CACHE_DIR / f"audition_{safe_l}_{safe_v}.wav"
        if cache_file.is_file() and cache_file.stat().st_size > 1000:
            return cache_file

        self.ensure_loaded()
        with self._lock:
            if cache_file.is_file() and cache_file.stat().st_size > 1000:
                return cache_file
            style = self._get_style(safe_v)
            wav, _ = self._tts.synthesize(
                text=AUDITION_LINES[safe_l],
                voice_style=style,
                total_steps=6,
                speed=1.08,
                silence_duration=0.15,
                lang=safe_l,
            )
            self._tts.save_audio(wav, str(cache_file))
        return cache_file

    def synthesize(
        self,
        text: str,
        lang: str,
        voice_id: str,
        speed: float,
        steps: int,
        srt_max_chars: int,
        silence: float = 0.25,
    ) -> dict:
        self.ensure_loaded()
        safe_v = voice_id if voice_id in VALID_VOICES else "F1"
        safe_l = lang if lang in LANG_TO_MARKET else "en"

        with self._lock:
            t0 = time.perf_counter()
            style = self._get_style(safe_v)
            sr_hint = self.sample_rate

            def _synth_sentence(sentence_text: str):
                wav_chunk, _ = self._tts.synthesize(
                    text=sentence_text,
                    voice_style=style,
                    total_steps=int(steps),
                    speed=float(speed),
                    silence_duration=0.12,
                    lang=safe_l,
                )
                return np.asarray(wav_chunk, dtype=np.float32).reshape(-1), sr_hint

            full_audio, sample_rate, cues, srt_text, txt_text = synthesize_aligned_audio_and_subtitles(
                raw_text=text,
                lang_code=safe_l,
                max_chars_per_line=int(srt_max_chars),
                silence_sec=float(silence),
                synth_sentence_fn=_synth_sentence,
            )
            elapsed = time.perf_counter() - t0

            file_id = f"{uuid.uuid4().hex[:12]}.wav"
            wav_path = AUDIO_CACHE_DIR / file_id
            clipped = np.clip(full_audio, -1.0, 1.0)
            pcm16 = (clipped * 32767.0).astype(np.int16)
            with wave.open(str(wav_path), "wb") as wf:
                wf.setnchannels(1)
                wf.setsampwidth(2)
                wf.setframerate(sample_rate)
                wf.writeframes(pcm16.tobytes())
            self._prune_audio_cache()

        self.sample_rate = sample_rate
        dur_sec = full_audio.size / float(sample_rate)
        peaks = _compute_peaks(full_audio, bar_count=56)
        rtf = elapsed / max(0.2, dur_sec)

        return {
            "audioUrl": f"/api/audio/{file_id}",
            "sampleRate": sample_rate,
            "durationSec": round(dur_sec, 3),
            "latencySec": round(elapsed, 3),
            "rtf": round(rtf, 4),
            "peaks": peaks,
            "srtText": srt_text,
            "txtText": txt_text,
            "cues": [
                {
                    "index": c.index,
                    "start": round(c.start_sec, 3),
                    "end": round(c.end_sec, 3),
                    "startSrt": c.start_srt,
                    "endSrt": c.end_srt,
                    "text": c.text,
                }
                for c in cues
            ],
        }


def _compute_peaks(samples: np.ndarray, bar_count: int = 56) -> List[float]:
    if samples.size == 0:
        return [0.2] * bar_count
    peak_global = float(np.max(np.abs(samples))) or 1.0
    block = max(1, samples.size // bar_count)
    bars: List[float] = []
    for i in range(bar_count):
        seg = samples[i * block : (i + 1) * block]
        if seg.size == 0:
            bars.append(0.14)
        else:
            rms = float(np.sqrt(np.mean(seg * seg)))
            norm = min(1.0, (rms / peak_global) * 2.4)
            bars.append(round(max(0.12, norm), 3))
    return bars


ENGINE: DubPulseEngine | None = None


class DubPulseHandler(BaseHTTPRequestHandler):
    def log_message(self, fmt: str, *args) -> None:
        print(f"[HTTP] {self.address_string()} - {fmt % args}", flush=True)

    def _send_cors(self) -> None:
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def do_OPTIONS(self) -> None:
        self.send_response(HTTPStatus.NO_CONTENT)
        self._send_cors()
        self.end_headers()

    def _send_json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self._send_cors()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _send_wav(self, wav_file: Path, cache_control: str = "no-store") -> None:
        data = wav_file.read_bytes()
        self.send_response(HTTPStatus.OK)
        self._send_cors()
        self.send_header("Content-Type", "audio/wav")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Cache-Control", cache_control)
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self) -> None:
        assert ENGINE is not None
        parsed = urlparse(self.path)
        req_path = parsed.path

        if req_path == "/api/health":
            self._send_json(
                HTTPStatus.OK,
                {
                    "ok": True,
                    "app": "DubPulse",
                    "engine": "supertonic-3",
                    "loaded": ENGINE._tts is not None,
                    "sampleRate": ENGINE.sample_rate,
                },
            )
            return

        if req_path == "/api/voice-preview":
            qs = parse_qs(parsed.query)
            voice_id = (qs.get("voice") or ["F1"])[0].strip()
            lang = (qs.get("lang") or ["en"])[0].strip()
            try:
                wav_file = ENGINE.get_or_create_audition(voice_id=voice_id, lang=lang)
                self._send_wav(wav_file, cache_control="public, max-age=3600")
            except Exception as exc:
                self._send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": str(exc)})
            return

        if req_path.startswith("/api/audio/"):
            fname = Path(req_path).name
            wav_file = AUDIO_CACHE_DIR / fname
            if not wav_file.is_file():
                self.send_error(HTTPStatus.NOT_FOUND, "Audio not found")
                return
            self._send_wav(wav_file)
            return

        rel = "index.html" if req_path in ("", "/") else req_path.lstrip("/")
        target = (WEB_DIR / rel).resolve()
        if not str(target).startswith(str(WEB_DIR.resolve())) or not target.is_file():
            self.send_error(HTTPStatus.NOT_FOUND, "Not found")
            return

        content = target.read_bytes()
        mime = MIME_TYPES.get(target.suffix.lower(), "application/octet-stream")
        self.send_response(HTTPStatus.OK)
        self._send_cors()
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(content)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(content)

    def do_POST(self) -> None:
        assert ENGINE is not None
        parsed = urlparse(self.path)

        if parsed.path == "/api/translate":
            try:
                length = int(self.headers.get("Content-Length", "0"))
                payload = json.loads(self.rfile.read(length).decode("utf-8"))
                text = str(payload.get("text", "")).strip()
                target_lang = str(payload.get("targetLang", "en")).strip()
                if not text:
                    self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Text cannot be empty."})
                    return
                translated, provider = translate_script(text[:600], target_lang)
                self._send_json(
                    HTTPStatus.OK,
                    {"translated": translated[:600], "targetLang": target_lang, "provider": provider},
                )
            except Exception as exc:
                self._send_json(HTTPStatus.BAD_GATEWAY, {"error": str(exc)})
            return

        if parsed.path != "/api/synthesize":
            self.send_error(HTTPStatus.NOT_FOUND, "Unknown endpoint")
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
            payload = json.loads(self.rfile.read(length).decode("utf-8"))

            text = str(payload.get("text", "")).strip()
            lang = str(payload.get("lang", "en")).strip()
            voice_id = str(payload.get("voiceId", "F1")).strip()
            speed = max(0.8, min(1.3, float(payload.get("speed", 1.05))))
            steps = max(2, min(16, int(payload.get("quality", 8))))
            srt_max_chars = max(16, min(60, int(payload.get("srtMaxChars", 38))))
            silence = max(0.05, min(0.6, float(payload.get("silence", 0.25))))
            auto_detect = bool(payload.get("autoDetect", True))

            if len(text) < 2:
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Text is too short."})
                return
            if len(text) > 600:
                text = text[:600]

            switched_market = None
            if auto_detect:
                detected_lang = detect_language_code(text)
                if detected_lang and detected_lang != "zh" and detected_lang in LANG_TO_MARKET and detected_lang != lang:
                    lang = detected_lang
                    switched_market = LANG_TO_MARKET[detected_lang]

            result = ENGINE.synthesize(
                text=text,
                lang=lang,
                voice_id=voice_id,
                speed=speed,
                steps=steps,
                srt_max_chars=srt_max_chars,
                silence=silence,
            )
            if switched_market:
                result["switchedMarketCode"] = switched_market
                result["switchedLang"] = lang
            self._send_json(HTTPStatus.OK, result)
        except Exception as exc:
            self._send_json(HTTPStatus.INTERNAL_SERVER_ERROR, {"error": str(exc)})


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="DubPulse — Local 24-Market Dubbing & Synced SRT Studio")
    parser.add_argument("--host", default=os.getenv("DUBPULSE_HOST", "127.0.0.1"), help="Bind address (default: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=int(os.getenv("PORT", os.getenv("DUBPULSE_PORT", "4173"))), help="HTTP port (default: 4173)")
    parser.add_argument("--threads", type=int, default=int(os.getenv("DUBPULSE_THREADS", "4")), help="CPU ONNX threads (default: 4)")
    parser.add_argument("--model-dir", type=Path, default=DEFAULT_MODEL_DIR, help="Directory for Supertonic 3 ONNX cache")
    parser.add_argument("--open", action="store_true", help="Automatically open DubPulse in default browser")
    return parser.parse_args()


def main() -> None:
    global ENGINE
    args = parse_args()
    set_low_impact_priority()

    ENGINE = DubPulseEngine(model_dir=args.model_dir, threads=args.threads)
    ENGINE.ensure_loaded()

    server = ThreadingHTTPServer((args.host, args.port), DubPulseHandler)
    display_host = "127.0.0.1" if args.host == "0.0.0.0" else args.host
    url = f"http://{display_host}:{args.port}"
    print(f"\n  ⚡ DubPulse Studio is running at {url}\n", flush=True)

    if args.open:
        threading.Timer(0.6, lambda: webbrowser.open(url)).start()

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[DubPulse] Shutting down cleanly.", flush=True)
        server.server_close()


if __name__ == "__main__":
    main()
