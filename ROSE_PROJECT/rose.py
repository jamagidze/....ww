from PIL import Image, ImageDraw, ImageFont
import math
import random

WIDTH, HEIGHT = 1200, 1500
COLS, ROWS = 120, 100
CELL_W, CELL_H = WIDTH // COLS, HEIGHT // ROWS

img = Image.new("RGB", (WIDTH, HEIGHT), (3, 3, 8))
draw = ImageDraw.Draw(img)

try:
    font = ImageFont.truetype("consola.ttf", 15)
except OSError:
    font = ImageFont.load_default()

random.seed(8)

# პატარა ვარსკვლავები შავ ფონზე
for _ in range(150):
    x = random.randrange(WIDTH)
    y = random.randrange(HEIGHT)
    brightness = random.randrange(45, 145)
    draw.point((x, y), fill=(brightness, brightness, brightness))

red_chars = "@%#*+=-:. "
green_chars = "&%#*+=-:. "

def put_char(col, row, char, color):
    if 0 <= col < COLS and 0 <= row < ROWS:
        draw.text(
            (col * CELL_W, row * CELL_H),
            char,
            font=font,
            fill=color
        )

# ვარდის თავი — რბილი, მომრგვალებული გვერდითი ფორმა
center_x, center_y = 57, 28

for row in range(10, 48):
    for col in range(23, 91):
        x = (col - center_x) / 30
        y = (row - center_y) / 19

        angle = math.atan2(y, x)
        radius = math.sqrt(x * x + y * y)

        # ტალღოვანი გარე კიდე ფურცლების ფორმას ქმნის
        edge = (
            1.0
            + 0.075 * math.sin(7 * angle + 0.4)
            + 0.035 * math.sin(13 * angle - 0.7)
        )

        if radius < edge:
            # ფურცლების შიდა ხაზები და ჩრდილები
            folds = (
                math.sin(angle * 5 + radius * 11)
                + math.cos(angle * 8 - radius * 9)
                + math.sin((x + y) * 12)
            )
            light = max(0.0, min(1.0, 0.5 + folds * 0.13 - radius * 0.12))

            char_index = int((1 - light) * (len(red_chars) - 1))
            char = red_chars[char_index]

            red = int(115 + light * 135)
            green = int(5 + light * 32)
            blue = int(12 + light * 30)

            put_char(col, row, char, (red, green, blue))

# ფურცლების ნაზი, მოხრილი ხაზები
for layer in range(7):
    for step in range(30):
        col = 36 + step
        row = 17 + layer * 3 + int(3 * math.sin(step / 5 + layer * 0.55))

        shade = 155 + (step * 3 + layer * 9) % 90
        char = "@%#*+="[(step + layer) % 6]
        put_char(col, row, char, (shade, 20 + layer * 2, 35 + layer * 2))

# შიდა ხვეული
for step in range(24):
    col = 47 + step
    row = 28 + int(4 * math.sin(step / 4))
    char = "@%#*+="[step % 6]
    put_char(col, row, char, (235, 28 + step, 42))

# მწვანე ჯამის წვეტები
for step in range(15):
    col = 48 + step
    row = 43 + step // 3
    put_char(col, row, "vV/\\|"[step % 5], (55, 155, 65))

# ოდნავ მოხრილი ღერო
for row in range(46, 93):
    col = 57 + int(2 * math.sin(row / 11))
    put_char(col, row, "|", (45, 145, 58))
    put_char(col + 1, row, ":", (30, 105, 43))

# ფოთლების რბილი, ოვალური ფორმები
def draw_leaf(cx, cy, rx, ry, slant):
    for row in range(cy - ry, cy + ry + 1):
        for col in range(cx - rx, cx + rx + 1):
            dx = (col - cx) / rx
            dy = (row - cy) / ry

            # ფოთოლს წვეტიანი ბოლოები და მომრგვალებული შუა ნაწილი აქვს
            if dx * dx + dy * dy < 1 - abs(dx) * 0.28:
                vein = abs(dy - slant * dx) < 0.10
                char = "-" if vein else random.choice(green_chars[:6])
                green = random.randrange(105, 165)
                color = (35, green, 48) if not vein else (125, 185, 95)
                put_char(col, row, char, color)

draw_leaf(43, 62, 15, 6, -0.32)
draw_leaf(72, 76, 16, 6, 0.28)

img.save("rose.png")
print("ვარდის სურათი შეიქმნა: rose.png")