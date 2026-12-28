/**
 * Breaks one photo into atoms that fly off and settle as the next photo. Each
 * atom is a square cell of the photo, so at rest they form the sharp picture.
 */

const COLUMNS = 128;
const ROWS = 160;
/** The canvas reaches past the photo on every side by this share of it. */
export const OVERSCAN = 0.65;

const VERTEX = `
precision highp float;
attribute vec2 cell;
uniform float progress, time, pointSize;
varying vec2 vCell;
varying float vTurn, vFlight, vSeed;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vCell = cell;
  float seed = hash(cell);
  float other = hash(cell + 7.3);
  vSeed = seed;

  // Atoms leave in a ragged wave from one corner to the other.
  float wave = (cell.x + 1.0 - cell.y) * 0.5;
  float start = wave * 0.2 + seed * 0.14;
  float turn = clamp((progress - start) / 0.66, 0.0, 1.0);
  float flight = sin(turn * 3.14159265);
  flight *= flight * (1.6 - 0.6 * flight);
  vTurn = turn;
  vFlight = flight;

  vec2 home = cell - 0.5;
  float angle = seed * 6.2831853 + turn * 5.0;
  vec2 orbit = vec2(cos(angle), sin(angle)) * (0.05 + 0.2 * other);
  vec2 stream = vec2(
    sin(cell.y * 9.0 + time * 1.3 + seed * 2.0),
    cos(cell.x * 8.0 - time * 1.1 + other * 2.0)
  ) * 0.11;
  vec2 burst = home * (0.25 + 0.75 * other);
  vec2 place = home + (orbit + stream + burst) * flight;

  gl_Position = vec4(place.x * 2.0, -place.y * 2.0, 0.0, 1.0);
  gl_Position.xy /= 1.0 + 2.0 * ${OVERSCAN};
  gl_PointSize = pointSize * mix(1.0, 0.45 + 0.9 * other, flight);
}`;

const FRAGMENT = `
precision highp float;
uniform sampler2D before, after;
uniform vec2 grid, beforeFit, afterFit;
uniform vec2 cut;
varying vec2 vCell;
varying float vTurn, vFlight, vSeed;

void main() {
  vec2 inCell = gl_PointCoord - 0.5;
  // Square at rest so the cells join up, round in flight.
  float reach = length(inCell);
  float roundness = smoothstep(0.02, 0.2, vFlight);
  if (roundness > 0.5 && reach > 0.5) discard;

  vec2 at = vCell + inCell / grid * (1.0 - roundness);
  // The photo's clipped bottom right corner.
  vec2 corner = (at - 1.0) / cut + 1.0;
  if (corner.x + corner.y > 1.0) discard;

  vec3 old = texture2D(before, (at - 0.5) * beforeFit + 0.5).rgb;
  vec3 new = texture2D(after, (at - 0.5) * afterFit + 0.5).rgb;
  vec3 colour = mix(old, new, smoothstep(0.4, 0.62, vTurn));

  vec3 glow = vSeed < 0.45 ? vec3(0.776, 1.0, 0.239)
    : vSeed < 0.8 ? vec3(1.0, 0.302, 0.553) : vec3(0.31, 0.702, 1.0);
  float lit = vFlight * 0.62;
  colour = mix(colour, glow, lit) + glow * lit * (0.5 - reach) * 0.9;
  gl_FragColor = vec4(colour, 1.0);
}`;

const PHOTO_RATIO = 4 / 5;

/** Crops a photo to the frame, like object-cover. */
const fitOf = ({
  naturalWidth,
  naturalHeight,
}: HTMLImageElement): [across: number, down: number] => {
  const ratio = naturalWidth / naturalHeight;
  return ratio > PHOTO_RATIO
    ? [PHOTO_RATIO / ratio, 1]
    : [1, ratio / PHOTO_RATIO];
};

const compile = (gl: WebGLRenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
};

const createProgram = (gl: WebGLRenderingContext) => {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
};

export type Atoms = NonNullable<ReturnType<typeof createAtoms>>;

/** Gives nothing back when the browser cannot draw it. */
export const createAtoms = (canvas: HTMLCanvasElement) => {
  const gl = canvas.getContext("webgl", { antialias: false });
  if (!gl) return null;
  const program = createProgram(gl);
  if (!program) return null;
  gl.useProgram(program);

  const cells = new Float32Array(COLUMNS * ROWS * 2);
  for (let index = 0; index < COLUMNS * ROWS; index++) {
    cells[index * 2] = ((index % COLUMNS) + 0.5) / COLUMNS;
    cells[index * 2 + 1] = (Math.floor(index / COLUMNS) + 0.5) / ROWS;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, cells, gl.STATIC_DRAW);
  const cell = gl.getAttribLocation(program, "cell");
  gl.enableVertexAttribArray(cell);
  gl.vertexAttribPointer(cell, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    progress: uniform("progress"),
    time: uniform("time"),
    pointSize: uniform("pointSize"),
    beforeFit: uniform("beforeFit"),
    afterFit: uniform("afterFit"),
    cut: uniform("cut"),
  };
  gl.uniform2f(uniform("grid"), COLUMNS, ROWS);
  gl.uniform1i(uniform("before"), 0);
  gl.uniform1i(uniform("after"), 1);

  const textures = [gl.TEXTURE0, gl.TEXTURE1].map((unit) => {
    gl.activeTexture(unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return unit;
  });

  const load = (unit: number, photo: HTMLImageElement) => {
    gl.activeTexture(unit);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGB,
      gl.RGB,
      gl.UNSIGNED_BYTE,
      photo,
    );
  };

  return {
    /** Gets two photos ready. `cutPx` is the size of the clipped corner. */
    prepare: (
      before: HTMLImageElement,
      after: HTMLImageElement,
      cutPx: number,
    ) => {
      const density = Math.min(devicePixelRatio, 2);
      const photo = {
        width: canvas.clientWidth / (1 + 2 * OVERSCAN),
        height: canvas.clientHeight / (1 + 2 * OVERSCAN),
      };
      canvas.width = Math.round(canvas.clientWidth * density);
      canvas.height = Math.round(canvas.clientHeight * density);
      gl.viewport(0, 0, canvas.width, canvas.height);
      load(textures[0], before);
      load(textures[1], after);
      gl.uniform2f(uniforms.beforeFit, ...fitOf(before));
      gl.uniform2f(uniforms.afterFit, ...fitOf(after));
      gl.uniform2f(uniforms.cut, cutPx / photo.width, cutPx / photo.height);
      gl.uniform1f(
        uniforms.pointSize,
        // Slightly large, so rounding leaves no lines between the cells.
        (photo.width / COLUMNS) * density + 0.75,
      );
    },
    /** `progress` runs from 0, the first photo, to 1, the second. */
    draw: (progress: number, seconds: number) => {
      gl.uniform1f(uniforms.progress, progress);
      gl.uniform1f(uniforms.time, seconds);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, COLUMNS * ROWS);
    },
    clear: () => gl.clear(gl.COLOR_BUFFER_BIT),
    isLost: () => gl.isContextLost(),
  };
};
