"""Convert a Studio WebM to H.264/AAC MP4 on the local computer (Python 3.10+)."""
import argparse
from pathlib import Path
import shutil
import subprocess


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video", type=Path, help="Downloaded .webm file")
    parser.add_argument("output", type=Path, nargs="?", help="New .mp4 file")
    args = parser.parse_args()
    src = args.video.resolve()
    out = (args.output or src.with_suffix(".mp4")).resolve()
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        parser.exit(2, "FFmpeg topilmadi. ffmpeg.org/download.html orqali o‘rnating va PATH ni tekshiring.\n")
    if not src.is_file() or src.suffix.lower() != ".webm":
        parser.error("Manba mavjud .webm fayl bo‘lishi kerak.")
    if src == out or out.suffix.lower() != ".mp4" or out.exists() or not out.parent.is_dir():
        parser.error("Mavjud papkada hali yaratilmagan .mp4 chiqish manzilini tanlang.")
    result = subprocess.run([
        ffmpeg, "-nostdin", "-hide_banner", "-n", "-i", str(src),
        "-map", "0:v:0", "-map", "0:a:0",
        "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart",
        str(out),
    ], check=False)
    if result.returncode:
        parser.exit(1, "Konvertatsiya tugamadi; FFmpeg chiqishini tekshiring.\n")
    print("MP4 tayyor:", out)


if __name__ == "__main__":
    main()
