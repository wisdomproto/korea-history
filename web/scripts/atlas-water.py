"""Precompute offshore color bands after build-atlas-hd.py."""
from pathlib import Path
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt
import numpy as np

folder=Path(__file__).resolve().parents[1]/"public/history-map/hd"
outline=Image.new("1",(3200,3566),1)
draw=ImageDraw.Draw(outline)
for ring in (folder/"coast.txt").read_text().strip().split("M")[1:]:
    points=[tuple(round(float(n)*2) for n in pt.split(",")) for pt in ring[:-1].split("L")]
    draw.line(points+[points[0]],fill=0)
distance=distance_transform_edt(outline)
palette=[np.array([44,94,118])]
for _ in range(4):
    palette.append(palette[-1]*.925+np.array([139,213,210])*.075)
img=Image.fromarray(np.asarray(palette,dtype=np.uint8)[4-np.searchsorted([24,48,88,140],distance)])
img.resize((1600,1783),Image.Resampling.LANCZOS).save(folder/"water.webp",lossless=True)
