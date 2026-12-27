"""Inline assets/css/style.css into every HTML page's <head> as <style>.

Run after editing style.css:
    python tools/inline_css.py
"""
import glob
import os
import re

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CSS_PATH = os.path.join(SITE, "assets", "css", "style.css")


def minify(css: str) -> str:
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    lines = [re.sub(r"\s+", " ", ln).strip() for ln in css.splitlines()]
    return "\n".join(ln for ln in lines if ln)


def main() -> None:
    css = minify(open(CSS_PATH, encoding="utf-8").read())
    style_tag = "<style>\n" + css + "\n</style>"
    n = 0
    for f in glob.glob(os.path.join(SITE, "**", "*.html"), recursive=True):
        text = open(f, encoding="utf-8-sig").read()
        new = re.sub(
            r'<link rel="stylesheet" href="(?:\.\./)*assets/css/style\.css">',
            style_tag,
            text,
        )
        if new != text:
            open(f, "w", encoding="utf-8").write(new)
            n += 1
    print(f"inlined into {n} pages")


if __name__ == "__main__":
    main()
