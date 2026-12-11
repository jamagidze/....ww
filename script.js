
const canvas = document.getElementById("sky");
const ctx = canvas.getContext("2d");
const message = document.getElementById("message");
const restartButton = document.getElementById("again");

const photo = new Image();
photo.src = "rose_reference.webp";

// ამოჭრილია ფოტოზე გაშლილი წითელი ყვავილი
const crop = { x: 0.27, y: 0.32, w: 0.46, h: 0.20 };
const flowerW = 64;
const flowerH = 32;
const plantRows = 68;

const glyphs = "@#%8&$WMBQ0OZXY0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz*+=-:.";
const leafGlyphs = "&%#*+8ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

let width = 0;
let height = 0;
let cellW = 8;
let cellH = 11;
let startTime = performance.now();
let seed = 4781;
let stars = [];
let drops = [];
let flowerPixels = null;

function random() {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;

  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  cellW = Math.min(11, width / 58, height / (plantRows * 1.34));
  cellH = cellW * 1.34;

  stars = Array.from(
    { length: Math.max(90, Math.floor(width * height / 6500)) },
    () => ({
      x: random() * width,
      y: random() * height,
      phase: random() * 6.28,
      symbol: ["✦", "✧", "*", "+", "·"][Math.floor(random() * 5)]
    })
  );

  drops = Array.from(
    { length: Math.max(110, Math.floor(width / 8)) },
    () => ({
      x: random() * width,
      speed: 55 + random() * 145,
      offset: random() * height,
      symbol: ["✧", "*", "+", "·", ".", "⋆", "/", "\\"][Math.floor(random() * 8)],
      light: 0.5 + random() * 0.5
    })
  );
}

function prepareFlower() {
  const smallCanvas = document.createElement("canvas");
  smallCanvas.width = flowerW;
  smallCanvas.height = flowerH;

  const smallCtx = smallCanvas.getContext("2d", {
    willReadFrequently: true
  });

  smallCtx.drawImage(
    photo,
    photo.naturalWidth * crop.x,
    photo.naturalHeight * crop.y,
    photo.naturalWidth * crop.w,
    photo.naturalHeight * crop.h,
    0,
    0,
    flowerW,
    flowerH
  );

  flowerPixels = smallCtx.getImageData(0, 0, flowerW, flowerH).data;
  message.textContent = "";
}

function inEllipse(x, y, cx, cy, rx, ry, angle) {
  const dx = x - cx;
  const dy = y - cy;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const px = dx * cos + dy * sin;
  const py = -dx * sin + dy * cos;

  return (px * px) / (rx * rx) + (py * py) / (ry * ry) <= 1;
}

const loveLetters = {
  M:["10001","11011","10101","10101","10001","10001","10001"],
  I:["11111","00100","00100","00100","00100","00100","11111"],
  Y:["10001","10001","01010","00100","00100","00100","00100"],
  V:["10001","10001","10001","10001","01010","01010","00100"],
  A:["01110","10001","10001","11111","10001","10001","10001"],
  R:["11110","10001","10001","11110","10100","10010","10001"],
  X:["10001","10001","01010","00100","01010","10001","10001"]
};

function drawLoveMessage(seconds, now) {
  const text = "MIYVARXAR";
  const pixel = Math.max(7, Math.min(10, width / 82));
  const charWidth = 5 * pixel;
  const spacing = pixel * 1.8;
  const totalWidth = text.length * charWidth + (text.length - 1) * spacing;
  let startX = (width - totalWidth) / 2;
  const baseY = Math.min(height * 0.72, (height - plantRows * cellH) / 2 + plantRows * cellH - 30);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (seconds >= 0.6 && seconds < 12.5) {
    const pixel = Math.max(10, Math.min(18, width / 64));
    const charWidth = 5 * pixel;
    const spacing = pixel * 1.15;
    const totalWidth = text.length * charWidth + (text.length - 1) * spacing;
    const startX = (width - totalWidth) / 2;

    for (let letterIndex = 0; letterIndex < text.length; letterIndex++) {
      const letter = text[letterIndex];
      const pattern = loveLetters[letter];
      const revealAt = 0.6 + letterIndex * 0.18;
      if (seconds < revealAt) continue;

      const centerY = height * 0.50;
      const dropStart = 5.0 + letterIndex * 0.20;
      const dropProgress = clamp((seconds - dropStart) / 6.2, 0, 1);
      const eased = 1 - Math.pow(1 - dropProgress, 3);
      const letterY = centerY - 3 * pixel + eased * (height - centerY + 180);

      ctx.globalAlpha = clamp((seconds - revealAt) / 0.35, 0, 1);
      ctx.shadowColor = "#ffffff";
      ctx.shadowBlur = 7;
      ctx.fillStyle = "#ffffff";
      ctx.font = `${Math.max(7, pixel * 0.72)}px Consolas, monospace`;

      const xOffset = startX + letterIndex * (charWidth + spacing);
      for (let row = 0; row < 7; row++) {
        for (let col = 0; col < 5; col++) {
          if (pattern[row][col] !== "1") continue;

          const symbolDelay = dropProgress * (0.25 + (row / 7) * 0.75);
          const dropX = Math.sin(row * 1.7 + letterIndex) * symbolDelay * 12;
          const x = xOffset + col * pixel;
          const y = letterY + (row - 3) * pixel + symbolDelay * row * 9;

          ctx.fillText(["#", "*", "+", "·"][ (row + col + letterIndex) % 4 ], x + dropX, y);
        }
      }
    }

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }


  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

function draw(now) {
  const seconds = (now - startTime) / 1000;
  const cycle = Math.floor(now / 320);

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#020205";
  ctx.fillRect(0, 0, width, height);

  // მოციმციმე ვარსკვლავები
  for (const star of stars) {
    const shine =
      0.3 + 0.7 * ((Math.sin(now / 330 + star.phase) + 1) / 2);

    ctx.globalAlpha = shine;
    ctx.shadowColor = "#ffffff";
    ctx.shadowBlur = 5 + shine * 5;
    ctx.fillStyle = "#ffffff";
    ctx.font = "8px Consolas, monospace";
    ctx.fillText(star.symbol, star.x, star.y);
  }

  // ნათელი სიმბოლოები ზემოდან ქვემოთ ცვივა
  ctx.shadowBlur = 2;

  for (const drop of drops) {
    const y = (drop.offset + seconds * drop.speed) % (height + 20) - 10;

    ctx.globalAlpha = drop.light;
    ctx.fillStyle = random() > 0.7 ? "#e8e4ff" : "#ffffff";
    ctx.font = "8px Consolas, monospace";
    ctx.fillText(drop.symbol, drop.x, y);
  }

  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;

  const x0 = (width - flowerW * cellW) / 2 + Math.min(42, width * 0.055);
  const plantY = (height - plantRows * cellH) / 2;
  const center = flowerW / 2;

  // ღერო ქვემოდან ზემოთ იზრდება
  const stemProgress = clamp((seconds - 12.5) / 1.8, 0, 1);
  const stemCutoff =
    plantRows - 1 - stemProgress * (plantRows - flowerH);

  ctx.font = Math.max(7, Math.floor(cellH * 0.95)) + "px Consolas, monospace";

  for (let row = flowerH - 1; row < plantRows; row++) {
    if (row < stemCutoff) continue;

    const col = Math.round(center + Math.sin(row / 7) * 0.7);

    ctx.globalAlpha = 1;
    ctx.fillStyle = "#397c3c";
    ctx.fillText("|", x0 + col * cellW, plantY + row * cellH);

    ctx.fillStyle = "#65a957";
    ctx.fillText(":", x0 + (col + 1) * cellW, plantY + row * cellH);
  }

  // მწვანე ფოთლები ღეროზე
  const leafProgress = clamp((seconds - 14.0) / 1.0, 0, 1);

  if (leafProgress > 0) {
    ctx.globalAlpha = leafProgress;

    for (let row = 29; row <= 46; row++) {
      for (let col = 2; col < flowerW - 2; col++) {
        const left = inEllipse(col, row, 15, 34, 11, 4, -0.30);
        const right = inEllipse(col, row, 33, 41, 11, 4, 0.30);

        if (left || right) {
          const vein = left
            ? Math.abs(row - (34 - (col - 15) * 0.30)) < 0.8
            : Math.abs(row - (41 + (col - 33) * 0.30)) < 0.8;

          ctx.fillStyle = vein ? "#83b967" : "#397f3e";

          const leafChar = vein
            ? "-"
            : leafGlyphs[(col + row + cycle) % leafGlyphs.length];

          ctx.fillText(leafChar, x0 + (col + 7) * cellW, plantY + row * cellH);
        }
      }
    }

    ctx.fillStyle = "#55964a";
    ctx.fillText("/", x0 + 18 * cellW, plantY + 33 * cellH);
    ctx.fillText("\\", x0 + 29 * cellW, plantY + 40 * cellH);
  }

  // ტექსტი ჩამოიშლება, შემდეგ ვარდი ჩნდება
  const bloomProgress = clamp((seconds - 13.2) / 2.0, 0, 1);

  if (flowerPixels && bloomProgress > 0) {
    const firstVisibleRow = flowerH * (1 - bloomProgress);

    ctx.font = Math.max(7, Math.floor(cellH * 0.95)) + "px Consolas, monospace";

    for (let row = 0; row < flowerH; row++) {
      if (row < firstVisibleRow) continue;

      for (let col = 0; col < flowerW; col++) {
        const i = (row * flowerW + col) * 4;
        const red = flowerPixels[i];
        const green = flowerPixels[i + 1];
        const blue = flowerPixels[i + 2];

        // ვტოვებთ წითელ ფურცლებს და ვტოვებთ ფოტოს შავ ფონს
        if (!(red > green * 1.22 && red > blue * 1.15 && red > 20)) {
          continue;
        }

        const nx = (col - (flowerW - 1) / 2) / (flowerW * 0.49);
        const ny = (row - (flowerH - 1) / 2) / (flowerH * 0.46);
        const angle = Math.atan2(ny, nx);
        const radius = Math.sqrt(nx * nx + ny * ny);

        // ტალღოვანი კიდე და შიდა ფურცლების ხვეულები
        const petalEdge =
          1 + 0.09 * Math.sin(angle * 7 + 0.4)
            + 0.045 * Math.sin(angle * 13 - 0.6);

        if (radius > petalEdge) continue;

        const brightness = red * 0.30 + green * 0.59 + blue * 0.11;

        const shade = Math.min(
          glyphs.length - 1,
          Math.floor((brightness / 255) * glyphs.length)
        );

        const movingIndex =
          (shade + cycle + col * 5 + row * 11) % glyphs.length;

        const foldA =
          Math.abs(radius - (0.39 + 0.11 * Math.sin(angle * 5 + 0.8))) < 0.045;

        const foldB =
          Math.abs(radius - (0.72 + 0.10 * Math.sin(angle * 7 - 0.5))) < 0.04;

        const centerCurl =
          radius < 0.26 &&
          Math.abs(Math.sin(angle * 2 + radius * 17)) < 0.20;

        const petalMarks = ["~", "/", "\\", ")", "("];
        const petalMark = petalMarks[(col + row + cycle) % petalMarks.length];

        const flowerChar = foldA || foldB || centerCurl
          ? petalMark
          : glyphs[movingIndex];

        const shimmer = 0.9 + 0.1 * Math.sin(now / 400 + col + row);
        const revealAt =
          ((flowerH - 1 - row) / (flowerH - 1)) * 1.8;

        ctx.globalAlpha =
          clamp((seconds - 13.2 - revealAt) * 2.4, 0, 1) * shimmer;

        ctx.fillStyle = foldA || foldB || centerCurl
          ? "rgb(105,8,24)"
          : "rgb(" +
            Math.floor(Math.min(205, 70 + red * 0.52) * shimmer) + "," +
            Math.floor(Math.min(55, 5 + green * 0.45) * shimmer) + "," +
            Math.floor(Math.min(70, 8 + blue * 0.45) * shimmer) + ")";

        const bob =
          Math.sin(now / 430 + col * 0.24 + row * 0.17) * 1.2;

        ctx.fillText(
          flowerChar,
          x0 + col * cellW,
          plantY + row * cellH + bob + cellH * 2
        );
      }
    }
  }

  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;

  drawLoveMessage(seconds, now);
  requestAnimationFrame(draw);
}

photo.onload = prepareFlower;

photo.onerror = () => {
  message.textContent =
    "rose_reference.webp უნდა იდოს index.html-ის გვერდით.";
};

if (restartButton) {
  restartButton.addEventListener("click", () => {
    startTime = performance.now();
  });
}

window.addEventListener("resize", resize);
resize();
requestAnimationFrame(draw);