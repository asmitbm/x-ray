import argparse, json, site, sys

sys.path.append(site.getusersitepackages())
try:
    import pymupdf
except ImportError:
    sys.exit("this needs PyMuPDF: python3 -m pip install --user pymupdf")

want = argparse.ArgumentParser(description="Read the lines out of a maker's PDF drawing, in millimetres.")
want.add_argument("pdf")
want.add_argument("--page", type=int, default=0, help="counted from 0; leave it out to list the pages")
want.add_argument("--box", help="x0,y0,x1,y1 in points: only what lies inside")
want.add_argument("--png", help="draw the page, or the box, to this file and look at it first")
want.add_argument("--dpi", type=int, default=150)
want.add_argument("--known", help="ax,ay,bx,by,mm: two points of the drawing and the distance between them, which fixes the scale")
want.add_argument("--zero", help="x,y in points: where the origin goes")
want.add_argument("--out", help="write the paths to this JSON file")
want.add_argument("--most", type=int, default=40, help="how many paths to print, longest first")
ask = want.parse_args()
book = pymupdf.open(ask.pdf)
if "--page" not in sys.argv:
    for n, sheet in enumerate(book):
        print(f"page {n}: {sheet.rect.width:.0f} by {sheet.rect.height:.0f} points, {len(sheet.get_drawings())} drawn paths, {len(sheet.get_text('words'))} words")
    sys.exit()
sheet = book[ask.page]
box = pymupdf.Rect(*map(float, ask.box.split(","))) if ask.box else sheet.rect
if ask.png:
    sheet.get_pixmap(dpi=ask.dpi, clip=box).save(ask.png)
    print(f"wrote {ask.png}: 1 point is {ask.dpi / 72:.3f} pixels, starting at {box.x0:.1f}, {box.y0:.1f}")
scale, zero = 1.0, (0.0, 0.0)
if ask.known:
    ax, ay, bx, by, mm = map(float, ask.known.split(","))
    scale = mm / ((bx - ax) ** 2 + (by - ay) ** 2) ** 0.5
    print(f"{1 / scale:.4f} points per mm")
if ask.zero:
    zero = tuple(map(float, ask.zero.split(",")))


def bend(a, b, c, d, n=16):
    for i in range(n + 1):
        t = i / n
        yield tuple((1 - t) ** 3 * a[k] + 3 * (1 - t) ** 2 * t * b[k] + 3 * (1 - t) * t * t * c[k] + t**3 * d[k] for k in (0, 1))


runs = []
for path in sheet.get_drawings():
    run = []
    for item in path["items"]:
        if item[0] == "l":
            piece = [tuple(item[1]), tuple(item[2])]
        elif item[0] == "c":
            piece = list(bend(*[tuple(p) for p in item[1:5]]))
        elif item[0] == "re":
            r = item[1]
            piece = [(r.x0, r.y0), (r.x1, r.y0), (r.x1, r.y1), (r.x0, r.y1), (r.x0, r.y0)]
        else:
            continue
        if run and abs(run[-1][0] - piece[0][0]) < 2e-3 and abs(run[-1][1] - piece[0][1]) < 2e-3:
            run += piece[1:]
        else:
            if len(run) > 1:
                runs.append(run)
            run = piece
    if len(run) > 1:
        runs.append(run)
runs = [r for r in runs if all(box.x0 <= x <= box.x1 and box.y0 <= y <= box.y1 for x, y in r)]
ends = {}
for n, r in enumerate(runs):
    for e in (r[0], r[-1]):
        ends.setdefault((round(e[0], 2), round(e[1], 2)), []).append(n)
used, joined = set(), []
for n, r in enumerate(runs):
    if n in used:
        continue
    used.add(n)
    line = list(r)
    for flip in (0, 1):
        while True:
            tip = (round(line[-1][0], 2), round(line[-1][1], 2))
            more = [m for m in ends.get(tip, []) if m not in used]
            if len(more) != 1:
                break
            used.add(more[0])
            piece = runs[more[0]]
            line += (piece if (round(piece[0][0], 2), round(piece[0][1], 2)) == tip else piece[::-1])[1:]
        line.reverse()
    joined.append([((x - zero[0]) * scale, (y - zero[1]) * scale) for x, y in line])
long = lambda r: sum(((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2) ** 0.5 for a, b in zip(r, r[1:]))
joined.sort(key=long, reverse=True)
if ask.out:
    json.dump([[[round(v, 4) for v in p] for p in r] for r in joined], open(ask.out, "w"))
    print(f"wrote {len(joined)} paths to {ask.out}")
for r in joined[: ask.most]:
    xs, ys = [p[0] for p in r], [p[1] for p in r]
    print(f"{long(r):8.2f} long  {len(r):4d} points  x {min(xs):8.3f} to {max(xs):8.3f}  y {min(ys):8.3f} to {max(ys):8.3f}{'  closed' if abs(r[0][0] - r[-1][0]) + abs(r[0][1] - r[-1][1]) < 0.02 else ''}")
