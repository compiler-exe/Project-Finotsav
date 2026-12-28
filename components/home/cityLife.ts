/**
 * Everything that moves inside the city picture, drawn on a canvas laid over
 * it. All positions are pixels of the picture itself, which is 1376 x 768.
 */
export const ART = { width: 1376, height: 768 };

type Point = readonly [x: number, y: number];

const COLOURS = {
  pink: "#ff4d8d",
  lime: "#c6ff3d",
  blue: "#4fb3ff",
  paper: "#f7edf3",
  violet: "#7a3cff",
  ink: "#0e0710",
};

const random = (from: number, to: number) => from + Math.random() * (to - from);
const mix = (from: number, to: number, share: number) =>
  from + (to - from) * share;

/* ---------- Live charts on the billboards ---------- */

type BillboardSpec = {
  /** Top left, top right, bottom right, bottom left. */
  corners: readonly [Point, Point, Point, Point];
  isLit: boolean;
  candles: number;
};

const BILLBOARDS: BillboardSpec[] = [
  { corners: [[531, 50], [664, 146], [664, 270], [529, 229]], isLit: true, candles: 13 },
  { corners: [[724, 270], [827, 268], [827, 398], [724, 400]], isLit: false, candles: 12 },
  { corners: [[1034, 96], [1144, 91], [1144, 177], [1034, 183]], isLit: false, candles: 13 },
  { corners: [[1050, 340], [1149, 338], [1149, 404], [1050, 406]], isLit: false, candles: 11 },
  { corners: [[1213, 356], [1282, 343], [1282, 479], [1213, 465]], isLit: true, candles: 8 },
];

type Candle = { open: number; close: number; high: number; low: number };

const CANDLE_MS = 900;
const SURGE_MS = 2600;

const createBillboard = ({ corners, isLit, candles }: BillboardSpec) => {
  const [topLeft, topRight, bottomRight, bottomLeft] = corners;
  /** From a share across and down the billboard to a point in the picture. */
  const at = (across: number, down: number): Point => [
    mix(
      mix(topLeft[0], topRight[0], across),
      mix(bottomLeft[0], bottomRight[0], across),
      down,
    ),
    mix(
      mix(topLeft[1], topRight[1], across),
      mix(bottomLeft[1], bottomRight[1], across),
      down,
    ),
  ];
  const panel = new Path2D();
  corners.forEach(([x, y], index) =>
    index ? panel.lineTo(x, y) : panel.moveTo(x, y),
  );
  panel.closePath();

  let price = 50;
  let surge = 0;
  let age = random(0, CANDLE_MS);
  const next = (): Candle => {
    const open = price;
    const change = random(-7, 7.4) + surge * random(9, 17);
    price += change;
    return {
      open,
      close: price,
      high: Math.max(open, price) + random(0.5, 4),
      low: Math.min(open, price) - random(0.5, 4),
    };
  };
  const series = Array.from({ length: candles + 2 }, next);
  let floor = Math.min(...series.map(({ low }) => low));
  let ceiling = Math.max(...series.map(({ high }) => high));

  const colours = isLit
    ? { back: "#f3d5cf", rise: COLOURS.violet, fall: "#d81e63" }
    : { back: "#1a0719", rise: COLOURS.lime, fall: COLOURS.pink };

  return {
    panel,
    isSurging: () => surge > 0,
    /** Sends the stock shooting up. */
    pump: () => {
      surge = 1;
    },
    draw: (context: CanvasRenderingContext2D, elapsed: number) => {
      surge = Math.max(0, surge - elapsed / SURGE_MS);
      age += elapsed * (1 + surge * 5);
      while (age > CANDLE_MS) {
        age -= CANDLE_MS;
        series.shift();
        series.push(next());
      }
      const share = 1 - Math.exp(-elapsed / 160);
      floor = mix(floor, Math.min(...series.map(({ low }) => low)), share);
      ceiling = mix(ceiling, Math.max(...series.map(({ high }) => high)), share);
      const height = (value: number) =>
        0.9 - ((value - floor) / Math.max(ceiling - floor, 1)) * 0.78;

      context.save();
      context.clip(panel);
      context.fillStyle = colours.back;
      context.fill(panel);
      if (surge > 0) {
        context.globalAlpha = surge * 0.55;
        context.fillStyle = COLOURS.lime;
        context.fill(panel);
        context.globalAlpha = 1;
      }

      const box = (left: number, top: number, right: number, bottom: number) => {
        context.beginPath();
        context.moveTo(...at(left, top));
        context.lineTo(...at(right, top));
        context.lineTo(...at(right, bottom));
        context.lineTo(...at(left, bottom));
        context.fill();
      };
      context.fillStyle = isLit ? "rgb(74 12 44 / 0.14)" : "rgb(247 237 243 / 0.1)";
      for (const line of [0.25, 0.5, 0.75]) box(0, line, 1, line + 0.006);

      const step = 1 / candles;
      series.forEach(({ open, close, high, low }, index) => {
        const left = (index - age / CANDLE_MS) * step;
        const isRise = close >= open;
        context.fillStyle =
          surge > 0 && isRise && isLit
            ? COLOURS.ink
            : isRise
              ? colours.rise
              : colours.fall;
        const top = height(Math.max(open, close));
        box(left + step * 0.44, height(high), left + step * 0.56, height(low));
        box(
          left + step * 0.18,
          top,
          left + step * 0.82,
          Math.max(height(Math.min(open, close)), top + 0.012),
        );
      });
      context.restore();

      if (!isLit || surge > 0) {
        context.strokeStyle = surge > 0 ? COLOURS.lime : "#d9a8ff";
        context.lineWidth = 1.5 + surge * 2.5;
        context.stroke(panel);
      }
    },
  };
};

/* ---------- Traffic ---------- */

type Road = {
  /** Start, two curve handles, end. */
  curve: readonly [Point, Point, Point, Point];
  /** Line width at the start and at the end, for distance. */
  width: readonly [number, number];
  cars: number;
  colours: string[];
  /** Milliseconds from one end to the other. */
  duration: number;
};

const ROADS: Road[] = [
  {
    curve: [[498, 584], [690, 545], [820, 470], [998, 424]],
    width: [4.5, 1.2],
    cars: 7,
    colours: [COLOURS.paper, "#ffc2d8"],
    duration: 5200,
  },
  {
    curve: [[1000, 432], [840, 478], [700, 560], [512, 596]],
    width: [1.2, 4.5],
    cars: 6,
    colours: [COLOURS.pink, COLOURS.lime],
    duration: 4600,
  },
  {
    curve: [[656, 456], [780, 448], [800, 486], [1206, 490]],
    width: [1.6, 2],
    cars: 5,
    colours: [COLOURS.paper, COLOURS.blue],
    duration: 6000,
  },
  {
    curve: [[974, 520], [930, 580], [840, 660], [716, 766]],
    width: [1, 5],
    cars: 5,
    colours: [COLOURS.paper, COLOURS.pink],
    duration: 3800,
  },
];

const pointOn = (
  [start, startHandle, endHandle, end]: Road["curve"],
  share: number,
): Point => {
  const rest = 1 - share;
  const along = (axis: 0 | 1) =>
    rest ** 3 * start[axis] +
    3 * rest ** 2 * share * startHandle[axis] +
    3 * rest * share ** 2 * endHandle[axis] +
    share ** 3 * end[axis];
  return [along(0), along(1)];
};

const TAIL = 0.09;
const TAIL_PARTS = 5;

const createTraffic = (road: Road) => {
  const cars = Array.from({ length: road.cars }, (_, index) => ({
    place: (index + random(0, 0.7)) / road.cars,
    speed: random(0.85, 1.2),
    colour: road.colours[index % road.colours.length],
  }));

  return (context: CanvasRenderingContext2D, elapsed: number) => {
    for (const car of cars) {
      car.place = (car.place + (elapsed / road.duration) * car.speed) % (1 + TAIL);
      context.strokeStyle = car.colour;
      for (let part = 0; part < TAIL_PARTS; part++) {
        const from = car.place - TAIL * (1 - part / TAIL_PARTS);
        const to = from + TAIL / TAIL_PARTS;
        if (from < 0 || to > 1) continue;
        const width = mix(road.width[0], road.width[1], to);
        const strength = ((part + 1) / TAIL_PARTS) ** 1.6;
        context.beginPath();
        context.moveTo(...pointOn(road.curve, from));
        context.lineTo(...pointOn(road.curve, to));
        // A wide faint line under a thin bright one reads as a glow.
        context.globalAlpha = strength * 0.28;
        context.lineWidth = width * 3.4;
        context.stroke();
        context.globalAlpha = strength;
        context.lineWidth = width;
        context.stroke();
      }
    }
    context.globalAlpha = 1;
  };
};

/* ---------- Flying cars ---------- */

const FLYERS = [
  { y: 300, size: 0.62, speed: 62, start: 700, colour: COLOURS.blue },
  { y: 205, size: 0.85, speed: -84, start: 1100, colour: COLOURS.pink },
  { y: 40, size: 0.5, speed: 46, start: 900, colour: COLOURS.lime },
  { y: 432, size: 1.15, speed: -118, start: 300, colour: COLOURS.lime },
];

const createFlyer = ({ y, size, speed, start, colour }: (typeof FLYERS)[number]) => {
  const direction = Math.sign(speed);
  let x = start;
  let time = random(0, 5000);

  return (context: CanvasRenderingContext2D, elapsed: number) => {
    time += elapsed;
    x += (speed * elapsed) / 1000;
    if (x > ART.width + 120) x = -120;
    if (x < -120) x = ART.width + 120;

    context.save();
    context.translate(x, y + Math.sin(time / 700) * 5);
    context.scale(size * direction, size);
    const trail = context.createLinearGradient(-95, 0, -18, 0);
    trail.addColorStop(0, "transparent");
    trail.addColorStop(1, colour);
    context.fillStyle = trail;
    context.globalAlpha = 0.75;
    context.fillRect(-95, -1.5, 77, 3);
    context.globalAlpha = 0.3;
    context.fillStyle = colour;
    context.beginPath();
    context.ellipse(0, 9, 24, 4, 0, 0, Math.PI * 2);
    context.fill();
    context.globalAlpha = 1;

    context.fillStyle = COLOURS.ink;
    context.beginPath();
    context.moveTo(-22, 5);
    context.lineTo(-20, -3);
    context.lineTo(-8, -5);
    context.lineTo(-2, -11);
    context.lineTo(9, -10);
    context.lineTo(15, -3);
    context.lineTo(24, 0);
    context.lineTo(23, 6);
    context.fill();
    context.fillStyle = "#b9a5ff";
    context.fillRect(1, -8, 8, 4);
    context.fillStyle = COLOURS.paper;
    context.fillRect(21, 0, 5, 3);
    context.fillStyle = colour;
    context.fillRect(-23, -1, 4, 4);
    context.fillRect(-16, 5, 32, 1.8);
    context.restore();
  };
};

/* ---------- Windows ---------- */

/** Dark walls where a lit window looks at home. */
const WALLS = [
  { x: 535, y: 285, width: 105, height: 120 },
  { x: 712, y: 412, width: 150, height: 36 },
  { x: 1040, y: 412, width: 110, height: 44 },
  { x: 905, y: 170, width: 34, height: 80 },
  { x: 745, y: 505, width: 90, height: 60 },
];

const createWindows = () => {
  const windows = WALLS.flatMap((wall) =>
    Array.from({ length: 7 }, () => ({
      x: wall.x + random(0, wall.width),
      y: wall.y + random(0, wall.height),
      width: random(3, 7),
      pace: random(900, 3200),
      offset: random(0, 6),
      colour: Math.random() < 0.3 ? COLOURS.lime : "#ffb3cf",
    })),
  );
  let time = 0;

  return (context: CanvasRenderingContext2D, elapsed: number) => {
    time += elapsed;
    for (const { x, y, width, pace, offset, colour } of windows) {
      const light = Math.sin(time / pace + offset);
      if (light < 0) continue;
      context.globalAlpha = Math.min(light * 2.5, 0.85);
      context.fillStyle = colour;
      context.fillRect(x, y, width, 3);
    }
    context.globalAlpha = 1;
  };
};

/* ---------- Rain ---------- */

const RAIN_DROPS = 90;
/** Sideways movement for each pixel down. */
const RAIN_SLANT = -0.14;

const createRain = () => {
  const drops = Array.from({ length: RAIN_DROPS }, () => ({
    x: random(0, ART.width * 1.1),
    y: random(0, ART.height),
    length: random(18, 46),
    speed: random(0.65, 1.1),
  }));

  return (context: CanvasRenderingContext2D, elapsed: number) => {
    context.beginPath();
    for (const drop of drops) {
      const fall = drop.speed * elapsed;
      drop.x += fall * RAIN_SLANT;
      drop.y += fall;
      if (drop.y > ART.height) {
        drop.y = -drop.length;
        drop.x = random(0, ART.width * 1.1);
      }
      context.moveTo(drop.x, drop.y);
      context.lineTo(drop.x + drop.length * RAIN_SLANT, drop.y + drop.length);
    }
    context.strokeStyle = COLOURS.paper;
    context.globalAlpha = 0.24;
    context.lineWidth = 0.9;
    context.stroke();
    context.globalAlpha = 1;
  };
};

/* ---------- Taps ---------- */

const RING_MS = 750;
const SPARK_MS = 1100;

type Ring = { x: number; y: number; age: number };
type Spark = Ring & {
  speedX: number;
  speedY: number;
  height: number;
  colour: string;
};

export const createCityLife = (context: CanvasRenderingContext2D) => {
  const billboards = BILLBOARDS.map(createBillboard);
  const drawings = [
    createWindows(),
    ...ROADS.map(createTraffic),
    ...FLYERS.map(createFlyer),
    createRain(),
  ];
  let rings: Ring[] = [];
  let sparks: Spark[] = [];

  const drawTaps = (elapsed: number) => {
    rings = rings.filter((ring) => (ring.age += elapsed) < RING_MS);
    for (const { x, y, age } of rings) {
      const share = age / RING_MS;
      context.globalAlpha = 1 - share;
      context.strokeStyle = COLOURS.lime;
      context.lineWidth = 4 * (1 - share) + 0.5;
      context.beginPath();
      context.arc(x, y, 8 + 70 * (1 - (1 - share) ** 3), 0, Math.PI * 2);
      context.stroke();
    }
    sparks = sparks.filter((spark) => (spark.age += elapsed) < SPARK_MS);
    for (const spark of sparks) {
      spark.speedY += elapsed * 0.00042;
      spark.x += spark.speedX * elapsed;
      spark.y += spark.speedY * elapsed;
      context.globalAlpha = Math.min(1, (1 - spark.age / SPARK_MS) * 2);
      context.fillStyle = spark.colour;
      context.fillRect(spark.x - 0.8, spark.y - 5, 1.6, spark.height + 10);
      context.fillRect(spark.x - 3.5, spark.y, 7, spark.height);
    }
    context.globalAlpha = 1;
  };

  return {
    /** While paused, only what a tap sets off still moves. */
    draw: (elapsed: number, isPaused: boolean) => {
      context.clearRect(0, 0, ART.width, ART.height);
      for (const billboard of billboards) {
        const isStill = isPaused && !billboard.isSurging();
        billboard.draw(context, isStill ? 0 : elapsed);
      }
      for (const draw of drawings) draw(context, isPaused ? 0 : elapsed);
      drawTaps(elapsed);
    },
    /** Whether something that a tap set off is still moving. */
    isBusy: () =>
      rings.length > 0 ||
      sparks.length > 0 ||
      billboards.some(({ isSurging }) => isSurging()),
    /** A tap at a point in the picture. Billboards react most. */
    tap: (x: number, y: number) => {
      const touched = billboards.find(({ panel }) =>
        context.isPointInPath(panel, x, y),
      );
      touched?.pump();
      rings.push({ x, y, age: 0 });
      for (let count = 0; count < (touched ? 18 : 11); count++) {
        sparks.push({
          x,
          y,
          age: random(0, 200),
          speedX: random(-0.13, 0.13),
          speedY: random(-0.34, -0.12),
          height: random(6, 17),
          colour: Math.random() < 0.72 ? COLOURS.lime : COLOURS.pink,
        });
      }
    },
  };
};
