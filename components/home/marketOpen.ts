import { candles, CHART, dateCandles } from "../timeline/runUpTiming";

/** When each part begins, in milliseconds. */
const PRICES_AT = 350;
const CLIMB_AT = 950;
const BREAKOUT_AT = 2250;
const TITLE_AT = 2520;
const FLIGHT_AT = 3300;
const END_AT = 4250;

const CURSOR_BLINK_MS = 170;
const PRICES_MS = 1100;
const SLAM_MS = 170;
const GHOST_MS = 260;
const SKIP_MS = 260;
/** A slow phone skips frames, but never more than this at once. */
const LONGEST_FRAME_MS = 120;
const MAX_PIXEL_RATIO = 2;

const NAME = "FINOTSAV";
const EDITION = "4.0";
/** The flight goes through the upright of the "I". */
const BEFORE_DOOR = "F";
const DOOR = "I";

const bars = [...candles, ...dateCandles].sort((a, b) => a.x - b.x);
const BAR_WIDTH = 11;

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);
const mix = (from: number, to: number, share: number) =>
  from + (to - from) * share;
/** How far along a part is, from 0 to 1. */
const share = (time: number, from: number, length: number) =>
  clamp((time - from) / length);
const easeOut = (value: number) => 1 - (1 - value) ** 3;

const readColours = (element: Element) => {
  const styles = getComputedStyle(element);
  const read = (name: string) => styles.getPropertyValue(`--color-${name}`);
  return {
    ink: read("ink"),
    paper: read("paper"),
    lime: read("lime"),
    pink: read("pink"),
    blue: read("blue"),
  };
};

type Colours = ReturnType<typeof readColours>;

/** A wall of prices that fills up row by row. Drawn once, then only changed. */
const createPrices = (
  width: number,
  height: number,
  ratio: number,
  font: string,
  colours: Colours,
) => {
  const sheet = document.createElement("canvas");
  sheet.width = width * ratio;
  sheet.height = height * ratio;
  const context = sheet.getContext("2d");
  const size = Math.max(13, Math.min(width / 70, 20));
  const cell = { width: size * 5.4, height: size * 1.75 };
  const columns = Math.ceil(width / cell.width);
  const rows = Math.ceil(height / cell.height);
  let filled = 0;

  const write = (index: number) => {
    if (!context) return;
    const x = (index % columns) * cell.width;
    const y = Math.floor(index / columns) * cell.height;
    const isRise = Math.random() > 0.42;
    context.clearRect(x, y, cell.width, cell.height);
    context.globalAlpha = 0.35 + Math.random() * 0.65;
    context.fillStyle = isRise ? colours.lime : colours.pink;
    const price = (Math.random() * 900 + 40).toFixed(2);
    context.fillText(`${isRise ? "+" : "-"}${price}`, x + size * 0.6, y + size);
  };

  if (context) {
    context.scale(ratio, ratio);
    context.font = `700 ${size}px ${font}`;
    context.textBaseline = "middle";
  }
  return {
    sheet,
    update: (progress: number) => {
      const goal = Math.floor(progress * columns * rows);
      while (filled < goal) write(filled++);
      for (let change = 0; filled && change < 5; change++) {
        write(Math.floor(Math.random() * filled));
      }
    },
  };
};

type Hooks = {
  /** The city starts to show through the name. */
  onReveal: () => void;
  onEnd: () => void;
};

/** Plays the opening on a canvas. Decoration only: it says nothing new. */
export function playMarketOpen(
  canvas: HTMLCanvasElement,
  { onReveal, onEnd }: Hooks,
) {
  const context = canvas.getContext("2d");
  const colours = readColours(canvas);
  const headingFont = getComputedStyle(canvas).fontFamily;
  const textFont = getComputedStyle(document.body).fontFamily;
  let width = 0;
  let height = 0;
  let ratio = 1;
  let prices: ReturnType<typeof createPrices> | undefined;
  let frame = 0;
  let time = 0;
  let lastFrame = 0;
  let isRevealed = false;
  /** When the visitor skipped. The rest then simply fades. */
  let skippedAt: number | null = null;

  const resize = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    ratio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    prices = createPrices(width, height, ratio, textFont, colours);
  };

  const reveal = () => {
    if (isRevealed) return;
    isRevealed = true;
    onReveal();
  };

  const drawCursor = (pen: CanvasRenderingContext2D) => {
    if (Math.floor(time / CURSOR_BLINK_MS) % 2) return;
    pen.fillStyle = colours.lime;
    pen.fillRect(width * 0.07, height * 0.12, 14, 26);
  };

  const drawPrices = (pen: CanvasRenderingContext2D) => {
    if (!prices) return;
    prices.update(share(time, PRICES_AT, PRICES_MS));
    // Falls back behind the chart.
    pen.globalAlpha = mix(0.85, 0.2, share(time, CLIMB_AT, 700));
    pen.drawImage(prices.sheet, 0, 0, width, height);
    pen.globalAlpha = 1;
  };

  const drawChart = (pen: CanvasRenderingContext2D) => {
    const climbed = share(time, CLIMB_AT, BREAKOUT_AT - CLIMB_AT);
    // Slow at first, then faster and faster.
    const reached = climbed ** 1.6 * (bars.length - 1);
    const tip = bars[Math.floor(reached)];
    const next = bars[Math.min(Math.floor(reached) + 1, bars.length - 1)];
    const tipX = mix(tip.x, next.x, reached % 1);

    const scale = Math.max(
      (width / CHART.width) * 0.94,
      (height * 0.8) / CHART.height,
    );
    // On a tall screen the chart is wider than the view, which follows the tip.
    const left = Math.min(width * 0.06, width * 0.72 - (tipX - CHART.left) * scale);
    const top = height * 0.94 - CHART.height * scale;

    pen.save();
    pen.translate(left, top);
    pen.scale(scale, scale);
    pen.translate(-CHART.left, -CHART.top);
    bars.forEach((bar, index) => {
      const grown = clamp(reached - index + 1);
      if (!grown) return;
      pen.fillStyle = bar.isUp ? colours.lime : colours.pink;
      const barHeight = bar.height * grown;
      pen.fillRect(
        bar.x - BAR_WIDTH / 2,
        bar.isUp ? bar.top + bar.height - barHeight : bar.top,
        BAR_WIDTH,
        barHeight,
      );
      pen.fillRect(bar.x - 0.75, bar.high, 1.5, (bar.low - bar.high) * grown);
    });

    // The last candle keeps going, through the top of the screen.
    const burst = share(time, BREAKOUT_AT, TITLE_AT - BREAKOUT_AT) ** 2;
    if (burst) {
      const last = bars[bars.length - 1];
      const reach = burst * (last.top - CHART.top + CHART.height * 1.6);
      const barWidth = BAR_WIDTH * (1 + burst * 2.2);
      pen.fillStyle = colours.lime;
      pen.globalAlpha = 0.25;
      pen.fillRect(last.x - barWidth, last.top - reach, barWidth * 2, reach + 20);
      pen.globalAlpha = 1;
      pen.fillRect(last.x - barWidth / 2, last.top - reach, barWidth, reach + 20);
    }
    pen.restore();
  };

  /** Strips of the picture slip sideways. */
  const tear = (pen: CanvasRenderingContext2D, strength: number) => {
    if (!strength) return;
    for (let strip = 0; strip < 7; strip++) {
      const y = Math.random() * height;
      const thickness = 6 + Math.random() * height * 0.07;
      const slip = (Math.random() - 0.5) * width * 0.16 * strength;
      pen.drawImage(
        canvas,
        0,
        y * ratio,
        canvas.width,
        thickness * ratio,
        slip,
        y,
        width,
        thickness,
      );
    }
  };

  /** Sizes the name, on two lines when the screen is taller than wide. */
  const layOutTitle = (pen: CanvasRenderingContext2D) => {
    const isTall = height > width;
    const lines = isTall ? [NAME, EDITION] : [`${NAME} ${EDITION}`];
    pen.font = `800 100px ${headingFont}`;
    pen.textAlign = "left";
    pen.textBaseline = "alphabetic";
    const size = Math.min(
      (width * (isTall ? 0.88 : 0.8) * 100) / pen.measureText(lines[0]).width,
      height * 0.4,
    );
    pen.font = `800 ${size}px ${headingFont}`;
    const lineHeight = size * 1.1;
    const left = (width - pen.measureText(lines[0]).width) / 2;
    const capHeight = size * 0.72;
    const firstLine =
      (height + capHeight - lineHeight * (lines.length - 1)) / 2;
    const doorWidth = pen.measureText(DOOR).width;
    return {
      size,
      write: (dx: number, dy: number) =>
        lines.forEach((line, index) =>
          pen.fillText(line, left + dx, firstLine + index * lineHeight + dy),
        ),
      door: {
        x: left + pen.measureText(BEFORE_DOOR).width + doorWidth / 2,
        y: firstLine - capHeight / 2,
        // The letter's sides have some space, so its upright is narrower.
        width: doorWidth * 0.5,
        height: capHeight,
      },
    };
  };

  const drawTitle = (pen: CanvasRenderingContext2D) => {
    const slam = share(time, TITLE_AT, SLAM_MS);
    const flown = share(time, FLIGHT_AT, END_AT - FLIGHT_AT);
    const settled = share(time, TITLE_AT + SLAM_MS, GHOST_MS);
    const { size, write, door } = layOutTitle(pen);

    // Growing by the same share each moment feels like a steady speed.
    const furthest = 2.4 * Math.max(width / door.width, height / door.height);
    const scale = flown
      ? furthest ** (flown ** 1.7)
      : mix(1.9, 1, easeOut(slam));
    const shake = slam === 1 ? (1 - settled) * size * 0.06 : 0;
    // The door drifts to the middle, so the city opens up around it.
    const drift = easeOut(flown);

    pen.save();
    pen.translate(
      mix(door.x, width / 2, drift) + (Math.random() - 0.5) * shake,
      mix(door.y, height / 2, drift) + (Math.random() - 0.5) * shake,
    );
    pen.scale(scale, scale);
    pen.translate(-door.x, -door.y);

    const ghost = (1 - settled) * size * 0.09;
    if (ghost) {
      pen.fillStyle = colours.blue;
      write(-ghost, 0);
      pen.fillStyle = colours.lime;
      write(ghost, 0);
    }
    pen.fillStyle = colours.pink;
    write(size * 0.05, size * 0.04);
    if (flown) {
      // Cuts the name out of the dark: the city is behind it.
      pen.globalCompositeOperation = "destination-out";
      write(0, 0);
      pen.globalCompositeOperation = "source-over";
    }
    pen.globalAlpha = 1 - share(flown, 0, 0.45);
    pen.fillStyle = colours.paper;
    write(0, 0);
    pen.restore();
  };

  const draw = (pen: CanvasRenderingContext2D) => {
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    pen.globalAlpha = 1;
    pen.clearRect(0, 0, width, height);
    pen.fillStyle = colours.ink;
    pen.fillRect(0, 0, width, height);

    if (time < TITLE_AT) {
      if (time < PRICES_AT + 200) drawCursor(pen);
      if (time > PRICES_AT) drawPrices(pen);
      if (time > CLIMB_AT) drawChart(pen);
      tear(pen, share(time, BREAKOUT_AT + 60, TITLE_AT - BREAKOUT_AT - 60));
      return;
    }
    drawTitle(pen);
    // One soft flash as the name lands, not a strobe.
    const flash = 1 - share(time, TITLE_AT, 220);
    if (flash) {
      pen.globalAlpha = flash * 0.16;
      pen.fillStyle = colours.lime;
      pen.fillRect(0, 0, width, height);
      pen.globalAlpha = 1;
      tear(pen, flash);
    }
  };

  const tick = (now: number) => {
    time += lastFrame ? Math.min(now - lastFrame, LONGEST_FRAME_MS) : 0;
    lastFrame = now;
    const faded = skippedAt === null ? 0 : share(time, skippedAt, SKIP_MS);
    if (time >= END_AT || faded === 1 || !context) {
      reveal();
      stop();
      onEnd();
      return;
    }
    if (skippedAt === null) draw(context);
    else canvas.style.opacity = String(1 - faded);
    if (time >= FLIGHT_AT) reveal();
    frame = requestAnimationFrame(tick);
  };

  const observer = new ResizeObserver(() => {
    resize();
    // Resizing wipes the canvas, so it must be filled again in the same frame.
    if (context && skippedAt === null) draw(context);
  });
  resize();
  observer.observe(canvas);
  // Asks for the heavy letters now, so they are ready when the name lands.
  // One of the fallback fonts may be missing, which does not matter.
  document.fonts.load(`800 100px ${headingFont}`, NAME).catch(() => {});
  frame = requestAnimationFrame(tick);

  const stop = () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    // Empties the canvas and gives its memory back.
    canvas.width = 0;
    canvas.height = 0;
    canvas.style.opacity = "";
  };
  return {
    stop,
    skip: () => {
      if (skippedAt !== null) return;
      skippedAt = time;
      reveal();
    },
  };
}
