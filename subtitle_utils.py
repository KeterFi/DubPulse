"""High-precision multilingual SRT & TXT subtitle engine for Voice-S Studio.

Provides two levels of alignment:
  1. `synthesize_aligned_audio_and_subtitles(...)`:
     - Splits text into complete natural sentences (preserving full prosody per sentence)
     - Synthesizes each sentence via Supertonic 3, detects exact RMS speech onset/offset,
       stitches with exact controlled silence, so every sentence has 0ms cumulative drift.
     - For long sentences wrapped into multiple SRT visual lines, expands spoken tokens
       (digits, %, punctuation pauses) AND snaps split boundaries to the nearest real
       low-energy valley (breath/pause) in the sentence's actual audio waveform.
  2. `build_subtitles(...)`:
     - Standalone fallback when only raw text + total duration are available.
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Callable, List, Optional, Tuple

import numpy as np


@dataclass
class SubtitleCue:
    index: int
    start_sec: float
    end_sec: float
    text: str

    @property
    def start_srt(self) -> str:
        return format_srt_timestamp(self.start_sec)

    @property
    def end_srt(self) -> str:
        return format_srt_timestamp(self.end_sec)


def format_srt_timestamp(seconds: float) -> str:
    """Convert float seconds into standard SRT timestamp HH:MM:SS,mmm."""
    total_ms = max(0, int(round(seconds * 1000)))
    ms = total_ms % 1000
    total_sec = total_ms // 1000
    sec = total_sec % 60
    minutes = (total_sec // 60) % 60
    hours = total_sec // 3600
    return f"{hours:02d}:{minutes:02d}:{sec:02d},{ms:03d}"


def split_into_sentences(raw_text: str, is_japanese: bool) -> List[str]:
    """Split script into natural complete sentences while preserving paragraph breaks."""
    normalized = raw_text.replace("\r\n", "\n").strip()
    if not normalized:
        return []

    paragraphs = [p.strip() for p in re.split(r"\n+", normalized) if p.strip()]
    sentences: List[str] = []
    # Match complete sentences ending with terminal punctuation (avoid breaking decimals like 1.05)
    pattern = r"[^。！？!?]+[。！？!?]*" if is_japanese else r"[^.!?。！？]+(?:[.!?。！？]+|$)"

    for para in paragraphs:
        matches = [m.strip() for m in re.findall(pattern, para) if m.strip()]
        if not matches:
            sentences.append(para)
            continue
        # Re-merge accidental decimal splits like "1." + "05"
        merged: List[str] = []
        for seg in matches:
            if merged and re.search(r"\d\.$", merged[-1]) and re.match(r"^\d", seg):
                merged[-1] = merged[-1] + seg
            else:
                merged.append(seg)
        sentences.extend(merged)

    return sentences


def wrap_sentence_for_srt(sentence: str, max_chars: int, is_japanese: bool) -> List[str]:
    """Wrap one sentence cleanly into 1..N visual SRT lines within max_chars."""
    effective_max = min(max_chars, 24) if is_japanese else max(14, max_chars)
    s = sentence.strip()
    if len(s) <= effective_max:
        return [s]

    if is_japanese:
        lines: List[str] = []
        buf = ""
        soft = max(6, int(effective_max * 0.6))
        for ch in s:
            buf += ch
            if len(buf) >= effective_max or (len(buf) >= soft and ch in "、，・"):
                lines.append(buf.strip())
                buf = ""
        if buf.strip():
            lines.append(buf.strip())
        # Avoid tiny orphan tail (<= 3 chars)
        if len(lines) >= 2 and len(lines[-1]) <= 3:
            lines[-2] += lines.pop()
        return lines

    # Latin / Cyrillic word-aware wrapping with balanced line lengths
    words = s.split()
    lines = []
    current = ""
    for w in words:
        cand = f"{current} {w}".strip()
        if len(cand) > effective_max and current:
            lines.append(current)
            current = w
        else:
            current = cand
    if current:
        lines.append(current)

    # Rebalance last line if it's a single orphan word (better visual rhythm for TikTok/Reels)
    if len(lines) >= 2 and len(lines[-1].split()) == 1 and len(lines[-1]) <= 14:
        prev_words = lines[-2].split()
        if len(prev_words) >= 3:
            moved = prev_words.pop()
            lines[-2] = " ".join(prev_words)
            lines[-1] = f"{moved} {lines[-1]}"
    return lines


def _spoken_weight(text: str, is_japanese: bool) -> float:
    """Estimate spoken duration weight (accounting for numbers, %, and clause pauses)."""
    s = text.strip()
    if not s:
        return 1.0
    # Numbers & percent symbols take significantly more syllables than their character count
    expanded = re.sub(r"%", " percent ", s)
    expanded = re.sub(r"\d+", lambda m: "x" * (len(m.group(0)) * 4 + 2), expanded)
    base = len(re.sub(r"\s+", "", expanded))
    # Add pause weight for internal commas/semicolons/dashes
    pauses = len(re.findall(r"[,;:—–、，]", s)) * (2.8 if is_japanese else 4.5)
    return max(3.0, float(base) + pauses)


def trim_silence_with_bounds(
    audio: np.ndarray,
    sample_rate: int,
    pad_sec: float = 0.035,
    rel_threshold: float = 0.018,
) -> np.ndarray:
    """Trim leading/trailing dead silence while preserving natural attack & release."""
    flat = np.asarray(audio, dtype=np.float32).reshape(-1)
    if flat.size < int(sample_rate * 0.1):
        return flat

    peak = float(np.max(np.abs(flat)))
    if peak < 1e-5:
        return flat

    win = max(1, int(sample_rate * 0.01))  # 10ms frames
    n_frames = flat.size // win
    if n_frames <= 2:
        return flat

    framed = flat[: n_frames * win].reshape(n_frames, win)
    rms = np.sqrt(np.mean(framed * framed, axis=1))
    thresh = max(peak * rel_threshold, 1e-4)
    active = np.flatnonzero(rms >= thresh)
    if active.size == 0:
        return flat

    pad_samples = int(sample_rate * pad_sec)
    start_idx = max(0, int(active[0] * win) - pad_samples)
    end_idx = min(flat.size, int((active[-1] + 1) * win) + pad_samples)
    trimmed = flat[start_idx:end_idx].copy()

    # Apply tiny 6ms cosine fade-in/out to prevent clicks at stitch boundaries
    fade_len = min(int(sample_rate * 0.006), trimmed.size // 4)
    if fade_len > 1:
        ramp = np.linspace(0.0, 1.0, fade_len, dtype=np.float32)
        trimmed[:fade_len] *= ramp
        trimmed[-fade_len:] *= ramp[::-1]
    return trimmed


def _snap_to_energy_valley(
    audio: np.ndarray,
    sample_rate: int,
    target_sec: float,
    min_sec: float,
    max_sec: float,
    search_radius_sec: float = 0.32,
) -> float:
    """Snap an intra-sentence split timestamp to the deepest RMS energy dip near target_sec."""
    dur = audio.size / float(sample_rate)
    lo = max(min_sec, target_sec - search_radius_sec)
    hi = min(max_sec, dur - 0.12, target_sec + search_radius_sec)
    if hi <= lo + 0.04:
        return max(min_sec, min(max_sec, target_sec))

    frame_sec = 0.015  # 15ms window
    win = max(1, int(sample_rate * frame_sec))
    lo_s = int(lo * sample_rate)
    hi_s = int(hi * sample_rate)
    region = audio[lo_s:hi_s]
    n_frames = region.size // win
    if n_frames < 3:
        return target_sec

    framed = region[: n_frames * win].reshape(n_frames, win)
    rms = np.sqrt(np.mean(framed * framed, axis=1))
    # Slight quadratic preference for staying near the phonetic target if energies tie
    times = lo + (np.arange(n_frames) + 0.5) * frame_sec
    norm_rms = rms / (float(np.max(rms)) + 1e-6)
    dist_penalty = 0.18 * ((times - target_sec) / max(0.05, search_radius_sec)) ** 2
    best_idx = int(np.argmin(norm_rms + dist_penalty))
    return float(times[best_idx])


def format_cues_to_srt_txt(cues: List[SubtitleCue]) -> Tuple[str, str]:
    srt_blocks = [
        f"{c.index}\n{c.start_srt} --> {c.end_srt}\n{c.text}\n"
        for c in cues
    ]
    srt_text = "\n".join(srt_blocks)
    txt_text = "\n".join(c.text for c in cues) + ("\n" if cues else "")
    return srt_text, txt_text


def synthesize_aligned_audio_and_subtitles(
    raw_text: str,
    lang_code: str,
    max_chars_per_line: int,
    silence_sec: float,
    synth_sentence_fn: Callable[[str], Tuple[np.ndarray, int]],
) -> Tuple[np.ndarray, int, List[SubtitleCue], str, str]:
    """Synthesize sentence-by-sentence for exact millisecond SRT alignment.

    Args:
        raw_text: Input script text.
        lang_code: ISO code ('en', 'pl', 'ja', etc.).
        max_chars_per_line: Visual SRT line limit.
        silence_sec: Inter-sentence pause duration in seconds.
        synth_sentence_fn: Callback(sentence_text) -> (waveform_float32, sample_rate).

    Returns:
        (stitched_waveform_float32, sample_rate, cues, srt_text, txt_text)
    """
    is_japanese = lang_code.lower() in {"ja", "jp"}
    sentences = split_into_sentences(raw_text, is_japanese)
    if not sentences:
        return np.zeros(1, dtype=np.float32), 44100, [], "", ""

    stitched_parts: List[np.ndarray] = []
    cues: List[SubtitleCue] = []
    cursor_sec = 0.0
    sample_rate = 44100
    cue_idx = 1

    for s_idx, sentence in enumerate(sentences):
        seg_wav, sr = synth_sentence_fn(sentence)
        sample_rate = int(sr)
        trimmed = trim_silence_with_bounds(seg_wav, sample_rate)
        seg_dur = trimmed.size / float(sample_rate)

        seg_start = cursor_sec
        seg_end = seg_start + seg_dur

        visual_lines = wrap_sentence_for_srt(sentence, max_chars_per_line, is_japanese)
        if len(visual_lines) == 1:
            cues.append(
                SubtitleCue(
                    index=cue_idx,
                    start_sec=seg_start,
                    end_sec=seg_end,
                    text=visual_lines[0],
                )
            )
            cue_idx += 1
        else:
            # Distribute within this exact sentence using spoken weights + energy-valley snapping
            weights = [_spoken_weight(line, is_japanese) for line in visual_lines]
            total_w = sum(weights) or 1.0
            rel_cursor = 0.0
            for l_idx, (line_text, w) in enumerate(zip(visual_lines, weights)):
                is_last = l_idx == len(visual_lines) - 1
                if is_last:
                    rel_end = seg_dur
                else:
                    ideal_end = rel_cursor + (w / total_w) * seg_dur
                    remaining_lines = len(visual_lines) - l_idx - 1
                    min_allowed = rel_cursor + 0.28
                    max_allowed = max(min_allowed + 0.05, seg_dur - remaining_lines * 0.28)
                    rel_end = _snap_to_energy_valley(
                        trimmed,
                        sample_rate,
                        target_sec=ideal_end,
                        min_sec=min_allowed,
                        max_sec=max_allowed,
                    )
                cues.append(
                    SubtitleCue(
                        index=cue_idx,
                        start_sec=seg_start + rel_cursor,
                        end_sec=seg_start + rel_end,
                        text=line_text,
                    )
                )
                cue_idx += 1
                rel_cursor = rel_end

        stitched_parts.append(trimmed)
        cursor_sec = seg_end

        # Insert exact silence between sentences
        if s_idx < len(sentences) - 1 and silence_sec > 0.01:
            gap_samples = int(round(sample_rate * silence_sec))
            stitched_parts.append(np.zeros(gap_samples, dtype=np.float32))
            cursor_sec += gap_samples / float(sample_rate)

    full_audio = np.concatenate(stitched_parts) if stitched_parts else np.zeros(1, dtype=np.float32)
    srt_text, txt_text = format_cues_to_srt_txt(cues)
    return full_audio, sample_rate, cues, srt_text, txt_text


def build_subtitles(
    raw_text: str,
    audio_duration_sec: float,
    lang_code: str = "en",
    max_chars_per_line: int = 38,
    cue_gap_sec: float = 0.08,
) -> Tuple[List[SubtitleCue], str, str]:
    """Fallback duration-proportional SRT builder when waveform alignment is unavailable."""
    is_japanese = lang_code.lower() in {"ja", "jp"}
    sentences = split_into_sentences(raw_text, is_japanese)
    segments: List[str] = []
    for sent in sentences:
        segments.extend(wrap_sentence_for_srt(sent, max_chars_per_line, is_japanese))

    if not segments:
        return [], "", ""

    total_duration = max(0.8, float(audio_duration_sec))
    gap = cue_gap_sec if len(segments) > 1 else 0.0
    usable_duration = max(0.5, total_duration - gap * (len(segments) - 1))

    weights = [_spoken_weight(seg, is_japanese) for seg in segments]
    total_weight = sum(weights) or 1.0

    cues: List[SubtitleCue] = []
    cursor = 0.0
    for idx, (seg, weight) in enumerate(zip(segments, weights), start=1):
        seg_dur = max(0.4, (weight / total_weight) * usable_duration)
        start = cursor
        end = total_duration if idx == len(segments) else min(total_duration, start + seg_dur)
        cursor = end + gap
        cues.append(SubtitleCue(index=idx, start_sec=start, end_sec=end, text=seg))

    srt_text, txt_text = format_cues_to_srt_txt(cues)
    return cues, srt_text, txt_text
