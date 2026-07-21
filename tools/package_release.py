from __future__ import annotations

from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "DAYTRADEDEAL_LANDING_PACKAGE.zip"
EXCLUDED_PARTS = {"node_modules", "__pycache__", ".git", "dist"}
EXCLUDED_SUFFIXES = {".pyc"}


def should_include(path: Path) -> bool:
    relative = path.relative_to(ROOT)
    if path == OUTPUT:
        return False
    if any(part in EXCLUDED_PARTS for part in relative.parts):
        return False
    if path.suffix in EXCLUDED_SUFFIXES:
        return False
    return path.is_file()


def create_release() -> Path:
    files = sorted(path for path in ROOT.rglob("*") if should_include(path))
    with ZipFile(OUTPUT, "w", ZIP_DEFLATED) as archive:
        for path in files:
            archive.write(path, Path(ROOT.name) / path.relative_to(ROOT))
    return OUTPUT


if __name__ == "__main__":
    print(create_release())
