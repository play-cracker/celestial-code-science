"""Render Celestial Code's two original tarot suites with Pillow.

From the repository root, run: python3 scripts/render_tarot_interpretations.py
The artwork has no text because the readable titles and orientation live in the UI.
"""

from dataclasses import dataclass
from math import cos, pi, sin
from pathlib import Path
from random import Random

from PIL import Image, ImageColor, ImageDraw

WIDTH, HEIGHT, SCALE = 360, 576, 2
DESTINATION = Path(__file__).resolve().parents[1] / "public" / "tarot-art"


@dataclass(frozen=True)
class Palette:
    dark: str
    field: str
    shade: str
    jewel: str
    metal: str
    light: str


CELESTIAL = (
    Palette("#1e142b", "#493055", "#85578a", "#dd8f83", "#ddab6f", "#fae0b0"),
    Palette("#1d172e", "#40345b", "#776593", "#a5a6ca", "#dcb788", "#f8e3bf"),
    Palette("#181b30", "#352d57", "#6c6892", "#a8a4c6", "#d9b080", "#f5e5c8"),
    Palette("#24152c", "#523448", "#88607e", "#ce9c80", "#e1b474", "#ffe8b6"),
)
THOTH = (
    Palette("#1c1028", "#532142", "#a04068", "#ee7689", "#f4a55d", "#ffe0a0"),
    Palette("#0a232d", "#165459", "#33887c", "#89ceb5", "#e6ba6a", "#f3e6ba"),
    Palette("#101a35", "#2d396c", "#6c68a0", "#9bb9e0", "#d6a679", "#efebdf"),
    Palette("#20221d", "#48532c", "#7b884e", "#bcc57d", "#efbc62", "#fff0b7"),
)
MAJOR_PALETTES = (1, 0, 2, 3, 0, 3, 0, 2, 0, 1, 3, 2, 2, 0, 1, 0, 0, 1, 2, 3, 0, 3)


def radial(x, y, radius, angle, y_scale=1):
    return x + radius * cos(angle), y + radius * sin(angle) * y_scale


def regular(x, y, radius, sides, angle=-pi / 2):
    return [radial(x, y, radius, angle + index * 2 * pi / sides) for index in range(sides)]


def mix(first, second, fraction):
    a = ImageColor.getrgb(first)
    b = ImageColor.getrgb(second)
    return tuple(round(x + (y - x) * fraction) for x, y in zip(a, b))


class Ink:
    def __init__(self, canvas, palette, angular, rng):
        self.draw = ImageDraw.Draw(canvas)
        self.p = palette
        self.angular = angular
        self.rng = rng

    def line(self, points, color=None, width=1.4):
        self.draw.line(
            [(round(x * SCALE), round(y * SCALE)) for x, y in points],
            fill=color or self.p.metal,
            width=max(1, round(width * SCALE)),
            joint="curve",
        )

    def polygon(self, points, fill=None, outline=None, width=1.5):
        vertices = [(round(x * SCALE), round(y * SCALE)) for x, y in points]
        if fill is not None:
            self.draw.polygon(vertices, fill=fill)
        if outline is not None:
            self.line([*points, points[0]], outline, width)

    def oval(self, x, y, rx, ry=None, fill=None, outline=None, width=1.4):
        ry = rx if ry is None else ry
        self.draw.ellipse(
            tuple(round(unit * SCALE) for unit in (x - rx, y - ry, x + rx, y + ry)),
            fill=fill,
            outline=outline,
            width=max(1, round(width * SCALE)),
        )

    def arc(self, x, y, rx, ry, start, end, color=None, width=1.4):
        self.draw.arc(
            tuple(round(unit * SCALE) for unit in (x - rx, y - ry, x + rx, y + ry)),
            start, end, color or self.p.metal, max(1, round(width * SCALE)),
        )

    def ring(self, x, y, radius, color=None, width=1.4, y_scale=1):
        color = color or self.p.metal
        if self.angular:
            points = regular(x, y, radius, 8)
            points = [(a, y + (b - y) * y_scale) for a, b in points]
            self.polygon(points, outline=color, width=width)
        else:
            self.oval(x, y, radius, radius * y_scale, outline=color, width=width)

    def star(self, x, y, radius=8, color=None, points=4):
        vertices = [
            radial(x, y, radius * (1 if index % 2 == 0 else 0.27), -pi / 2 + index * pi / points)
            for index in range(2 * points)
        ]
        self.polygon(vertices, color or self.p.light)

    def diamond(self, x, y, radius, color=None, fill=None, height=1.37):
        self.polygon([(x, y - radius * height), (x + radius, y),
                      (x, y + radius * height), (x - radius, y)],
                     fill, color or self.p.metal)

    def rays(self, x, y, inner, outer, count, color=None, width=1.1):
        for index in range(count):
            angle = index * 2 * pi / count
            self.line([radial(x, y, inner, angle), radial(x, y, outer, angle)], color, width)

    def moon(self, x, y, radius, reverse=False):
        self.oval(x, y, radius, fill=self.p.light)
        self.oval(x + (-0.39 if reverse else 0.39) * radius, y - radius * 0.10, radius * 0.83,
                  fill=self.p.field)

    def wave(self, x, y, length, amplitude, color=None, width=1.4, cycles=1):
        points = [(x + step * length / 36, y + amplitude * sin(step * 2 * pi * cycles / 36))
                  for step in range(37)]
        self.line(points, color, width)

    def figure(self, x, y, size=1, tint=None, arms="down", crown=False):
        """A faceted cloak, articulated arms, and a lit face in a compact silhouette."""
        p = self.p
        tint = tint or p.jewel
        def at(a, b):
            return x + a * size, y + b * size

        self.polygon([at(-9, -24), at(9, -24), at(21, -11), at(31, 59), at(0, 69), at(-31, 59), at(-21, -11)],
                     tint, p.metal, 1.8)
        self.polygon([at(0, -23), at(5, 26), at(31, 59), at(0, 69), at(-2, 45)], p.field)
        self.line([at(-7, -21), at(-16, 20), at(-21, 54)], p.light, 1.5)
        self.line([at(-22, 31), at(0, 36), at(22, 31)], p.metal, 1.8)
        self.oval(*at(0, -41), 12 * size, 15 * size, fill=p.metal, outline=p.light)
        self.polygon([at(-13, -45), at(-9, -58), at(5, -60), at(14, -46), at(8, -48), at(-2, -52)], p.dark)
        self.line([at(1, -42), at(4, -34), at(1, -34)], p.dark, 0.9)

        endpoints = {
            "down": [((-18, -9), (-29, 18), (-40, 37)), ((18, -9), (26, 18), (34, 28))],
            "open": [((-18, -10), (-37, 1), (-56, -13)), ((18, -10), (37, 1), (56, -13))],
            "up": [((-18, -10), (-41, -28), (-52, -50)), ((18, -10), (37, -33), (47, -57))],
            "reach": [((-18, -10), (-36, -17), (-48, -8)), ((18, -10), (40, -30), (59, -36))],
        }
        for arm in endpoints[arms]:
            points = [at(*point) for point in arm]
            self.line(points, p.dark, 8 * size)
            self.line(points, tint, 5.5 * size)
            self.oval(*points[-1], 3.2 * size, fill=p.light)
        if crown:
            self.polygon([at(-15, -52), at(-16, -70), at(-5, -63), at(0, -75),
                          at(7, -63), at(17, -70), at(15, -52)], p.field, p.light, 1.8)
            self.oval(*at(0, -61), 2.5 * size, fill=p.light)

    def pattern(self, dense=False):
        p = self.p
        weak = mix(p.field, p.shade, 0.55)
        if self.angular:
            for radius in (139, 158):
                points = regular(180, 288, radius, 6)
                points = [(x, 288 + (y - 288) * 1.5) for x, y in points]
                self.polygon(points, outline=weak)
            for index in range(7):
                offset = 40 + 17 * index
                self.line([(33, 188 + offset), (180, 81 + offset), (327, 188 + offset)], weak, 0.7)
                self.line([(33, 388 - offset), (180, 495 - offset), (327, 388 - offset)], weak, 0.7)
            for y in (110, 466):
                for x in (77, 283):
                    self.diamond(x, y, 11, weak)
                    self.diamond(x, y, 4, p.shade)
        else:
            for radius, ratio in [(120, 1.4), (140, 1.38), (153, 1.33)]:
                self.ring(180, 288, radius, weak, 0.85, ratio)
            for radius in (124, 149):
                self.arc(180, 288, radius, 1.45 * radius, 202, 319, p.shade, 1.1)
                self.arc(180, 288, radius, 1.45 * radius, 20, 144, p.shade, 1.1)
            for sign in (-1, 1):
                a = [(180 + sign * x, y) for x, y in ((73, 142), (104, 122), (121, 154), (134, 178))]
                b = [(180 + sign * x, y) for x, y in ((78, 407), (107, 425), (125, 399), (136, 368))]
                for constellation in (a, b):
                    self.line(constellation, p.shade, 0.9)
                    for x, y in constellation:
                        self.oval(x, y, 1.6, fill=p.metal)

        for index in range(60 if dense else 34):
            x, y = self.rng.uniform(43, 317), self.rng.uniform(65, 511)
            if 97 < x < 263 and 165 < y < 415 and index % 3:
                continue
            radius = self.rng.choice((0.6, 1, 1.35, 1.8))
            if index % 8 == 0:
                self.star(x, y, radius * 2.7, p.shade)
            else:
                self.oval(x, y, radius, fill=weak if index % 3 else p.shade)

    def frame(self):
        p = self.p
        gold_shadow = mix(p.dark, p.metal, 0.57)
        corners = [(23, 41), (43, 24), (317, 24), (337, 41),
                   (337, 535), (317, 552), (43, 552), (23, 535)]
        self.polygon(corners, outline=gold_shadow, width=1.7)
        inset = [(28, 46), (47, 30), (313, 30), (332, 46),
                 (332, 530), (313, 546), (47, 546), (28, 530)]
        self.polygon(inset, outline=p.metal, width=0.75)
        for x in (40, 320):
            for y in (49, 527):
                if self.angular:
                    self.diamond(x, y, 7, p.metal, p.dark)
                    self.diamond(x, y, 3, p.shade)
                else:
                    self.star(x, y, 8, p.metal)
        for y in (48, 528):
            self.line([(114, y), (161, y)], gold_shadow, 1)
            self.line([(199, y), (246, y)], gold_shadow, 1)
            self.diamond(180, y, 12, p.metal, p.dark, 0.7)
            self.star(180, y, 5, p.light)
            for x in (109, 251):
                self.oval(x, y, 1.8, fill=p.metal)

    def orb(self, x, y, radius, sun=False):
        p = self.p
        self.oval(x, y, radius, fill=p.jewel, outline=p.light, width=2.2)
        self.arc(x - radius * 0.10, y - radius * 0.08, radius * 0.72, radius * 0.72,
                 192, 302, p.light, 2)
        self.arc(x + radius * 0.12, y + radius * 0.09, radius * 0.75, radius * 0.76,
                 19, 103, p.shade, 2.2)
        if sun:
            self.rays(x, y, radius + 7, radius + 16, 16, p.metal, 1.4)


def skyfarer(ink):
    p = ink.p
    ink.ring(180, 260, 112, p.shade)
    ink.moon(242, 178, 29)
    ink.line([(63, 316), (121, 298), (147, 309), (202, 282), (267, 247)], p.shade)
    ink.polygon([(38, 415), (94, 375), (144, 358), (175, 374), (131, 393),
                 (156, 408), (89, 492), (38, 502)], p.dark, p.metal)
    ink.polygon([(94, 375), (144, 358), (175, 374), (131, 393), (106, 390)], p.shade, p.metal)
    ink.line([(149, 255), (171, 348)], p.light, 3)
    ink.figure(142, 283, 0.84, arms="reach")
    ink.polygon([(174, 231), (194, 243), (171, 258), (161, 243)], p.jewel, p.light)
    ink.star(267, 262, 14)
    ink.line([(179, 375), (211, 365), (247, 379), (299, 357)], p.shade)


def starwright(ink):
    p = ink.p
    ink.ring(180, 201, 61, p.shade)
    ink.line([(116, 229), (180, 166), (244, 229), (180, 248), (116, 229)], p.shade)
    ink.star(180, 168, 23)
    ink.star(111, 225, 9, p.jewel)
    ink.star(249, 225, 9, p.jewel)
    ink.figure(180, 288, 1.07, arms="up")
    ink.line([(225, 224), (255, 185)], p.light, 3.5)
    ink.diamond(257, 182, 6, p.light, p.jewel)
    ink.polygon([(102, 361), (258, 361), (239, 390), (123, 390)], p.field, p.light, 2)
    ink.polygon([(123, 390), (239, 390), (233, 449), (131, 449)], p.dark, p.metal)
    for x, suit in zip((130, 165, 197, 231), range(4)):
        suit_object(ink, suit, x, 344, 19)
    ink.star(180, 422, 14, p.metal)


def veilkeeper(ink):
    p = ink.p
    ink.ring(180, 243, 98, p.shade, y_scale=1.35)
    for x in (100, 260):
        ink.polygon([(x - 18, 191), (x + 18, 191), (x + 13, 409), (x - 13, 409)], p.field, p.metal)
        ink.line([(x, 199), (x, 393)], p.shade)
        ink.diamond(x, 174, 19, p.light, p.shade, 0.9)
    ink.moon(180, 166, 34, True)
    ink.figure(180, 287, 1.03, crown=True)
    ink.polygon([(151, 331), (179, 343), (208, 330), (214, 360), (180, 373), (146, 360)],
                 p.dark, p.light)
    ink.line([(180, 343), (180, 373)], p.metal)
    for x, direction in ((159, 1), (202, -1)):
        for y in (344, 350, 356):
            ink.line([(x, y), (x + 12 * direction, y + 3)], p.metal, 0.8)
    ink.arc(180, 405, 55, 20, 10, 170, p.jewel, 2)


def garden(ink):
    p = ink.p
    ink.orb(180, 200, 54, sun=True)
    ink.figure(180, 303, 1.08, arms="open", crown=True)
    for sign in (-1, 1):
        for index in range(3):
            x = 180 + sign * (35 + 27 * index)
            top = 348 + 17 * index
            ink.line([(180 + sign * 16, 452), (x, 417), (x, top)], p.metal, 1.7)
            for offset in (0, 18):
                y = 403 - offset
                ink.polygon([(x, y), (x + sign * 13, y - 20), (x + sign * 23, y - 23),
                             (x + sign * 17, y - 8)], p.shade, p.jewel)
            ink.star(x, top - 3, 15 - 2 * index, p.light, 5)
    ink.line([(98, 456), (262, 456)], p.metal, 1.9)


def emperor(ink):
    p = ink.p
    ink.polygon([(86, 414), (86, 263), (124, 225), (124, 184), (180, 148), (236, 184),
                 (236, 225), (274, 263), (274, 414)], p.field, p.metal, 2.3)
    ink.polygon([(106, 398), (106, 280), (145, 240), (145, 195), (180, 174), (215, 195),
                 (215, 240), (254, 280), (254, 398)], p.dark, p.shade)
    ink.star(180, 195, 15, p.metal)
    ink.figure(180, 311, 1.15, arms="open", crown=True)
    ink.line([(243, 288), (243, 377)], p.light, 4)
    ink.diamond(243, 272, 12, p.light, p.jewel)
    for y, w in ((412, 83), (432, 96), (452, 114)):
        ink.polygon([(180 - w, y), (180 + w, y), (173 + w, y + 12), (187 - w, y + 12)],
                     p.field, p.metal)
    for x in (101, 259):
        ink.diamond(x, 351, 6, p.jewel)


def hierophant(ink):
    p = ink.p
    for x in (100, 260):
        ink.line([(x, 350), (x, 222), (180, 133)], p.metal, 2)
        ink.line([(x + (13 if x < 180 else -13), 359), (x + (13 if x < 180 else -13), 225), (180, 152)], p.shade)
    for radius in (37, 53):
        ink.ring(180, 226, radius, p.shade)
    ink.figure(180, 292, 1.04, arms="open", crown=True)
    ink.line([(240, 221), (240, 365)], p.light, 3)
    for y, width in ((225, 12), (235, 18), (245, 24)):
        ink.line([(240 - width, y), (240 + width, y)], p.metal, 2)
    for x in (131, 229):
        ink.figure(x, 408, 0.49, p.shade)
    ink.star(180, 394, 12)


def lovers(ink):
    p = ink.p
    ink.ring(138, 234, 63, p.metal)
    ink.ring(222, 234, 63, p.metal)
    ink.diamond(180, 222, 29, p.light, p.shade, 1.2)
    ink.star(180, 222, 17)
    ink.figure(120, 322, 0.85, p.jewel, arms="reach")
    ink.figure(240, 322, 0.85, p.shade, arms="reach")
    ink.line([(120, 402), (144, 416), (180, 399), (216, 416), (240, 402)], p.metal, 2)
    for x in range(113, 258, 26):
        ink.star(x, 439 - abs(180 - x) * 0.22, 5, p.metal)


def comet(ink):
    p = ink.p
    ink.ring(180, 289, 106, p.shade)
    for index in range(4):
        offset = 12 * index
        ink.polygon([(66, 404 - offset), (224, 176 + offset), (258, 205 + offset), (78, 409)],
                     (p.shade, p.field, p.jewel, p.metal)[index])
    ink.polygon([(230, 162), (281, 191), (253, 244), (203, 219)], p.jewel, p.light, 2)
    ink.polygon([(230, 162), (239, 206), (203, 219)], p.shade, p.metal)
    ink.polygon([(239, 206), (281, 191), (253, 244)], p.field, p.metal)
    ink.star(238, 205, 18)
    for x, y in ((90, 228), (125, 193), (266, 351), (219, 393)):
        ink.star(x, y, 8, p.metal)


def strength(ink):
    p = ink.p
    ink.ring(180, 241, 86, p.shade)
    for radius in (82, 105):
        ink.rays(180, 270, radius, radius + 8, 18, p.shade)
    # The lion's mane is a ring of individual facets around a darker muzzle.
    for index in range(12):
        angle = index * pi / 6
        ink.polygon([radial(191, 304, 60, angle - 0.24), radial(191, 304, 94, angle),
                     radial(191, 304, 59, angle + 0.24), (191, 304)],
                    p.metal if index % 2 else p.shade, p.dark, 1.5)
    ink.polygon([(148, 265), (175, 254), (209, 254), (230, 272), (224, 328),
                 (207, 351), (174, 351), (156, 328)], p.jewel, p.light)
    for x, direction in ((167, 1), (216, -1)):
        ink.line([(x, 291), (x + 13 * direction, 294)], p.dark, 4)
        ink.line([(x, 280), (x + 8 * direction, 277)], p.light)
    ink.polygon([(179, 315), (204, 315), (191, 329)], p.dark)
    ink.line([(191, 326), (191, 340), (179, 343)], p.dark, 2)
    ink.line([(191, 340), (205, 343)], p.dark, 2)
    if ink.angular:
        ink.diamond(188, 175, 31, p.light, p.field)
        ink.star(188, 175, 22, p.jewel, 8)
        ink.line([(111, 367), (167, 415), (220, 420), (262, 390)], p.light, 2.5)
    else:
        ink.figure(101, 354, 0.65, arms="reach")
        for x in (163, 197):
            ink.ring(x, 172, 19, p.light, 2, 0.62)
    ink.line([(101, 455), (261, 455)], p.metal)


def lantern(ink):
    p = ink.p
    ink.polygon([(48, 430), (90, 363), (133, 380), (168, 337), (230, 379), (269, 355), (312, 425),
                 (312, 475), (48, 475)], p.dark, p.shade)
    ink.line([(53, 432), (94, 405), (129, 416), (170, 386), (223, 417), (260, 405), (304, 432)], p.shade)
    ink.figure(139, 330, 0.97, p.shade, arms="reach")
    ink.rays(230, 239, 43, 60, 12, p.metal)
    ink.line([(204, 304), (230, 290), (230, 277)], p.light, 3)
    ink.ring(230, 239, 44, p.shade)
    ink.polygon([(210, 220), (230, 202), (250, 220), (250, 259), (230, 273), (210, 259)], p.field, p.light, 2.6)
    ink.star(230, 238, 19)
    ink.star(106, 187, 10, p.metal)


def wheel(ink):
    p = ink.p
    for radius, tint, width in ((119, p.shade, 1), (105, p.light, 2), (90, p.metal, 2),
                                (68, p.metal, 1.2), (29, p.light, 2)):
        ink.ring(180, 282, radius, tint, width)
    ink.rays(180, 282, 33, 87, 8, p.shade, 4)
    ink.rays(180, 282, 93, 102, 24, p.light)
    ink.rays(180, 282, 113, 126, 12, p.metal)
    for angle in range(0, 8, 2):
        x, y = radial(180, 282, 58, angle * pi / 4)
        ink.diamond(x, y, 12, p.metal, p.jewel)
    ink.star(180, 282, 22)
    ink.moon(180, 131, 17)
    ink.orb(180, 435, 19, sun=True)


def justice(ink):
    p = ink.p
    ink.diamond(180, 288, 95, p.shade, height=1.49)
    ink.ring(180, 240, 88, p.shade)
    ink.line([(180, 168), (180, 409)], p.light, 4.6)
    ink.diamond(180, 166, 12, p.light, p.field)
    ink.line([(99, 234), (180, 217), (261, 234)], p.light, 4)
    for x in (102, 258):
        ink.oval(x, 233, 5, fill=p.light)
        ink.line([(x, 235), (x - 34, 321), (x + 34, 321), (x, 235)], p.metal, 1.8)
        ink.polygon([(x - 34, 321), (x + 34, 321), (x + 16, 342), (x - 16, 342)], p.jewel, p.light, 2)
        ink.star(x, 306, 12, p.light)
    ink.polygon([(180, 365), (225, 421), (135, 421)], p.field, p.metal, 2)
    ink.diamond(180, 407, 10, p.light, p.jewel)


def still_point(ink):
    p = ink.p
    ink.polygon([(96, 173), (264, 173), (254, 186), (106, 186)], p.field, p.metal)
    for x in (100, 260):
        ink.line([(x, 190), (x, 400)], p.shade, 1.6)
    ink.line([(180, 183), (180, 215), (158, 241)], p.light, 2.5)
    ink.ring(180, 323, 93, p.shade)
    ink.ring(180, 351, 36, p.metal)
    ink.polygon([(158, 239), (179, 247), (203, 225), (218, 244), (194, 274),
                 (197, 298), (182, 324), (159, 312), (157, 282)], p.jewel, p.light, 1.8)
    ink.polygon([(179, 247), (194, 274), (182, 324), (169, 297)], p.field, p.metal)
    ink.line([(160, 288), (132, 313), (169, 329)], p.metal, 5)
    ink.line([(193, 291), (224, 313), (193, 331)], p.metal, 5)
    ink.oval(181, 345, 12, 15, fill=p.metal, outline=p.light)
    ink.star(180, 415, 14)


def eclipse(ink):
    p = ink.p
    for r in (65, 78, 93):
        ink.ring(180, 247, r, p.metal if r == 65 else p.shade, 2 if r == 65 else 1)
    ink.rays(180, 247, 81, 103, 17, p.jewel, 1.7)
    ink.oval(180, 247, 63, fill=p.light)
    ink.oval(193, 235, 60, fill=p.dark, outline=p.field)
    for x, rise in ((106, 22), (146, 39), (184, 50), (225, 31), (258, 16)):
        ink.line([(x, 453), (x + 6, 417), (x - 3, 415 - rise)], p.metal, 1.8)
        ink.polygon([(x + 4, 432), (x + 19, 413), (x + 23, 412), (x + 17, 426)], p.shade, p.jewel)
        ink.star(x - 3, 416 - rise, 6, p.metal)
    ink.wave(65, 454, 230, 6, p.shade, cycles=2)


def alchemist(ink):
    p = ink.p
    for x, sign in ((119, 1), (241, -1)):
        y = 218 if sign == 1 else 344
        # Two faceted vessels lean into a visible, reciprocal flow.
        outline = [(x - 26, y - 22), (x + 26, y - 22), (x + 17, y + 4),
                   (x + 5, y + 13), (x + 5, y + 24), (x + 18, y + 28),
                   (x - 18, y + 28), (x - 5, y + 24), (x - 5, y + 13), (x - 17, y + 4)]
        ink.polygon(outline, p.shade if sign == 1 else p.jewel, p.light, 2)
        ink.line([(x - 25, y - 18), (x + 25, y - 18)], p.metal, 2)
    for j in range(5):
        points = [(142 + t * 75, 206 + j * 4 + t * 114 + sin(t * pi) * (17 - j * 8)) for t in (i / 30 for i in range(31))]
        ink.line(points, [p.jewel, p.light, p.metal, p.shade, p.jewel][j], 1.7)
    ink.ring(180, 283, 105, p.shade)
    ink.star(180, 155, 17)
    ink.diamond(180, 425, 24, p.metal, p.field)
    ink.star(180, 425, 13, p.jewel)


def devil(ink):
    p = ink.p
    ink.ring(180, 277, 105, p.shade)
    for sign in (-1, 1):
        horn = [(180 + sign * x, y) for x, y in ((34, 224), (67, 194), (82, 165), (89, 200), (74, 228), (45, 258))]
        ink.polygon(horn, p.shade, p.light, 1.8)
        ink.line([(180 + sign * 46, 235), (180 + sign * 76, 203), (180 + sign * 82, 179)], p.metal)
    ink.polygon([(146, 225), (215, 225), (234, 267), (218, 304), (180, 345),
                 (142, 304), (126, 267)], p.field, p.light, 2)
    ink.polygon([(180, 231), (183, 275), (194, 286), (180, 303), (177, 291), (160, 281)], p.shade)
    for x in (150, 210):
        ink.diamond(x, 266, 13, p.metal, p.jewel, 0.5)
    ink.diamond(180, 220, 12, p.light, p.jewel, 0.85)
    for index in range(12):
        x = 101 + index * 14
        y = 368 + 39 * sin(index * pi / 11)
        ink.oval(x, y, 9, 5, outline=p.metal, width=2)
    ink.diamond(180, 444, 13, p.metal, p.dark)


def tower(ink):
    p = ink.p
    ink.ring(180, 273, 102, p.shade)
    ink.polygon([(124, 435), (127, 257), (147, 257), (147, 278), (173, 278), (173, 248),
                 (200, 248), (200, 277), (228, 277), (225, 435)], p.field, p.metal, 2.4)
    ink.polygon([(199, 279), (229, 277), (225, 435), (199, 435)], p.dark, p.shade)
    for x, y in ((151, 313), (191, 351), (151, 391)):
        ink.polygon([(x, y), (x + 12, y - 10), (x + 19, y), (x + 19, y + 22), (x, y + 22)], p.dark, p.metal)
    ink.polygon([(237, 146), (217, 205), (249, 195), (172, 287), (191, 228), (159, 235)],
                 p.light, p.jewel, 1.7)
    for x, y in ((103, 281), (119, 228), (256, 303), (241, 349), (91, 349), (272, 222)):
        ink.polygon(regular(x, y, 8, 3, x * pi / 7), p.jewel, p.metal)
    ink.line([(92, 446), (268, 446)], p.metal, 2)


def star_scene(ink):
    p = ink.p
    ink.ring(180, 225, 96, p.shade)
    ink.ring(180, 225, 67, p.metal)
    ink.star(180, 225, 56, p.light, 8)
    ink.star(180, 225, 27, p.jewel, 4)
    for x, y, size in ((103, 172, 8), (258, 170, 8), (85, 278, 8), (274, 278, 8),
                       (131, 306, 10), (230, 306, 10), (180, 135, 12)):
        ink.star(x, y, size, p.metal)
    for line in range(7):
        ink.wave(87 + 5 * line, 347 + 13 * line, 186 - 10 * line, 6 + line * 0.6,
                 p.metal if line % 3 == 0 else p.shade, 1.4, 2)
    ink.diamond(180, 461, 15, p.light, p.field)


def moon_scene(ink):
    p = ink.p
    ink.ring(180, 215, 79, p.shade)
    ink.rays(180, 215, 61, 74, 15, p.shade)
    ink.moon(180, 218, 49)
    for x in (106, 252):
        ink.polygon([(x - 20, 311), (x, 272), (x + 20, 311), (x + 18, 390), (x - 17, 390)],
                     p.field, p.metal)
        ink.line([(x, 319), (x, 371)], p.shade, 2)
        ink.oval(x, 312, 3, fill=p.light)
    ink.polygon([(185, 315), (200, 356), (161, 392), (194, 421), (223, 468), (139, 468),
                 (162, 423), (139, 393), (176, 350)], p.shade, p.metal)
    for y in (412, 427, 443, 459):
        for x in (57, 233):
            ink.wave(x, y, 70, 3, p.shade, cycles=2)
    for x in (144, 216):
        ink.star(x, 311, 8, p.metal)


def sun_scene(ink):
    p = ink.p
    ink.ring(180, 244, 105, p.shade)
    for index in range(16):
        angle = index * pi / 8
        ink.polygon([radial(180, 244, 58, angle - 0.16), radial(180, 244, 102 if index % 2 else 115, angle),
                     radial(180, 244, 58, angle + 0.16)],
                    p.metal if index % 2 else p.jewel, p.field)
    ink.orb(180, 244, 60)
    ink.ring(180, 244, 44, p.light, 1.8)
    ink.star(180, 244, 19, p.light)
    for x in (118, 180, 242):
        ink.line([(x, 440), (x, 391)], p.metal, 1.7)
        ink.star(x, 384, 16 if x == 180 else 13, p.light, 6)
    ink.arc(180, 442, 111, 30, 180, 360, p.metal, 2)


def signal(ink):
    p = ink.p
    ink.diamond(180, 220, 84, p.shade, height=1.24)
    ink.rays(180, 222, 71, 91, 12, p.metal)
    ink.star(180, 222, 34, p.light, 8)
    for sign in (-1, 1):
        wing = [(180 + sign * x, y) for x, y in ((9, 228), (32, 202), (103, 168), (87, 217), (55, 246), (9, 261))]
        ink.polygon(wing, p.jewel, p.light, 1.7)
        for offset in (0, 12, 24):
            ink.line([(180 + sign * (20 + offset), 242 - offset / 3), (180 + sign * (61 + offset), 216 - offset)],
                     p.field, 1.4)
    ink.figure(180, 400, 0.71, arms="up")
    for offset in (0, 16, 32):
        ink.arc(180, 380, 82 + offset, 70 + offset, 225, 315, p.shade, 1.3)


def constellation(ink):
    p = ink.p
    for rx, ratio, tint in ((103, 1.41, p.metal), (91, 1.41, p.shade), (73, 1.44, p.jewel)):
        ink.ring(180, 288, rx, tint, 1.7, ratio)
    points = [(180, 168), (220, 225), (246, 295), (207, 374), (180, 411),
              (150, 361), (108, 302), (136, 228)]
    ink.line([*points, points[0]], p.metal, 2.3)
    ink.line([points[1], points[6], points[3], points[7], points[2]], p.shade, 1.6)
    for x, y in points:
        ink.star(x, y, 10 if x == 180 else 7, p.light)
    ink.orb(180, 288, 38)
    ink.arc(180, 288, 71, 20, 8, 355, p.metal, 2)
    for x, y in ((88, 168), (272, 168), (88, 407), (272, 407)):
        ink.diamond(x, y, 11, p.light, p.field)
        ink.star(x, y, 7, p.metal)


MAJORS = (
    skyfarer, starwright, veilkeeper, garden, emperor, hierophant, lovers, comet,
    strength, lantern, wheel, justice, still_point, eclipse, alchemist, devil,
    tower, star_scene, moon_scene, sun_scene, signal, constellation,
)


def suit_object(ink, suit, x, y, size, tilt=0):
    p = ink.p
    c, s = cos(tilt), sin(tilt)

    def at(a, b):
        return x + size * (a * c - b * s), y + size * (a * s + b * c)

    def polygon(points, fill, outline=p.metal, width=1.7):
        ink.polygon([at(*point) for point in points], fill, outline, width)

    def line(points, color=p.light, width=1.3):
        ink.line([at(*point) for point in points], color, width)

    if suit == 0:
        # A torch or a double-ended wand. The metal haft is shared by its flames.
        polygon([(-0.08, -0.88), (0.07, -0.88), (0.10, 0.92), (0, 1), (-0.09, 0.91)],
                p.field, p.metal)
        line([(0, -0.81), (0, 0.88)])
        polygon([(-0.22, -0.45), (0, -0.31), (0.22, -0.45), (0.18, -0.70),
                 (0.10, -0.91), (0.05, -0.78), (-0.04, -1.15), (-0.21, -0.79)],
                p.jewel, p.light)
        polygon([(-0.09, -0.48), (0.08, -0.51), (0.06, -0.65), (-0.05, -0.83)],
                p.light, None)
        if ink.angular:
            polygon([(-0.23, 0.68), (0, 0.53), (0.23, 0.68), (0, 0.99)], p.jewel)
        else:
            for b in (-0.24, 0.12, 0.46):
                line([(-0.13, b), (0.13, b)], p.metal, 1.7)
    elif suit == 1:
        # The bowl, highlighted inner edge, stem, and foot form one cup.
        polygon([(-0.63, -0.50), (0.63, -0.50), (0.46, -0.17), (0.29, 0.03),
                 (0.10, 0.16), (0.10, 0.38), (0.30, 0.56), (0.43, 0.61),
                 (-0.43, 0.61), (-0.29, 0.52), (-0.10, 0.38), (-0.10, 0.16),
                 (-0.29, 0.03), (-0.46, -0.17)],
                p.shade, p.light)
        polygon([(-0.56, -0.45), (0, -0.28), (0.56, -0.45), (0.34, -0.03),
                 (0.12, 0.15), (-0.11, 0.15), (-0.34, -0.03)],
                p.jewel, p.metal)
        line([(-0.58, -0.55), (0, -0.61), (0.58, -0.55)], p.light, 2)
        line([(-0.32, -0.20), (0, -0.09), (0.32, -0.20)], p.light, 1.2)
        ink.star(*at(0, -0.19), max(2.5, 0.09 * size), p.light)
    elif suit == 2:
        polygon([(0, -1.07), (0.14, -0.74), (0.12, 0.32), (0, 0.48),
                 (-0.12, 0.32), (-0.14, -0.74)],
                p.jewel, p.light)
        polygon([(0, -1.02), (0.13, -0.73), (0.12, 0.30), (0, 0.44)], p.shade, None)
        line([(0, -0.92), (0, 0.35)], p.light, 1.45)
        polygon([(-0.05, 0.36), (0.06, 0.36), (0.07, 0.86), (0, 0.97), (-0.07, 0.86)],
                p.field, p.metal)
        line([(-0.41, 0.27), (-0.28, 0.38), (0.28, 0.38), (0.41, 0.27)], p.metal, 2.6)
        ink.diamond(*at(0, 0.85), max(3, 0.13 * size), p.light, p.field, 0.85)
    else:
        # A planet with two orbital tracks, or a solar disk inside angular tracery.
        if ink.angular:
            ink.polygon(regular(x, y, size * 0.76, 8, tilt - pi / 2), p.shade, p.light, 2)
            ink.polygon(regular(x, y, size * 0.55, 8), p.field, p.metal)
            ink.polygon(regular(x, y, size * 0.40, 4, tilt), p.jewel, p.light, 1.3)
            ink.star(x, y, size * 0.24, p.light, 4)
        else:
            ink.orb(x, y, size * 0.36)
            ink.oval(x, y, size * 0.70, size * 0.20, outline=p.metal)
            ink.arc(x, y, size * 0.69, size * 0.20, 0, 178, p.light, 1.7)
            ink.oval(x + size * 0.64, y - size * 0.09, max(2, size * 0.075), fill=p.light)


PIP_ROWS = (
    (1,),
    (2,),
    (2, 1),
    (2, 2),
    (2, 1, 2),
    (2, 2, 2),
    (2, 3, 2),
    (3, 2, 3),
    (3, 3, 3),
    (3, 4, 3),
)


def pip_art(ink, suit, count):
    p = ink.p
    rows = PIP_ROWS[count - 1]
    ink.ring(180, 288, 112 if count > 1 else 92, p.shade, 1.25, 1.60 if count > 1 else 1.42)

    if count == 1:
        for radius in (31, 54, 75, 104):
            ink.ring(180, 283, radius, p.shade, 1.1, 1.21)
        ink.rays(180, 283, 100, 120, 14, p.metal)
        suit_object(ink, suit, 180, 286, 105 if suit in (0, 2) else 97, pi / 12 if suit == 2 else 0)
        for y in (147, 424):
            ink.star(180, y, 16, p.light)
        return

    vertical_gap = 98 if len(rows) == 3 else 114
    first_y = 286 - (len(rows) - 1) * vertical_gap / 2
    placement = []
    for row, width in enumerate(rows):
        gap = (66 if width > 3 else 79) if count > 3 else 98
        first_x = 180 - (width - 1) * gap / 2
        for column in range(width):
            placement.append((first_x + column * gap, first_y + row * vertical_gap))

    for index, (x, y) in enumerate(placement):
        if ink.angular and index:
            ink.line([placement[index - 1], (180, y), (x, y)], p.shade, 1.2)
        elif not ink.angular and index:
            ink.line([placement[index - 1], (x, y)], mix(p.field, p.shade, 0.62), 0.9)
    for index, (x, y) in enumerate(placement):
        size = 40 if suit in (1, 3) else 36
        if count < 5:
            size += 11
        if ink.angular:
            ink.diamond(x, y, size * 0.78, p.shade, p.field, 1.08)
        else:
            ink.ring(x, y, size * 0.83, p.shade, y_scale=1.10)
        tilt = (1 if index % 2 else -1) * (0.09 if count > 4 else 0.15) if suit in (0, 2) else 0
        suit_object(ink, suit, x, y, size, tilt)

    for y in (126, 447):
        ink.line([(132, y), (167, y)], p.shade, 1.2)
        ink.line([(193, y), (228, y)], p.shade, 1.2)
        ink.diamond(180, y, 8, p.metal, p.field, 0.8)
        ink.star(180, y, 4, p.metal)


def court_art(ink, suit, rank):
    p = ink.p
    if rank == 0:
        # Seeker / Princess
        ink.ring(166, 267, 89, p.metal, y_scale=1.27)
        ink.figure(151, 298, 1.11, p.jewel, arms="reach")
        suit_object(ink, suit, 236, 239, 46, 0.22)
        for y in (376, 409, 440):
            ink.wave(77, y, 211, 8, p.shade, cycles=2)
        ink.star(124, 171, 17)
    elif rank == 1:
        # Voyager / Prince on a faceted mount.
        ink.ring(180, 268, 110, p.shade)
        ink.polygon([(76, 386), (109, 345), (201, 335), (221, 303), (250, 300), (276, 333),
                     (257, 355), (248, 378), (219, 385), (218, 433), (204, 433), (195, 389),
                     (137, 402), (108, 436), (88, 433), (100, 401)], p.shade, p.light, 2.1)
        ink.polygon([(112, 346), (200, 335), (216, 376), (169, 383), (134, 402), (99, 398)],
                     p.field, p.metal)
        ink.polygon([(223, 303), (227, 281), (244, 304), (253, 285), (253, 309), (276, 333),
                     (254, 350), (229, 336)], p.jewel, p.light)
        ink.oval(250, 320, 3, fill=p.dark)
        ink.figure(162, 267, 0.9, p.jewel, arms="reach")
        suit_object(ink, suit, 229, 215, 42, 0.29)
        ink.line([(100, 458), (231, 458), (267, 427)], p.metal, 2)
    elif rank == 2:
        # Keeper / Queen in a flared lunar throne.
        ink.ring(180, 230, 79, p.shade)
        ink.moon(180, 174, 27)
        ink.polygon([(104, 418), (121, 275), (148, 242), (180, 260), (212, 242), (239, 275), (256, 418)],
                    p.field, p.metal, 2)
        ink.figure(178, 319, 1.06, p.jewel, crown=True, arms="reach")
        suit_object(ink, suit, 255, 269, 38, 0.15)
        ink.polygon([(137, 412), (223, 412), (252, 443), (108, 443)], p.field, p.metal, 2)
        ink.diamond(180, 432, 9, p.light, p.jewel, 0.73)
    else:
        # Guide / Knight stands in an angular gateway, with a radiant standard.
        ink.polygon([(92, 424), (98, 230), (180, 173), (262, 230), (268, 424)], p.field, p.metal, 2.3)
        ink.polygon([(115, 415), (122, 245), (180, 200), (238, 245), (245, 415)], p.dark, p.shade)
        ink.figure(180, 315, 1.10, p.jewel, arms="open", crown=True)
        ink.line([(116, 336), (115, 222)], p.light, 2.8)
        suit_object(ink, suit, 115, 209, 37)
        if ink.angular:
            ink.diamond(245, 320, 29, p.light, p.field)
            ink.star(245, 320, 16, p.jewel, 8)
        else:
            ink.orb(242, 304, 19, sun=True)
        for y, width in ((423, 78), (440, 89)):
            ink.line([(180 - width, y), (180 + width, y)], p.metal, 2)
        ink.star(180, 468, 12)


def background(palette):
    image = Image.new("RGB", (WIDTH * SCALE, HEIGHT * SCALE))
    drawing = ImageDraw.Draw(image)
    for y in range(HEIGHT * SCALE):
        t = y / (HEIGHT * SCALE - 1)
        value = max(0, sin(pi * t)) ** 1.32
        drawing.line([(0, y), (WIDTH * SCALE, y)], fill=mix(palette.dark, palette.field, value))
    return image


def thoth_geometry(ink, number):
    """Angular cards carry episode-specific abstract geometry behind the scene."""
    p = ink.p
    accent = mix(p.field, p.jewel, 0.39)
    if number in (0, 7, 9, 12, 16):
        for index in range(5):
            margin = 24 + 15 * index
            ink.polygon([(53, 396 - margin), (180, 133 + margin), (307, 396 - margin)],
                        outline=accent, width=0.8)
    elif number in (3, 6, 8, 11, 18):
        for x, sign in ((124, 1), (236, -1)):
            for radius in (49, 67, 88):
                ink.polygon(regular(x, 287, radius, 6, angle=sign * pi / 6),
                            outline=accent, width=0.85)
    elif number in (2, 4, 5, 15):
        for width in (83, 105, 127):
            ink.polygon([(180 - width, 377), (180 - width, 243), (180, 151),
                         (180 + width, 243), (180 + width, 377)],
                        outline=accent, width=0.9)
    else:
        for angle in range(0, 12, 2):
            first = radial(180, 288, 122, angle * pi / 6, 1.31)
            second = radial(180, 288, 122, (angle + 4) * pi / 6, 1.31)
            third = radial(180, 288, 122, (angle + 8) * pi / 6, 1.31)
            ink.polygon([first, second, third], outline=accent, width=0.65)


def prism(ink, x, y, radius, angle=-pi / 2, ratio=1):
    """Give an irregular crystal a bright side, dark side, and thin metal seams."""
    p = ink.p
    corners = regular(x, y, radius, 6, angle)
    corners = [(a, y + (b - y) * ratio) for a, b in corners]
    ink.polygon(corners, p.shade, p.light, 1.4)
    joint = x + radius * 0.11, y - radius * 0.09
    for index, color in enumerate((p.jewel, p.field, p.shade, p.field, p.dark, p.metal)):
        ink.polygon([corners[index], corners[(index + 1) % 6], joint], color, p.shade, 0.55)


def thoth_fool(ink):
    p = ink.p
    for i, (x, y) in enumerate(((77, 380), (114, 351), (152, 317), (176, 277), (212, 241))):
        prism(ink, x, y, 35 - i * 3, ratio=0.46)
    ink.line([(117, 427), (191, 365), (239, 267), (252, 174)], p.metal, 2.5)
    ink.polygon([(172, 295), (240, 200), (264, 207), (239, 261), (211, 284)], p.jewel, p.light, 1.7)
    ink.diamond(251, 192, 19, p.light, p.field, 0.75)
    for x, y, radius in ((105, 229, 14), (157, 180, 9), (263, 344, 11)):
        ink.star(x, y, radius, p.light, 5)


def thoth_magus(ink):
    p = ink.p
    ink.ring(180, 275, 108, p.shade)
    ink.rays(180, 275, 86, 102, 16, p.metal)
    prism(ink, 180, 275, 65, ratio=1.37)
    ink.star(180, 275, 31, p.light, 8)
    for suit, (x, y) in enumerate(((98, 202), (261, 207), (261, 363), (99, 361))):
        ink.diamond(x, y, 30, p.metal, p.dark, 1.30)
        suit_object(ink, suit, x, y, 22, (1 if x < 180 else -1) * .14)
        ink.line([(x, y + (25 if y < 280 else -25)), (180, 275)], p.shade, 1.2)
    ink.diamond(180, 412, 21, p.light, p.jewel, 0.7)


def thoth_priestess(ink):
    p = ink.p
    for offset in (0, 13, 26):
        ink.polygon([(180, 145 + offset), (277 - offset, 347), (180, 423 - offset),
                     (83 + offset, 347)], outline=p.metal, width=1.5)
    ink.polygon([(180, 178), (220, 277), (180, 392), (140, 277)], p.field, p.light, 2)
    ink.moon(180, 272, 32, True)
    for x, y in ((116, 299), (244, 299), (180, 367)):
        ink.star(x, y, 9, p.light)
    ink.line([(102, 320), (145, 340), (180, 325), (215, 340), (258, 320)], p.jewel, 3)


def thoth_empress(ink):
    p = ink.p
    ink.ring(180, 278, 109, p.shade)
    ink.ring(180, 278, 90, p.metal, 2)
    for index in range(8):
        angle = index * pi / 4
        x, y = radial(180, 278, 65, angle)
        prism(ink, x, y, 33, angle, 0.8)
    ink.orb(180, 278, 49, sun=True)
    ink.star(180, 278, 25, p.light, 8)
    for x in (93, 267):
        ink.line([(x, 322), (x, 380), (180, 437)], p.metal, 2)
    ink.diamond(180, 425, 13, p.light, p.field)


def thoth_emperor(ink):
    p = ink.p
    for width, y in ((90, 415), (69, 372), (46, 329)):
        ink.polygon([(180, y - 62), (180 + width, y - 28), (180, y + 12), (180 - width, y - 28)],
                     p.field, p.metal, 2.6)
    for x in (113, 247):
        ink.polygon([(x - 15, 339), (x - 15, 214), (x, 191), (x + 15, 214), (x + 15, 339)],
                     p.shade, p.light, 2.2)
    prism(ink, 180, 254, 52, ratio=1.15)
    ink.star(180, 254, 23, p.light)
    ink.polygon([(130, 174), (153, 186), (179, 155), (208, 185), (230, 174),
                 (219, 213), (141, 213)], p.jewel, p.light, 2.1)


def thoth_hierophant(ink):
    p = ink.p
    for x, y in ((113, 227), (247, 227), (180, 161), (114, 380), (246, 380), (180, 427)):
        ink.line([(180, 288), (x, y)], p.metal, 2)
        prism(ink, x, y, 21)
    ink.polygon(regular(180, 288, 84, 6), p.field, p.light, 2)
    ink.polygon(regular(180, 288, 57, 3), p.shade, p.light, 2.3)
    ink.polygon(regular(180, 288, 57, 3, pi / 2), outline=p.metal, width=2.3)
    ink.star(180, 288, 23, p.light, 6)


def thoth_lovers(ink):
    p = ink.p
    for x, angle in ((131, pi / 2), (229, -pi / 2)):
        prism(ink, x, 283, 70, angle, ratio=1.16)
        ink.diamond(x, 283, 40, p.light, p.field, 1.22)
        ink.star(x, 283, 24, p.light, 4)
    ink.polygon([(180, 222), (202, 283), (180, 344), (158, 283)], p.jewel, p.light, 1.8)
    ink.star(180, 283, 18, p.light, 6)
    for y in (175, 391):
        ink.ring(180, y, 19, p.metal, 1.4)


def thoth_chariot(ink):
    p = ink.p
    prism(ink, 180, 280, 87, ratio=0.76)
    for x, sign in ((112, -1), (248, 1)):
        ink.polygon([(x, 258), (x + sign * 48, 289), (x + sign * 42, 331), (x, 313)],
                     p.shade, p.light, 2.2)
        ink.ring(x, 345, 30, p.metal, 2.5)
        ink.star(x, 345, 15, p.light)
    ink.polygon([(180, 174), (213, 239), (180, 334), (147, 239)], p.jewel, p.light, 2.3)
    ink.polygon([(180, 189), (180, 310), (151, 240)], p.field, p.metal)
    ink.star(180, 232, 20, p.light, 6)
    for y in (397, 414, 431):
        ink.line([(109, y), (180, y + 16), (251, y)], p.metal, 1.4)


def thoth_adjustment(ink):
    p = ink.p
    ink.diamond(180, 279, 95, p.metal, p.field, 1.26)
    for x in (108, 252):
        ink.polygon([(x - 34, 305), (x + 34, 305), (x + 22, 322), (x - 22, 322)],
                     p.jewel, p.light, 2)
        ink.line([(x - 34, 305), (x, 223), (x + 34, 305)], p.metal, 2)
        ink.star(x, 286, 17, p.light)
    ink.line([(108, 223), (180, 208), (252, 223)], p.light, 3)
    suit_object(ink, 2, 180, 282, 100)
    ink.star(180, 164, 15, p.light, 6)


def thoth_hermit(ink):
    p = ink.p
    for width, y in ((106, 426), (82, 402), (62, 381), (45, 359)):
        ink.polygon([(180 - width, y), (180 - width, 264), (180, 167 + (106 - width) * 0.75),
                     (180 + width, 264), (180 + width, y)], p.field, p.metal, 1.35)
    ink.rays(180, 281, 51, 73, 12, p.metal)
    prism(ink, 180, 280, 48, ratio=1.12)
    ink.star(180, 280, 26, p.light, 6)
    ink.line([(180, 330), (180, 395)], p.light, 2.15)
    ink.diamond(180, 417, 13, p.light, p.dark)


def thoth_fortune(ink):
    p = ink.p
    for radius in (116, 103, 73):
        ink.ring(180, 288, radius, p.metal, 2 if radius == 103 else 1.2)
    for index in range(8):
        angle = index * pi / 4
        x, y = radial(180, 288, 72, angle)
        ink.polygon([radial(180, 288, 111, angle - 0.20), radial(180, 288, 111, angle + 0.19),
                     (x, y), (180, 288)], p.shade if index % 2 else p.jewel, p.field, 1.3)
    ink.polygon(regular(180, 288, 50, 8), p.field, p.light, 2)
    ink.star(180, 288, 36, p.light, 8)
    ink.diamond(180, 144, 12, p.metal, p.jewel)
    ink.diamond(180, 432, 12, p.metal, p.jewel)


def thoth_lust(ink):
    p = ink.p
    ink.rays(180, 267, 90, 114, 18, p.metal, 2)
    for index in range(10):
        angle = index * pi / 5
        ink.polygon([radial(180, 267, 54, angle - 0.27), radial(180, 267, 86, angle),
                     radial(180, 267, 52, angle + 0.27)], p.jewel, p.light, 1.5)
    prism(ink, 180, 267, 62, ratio=0.89)
    ink.polygon([(143, 253), (162, 255), (167, 262), (145, 261)], p.dark, p.light)
    ink.polygon([(217, 253), (198, 255), (193, 262), (215, 261)], p.dark, p.light)
    ink.diamond(180, 285, 12, p.light, p.field, 0.54)
    ink.polygon([(180, 335), (198, 308), (191, 343), (219, 365), (228, 410),
                 (180, 432), (132, 410), (141, 372), (169, 347)], p.shade, p.metal, 2)
    ink.star(180, 391, 15, p.light, 6)


def thoth_suspension(ink):
    p = ink.p
    for offset in (0, 11):
        ink.polygon([(89 + offset, 193 + offset), (271 - offset, 193 + offset),
                     (180, 412 - offset)], outline=p.metal, width=1.5)
    ink.line([(180, 194), (180, 237)], p.light, 3)
    prism(ink, 180, 288, 52, ratio=1.18)
    ink.diamond(180, 290, 28, p.light, p.field, 1.30)
    ink.star(180, 290, 18, p.light)
    for x in (102, 258):
        ink.star(x, 236, 13, p.metal)
        ink.line([(x, 253), (x, 339)], p.shade, 2)
    ink.star(180, 438, 15, p.light)


def thoth_death(ink):
    p = ink.p
    ink.polygon([(66, 387), (180, 166), (294, 387)], p.field, p.shade, 2)
    ink.oval(174, 263, 72, fill=p.jewel, outline=p.light, width=2)
    ink.oval(201, 245, 63, fill=p.dark)
    ink.line([(103, 404), (259, 199)], p.light, 4.8)
    ink.polygon([(259, 199), (230, 184), (185, 199), (133, 231), (189, 212), (232, 214)],
                p.shade, p.light, 2)
    for x, y in ((115, 410), (150, 430), (194, 439), (231, 423)):
        ink.diamond(x, y, 11, p.metal, p.field)
        ink.star(x, y, 5, p.jewel)


def thoth_art(ink):
    p = ink.p
    ink.polygon([(111, 165), (263, 364), (200, 413), (85, 224)], p.shade, p.metal, 2)
    ink.polygon([(249, 165), (97, 364), (160, 413), (275, 224)], p.jewel, p.light, 2)
    ink.polygon([(180, 253), (228, 289), (180, 348), (132, 289)], p.field, p.light, 2.5)
    ink.star(180, 290, 26, p.light, 6)
    for x, y in ((109, 201), (251, 201), (140, 382), (220, 382)):
        ink.diamond(x, y, 12, p.light, p.field, 0.8)
    ink.diamond(180, 449, 16, p.metal, p.dark)


def thoth_devil(ink):
    p = ink.p
    ink.polygon([(180, 159), (273, 226), (239, 339), (180, 419), (121, 339), (87, 226)],
                p.field, p.metal, 2)
    for x, sign in ((117, -1), (243, 1)):
        ink.polygon([(x, 283), (x + sign * 28, 225), (x + sign * 20, 185), (x, 226), (x - sign * 24, 254)],
                     p.jewel, p.light, 2.3)
    prism(ink, 180, 289, 67, ratio=0.93)
    ink.diamond(180, 289, 28, p.light, p.dark, 0.55)
    ink.star(180, 289, 11, p.light)
    for x in (146, 180, 214):
        ink.polygon(regular(x, 363, 13, 6), outline=p.metal, width=3)


def thoth_tower(ink):
    p = ink.p
    for index, (x, y) in enumerate(((148, 412), (187, 365), (161, 318), (196, 272), (170, 224))):
        prism(ink, x, y, 39, index * pi / 6, 0.66)
    ink.polygon([(239, 153), (217, 213), (261, 197), (152, 343), (175, 261),
                 (121, 277), (193, 182)], p.light, p.jewel, 2)
    for index, (x, y) in enumerate(((81, 299), (102, 215), (116, 341), (244, 305), (258, 358), (270, 246))):
        prism(ink, x, y, 9 + index * 1.2, index)
    ink.line([(93, 462), (180, 438), (269, 462)], p.metal, 1.8)


def thoth_star(ink):
    p = ink.p
    for radius, angle in ((108, pi / 6), (88, 0), (69, pi / 6)):
        ink.polygon(regular(180, 277, radius, 6, angle), outline=p.metal, width=1.35)
    for index in range(6):
        angle = -pi / 2 + index * pi / 3
        a, b = radial(180, 277, 86, angle)
        prism(ink, a, b, 18, angle)
    ink.star(180, 277, 73, p.light, 6)
    ink.star(180, 277, 39, p.jewel, 6)
    ink.star(180, 277, 20, p.light, 4)
    ink.line([(78, 426), (180, 395), (282, 426)], p.metal, 2)
    ink.star(180, 426, 11, p.metal)


def thoth_moon(ink):
    p = ink.p
    ink.diamond(180, 247, 102, p.metal, p.field, 0.88)
    ink.orb(180, 245, 53)
    ink.moon(180, 244, 40, True)
    for x in (104, 256):
        prism(ink, x, 329, 35, ratio=1.51)
        ink.star(x, 325, 11, p.light)
    ink.polygon([(180, 300), (214, 348), (182, 391), (226, 434), (136, 434),
                 (170, 389), (153, 352)], p.shade, p.light, 2)
    ink.line([(180, 310), (175, 355), (188, 373), (178, 401), (190, 432)], p.light, 1.4)


def thoth_sun(ink):
    p = ink.p
    ink.rays(180, 265, 96, 116, 24, p.metal, 1.8)
    for index in range(12):
        angle = index * pi / 6
        ink.polygon([radial(180, 265, 62, angle - 0.19), radial(180, 265, 104, angle),
                     radial(180, 265, 62, angle + 0.19)], p.jewel, p.light, 1.2)
    prism(ink, 180, 265, 68, ratio=0.94)
    ink.star(180, 265, 34, p.light, 8)
    for x in (113, 247):
        prism(ink, x, 404, 25)
    ink.line([(137, 404), (180, 380), (223, 404)], p.metal, 2)
    ink.star(180, 380, 14, p.light)


def thoth_aeon(ink):
    p = ink.p
    for i, y in enumerate((401, 345, 289, 233, 177)):
        width = (95, 80, 69, 51, 34)[i]
        ink.polygon([(180 - width, y + 13), (180, y - width * 0.68), (180 + width, y + 13),
                     (180, y + 33)], p.field if i % 2 else p.shade, p.light, 1.65)
    ink.line([(180, 142), (180, 443)], p.metal, 3)
    for x, y in ((180, 166), (180, 233), (180, 290), (122, 371), (238, 371)):
        ink.star(x, y, 12 if y > 290 else 17, p.light)
    ink.rays(180, 289, 83, 102, 10, p.metal, 1.4)


def thoth_universe(ink):
    p = ink.p
    points = regular(180, 290, 112, 6)
    points = [(x, 290 + (y - 290) * 1.29) for x, y in points]
    ink.polygon(points, outline=p.light, width=2.8)
    for index in range(6):
        corner = points[index]
        adjacent = points[(index + 2) % 6]
        ink.line([corner, adjacent], p.metal, 1.9)
        prism(ink, *corner, 15)
    for radius in (44, 62, 81):
        ink.ring(180, 290, radius, p.metal, 1.25)
    prism(ink, 180, 290, 48, ratio=0.94)
    ink.star(180, 290, 25, p.light, 8)


THOTH_SCENES = (
    thoth_fool, thoth_magus, thoth_priestess, thoth_empress, thoth_emperor, thoth_hierophant,
    thoth_lovers, thoth_chariot, thoth_adjustment, thoth_hermit, thoth_fortune, thoth_lust,
    thoth_suspension, thoth_death, thoth_art, thoth_devil, thoth_tower, thoth_star,
    thoth_moon, thoth_sun, thoth_aeon, thoth_universe,
)


def render_card(path, angular, number):
    # Thoth places Adjustment at VIII and Lust at XI.
    major = {8: 11, 11: 8}.get(number, number) if angular else number
    suit = 0 if number < 22 else (number - 22) // 14
    rank = 0 if number < 22 else (number - 22) % 14
    palette_index = MAJOR_PALETTES[major] if number < 22 else suit
    palette = (THOTH if angular else CELESTIAL)[palette_index]
    image = background(palette)
    ink = Ink(image, palette, angular, Random(2601 + 137 * number + 97 * angular))
    ink.pattern(dense=number < 22)
    if number < 22:
        if angular:
            thoth_geometry(ink, number)
        (THOTH_SCENES[number] if angular else MAJORS[major])(ink)
    elif rank < 10:
        pip_art(ink, suit, rank + 1)
    else:
        court_art(ink, suit, rank - 10)
    ink.frame()
    image.resize((WIDTH, HEIGHT), Image.Resampling.LANCZOS).save(path, format="WEBP", quality=88, method=6)


def main():
    for name, angular in (("celestial", False), ("thoth", True)):
        directory = DESTINATION / name
        directory.mkdir(parents=True, exist_ok=True)
        for number in range(78):
            render_card(directory / f"{number}.webp", angular, number)


if __name__ == "__main__":
    main()
