// How many trade bursts can rise at once
export const BURST_SIZE = 3

// Extra characters after the chart's own: the digits for prices
export const DIGITS = '0123456789'

// The characters the ticker tape and the price tags are written in
export const TYPE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ,.%+$/·▲▼'

// The text strip's width in characters, and its rows: the ticker tape and the tip tag
export const STRIP = 512

export const ROW = { tape: 0, tip: 1 }

// Colour classes the strip stores next to each character
export const INK = { dim: 0, symbol: 1, price: 2, up: 3, down: 4 }

// One triangle that covers the screen, with no vertex buffer needed
export const VERTEX = `#version 300 es
void main() {
  vec2 corner = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));

  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}
`

/**
 * The ASCII market glow. The price line is a ridge of light drifting right to left like a live chart: a soft gradient
 * rises off it and fades up into the page, and the area under it fills like an area chart, flows down around the dashboard's
 * sides and fades toward the bottom, brighter on the peaks than in the troughs. The screen is cut into character cells; each reads the light at its
 * centre and draws a brighter character the more light there is, over a smooth wash of the same light so the glow melts
 * into the page, and refreshes on its own clock like a ticker board. On load the glow sweeps in from the left as the chart
 * plots while the characters scramble into place. With it: the live price tagged at the line's leading edge, a volume
 * histogram on the baseline whose bars surge under the cursor in the move's colour, a ticker tape under the nav, a
 * column of $ on click, and a flash along the line on every market tick
 */
export const FRAGMENT = `#version 300 es
precision highp float;

#define BURSTS ${BURST_SIZE}

uniform vec2 uRes;
uniform vec2 uCell;
uniform vec2 uOffset;
uniform float uCols;
uniform float uTime;
uniform float uTicker;

uniform sampler2D uSheet;
uniform vec2 uSheetGrid;
uniform float uLevels;
uniform float uDollar;
uniform vec3 uRamp[4];
uniform vec3 uPage;
uniform vec3 uUp;
uniform vec3 uDown;

uniform sampler2D uStrip;
uniform float uTapeLen;
uniform float uTapeY;
uniform float uTapeShift;
uniform float uTipLen;

uniform float uLevel;
uniform float uFloor;
uniform float uSwing;
uniform float uCandles;
uniform float uLine;
uniform vec4 uCopy;
uniform float uIntro;
uniform float uDensity;
uniform float uInk;
uniform float uGlow;
uniform float uGrain;
uniform float uFrame;

uniform vec2 uMouse;
uniform float uHover;
uniform float uSurge;
uniform vec4 uBursts[BURSTS];
uniform float uPlot;
uniform float uTick;

out vec4 outColor;

float rand(vec2 p) {
  p = fract(p * vec2(443.897, 441.423));
  p += dot(p, p.yx + 19.19);

  return fract(p.x * p.y);
}

float smoothNoise(float x) {
  float i = floor(x);
  float f = fract(x);

  return mix(rand(vec2(i, 3.1)), rand(vec2(i + 1.0, 3.1)), f * f * (3.0 - 2.0 * f));
}

vec3 tint(float t) {
  float x = clamp(t, 0.0, 1.0) * 3.0;

  return x < 1.0 ? mix(uRamp[0], uRamp[1], x) : x < 2.0 ? mix(uRamp[1], uRamp[2], x - 1.0) : mix(uRamp[2], uRamp[3], x - 2.0);
}

// The price at x (hero units across, centred): a few slow swings plus a little noise, scrolling right to left
float price(float x) {
  float s = x * 1.55 + uTime * 0.32;

  return (uLevel - 0.5) + uSwing * (0.55 * sin(s * 1.3) + 0.3 * sin(s * 2.7 + 1.9) + 0.15 * sin(s * 5.9 + 0.6))
    + 0.05 * (smoothNoise(s * 3.2) - 0.5);
}

// How much light reaches p from the price line: a thin core with a faint edge, no wide band around it
float lightAt(vec2 p) {
  float d = p.y - price(p.x);

  return exp(-pow(d / 0.011, 2.0)) * 0.6 + exp(-abs(d) / 0.018) * 0.14;
}

/**
 * The glow at p (hero units, y up, centred): a bright core on the price line, a soft gradient rising off it, the area
 * under it flowing down around the dashboard and fading toward the bottom of the hero, brighter where the price peaks,
 * drifting a little,
 * with gentle dips behind the copy and the ticker tape, swept in from the left as the chart plots
 */
float fieldAt(vec2 q, float span) {
  float d = q.y - price(q.x);
  float core = exp(-pow(d / 0.018, 2.0)) * uLine;
  float rise = d > 0.0 ? exp(-d / 0.19) * 0.7 * uLine : 0.0;

  // Without the line, the field under it fades in gently instead of starting on a bright edge
  float area = d < 0.0 ? exp(d / 0.5) * 0.75 * mix(smoothstep(0.0, -0.14, d), 1.0, uLine) : 0.0;
  float f = max(core, max(rise, area));

  f *= 0.72 + 0.4 * smoothstep(-0.04, 0.04, price(q.x) - (uLevel - 0.5));
  f *= 0.88 + 0.12 * sin(q.x * 4.3 + uTime * 0.45) * sin(q.y * 5.7 - uTime * 0.3);
  f *= pow(smoothstep(-0.6, -0.05, q.y), 0.7);

  vec2 copy = (q - uCopy.xy) / max(uCopy.zw, vec2(0.001));
  float tape = 0.5 - uTapeY / uRes.y;

  f *= 1.0 - 0.28 * exp(-dot(copy, copy));
  f *= 1.0 - 0.6 * exp(-pow((q.y - tape) / 0.03, 2.0));

  float across = (q.x + span) / (2.0 * span);

  return f * smoothstep(uPlot * 1.15, uPlot * 1.15 - 0.12, across);
}

// The glyph and colour class stored in the text strip at character i of a row
vec2 stripAt(float i, float row) {
  vec4 texel = texelFetch(uStrip, ivec2(int(i), int(row)), 0);

  return floor(texel.rg * 255.0 + 0.5);
}

vec3 classInk(float kind) {
  return kind > 3.5 ? uDown : kind > 2.5 ? uUp : kind > 1.5 ? vec3(0.78, 0.7, 0.95) : kind > 0.5 ? vec3(0.97, 0.94, 1.0) : vec3(0.42, 0.32, 0.62);
}

// The row of cells that holds the main line's height at x
float lineRow(float x) {
  return floor(((price(x) + 0.5) * uRes.y - uOffset.y) / uCell.y);
}

void main() {
  vec2 px = gl_FragCoord.xy;
  float aspect = uRes.x / uRes.y;
  float span = 0.5 * aspect;

  vec2 grid = (px - uOffset) / uCell;
  vec2 cell = floor(grid);
  vec2 inCell = grid - cell;
  vec2 p = (((cell + 0.5) * uCell + uOffset) / uRes - 0.5) * vec2(aspect, 1.0);
  float colW = uCell.x / uRes.y;

  // The volume histogram: bars stand on the baseline under the line, every few columns sharing one, its height wandering
  // with the market and tinted green or red by the move above it. Under the cursor they surge taller and brighter, as if
  // the pointer were trading, and can climb through the line
  float column = floor(cell.x / 3.0);
  float barLeft = p.x - mod(cell.x, 3.0) * colW;
  float surge = uHover * exp(-pow((barLeft + colW * 1.5 - uMouse.x) / 0.14, 2.0));
  float filled = step(0.3, rand(vec2(column, 8.0)));
  float baseBar = uCandles * uLine * (0.3 + 0.7 * smoothNoise(column * 0.9 + uTime * 0.6)) * filled;
  float barHeight = baseBar + surge * uCandles * uSurge * (0.55 + 0.45 * smoothNoise(column * 1.7 + uTime * 1.3)) * filled;
  float rise = p.y - uFloor;
  float move = price(barLeft + colW * 3.0) - price(barLeft);
  float d = p.y - price(p.x);
  float gap = step(0.5, mod(cell.x, 3.0)) * step(mod(cell.x, 3.0), 1.5) + step(mod(cell.x, 3.0), 0.5);
  float bar = (rise > 0.0 && rise < barHeight) ? gap : 0.0;

  float field = fieldAt(p, span);
  float primary = lightAt(p) * (rise > -0.005 ? 0.35 : 0.1);

  // On load the chart plots itself from left to right, its leading edge burning brightest
  float across = (p.x + span) / (2.0 * span);
  float plotted = smoothstep(uPlot * 1.15, uPlot * 1.15 - 0.05, across);
  float tip = exp(-pow((across - uPlot * 1.15) / 0.02, 2.0)) * step(uPlot, 0.99) * step(0.001, uPlot) * exp(-abs(d) / 0.05);

  // A market tick flashes along the line from right to left, like a new print arriving
  float flash = 0.0;

  if (uTick >= 0.0) {
    float head = 1.2 - uTick * 1.7;

    flash = exp(-pow((across - head) / 0.06, 2.0)) * exp(-uTick * 0.8) * exp(-abs(d) / 0.05);
  }

  float b = field + (primary * plotted + tip * 1.2 + flash) * uLine;

  // Each cell refreshes its character on its own clock, like a ticker board
  float seed = rand(cell + 2.7);
  float refresh = floor(uTicker * (1.2 + seed * 3.5) * (1.0 + (1.0 - uIntro) * 6.0) + seed * 13.0);
  float jitter = (rand(cell + refresh * 0.731) - 0.5) * 0.14;
  float level = clamp(pow(clamp(b, 0.0, 1.0), 0.8) + jitter, 0.0, 1.0);
  float index = floor(level * (uLevels - 1.0) + 0.5);
  vec3 ink = tint(b * 0.95);

  // A bar is a solid column of the strongest characters: lilac at rest, green or red with the move where the cursor
  // surges it
  float solid = 0.0;

  if (bar > 0.5 && plotted > 0.5 && uIntro > 0.6) {
    solid = 1.0;
    index = uLevels - 1.0 - floor(rand(cell + refresh * 0.37) * 2.0);
    ink = mix(vec3(0.86, 0.78, 1.0), move > 0.0 ? uUp : uDown, smoothstep(0.08, 0.45, surge));
    b = max(b, 0.75 + surge * 0.25);
  }

  // Cells that write text instead of reading light: the ticker tape and the tip tag
  float text = 0.0;
  float rowFromTop = floor((uRes.y - uOffset.y) / uCell.y) - 1.0 - cell.y;
  float tapeRow = floor(uTapeY / uCell.y);

  if (uTapeLen > 0.0 && rowFromTop == tapeRow) {
    vec2 entry = stripAt(mod(cell.x + floor(uTapeShift), uTapeLen), ${ROW.tape}.0);
    float edge = smoothstep(0.0, 6.0, cell.x) * smoothstep(uCols, uCols - 6.0, cell.x);

    if (entry.x > 0.5) {
      index = entry.x;
      ink = classInk(entry.y);
      text = edge * (entry.y > 0.5 ? 0.85 : 0.6) * min(1.0, uPlot * 3.0);
    }
  }

  // The tip tag: the live price, written two rows above the line near its leading edge
  if (uTipLen > 0.0 && uLine > 0.5) {
    float start = uCols - uTipLen - max(2.0, floor(uCols * 0.04));
    float at = cell.x - start;

    if (at >= 0.0 && at < uTipLen && cell.y == lineRow(((start + uTipLen * 0.5 + 0.5) * uCell.x + uOffset.x) / uRes.y - span) + 2.0) {
      vec2 entry = stripAt(at, ${ROW.tip}.0);

      if (entry.x > 0.5) {
        index = entry.x;
        ink = classInk(entry.y);
        text = smoothstep(0.85, 1.0, uPlot);
      }
    }
  }

  // Trade bursts: a column of $ shooting upward from the click, fading as it rises
  for (int i = 0; i < BURSTS; i++) {
    vec4 burst = uBursts[i];

    if (burst.w <= 0.0) continue;

    float rise = p.y - burst.y;
    float reach = burst.z * 0.9;

    if (abs(p.x - burst.x) < colW * 1.5 && rise > 0.0 && rise < reach) {
      float fade = burst.w * (1.0 - rise / max(reach, 0.001) * 0.6);

      index = uDollar;
      ink = mix(ink, vec3(0.97, 0.72, 1.0), fade);
      b = max(b, fade);
      text = 0.0;
    }

    float ring = exp(-pow((length(p - burst.xy) - burst.z * 0.5) / 0.03, 2.0)) * burst.w;

    b = max(b, b + ring * 0.6);
  }

  float on = text > 0.0 ? text : step(rand(cell + 11.3), max(uDensity, solid * 0.95)) * smoothstep(0.04, 0.12, b) * (0.55 + 0.45 * seed);

  vec2 sheetUv = vec2((mod(index, uSheetGrid.x) + inCell.x) / uSheetGrid.x, (floor(index / uSheetGrid.x) + 1.0 - inCell.y) / uSheetGrid.y);
  // Explicit gradients: the sheet coordinate jumps at every cell edge, which would otherwise pick the blurriest mip there
  // and draw a grey seam between characters
  vec2 perPixel = 1.0 / (uCell * uSheetGrid);
  float glyph = textureGrad(uSheet, sheetUv, vec2(perPixel.x, 0.0), vec2(0.0, perPixel.y)).a * on * uInk;

  // The wash: the same gradient read per pixel under the characters, so the field blends smoothly into the page
  vec2 here = (px / uRes - 0.5) * vec2(aspect, 1.0);
  float soft = fieldAt(here, span);

  vec3 color = uPage + tint(soft) * smoothstep(0.0, 0.65, soft) * uGlow + (ink * 0.85 + 0.05) * glyph;

  color += (rand(px + uFrame * 3.17) - 0.5) * uGrain * (0.3 + soft);

  outColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`
