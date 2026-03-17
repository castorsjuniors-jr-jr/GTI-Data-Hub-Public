import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
EXPORT_FILE = ROOT / "GTE Corse Builder.json"


def main() -> None:
	data = json.loads(EXPORT_FILE.read_text())
	files = data.get("template", {}).get("files", {})
	for relative_path, meta in files.items():
		target = ROOT / relative_path
		target.parent.mkdir(parents=True, exist_ok=True)
		target.write_text(meta.get("content", ""))
		print(relative_path)


if __name__ == "__main__":
	main()
