"""24-Language Auto-Detection & Multi-Engine Voiceover Translation Utilities.

Zero hardcoded paths — reads optional GEMINI_API_KEY from environment or project ./.env.
Falls back cleanly across multiple keyless translation providers when no API key is set.
"""

from __future__ import annotations

import json
import os
import re
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Dict, Optional, Tuple

LANG_TO_MARKET: Dict[str, str] = {
    "en": "US", "es": "ES", "de": "DE", "fr": "FR", "it": "IT", "pt": "PT", "nl": "NL", "sv": "SE",
    "pl": "PL", "cs": "CZ", "hu": "HU", "ro": "RO", "sk": "SK", "sl": "SI", "lt": "LT", "bg": "BG",
    "hr": "HR", "el": "GR", "ru": "RU", "ja": "JP", "ko": "KR", "vi": "VN", "id": "ID", "tr": "TR",
}

LANG_NAMES: Dict[str, str] = {
    "en": "English (US)", "es": "Spanish", "de": "German", "fr": "French", "it": "Italian",
    "pt": "Portuguese", "nl": "Dutch", "sv": "Swedish", "pl": "Polish", "cs": "Czech",
    "hu": "Hungarian", "ro": "Romanian", "sk": "Slovak", "sl": "Slovenian", "lt": "Lithuanian",
    "bg": "Bulgarian", "hr": "Croatian", "el": "Greek", "ru": "Russian", "ja": "Japanese",
    "ko": "Korean", "vi": "Vietnamese", "id": "Indonesian", "tr": "Turkish",
}

_LATIN_STOPWORDS: Dict[str, set] = {
    "hu": {"hogy", "egy", "nem", "még", "vagy", "csak", "minden", "ez", "az", "lesz", "van", "ezt", "már", "meg", "alatt", "érted", "nézd", "kattints", "mindig", "ne", "te", "is", "reggel", "tovább", "percet", "húsz", "tizenöt", "ma"},
    "pl": {"się", "nie", "jest", "tylko", "każdego", "przez", "już", "dla", "który", "oraz", "ten", "ta", "to", "zobacz", "sprawdź", "nadal", "dzisiaj"},
    "cs": {"který", "jsem", "jsou", "vše", "také", "ještě", "během", "stále", "tento", "pro", "vás", "dnes", "podívejte", "každé"},
    "sk": {"ktorý", "tiež", "ešte", "všetko", "každý", "môžete", "stále", "tento", "pre", "vás", "dnes", "pozrite", "zľavu", "chvíľu"},
    "ro": {"pentru", "care", "este", "doar", "acest", "încă", "fără", "toate", "prin", "fiecare", "acum", "rapidă", "vezi", "comandă"},
    "lt": {"ir", "kad", "tai", "tik", "kiekvieną", "visoje", "per", "dar", "šis", "jūsų", "šiandien", "greitas", "pamatykite"},
    "hr": {"koji", "svako", "uvijek", "samo", "ovaj", "diljem", "ovo", "još", "danas", "pogledaj", "naruči", "brza", "kroz"},
    "sl": {"ki", "vse", "še", "vedno", "lahko", "samo", "vsakem", "tukaj", "vsako", "danes", "poglej", "hitro", "hitra", "naroči", "ta"},
    "tr": {"ve", "bir", "için", "bu", "ile", "daha", "her", "sadece", "gün", "hemen", "hâlâ", "özel", "tıkla", "yüzde"},
    "vi": {"bạn", "của", "cho", "với", "không", "được", "này", "chỉ", "trong", "mỗi", "hôm", "nay", "nhanh", "ngay", "vẫn"},
    "es": {"para", "que", "los", "las", "una", "con", "más", "pero", "todos", "hoy", "cada", "este", "solo", "todavía", "deja"},
    "de": {"und", "der", "die", "das", "nicht", "mit", "für", "eine", "jeden", "noch", "dieser", "heute", "nur", "dein", "deinen"},
    "fr": {"les", "des", "une", "pour", "avec", "dans", "tout", "plus", "chaque", "cette", "encore", "aujourd", "sans", "partout"},
    "it": {"per", "che", "con", "una", "gli", "della", "ogni", "ancora", "solo", "tutta", "questo", "oggi", "senza", "subito"},
    "pt": {"para", "com", "uma", "que", "não", "mais", "você", "hoje", "todas", "este", "ainda", "seu", "agora", "veja"},
    "nl": {"het", "een", "van", "voor", "met", "niet", "elke", "deze", "nog", "naar", "vandaag", "binnen", "jouw", "kunt"},
    "sv": {"och", "att", "det", "för", "med", "inte", "varje", "denna", "hela", "idag", "redan", "efter", "fortfarande"},
    "id": {"yang", "dan", "untuk", "dengan", "ini", "tidak", "bisa", "hari", "hanya", "anda", "setiap", "sekarang", "masih", "dalam"},
    "en": {"the", "and", "for", "with", "this", "that", "your", "every", "from", "only", "just", "still", "stop", "today", "below", "you"},
}

_TRANSLATE_CACHE: Dict[Tuple[str, str], Tuple[str, str]] = {}
_SLANG_FIXES = (
    ("别划走", "不要滑过"),
    ("不要划走", "不要滑过"),
    ("家人们", "朋友们"),
    ("宝子们", "朋友们"),
    ("姐妹们", "朋友们"),
    ("冲就完了", "快去抢购"),
)


def load_dotenv_file(env_path: Path) -> None:
    """Lightweight .env loader (no external dependency required)."""
    if not env_path.is_file():
        return
    try:
        for raw_line in env_path.read_text(encoding="utf-8", errors="ignore").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, val = line.split("=", 1)
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if key and val and key not in os.environ:
                os.environ[key] = val
    except OSError:
        pass


def detect_language_code(text: str) -> Optional[str]:
    """Return detected ISO language code ('hu', 'pl', 'bg', 'ja', 'zh', etc.) or None."""
    s = (text or "").strip()
    if len(s) < 4:
        return None

    if re.search(r"[\u3040-\u30ff]", s):
        return "ja"
    if re.search(r"[\uac00-\ud7af]", s):
        return "ko"
    if re.search(r"[\u0370-\u03ff]", s):
        return "el"
    if re.search(r"[\u4e00-\u9fff]", s):
        return "zh"

    if re.search(r"[\u0400-\u04ff]", s):
        low = s.lower()
        ru_score = sum(low.count(ch) * 4 for ch in "ыэё")
        bg_score = sum(low.count(ch) * 2.5 for ch in "ъщ")
        words = set(re.findall(r"[\u0400-\u04ff]+", low))
        ru_score += len(words & {"это", "что", "как", "для", "или", "очень", "просто", "всё", "ещё", "сегодня", "заказ", "быстрая"}) * 3
        bg_score += len(words & {"че", "съм", "това", "още", "всеки", "само", "днес", "бърза", "всяка", "ли", "сте", "спрете", "поръчайте"}) * 3
        return "bg" if bg_score >= ru_score else "ru"

    low = s.lower()
    words = re.findall(r"[a-zA-ZÀ-ỹđĐıİğĞşŞçÇőŐűŰłŁąĄęĘśŚćĆźŹżŻńŃěĚřŘůŮľĽĺĹŕŔôÔäÄșȘțȚăĂâÂîÎėĖįĮųŲūŪčČšŠžŽåÅöÖüÜßñÑ]+", low)
    if len(words) < 2:
        return None
    word_set = set(words)

    scores: Dict[str, float] = {k: 0.0 for k in _LATIN_STOPWORDS}
    if re.search(r"[ơưđạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]", low):
        scores["vi"] += 12.0
    if re.search(r"[őű]", low):
        scores["hu"] += 12.0
    if re.search(r"[łąćęśźżń]", low):
        scores["pl"] += 9.0
    if re.search(r"[ěřů]", low):
        scores["cs"] += 9.5
    if re.search(r"[ľĺŕôä]", low):
        scores["sk"] += 9.0
    if re.search(r"[șțşţăîâ]", low):
        scores["ro"] += 8.5
    if re.search(r"[ėįųū]", low):
        scores["lt"] += 11.0
    if "đ" in low:
        scores["hr"] += 8.0
    if re.search(r"[ğış]", low):
        scores["tr"] += 8.5
    if re.search(r"[¿¡ñ]", low):
        scores["es"] += 10.0
    if "ß" in low:
        scores["de"] += 10.0
    if re.search(r"[ãõ]", low):
        scores["pt"] += 9.5
    if "å" in low:
        scores["sv"] += 9.5
    if re.search(r"(sz|gy|ny)", low):
        scores["hu"] += 2.0
    if "ij" in low:
        scores["nl"] += 2.5
    if re.search(r"[éèêëàùçœ]", low):
        scores["fr"] += 2.5
    if re.search(r"[äöü]", low):
        scores["de"] += 1.8
        scores["hu"] += 1.2
        scores["tr"] += 1.0
        scores["sv"] += 1.2
    if re.search(r"[čšž]", low):
        scores["hr"] += 2.2
        scores["sl"] += 2.2
        scores["cs"] += 1.5
        scores["sk"] += 1.5
        scores["lt"] += 1.5

    for lang, sw in _LATIN_STOPWORDS.items():
        scores[lang] += len(word_set & sw) * 3.0

    best_lang, best_score = max(scores.items(), key=lambda kv: kv[1])
    return best_lang if best_score >= 4.0 else None


def _prep_slang(text: str) -> str:
    prepped = text
    for src, dst in _SLANG_FIXES:
        prepped = prepped.replace(src, dst)
    return prepped


def _translate_via_gemini(text: str, target_lang: str, api_key: str) -> str:
    lang_name = LANG_NAMES.get(target_lang, target_lang)
    prompt = (
        f"Translate into natural spoken {lang_name} ({target_lang}) for a commercial/short-video voiceover. "
        f"Keep line breaks. Output ONLY the translated {lang_name} script:\n{text}"
    )
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.2,
            "maxOutputTokens": 420,
            "thinkingConfig": {"thinkingLevel": "minimal"},
        },
    }
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key={urllib.parse.quote(api_key)}"
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=8) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    candidates = data.get("candidates") or []
    parts = (candidates[0].get("content") or {}).get("parts") or []
    out = "".join(p.get("text", "") for p in parts).strip()
    out = re.sub(r"^```[\w-]*\n|\n```$", "", out).strip()
    if len(out) >= 2 and out[0] == out[-1] and out[0] in {'"', "'", "“"}:
        out = out[1:-1].strip()
    if not out:
        raise RuntimeError("Empty Gemini translation response")
    return out


def _translate_via_clients5(text: str, target_lang: str) -> str:
    q = urllib.parse.quote(_prep_slang(text))
    url = f"https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=auto&tl={urllib.parse.quote(target_lang)}&q={q}"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=6) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    if isinstance(data, list) and data:
        first = data[0]
        if isinstance(first, list) and first and str(first[0]).strip():
            return str(first[0]).strip()
        if isinstance(first, str) and first.strip():
            return first.strip()
    raise RuntimeError("Empty clients5 translation")


def _translate_via_gtx(text: str, target_lang: str) -> str:
    q = urllib.parse.quote(_prep_slang(text))
    url = f"https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl={urllib.parse.quote(target_lang)}&dt=t&q={q}"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=6) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    translated = "".join(part[0] for part in (data[0] or []) if part and part[0]).strip()
    if not translated:
        raise RuntimeError("Empty gtx translation")
    return translated


def _translate_via_mymemory(text: str, target_lang: str) -> str:
    prepped = _prep_slang(text)
    src = "zh-CN" if re.search(r"[\u4e00-\u9fff]", prepped) else "en"
    q = urllib.parse.quote(prepped)
    url = f"https://api.mymemory.translated.net/get?q={q}&langpair={src}|{urllib.parse.quote(target_lang)}"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=8) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    out = str((data.get("responseData") or {}).get("translatedText") or "").strip()
    if not out:
        raise RuntimeError("Empty MyMemory translation")
    return out


def translate_script(text: str, target_lang: str) -> Tuple[str, str]:
    """Fast cached translation with optional Gemini 3 Flash + keyless cloud fallback."""
    clean = (text or "").strip()
    if not clean:
        return "", "none"

    cache_key = (clean, target_lang)
    if cache_key in _TRANSLATE_CACHE:
        cached_text, cached_provider = _TRANSLATE_CACHE[cache_key]
        return cached_text, f"{cached_provider} · Cache"

    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    result: Optional[Tuple[str, str]] = None
    errors: list[str] = []

    if api_key:
        try:
            result = (_translate_via_gemini(clean, target_lang, api_key), "Gemini Fast")
        except Exception as exc:
            errors.append(f"gemini:{type(exc).__name__}")

    if result is None:
        for fn, label in (
            (_translate_via_clients5, "Instant Translate"),
            (_translate_via_gtx, "Instant Translate"),
            (_translate_via_mymemory, "Cloud Translate"),
        ):
            try:
                result = (fn(clean, target_lang), label)
                break
            except Exception as exc:
                errors.append(f"{fn.__name__}:{type(exc).__name__}")

    if result is None:
        raise RuntimeError("All translation providers failed: " + ", ".join(errors))

    if len(_TRANSLATE_CACHE) >= 128:
        _TRANSLATE_CACHE.pop(next(iter(_TRANSLATE_CACHE)))
    _TRANSLATE_CACHE[cache_key] = result
    return result
