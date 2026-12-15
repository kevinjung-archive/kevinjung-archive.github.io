"""본문 그림과 '크게 보기'를 자동 점검한다.

쓰는 법 (저장소 맨 위 폴더에서):
    python3 tools/check_images.py              # 모든 글
    python3 tools/check_images.py 2026-12-13   # 파일 이름에 이 글자가 든 글만 (새 글 점검)

필요한 것: pip install playwright markdown && playwright install chromium
문제가 있는 그림만 출력하고, 마지막 줄에 점검 수와 문제 수를 적는다.
점검 항목: 그림이 화면 안에 있는지, 설명이 그림과 겹치지 않는지, 출처가 잘리지 않는지,
배경이 제때 흐려지는지, 닫은 뒤 원래대로 돌아오는지, 스크립트 오류가 없는지.
화면 크기: 일반 폰(390x844), 작은 폰(375x667), PC(1280x800). 그림마다 두 번씩 열고 닫는다.
"""
import glob, pathlib, re, sys
import markdown
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
only = sys.argv[1] if len(sys.argv) > 1 else ""
css = (ROOT / "assets/css/archive.css").read_text()
js = (ROOT / "assets/js/lightbox.js").read_text()
tmp = pathlib.Path("/tmp/check_images.html")

def page_html(md):
    md = re.sub(r"\{\{ '(/assets/images/[^']+)' \| relative_url \}\}",
                lambda m: (ROOT / m.group(1).lstrip("/")).as_uri(), md)
    md = re.sub(r"\{%.*?%\}", "x", md)
    body = markdown.markdown(md, extensions=["md_in_html"])
    return ("<html><head><meta name='viewport' content='width=device-width,initial-scale=1'>"
            f"<style>{css}</style></head><body><main class='page-content'><div class='wrapper with-tree'>"
            f"<div class='doc-main'><div class='post-content'>{body}</div></div></div></main>"
            f"<script>{js}</script></body></html>")

IMGS = "document.querySelectorAll('.post-content figure img')"
total = bad = 0
with sync_playwright() as p:
    b = p.chromium.launch()
    for f in sorted(glob.glob(str(ROOT / "_posts/*.md"))):
        if only not in f:
            continue
        md = open(f).read().split("---", 2)[2]
        if "<img" not in md:
            continue
        tmp.write_text(page_html(md))
        for vw, vh, mob in [(390, 844, True), (375, 667, True), (1280, 800, False)]:
            pg = b.new_page(viewport={"width": vw, "height": vh}, device_scale_factor=2, has_touch=mob, is_mobile=mob)
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.goto(tmp.as_uri()); pg.wait_for_timeout(700)
            n = pg.evaluate(f"{IMGS}.length")
            for rep in range(2):
                for i in range(n):
                    if not pg.evaluate(f"getComputedStyle({IMGS}[{i}]).display !== 'none'"):
                        continue
                    total += 1
                    name = pg.evaluate(f"{IMGS}[{i}].src.split('/').pop()")
                    pg.evaluate(f"{IMGS}[{i}].scrollIntoView({{block:'center'}})"); pg.wait_for_timeout(100)
                    pg.evaluate(f"{IMGS}[{i}].click()"); pg.wait_for_timeout(170)
                    bgop = pg.evaluate("parseFloat(getComputedStyle(document.querySelector('.lb-bg')).opacity)")
                    pg.wait_for_timeout(650)
                    r = pg.evaluate("""(() => { const b = document.querySelector('.lb-img').getBoundingClientRect(),
                        c = document.querySelector('.lb-cap').getBoundingClientRect(),
                        cr = document.querySelector('.lb-credit').getBoundingClientRect();
                        return {t: b.top, bo: b.bottom, l: b.left, ri: b.right, ct: c.top, crb: cr.bottom, H: innerHeight, W: innerWidth}; })()""")
                    iss = []
                    if bgop < 0.8: iss.append("배경 흐림 늦음")
                    if r["t"] < -1 or r["bo"] > r["H"] + 1 or r["l"] < -1 or r["ri"] > r["W"] + 1: iss.append("그림이 화면 밖")
                    if r["ct"] < r["bo"] - 1: iss.append("설명이 그림과 겹침")
                    if r["crb"] > r["H"] + 1: iss.append("출처가 잘림")
                    pg.evaluate("document.querySelector('.lb-x').click()"); pg.wait_for_timeout(550)
                    if not pg.evaluate("document.querySelector('.lb').hidden") or pg.evaluate(f"{IMGS}[{i}].style.visibility"):
                        iss.append("닫은 뒤 상태 이상")
                    if iss or errs:
                        bad += 1
                        print(pathlib.Path(f).name, f"{vw}x{vh}", name, iss, errs[:1])
            pg.close()
    b.close()
print(f"점검 {total}회, 문제 {bad}건")
