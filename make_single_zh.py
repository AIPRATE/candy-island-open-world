#!/usr/bin/env python3
"""Build candy-island-zh-single.html: the full Chinese game in ONE file.

Inlines game/src/{config,world,render,audio,main}.js (ES-module imports /
exports stripped, audio's `ctx` renamed to avoid colliding with main's
canvas ctx) into the index-zh.html shell, so Mia can open the single file
directly with no server and no sibling files. Re-run after any game change.
"""
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
ORDER = ["config.js", "world.js", "render.js", "audio.js", "main.js"]


def inline_module(name):
    with open(os.path.join(HERE, "game", "src", name), encoding="utf-8") as f:
        src = f.read()
    # Drop import statements (possibly multi-line) and export keywords.
    src = re.sub(r"^import\s+.*?;\s*$", "", src, flags=re.M | re.S)
    src = re.sub(r"^export\s+", "", src, flags=re.M)
    if name == "audio.js":
        src = re.sub(r"\bctx\b", "audioCtx", src)
    return f"// ---- game/src/{name} ----\n{src}"


def main():
    with open(os.path.join(HERE, "game", "index-zh.html"), encoding="utf-8") as f:
        shell = f.read()
    bundle = "\n".join(inline_module(n) for n in ORDER)
    assert "import " not in bundle and "export " not in bundle, "module syntax left"
    html = shell.replace(
        '<script type="module" src="./src/main.js"></script>',
        "<script>\n" + bundle + "\n</script>",
    )
    assert html != shell, "entry script tag not found in index-zh.html"
    out = os.path.join(HERE, "candy-island-zh-single.html")
    with open(out, "w", encoding="utf-8") as f:
        f.write(html)
    print(out, os.path.getsize(out), "bytes")


if __name__ == "__main__":
    main()
