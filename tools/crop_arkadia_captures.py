from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
RAW_DIR = ROOT / "arkadia_captures" / "raw"
FINAL_DIR = ROOT / "arkadia_captures" / "final"
PADDING_RATIO = 0.12
MIN_PADDING = 24


def crop_image(src: Path, dst: Path) -> None:
    image = Image.open(src).convert("RGBA")
    alpha = image.getchannel("A")
    bbox = alpha.getbbox()
    if not bbox:
        image.save(dst)
        return

    left, top, right, bottom = bbox
    width = right - left
    height = bottom - top
    padding = max(MIN_PADDING, round(max(width, height) * PADDING_RATIO))

    left = max(0, left - padding)
    top = max(0, top - padding)
    right = min(image.width, right + padding)
    bottom = min(image.height, bottom + padding)

    cropped = image.crop((left, top, right, bottom))
    cropped.save(dst)


def main() -> None:
    FINAL_DIR.mkdir(parents=True, exist_ok=True)
    files = sorted(RAW_DIR.glob("*.png"))
    for src in files:
        dst = FINAL_DIR / src.name
        crop_image(src, dst)
        print(f"cropped {dst.name}")
    print(f"done {len(files)} cropped captures")


if __name__ == "__main__":
    main()
