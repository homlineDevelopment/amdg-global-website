import { test } from "node:test";
import assert from "node:assert/strict";
import { fitGrid } from "./fitGrid.ts";

test("4 posts on a desktop screen fill it as a 2x2 grid", () => {
  const g = fitGrid(4, 1240, 680);
  assert.equal(g.cols, 2);
  assert.ok(g.rowH !== null && g.rowH > 300);
});

test("11 posts on a desktop screen fit in 4 columns, 3 rows", () => {
  const g = fitGrid(11, 1240, 680);
  assert.equal(g.cols, 4);
  assert.ok(g.rowH !== null && g.rowH * 3 <= 680);
});

test("11 posts on a phone fit in 3 columns", () => {
  const g = fitGrid(11, 375, 650);
  assert.equal(g.cols, 3);
  assert.ok(g.rowH !== null);
});

test("rows always fit inside the height", () => {
  for (const [n, w, h] of [[6, 375, 650], [4, 390, 700], [11, 1920, 950], [1, 800, 600]] as const) {
    const g = fitGrid(n, w, h);
    if (g.rowH === null) continue;
    const rows = Math.ceil(n / g.cols);
    assert.ok(rows * g.rowH + (rows - 1) * 6 <= h + 1, `${n} posts in ${w}x${h}`);
  }
});

test("too many posts for one screen falls back to a scrolling square grid", () => {
  assert.deepEqual(fitGrid(60, 375, 650), { cols: 3, rowH: null });
  assert.equal(fitGrid(60, 1280, 700).rowH, null);
});

test("empty or zero-size input falls back safely", () => {
  assert.equal(fitGrid(0, 1000, 600).rowH, null);
  assert.equal(fitGrid(5, 1000, 0).rowH, null);
});
