#!/usr/bin/env python3
"""Generate public/og-image.png (1200x630) with canonical positioning and CTA."""

import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "og-image.png")
WALLPAPER = os.path.join(ROOT, "public", "images", "wallpapers", "wallpaper.webp")
AVATAR = os.path.join(ROOT, "public", "images", "profile", "reza-256.webp")
DOFIXO = os.path.join(ROOT, "public", "images", "projects", "Dofixo", "01-hero-laptop-phone.webp")

W, H = 1200, 630


def lib_font(size, bold=False):
    path = (
        "/usr/share/fonts/liberation/LiberationSans-Bold.ttf"
        if bold
        else "/usr/share/fonts/liberation/LiberationSans-Regular.ttf"
    )
    return ImageFont.truetype(path, size)


def main():
    bg = Image.open(WALLPAPER).convert("RGB").resize((W, H), Image.Resampling.LANCZOS)
    bg = bg.filter(ImageFilter.GaussianBlur(radius=6))
    overlay = Image.new("RGBA", (W, H), (14, 22, 42, 118))
    canvas = Image.alpha_composite(bg.convert("RGBA"), overlay)

    # Frosted main card on the left.
    card_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    cd = ImageDraw.Draw(card_layer)
    cd.rounded_rectangle((52, 62, 742, 568), radius=30, fill=(250, 251, 255, 240), outline=(255, 255, 255, 225), width=2)
    canvas = Image.alpha_composite(canvas, card_layer)

    # macOS-style preview window on the right (clipped cleanly as one card).
    wx, wy, ww, wh, bar_h = 766, 136, 396, 302, 36
    win = Image.new("RGBA", (ww, wh), (242, 244, 248, 255))
    shot = Image.open(DOFIXO).convert("RGB")
    # Cover-crop the screenshot into the window body area.
    bh = wh - bar_h
    scale = max(ww / shot.width, bh / shot.height)
    resized = shot.resize((int(shot.width * scale), int(shot.height * scale)), Image.Resampling.LANCZOS)
    cx = (resized.width - ww) // 2
    cy = (resized.height - bh) // 2
    win.paste(resized.crop((cx, cy, cx + ww, cy + bh)), (0, bar_h))

    wd = ImageDraw.Draw(win)
    wd.rectangle((0, 0, ww, bar_h), fill=(242, 244, 248, 255))
    wd.line((0, bar_h, ww, bar_h), fill=(0, 0, 0, 28), width=1)
    for i, col in enumerate(((255, 95, 87, 255), (254, 188, 46, 255), (40, 200, 64, 255))):
        wd.ellipse((14 + i * 18, 12, 26 + i * 18, 24), fill=col)
    wd.text((78, 10), "Dofixo · Live SaaS, 100+ users", font=lib_font(13, bold=True), fill=(58, 60, 68, 255))

    wmask = Image.new("L", (ww, wh), 0)
    ImageDraw.Draw(wmask).rounded_rectangle((0, 0, ww, wh), radius=18, fill=255)
    canvas.paste(win, (wx, wy), wmask)

    frame_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    fl = ImageDraw.Draw(frame_layer)
    fl.rounded_rectangle((wx, wy, wx + ww, wy + wh), radius=18, outline=(255, 255, 255, 190), width=2)
    # Caption pill below preview window
    pill_text = "6 active projects · EN / FA (RTL)"
    fl.rounded_rectangle((wx + 12, wy + wh + 22, wx + ww - 12, wy + wh + 68), radius=12, fill=(15, 23, 42, 210))
    pt_font = lib_font(16, bold=True)
    bbox = fl.textbbox((0, 0), pill_text, font=pt_font)
    pt_x = wx + (ww - (bbox[2] - bbox[0])) // 2
    fl.text((pt_x, wy + wh + 36), pill_text, font=pt_font, fill=(241, 245, 249, 255))
    canvas = Image.alpha_composite(canvas, frame_layer)

    # Avatar in left card
    av = Image.open(AVATAR).convert("RGB").resize((84, 84), Image.Resampling.LANCZOS)
    av_mask = Image.new("L", (84, 84), 0)
    ImageDraw.Draw(av_mask).ellipse((0, 0, 84, 84), fill=255)
    canvas.paste(av, (96, 102), av_mask)

    draw = ImageDraw.Draw(canvas)
    f_name = lib_font(52, bold=True)
    f_role = lib_font(26, bold=True)
    f_sub = lib_font(20, bold=False)
    f_loc = lib_font(18, bold=False)
    f_btn = lib_font(20, bold=True)
    f_url = lib_font(20, bold=True)

    draw.text((200, 114), "Reza Abdollahi", font=f_name, fill=(20, 22, 28, 255))
    draw.text((96, 220), "Full-Stack Software Engineer", font=f_role, fill=(10, 108, 255, 255))
    draw.text((96, 266), "AI-augmented product development", font=f_sub, fill=(56, 58, 66, 255))
    draw.text((96, 296), "Persian-first SaaS · React, Next.js, Node, PostgreSQL", font=f_sub, fill=(76, 78, 86, 255))
    draw.text((96, 354), "Tehran, Iran · Remote (UTC+3:30)", font=f_loc, fill=(92, 95, 106, 255))

    # Primary CTA button
    bx0, by0, bx1, by1 = 96, 422, 332, 480
    draw.rounded_rectangle((bx0, by0, bx1, by1), radius=14, fill=(10, 108, 255, 255))
    cta = "View projects"
    cb = draw.textbbox((0, 0), cta, font=f_btn)
    tx = bx0 + (bx1 - bx0 - (cb[2] - cb[0]) - 22) // 2
    ty = by0 + (by1 - by0 - (cb[3] - cb[1])) // 2 - cb[1]
    draw.text((tx, ty), cta, font=f_btn, fill=(255, 255, 255, 255))
    # Crisp vector arrow so sizing matches the font cleanly
    ax, ay = tx + (cb[2] - cb[0]) + 9, by0 + (by1 - by0) // 2
    draw.line((ax, ay, ax + 12, ay), fill=(255, 255, 255, 255), width=3)
    draw.line((ax + 7, ay - 5, ax + 12, ay, ax + 7, ay + 5), fill=(255, 255, 255, 255), width=3)

    draw.text((356, 441), "srezadev.ir", font=f_url, fill=(28, 30, 38, 255))
    draw.text((96, 514), "Available now · freelance & remote full-stack roles", font=lib_font(15, bold=True), fill=(19, 115, 54, 255))

    canvas.convert("RGB").save(OUT, "PNG", optimize=True)
    print(f"[build-og-image] wrote {os.path.relpath(OUT, ROOT)} ({W}x{H})")


if __name__ == "__main__":
    main()
