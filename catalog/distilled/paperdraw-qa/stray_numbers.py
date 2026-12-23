#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
# Extracted and adapted from xzx34/PaperDraw scripts/round.py (strays & _numbers).
"""stray_numbers: flag numbers printed in a figure/paper PDF that are absent from source files.

    stray_numbers.py FIGURE.pdf SOURCE1 [SOURCE2 ...] [--json] [--page N]

Checks printed numbers (>=20 or containing decimal/exponent) against numbers appearing
in source files (.tex, .csv, .json, .jsonl, .md, .txt), allowing for rounding tolerance
and percentage scaling (x100).
"""
from __future__ import annotations

import argparse
import json
import pathlib
import re
import sys
from decimal import Decimal, DecimalException, getcontext

EXPONENT = r"(?:[eE][+−-]?\d+)?"
NUMBER = r"(?:(?<![\w.])(?:\d{1,3}(?:,\d{3})+(?!\d)|\d+)(?:\.\d+)?|(?<!\w)\.\d+)" + EXPONENT


def _numbers(pattern: str, text: str):
    context = getcontext()
    for token in re.findall(pattern, text):
        try:
            value = Decimal(token.replace(",", "").replace("−", "-"))
        except DecimalException:
            continue
        # Run IDs can resemble extreme exponents. Leave room for the percentage check.
        if value.as_tuple().exponent >= context.Emin and value.adjusted() <= context.Emax - 3:
            yield token, value


def strays(text: str, sources: list[str]) -> list[str]:
    """Printed numbers absent from the sources, allowing for rounding and percentages."""
    source_number = NUMBER + r"|\d+\.\d+" + EXPONENT
    held = {v for t in sources for _, v in _numbers(source_number, t)}
    odd: list[str] = []
    for n, v in sorted(set(_numbers(NUMBER, " ".join(text.split())))):
        if "." not in n and "e" not in n.lower() and v < 20:
            continue
        # In 1.20e-3 the last printed place is 1e-5, including the trailing zero.
        tolerance = Decimal("0.5001").scaleb(v.as_tuple().exponent)
        if not any(abs(x - v) <= tolerance or abs(100 * x - v) <= tolerance for x in held):
            odd.append(n)
    return odd


def strays_in_pdf(pdf_path: pathlib.Path, source_paths: list[pathlib.Path], page_num: int | None = None) -> list[str]:
    import pymupdf

    sources = [p.read_text(encoding="utf-8", errors="replace") for p in source_paths]
    with pymupdf.open(pdf_path) as doc:
        if page_num is not None:
            if page_num < 1 or page_num > len(doc):
                raise ValueError(f"Page {page_num} out of range (1..{len(doc)})")
            text = doc[page_num - 1].get_text()
        else:
            text = "\n".join(page.get_text() for page in doc)
    return strays(text, sources)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("pdf", type=pathlib.Path, help="Input PDF file to inspect")
    ap.add_argument("sources", nargs="+", type=pathlib.Path, help="Source data files (.tex, .csv, .json, ...)")
    ap.add_argument("--page", type=int, default=None, help="1-based page number (default: scan all pages)")
    ap.add_argument("--json", action="store_true", help="Output JSON result")
    args = ap.parse_args()

    if not args.pdf.exists():
        print(f"Error: PDF not found: {args.pdf}", file=sys.stderr)
        return 2
    missing = [str(p) for p in args.sources if not p.exists()]
    if missing:
        print(f"Error: source file(s) not found: {', '.join(missing)}", file=sys.stderr)
        return 2

    odd = strays_in_pdf(args.pdf, args.sources, page_num=args.page)
    if args.json:
        print(json.dumps({"pdf": str(args.pdf), "stray_numbers": odd, "count": len(odd)}, ensure_ascii=False, indent=2))
    else:
        if odd:
            print(f"[WARN] Stray numbers in {args.pdf}: {', '.join(odd)}")
        else:
            print(f"[PASS] No stray numbers found in {args.pdf}")
    return 1 if odd else 0


if __name__ == "__main__":
    raise SystemExit(main())
