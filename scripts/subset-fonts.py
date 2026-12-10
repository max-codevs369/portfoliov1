"""Rebuild the inlined Inter subset: python scripts/subset-fonts.py"""
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

SRC = "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2"
OUT = "src/assets/fonts/inter-sub.woff2"
UNICODES = list(range(0x20, 0x7F)) + list(range(0xA0, 0x100)) + [0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x2190, 0x2192]

font = TTFont(SRC, lazy=False)
opts = subset.Options()
opts.flavor = "woff2"
opts.layout_features = ["kern", "liga", "calt", "ccmp", "locl", "mark", "mkmk", "ss01", "cv11", "tnum"]
opts.name_IDs = [1, 2]
opts.notdef_outline = True
sub = subset.Subsetter(opts)
sub.populate(unicodes=UNICODES)
sub.subset(font)
font = instancer.instantiateVariableFont(font, {"wght": (400, 900)})
font.flavor = "woff2"
font.save(OUT)
print(OUT)
