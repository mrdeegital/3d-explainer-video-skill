#!/usr/bin/env python3
"""
Conversational Voice-Over Generator & Mastering Pipeline (edge-tts + ffmpeg + ffprobe)

Synthesizes natural, per-beat voice-over narration with subtle rate/pitch inflection,
trims leading/trailing dead air, inserts authentic breathing pauses, masters loudness
to broadcast standard (-16 LUFS, 48 kHz stereo), and exports exact subtitle cue
`startRatio` timings for Remotion timelines.

Prerequisites:
  - Python 3.10+ (recommended runner: `uv run --with edge-tts python scripts/generate_vo.py`)
  - `ffmpeg` and `ffprobe` available in PATH

Usage:
  uv run --with edge-tts python scripts/generate_vo.py --out starter/public/audio/demo
  uv run --with edge-tts python scripts/generate_vo.py --config my_script.json --out starter/public/audio/my-topic
"""

from __future__ import annotations

import argparse
import asyncio
import json
import shutil
import subprocess
import tempfile
from pathlib import Path
from typing import Any

import edge_tts

# Default customizable demo script showcasing the 4-beat Opening Hook pattern.
# Replace "Sini, aku jelasin!" with your own channel's signature bridge phrase!
DEFAULT_SCRIPT: dict[str, Any] = {
    "voice": "id-ID-ArdiNeural",
    "tail_pad_sec": 0.70,
    "chapters": [
        {
            "id": "vo-01-hook",
            "beats": [
                {
                    "tts": "Pernah nggak sih kebayang, gimana benda sekecil ini bisa bekerja secepat dan sepresisi itu?",
                    "caption": "Pernah nggak sih kebayang, gimana benda sekecil ini bisa bekerja sepresisi itu?",
                    "rate": "+3%",
                    "pitch": "+2Hz",
                    "pause_ms": 260,
                },
                {
                    "tts": "Sini, aku jelasin!",
                    "caption": "Sini, aku jelasin!",
                    "rate": "+1%",
                    "pitch": "+2Hz",
                    "pause_ms": 340,
                },
                {
                    "tts": "Di balik casing ringkasnya, tersimpan papan sirkuit, kumparan tembaga, dan modul sensor yang saling terhubung secara presisi.",
                    "caption": "Di balik casing ringkasnya, tersimpan PCB, kumparan tembaga, dan modul sensor presisi.",
                    "rate": "+2%",
                    "pitch": "+0Hz",
                    "pause_ms": 240,
                },
            ],
        },
        {
            "id": "vo-02-cutaway",
            "beats": [
                {
                    "tts": "Saat arus listrik mengalir melewati kumparan, medan elektromagnetik langsung mengaktifkan inti mekanisme di bagian tengah.",
                    "caption": "Saat arus listrik mengalir lewat kumparan, medan elektromagnetik mengaktifkan inti di tengah.",
                    "rate": "+2%",
                    "pitch": "+0Hz",
                    "pause_ms": 340,
                },
                {
                    "tts": "Semua sinyal itu dipantau papan kontrol secara otomatis, sehingga kerjanya tetap stabil dan aman dipakai setiap hari.",
                    "caption": "Semua sinyal dipantau papan kontrol otomatis agar kerjanya tetap stabil dan aman.",
                    "rate": "+1%",
                    "pitch": "-1Hz",
                    "pause_ms": 200,
                },
            ],
        },
    ],
}


def check_binary(name: str) -> None:
    if shutil.which(name) is None:
        raise RuntimeError(
            f"Required binary '{name}' was not found in PATH. Install FFmpeg first."
        )


def run_cmd(cmd: list[str]) -> str:
    result = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if result.returncode != 0:
        raise RuntimeError(
            f"Command failed ({result.returncode}): {' '.join(cmd)}\n{result.stderr}"
        )
    return result.stdout.strip()


def probe_duration_sec(media_path: Path) -> float:
    out = run_cmd(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(media_path),
        ]
    )
    return float(out)


async def synthesize_beat(
    text: str,
    voice: str,
    rate: str,
    pitch: str,
    out_mp3: Path,
) -> None:
    communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
    await communicate.save(str(out_mp3))


async def build_chapter(
    chapter: dict[str, Any],
    voice: str,
    out_dir: Path,
    tail_pad_sec: float,
) -> dict[str, Any]:
    chapter_id = chapter["id"]
    beats = chapter["beats"]

    with tempfile.TemporaryDirectory(prefix=f"vo_{chapter_id}_") as tmp_str:
        tmp = Path(tmp_str)
        part_wavs: list[Path] = []
        beat_durations: list[float] = []

        for idx, beat in enumerate(beats):
            raw_mp3 = tmp / f"beat_{idx:02d}_raw.mp3"
            part_wav = tmp / f"beat_{idx:02d}_part.wav"
            await synthesize_beat(
                text=beat["tts"],
                voice=beat.get("voice", voice),
                rate=beat.get("rate", "+2%"),
                pitch=beat.get("pitch", "+0Hz"),
                out_mp3=raw_mp3,
            )

            pause_sec = max(0.0, float(beat.get("pause_ms", 320)) / 1000.0)
            af = (
                "silenceremove=start_periods=1:start_threshold=-45dB:detection=peak,"
                "areverse,"
                "silenceremove=start_periods=1:start_threshold=-45dB:detection=peak,"
                "areverse,"
                f"apad=pad_dur={pause_sec:.3f}"
            )
            run_cmd(
                [
                    "ffmpeg",
                    "-y",
                    "-v",
                    "error",
                    "-i",
                    str(raw_mp3),
                    "-af",
                    af,
                    "-ar",
                    "48000",
                    "-ac",
                    "2",
                    str(part_wav),
                ]
            )
            dur = probe_duration_sec(part_wav)
            part_wavs.append(part_wav)
            beat_durations.append(dur)

        list_file = tmp / "concat.txt"
        list_lines = [f"file '{p.as_posix()}'" for p in part_wavs]
        list_file.write_text("\n".join(list_lines) + "\n", encoding="utf-8")

        merged_wav = tmp / "merged.wav"
        run_cmd(
            [
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                str(list_file),
                "-c",
                "copy",
                str(merged_wav),
            ]
        )

        final_mp3 = out_dir / f"{chapter_id}.mp3"
        run_cmd(
            [
                "ffmpeg",
                "-y",
                "-v",
                "error",
                "-i",
                str(merged_wav),
                "-af",
                "highpass=f=75,loudnorm=I=-16:TP=-1.5:LRA=11",
                "-ar",
                "48000",
                "-ac",
                "2",
                "-b:a",
                "192k",
                str(final_mp3),
            ]
        )

    audio_sec = probe_duration_sec(final_mp3)
    slot_sec = round(audio_sec + tail_pad_sec, 2)

    # Compute exact Remotion subtitle cue startRatios relative to slot_sec
    cues: list[dict[str, Any]] = []
    elapsed = 0.0
    for beat, dur in zip(beats, beat_durations):
        ratio = round(elapsed / slot_sec, 4) if slot_sec > 0 else 0.0
        cues.append(
            {
                "startRatio": ratio,
                "text": beat.get("caption", beat["tts"]),
            }
        )
        elapsed += dur

    return {
        "id": chapter_id,
        "file": final_mp3.name,
        "audioDurationSec": round(audio_sec, 3),
        "recommendedSlotSec": slot_sec,
        "subtitleCues": cues,
    }


async def main_async(args: argparse.Namespace) -> None:
    check_binary("ffmpeg")
    check_binary("ffprobe")

    if args.config:
        script_data = json.loads(Path(args.config).read_text(encoding="utf-8"))
    else:
        script_data = DEFAULT_SCRIPT

    voice = args.voice or script_data.get("voice", "id-ID-ArdiNeural")
    tail_pad_sec = float(script_data.get("tail_pad_sec", 0.70))

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)

    timeline_summary: list[dict[str, Any]] = []
    cursor_sec = 0.0

    for chapter in script_data["chapters"]:
        print(f"Synthesizing & mastering {chapter['id']}...")
        info = await build_chapter(chapter, voice, out_dir, tail_pad_sec)
        info["startSec"] = round(cursor_sec, 2)
        cursor_sec = round(cursor_sec + info["recommendedSlotSec"], 2)
        info["endSec"] = cursor_sec
        timeline_summary.append(info)
        print(
            f"  -> {info['file']}: audio={info['audioDurationSec']}s, "
            f"slot={info['startSec']}s..{info['endSec']}s"
        )

    manifest_path = out_dir / "timings.json"
    manifest = {
        "voice": voice,
        "totalDurationSec": round(cursor_sec, 2),
        "totalFramesAt30Fps": round(cursor_sec * 30),
        "chapters": timeline_summary,
    }
    manifest_path.write_text(
        json.dumps(manifest, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    print(f"\nDone! Exact timeline manifest written to: {manifest_path}")


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Generate mastered conversational VO tracks and Remotion cue timings."
    )
    parser.add_argument(
        "--config",
        help="Optional path to a JSON script file (defaults to built-in 2-chapter demo).",
    )
    parser.add_argument(
        "--out",
        default="starter/public/audio/demo",
        help="Output directory for mastered .mp3 tracks and timings.json.",
    )
    parser.add_argument(
        "--voice",
        help="Override edge-tts voice name (e.g. id-ID-ArdiNeural, id-ID-GadisNeural, en-US-AndrewNeural).",
    )
    args = parser.parse_args()
    asyncio.run(main_async(args))


if __name__ == "__main__":
    main()
