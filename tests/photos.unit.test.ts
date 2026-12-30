import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { photos } from "../src/data/photos";

const GPS_TAG = [Buffer.from([0x88, 0x25, 0x00, 0x04]), Buffer.from([0x25, 0x88, 0x04, 0x00])];

describe("hero photos", () => {
  it.each(photos)("$file is ready to publish", async ({ file, caption, alt }) => {
    const source = path.resolve("src/photos", file);
    expect(existsSync(source), `src/photos/${file} is missing`).toBe(true);
    expect(caption, "the home page carries no figures").not.toMatch(/[\d$%]/);
    expect(alt.length, "describe who is in it and what is happening").toBeGreaterThan(20);

    const { width = 0, exif } = await sharp(source).metadata();
    expect(width, "too small to look sharp").toBeGreaterThanOrEqual(700);
    expect(GPS_TAG.some((tag) => exif?.includes(tag)), "remove the location data, this repository is public").toBe(false);
  });
});
