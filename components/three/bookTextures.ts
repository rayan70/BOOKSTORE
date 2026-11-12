import * as THREE from "three";
import { coverColors } from "@/lib/cover-style";
import { getLevel, getYear, subjectLabel } from "@/lib/curriculum";
import type { Book } from "@/lib/types";

/**
 * Book textures drawn on a canvas (no image download needed), shared by the hero scene
 * and the product 3D viewer so both draw identical books.
 */

function headingFont(weight: number, px: number) {
  const family = getComputedStyle(document.body).getPropertyValue("--font-lexend").trim() || "sans-serif";
  return `${weight} ${px}px ${family}, sans-serif`;
}

function bodyFont(weight: number, px: number) {
  const family = getComputedStyle(document.body).getPropertyValue("--font-body").trim() || "sans-serif";
  return `${weight} ${px}px ${family}, sans-serif`;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function toTexture(canvas: HTMLCanvasElement) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

const yearShort = (book: Book) => (book.yearId === "4-secondaire" ? "Bac" : `${getYear(book.yearId)?.short} année`);

/** Front cover: level, year badge and subject, same layout as the CSS cover. */
export function makeCoverTexture(book: Book) {
  const W = 512;
  const H = 683;
  const [cv, ctx] = canvas(W, H);
  const c = coverColors(book.subject);

  ctx.fillStyle = c.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = c.band;
  ctx.beginPath();
  ctx.arc(W - 40, 40, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.fillRect(0, 0, 26, H);
  ctx.fillStyle = "rgba(255,255,255,0.15)";
  ctx.fillRect(26, 0, 3, H);

  const x = 64;
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.font = headingFont(700, 30);
  ctx.fillText((getLevel(book.level)?.label ?? "").toUpperCase(), x, 92);

  const year = yearShort(book);
  ctx.font = headingFont(700, 34);
  const yw = ctx.measureText(year).width;
  ctx.fillStyle = c.band;
  ctx.beginPath();
  ctx.roundRect(x - 10, 116, yw + 20, 50, 10);
  ctx.fill();
  ctx.fillStyle = "#14213d";
  ctx.fillText(year, x, 153);

  ctx.fillStyle = "#ffffff";
  const maxWidth = W - x - 40;
  const label = subjectLabel(book.subject);
  let fontPx = 58;
  ctx.font = headingFont(700, fontPx);
  const longest = Math.max(...label.split(" ").map((w) => ctx.measureText(w).width));
  if (longest > maxWidth) {
    fontPx = Math.floor((fontPx * maxWidth) / longest);
    ctx.font = headingFont(700, fontPx);
  }
  const lines = wrapLines(ctx, label, maxWidth);
  const lineH = fontPx * 1.15;
  lines.forEach((l, i) => ctx.fillText(l, x, H - 110 - (lines.length - 1 - i) * lineH));
  ctx.fillStyle = c.band;
  ctx.beginPath();
  ctx.roundRect(x, H - 78, 90, 12, 6);
  ctx.fill();

  return toTexture(cv);
}

/** Back cover: the book's title and short description, plus the bookstore name. */
export function makeBackTexture(book: Book) {
  const W = 512;
  const H = 683;
  const [cv, ctx] = canvas(W, H);
  const c = coverColors(book.subject);
  ctx.fillStyle = c.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fillRect(W - 26, 0, 26, H); // spine side is on the right when seen from the back

  const x = 56;
  const maxW = W - 2 * x;
  ctx.fillStyle = "#ffffff";
  ctx.font = headingFont(700, 34);
  const titleLines = wrapLines(ctx, book.title || subjectLabel(book.subject), maxW).slice(0, 3);
  titleLines.forEach((l, i) => ctx.fillText(l, x, 110 + i * 42));

  ctx.fillStyle = "rgba(255,255,255,0.82)";
  ctx.font = bodyFont(400, 26);
  const descLines = wrapLines(ctx, book.description, maxW).slice(0, 7);
  const descTop = 110 + titleLines.length * 42 + 30;
  descLines.forEach((l, i) => ctx.fillText(l, x, descTop + i * 36));

  ctx.fillStyle = c.band;
  ctx.beginPath();
  ctx.roundRect(x, H - 120, 70, 10, 5);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.font = headingFont(700, 26);
  ctx.fillText("Librairie Arij", x, H - 70);

  return toTexture(cv);
}

/** Spine: subject and year written vertically. */
export function makeSpineTexture(book: Book) {
  const W = 96;
  const H = 683;
  const [cv, ctx] = canvas(W, H);
  const c = coverColors(book.subject);
  ctx.fillStyle = c.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = c.band;
  ctx.fillRect(0, 40, W, 10);
  ctx.fillRect(0, H - 50, W, 10);

  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  ctx.font = headingFont(700, 34);
  ctx.fillText(`${subjectLabel(book.subject)} · ${yearShort(book)}`, 0, 0, H - 140);
  ctx.restore();

  return toTexture(cv);
}

/** Page edges (cream lines). */
export function makePagesTexture() {
  const [cv, ctx] = canvas(64, 256);
  ctx.fillStyle = "#fbf6ec";
  ctx.fillRect(0, 0, 64, 256);
  for (let y = 0; y < 256; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? "#ece3d3" : "#f6efe2";
    ctx.fillRect(0, y, 64, 1);
  }
  return toTexture(cv);
}
