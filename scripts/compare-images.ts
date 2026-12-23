/** Worker thread of compare-vitepress.ts: compares two screenshots and writes the images of a difference. */
import { writeFileSync } from "node:fs";
import { parentPort } from "node:worker_threads";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

export type Comparison = {
  expected: Uint8Array;
  actual: Uint8Array;
  /** Path of the images to write, without `-diff.png`. */
  path: string;
};
export type Difference = { pixels?: number; percent?: number; sizes?: string };

/** A channel difference above this counts as a changed pixel. */
const threshold = 0.1;

parentPort!.on("message", (comparison: Comparison) => {
  parentPort!.postMessage(compare(comparison));
});

function compare({ path, ...screenshots }: Comparison): Difference {
  const expected = PNG.sync.read(Buffer.from(screenshots.expected));
  const actual = PNG.sync.read(Buffer.from(screenshots.actual));
  const { width, height } = expected;
  const save = () => {
    writeFileSync(`${path}-vitepress.png`, screenshots.expected);
    writeFileSync(`${path}-douzepress.png`, screenshots.actual);
  };
  if (width !== actual.width || height !== actual.height) {
    save();
    return {
      sizes: `VitePress ${width}×${height}, DouzePress ${actual.width}×${actual.height}`,
    };
  }
  const diff = new PNG({ width, height });
  const pixels = pixelmatch(
    expected.data,
    actual.data,
    diff.data,
    width,
    height,
    { threshold },
  );
  if (pixels > 0) {
    save();
    writeFileSync(`${path}-diff.png`, PNG.sync.write(diff));
  }
  return { pixels, percent: (100 * pixels) / (width * height) };
}
