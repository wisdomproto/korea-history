# pip install pypdf
# python scripts/board-a4.py <proof folder> <destination.pdf>
"""Scale Chromium's layout grid to physical A4, preserving text and source links."""
import json
import sys
from pathlib import Path
from pypdf import PdfReader, PdfWriter

root, dest = map(Path, sys.argv[1:])
book = PdfWriter()
book.add_metadata({"/Title": "기출노트 한국사 도식 요약 · A4 교정본", "/Author": "기출노트"})
for k, era in enumerate(["선사·고조선·삼국·남북국", "고려", "조선 전기", "조선 후기", "근대", "일제 강점기", "현대"], 1):
    base = root / f"board-{k}"
    proof = PdfReader(base.with_suffix(".pdf"))
    layout = json.loads(base.with_suffix(".json").read_text(encoding="utf8"))
    if len(layout) != len(proof.pages):
        raise ValueError(f"{era} page count mismatch")
    start = len(book.pages)
    for page in proof.pages:
        book.add_page(page).scale_to(210*72/25.4,297*72/25.4)
    book.add_outline_item(title=era, page_number=start)
    print(era,len(layout),min(p['fill'] for p in layout))
book.write(dest)
print(len(book.pages))
