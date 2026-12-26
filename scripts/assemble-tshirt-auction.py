#!/usr/bin/env python3
from __future__ import annotations

import os
import re
import subprocess
import sys

PROJECT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 30
VO_START = [0, 325, 660, 1007, 1305]
VO_LEN = [325, 335, 347, 298, 332]
TOTAL_FRAMES = sum(VO_LEN)
TOTAL_S = TOTAL_FRAMES / FPS

CUES = [
    (3.0, 106.8, "A brand-new T-shirt starting at just one rupee?"),
    (105.3, 140.1, "Yes!"),
    (140.1, 314.6, "EcomSense.in is auctioning ten promo T-shirts, starting at only one rupee."),
    (328.0, 413.1, "It's a live English forward auction."),
    (411.6, 527.5, "Bidding opens at one rupee and climbs openly."),
    (527.5, 649.2, "When time runs out, the highest verified bidder wins!"),
    (663.0, 726.6, "Joining takes seconds."),
    (725.1, 996.8, "Sign in free on EcomSense.in, place your bid above the current highest, and scan the UPI QR code to verify payment."),
    (1010.0, 1099.9, "No credit cards, no hidden fees."),
    (1098.4, 1294.4, "Your wallet balance deducts automatically, and only verified paid bids can take the win."),
    (1308.0, 1434.7, "Only ten T-shirts are dropping, starting at one rupee."),
    (1433.2, 1626.8, "Visit EcomSense.in now, check our English auction guide if you're new, and bid to win!"),
]


def fmt_ass_time(sec: float) -> str:
    cs = max(0, int(round(sec * 100)))
    h, rem = divmod(cs, 360000)
    m, rem = divmod(rem, 6000)
    s, cs = divmod(rem, 100)
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


def chunk_words(text: str, start_f: float, end_f: float, max_words: int, max_chars: int):
    parts = [w for w in text.split(" ") if w]
    weights = [max(1, len(w)) for w in parts]
    total_w = sum(weights)
    timed = []
    t = start_f / FPS
    dur_total = (end_f - start_f) / FPS
    for i, w in enumerate(parts):
        d = dur_total * weights[i] / total_w
        timed.append((w, t, t + d))
        t += d

    chunks = []
    cur = []
    for item in timed:
        cur_len = len(item[0]) if not cur else sum(len(x[0]) + 1 for x in cur) + len(item[0])
        if cur and (len(cur) >= max_words or cur_len > max_chars):
            chunks.append(cur)
            cur = []
        cur.append(item)
    if cur:
        chunks.append(cur)
    return chunks


def write_ass(path: str, width: int, height: int, vertical: bool) -> None:
    font_size = 54 if vertical else 38
    margin_v = 395 if vertical else 44
    margin_lr = 76 if vertical else 140
    max_words = 4 if vertical else 7
    max_chars = 24 if vertical else 50

    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {width}
PlayResY: {height}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Liberation Sans,{font_size},&H0015CCFA,&H00FFFFFF,&H18170602,&HC0170602,1,0,0,0,100,100,0,0,3,18,0,2,{margin_lr},{margin_lr},{margin_v},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    events = []
    for sf, ef, text in CUES:
        for chunk in chunk_words(text, sf, ef, max_words, max_chars):
            cs = chunk[0][1]
            ce = chunk[-1][2] + 0.12
            kara_parts = []
            for word, ws, we in chunk:
                k_cs = max(1, int(round((we - ws) * 100)))
                kara_parts.append(f"{{\\kf{k_cs}}}{word}")
            line = " ".join(kara_parts)
            events.append(f"Dialogue: 0,{fmt_ass_time(cs)},{fmt_ass_time(ce)},Default,,0,0,0,,{line}")

    with open(path, "w", encoding="utf-8") as f:
        f.write(header + "\n".join(events) + "\n")


def build_master_audio(out_wav: str) -> None:
    vo_dir = os.path.join(PROJECT_DIR, "public/tshirt-auction/vo")
    bg_mp3 = os.path.join(PROJECT_DIR, "public/tshirt-auction/assets/bg-beat.mp3")

    inputs = []
    filter_parts = []
    labels = []
    for i in range(5):
        inputs.extend(["-i", os.path.join(vo_dir, f"{i + 1:02d}.mp3")])
        delay_ms = int(round((VO_START[i] / FPS) * 1000))
        filter_parts.append(
            f"[{i}:a]aformat=sample_rates=44100:channel_layouts=stereo,adelay={delay_ms}|{delay_ms}[vo{i}]"
        )
        labels.append(f"[vo{i}]")

    inputs.extend(["-i", bg_mp3])
    filter_parts.append(f"{''.join(labels)}amix=inputs=5:normalize=0[vo]")
    filter_parts.append("[vo]asplit=2[vo_sc][vo_mix]")
    filter_parts.append(
        "[5:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.52[bgm]"
    )
    filter_parts.append(
        "[bgm][vo_sc]sidechaincompress=threshold=0.015:ratio=6:attack=20:release=350[bg_duck]"
    )
    filter_parts.append(
        f"[bg_duck][vo_mix]amix=inputs=2:normalize=0,atrim=0:{TOTAL_S:.3f},alimiter=limit=0.95,loudnorm=I=-16:TP=-1.5:LRA=11[aout]"
    )

    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            *inputs,
            "-filter_complex",
            ";".join(filter_parts),
            "-map",
            "[aout]",
            "-c:a",
            "pcm_s16le",
            out_wav,
        ],
        check=True,
    )


def build_video(
    prefix: str,
    width: int,
    height: int,
    vertical: bool,
    master_wav: str,
    out_mp4: str,
) -> None:
    frames_dir = os.path.join(PROJECT_DIR, "videos/tshirt-auction/edit/frames")
    edit_dir = os.path.join(PROJECT_DIR, "videos/tshirt-auction/edit")
    ass_path = os.path.join(edit_dir, f"{prefix}.ass")
    write_ass(ass_path, width, height, vertical)

    # Progress bar overlay strip
    bar_h = 10 if vertical else 7
    bar_png = os.path.join(edit_dir, f"{prefix}-bar.png")
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-f",
            "lavfi",
            "-i",
            f"color=c=#3b82f6:s={width}x{bar_h}:d=1",
            "-frames:v",
            "1",
            bar_png,
        ],
        check=True,
    )

    # Keyframe schedule: exact end boundaries match TOTAL_S = 54.567s
    # Ends at: 10.833, 16.000, 22.000, 26.800, 33.567, 43.500, 48.200, 54.567
    beats = [
        (f"{prefix}-01.png", 10.833, "smoothleft", 0.45),
        (f"{prefix}-02a.png", 5.167, "fade", 0.30),
        (f"{prefix}-02b.png", 6.000, "smoothleft", 0.45),
        (f"{prefix}-03a.png", 4.800, "fade", 0.30),
        (f"{prefix}-03b.png", 6.767, "smoothleft", 0.45),
        (f"{prefix}-04.png", 9.933, "smoothleft", 0.45),
        (f"{prefix}-05a.png", 4.700, "fade", 0.30),
        (f"{prefix}-05b.png", 6.367, "", 0.0),
    ]

    # Compensate xfade overlap so final timeline duration == TOTAL_S
    total_xfade = sum(b[3] for b in beats[:-1])
    inputs = []
    chains = []
    accum_offset = 0.0

    for idx, (fname, dur, trans, xdur) in enumerate(beats):
        # Input clip duration includes overlap with next clip (last gets full + leftover compensation? No: sum(durs) - sum(xdurs) = TOTAL_S)
        clip_dur = dur + (xdur if idx < len(beats) - 1 else 0.0)
        inputs.extend(["-loop", "1", "-t", f"{clip_dur:.3f}", "-i", os.path.join(frames_dir, fname)])
        chains.append(f"[{idx}:v]fps={FPS},format=yuv420p,setsar=1[v{idx}]")

    prev = "[v0]"
    running_len = beats[0][1] + beats[0][3]
    for idx in range(1, len(beats)):
        trans = beats[idx - 1][2]
        xdur = beats[idx - 1][3]
        offset = running_len - xdur
        out_lbl = f"[xf{idx}]"
        chains.append(f"{prev}[v{idx}]xfade=transition={trans}:duration={xdur:.3f}:offset={offset:.3f}{out_lbl}")
        prev = out_lbl
        running_len = offset + beats[idx][1] + beats[idx][3]

    # Overlay moving progress bar + ASS karaoke subtitles
    bar_idx = len(beats)
    aud_idx = len(beats) + 1
    inputs.extend(["-loop", "1", "-t", f"{TOTAL_S:.3f}", "-i", bar_png])
    inputs.extend(["-i", master_wav])

    ass_escaped = ass_path.replace("\\", "\\\\").replace(":", "\\:")
    chains.append(
        f"{prev}drawbox=x=0:y=0:w=iw:h={bar_h}:color=#0f172a:t=fill[vtrack];"
        f"[vtrack][{bar_idx}:v]overlay=x='-W+(W*min(1,t/{TOTAL_S:.3f}))':y=0:shortest=1[vbar]"
    )
    chains.append(f"[vbar]ass='{ass_escaped}',format=yuv420p[vout]")

    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            *inputs,
            "-filter_complex",
            ";".join(chains),
            "-map",
            "[vout]",
            "-map",
            f"{aud_idx}:a",
            "-c:v",
            "libx264",
            "-preset",
            "medium",
            "-crf",
            "18",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-t",
            f"{TOTAL_S:.3f}",
            out_mp4,
        ],
        check=True,
    )
    print(f"Built {out_mp4}")


def main() -> None:
    edit_dir = os.path.join(PROJECT_DIR, "videos/tshirt-auction/edit")
    os.makedirs(edit_dir, exist_ok=True)
    master_wav = os.path.join(edit_dir, "master-audio.wav")
    build_master_audio(master_wav)

    mode = sys.argv[1] if len(sys.argv) > 1 else "all"
    if mode in ("all", "reel"):
        build_video(
            "reel",
            1080,
            1920,
            True,
            master_wav,
            os.path.join(PROJECT_DIR, "out/tshirt-auction-instagram.mp4"),
        )
    if mode in ("all", "yt"):
        build_video(
            "yt",
            1920,
            1080,
            False,
            master_wav,
            os.path.join(PROJECT_DIR, "out/tshirt-auction-youtube.mp4"),
        )


if __name__ == "__main__":
    main()
