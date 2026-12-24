// One shader for every object. A grain knows its place in the picture (0 to 1) and works out the
// rest from the object's progress: forming, leaving, floating at rest, drifting from the cursor.
export const vertex = /* glsl */ `
attribute vec4 aColor; // a: 0 fine, 0.5 base, 1 loose
attribute vec4 aRandom;
uniform vec2 uStage;   // px
uniform vec4 uBox;     // px: left, top, width, height
uniform float uU, uDpr, uTime, uFine, uBase, uKeep;
uniform float uForm, uLeave, uFirst, uUp, uFoot, uBand, uSparkle, uEnergy;
uniform vec3 uHaze;
uniform vec2 uMouse;
uniform sampler2D uGrid;
varying vec3 vColor;
varying float vAlpha, vSoft, vPoint;

void main() {
  vec2 n = position.xy;
  vec4 r = aRandom;
  vec3 color = aColor.rgb;
  float loose = step(0.75, aColor.a);
  float base = step(0.25, aColor.a) - loose;
  float down = mix(n.y, 1.0 - n.y, uUp);
  vec2 p = uBox.xy + n * uBox.zw;

  // At rest: every grain circles its place, the loose ones further.
  float turn = uTime * (0.5 + r.x) + r.z * 6.283;
  p += vec2(cos(turn), sin(turn * 1.13)) * mix(0.45, 1.0 + 5.0 * r.y, loose) * uU;

  // Forming.
  float key = 0.78 * down + 0.72 * (n.x - uFoot) * (n.x - uFoot) + (r.x - 0.5) * 0.2 + 0.04 * sin(n.x * 14.0 + n.y * 9.0);
  float age = clamp((uForm * 1.46 - key) / 0.34, 0.0, 1.0);
  float away = (1.0 - age) * (1.0 - age);
  float direction = r.z * 6.283;
  p += away * vec2(cos(direction), sin(direction)) * (18.0 + 70.0 * r.y) * uU;
  p.y += away * (r.w - 0.5) * 92.0 * uU;
  p.x += away * 0.35 * (uBox.x + uFoot * uBox.z - p.x);
  float haze = (1.0 - uFirst) * (1.0 - smoothstep(0.35, 1.0, age));
  color *= mix(1.0, mix(0.42, 1.0, age), uFirst);

  // Leaving: the sides and the tip go first, all of it through the top.
  float order = 1.0 - (2.2 * (n.x - 0.5) * (n.x - 0.5) + 0.45 * n.y) + (r.y - 0.5) * 0.36 + 0.04 * sin(n.y * 12.0);
  float t = clamp((uLeave - clamp((order + 0.2) / 1.4, 0.0, 1.0) * 0.5) / 0.5, 0.0, 1.0);
  float pull = t * t * t;
  p.x = mix(p.x, uBox.x + uBox.z * 0.5, pull * 0.62);
  p.y = mix(p.y, -40.0 * uU, pull);
  p += sin(t * 3.1416) * vec2((r.z - 0.5) * 44.0, (r.w - 0.5) * 30.0) * uU;
  haze = max(haze, (1.0 - uFirst) * smoothstep(0.0, 0.16, uLeave - n.y * 0.2 - r.x * 0.06));

  // The cursor's push, looser for some grains than others and bent a little sideways.
  vec2 push = texture2D(uGrid, p / uStage).xy * uU * mix(0.3, 1.6, r.x);
  float bend = (r.y - 0.5) * 0.9;
  p += mat2(cos(bend), sin(bend), -sin(bend), cos(bend)) * push;
  float near = smoothstep(105.0 * uU, 0.0, distance(p, uMouse)) * uEnergy;
  color = color * (1.0 + 0.55 * near) + 0.14 * near;

  // Light: flicker, a few sparkles, and the hero's passing band.
  float sparkle = step(0.985, r.w) * uSparkle * pow(0.5 + 0.5 * sin(uTime * (1.0 + 2.0 * r.y) + r.x * 40.0), 6.0);
  color *= 1.0 + 0.13 * sin(uTime * (0.8 + 2.4 * r.y) + r.w * 40.0);
  color = mix(color, vec3(1.0), sparkle * 0.85);
  float band = exp(-pow((n.y - uBand) / 0.045, 2.0));
  color = color * (1.0 + 0.5 * band) + band * vec3(0.3, 0.2, 0.14) * mix(1.0, 0.45, base);

  vColor = mix(color, uHaze, haze);
  vSoft = haze;
  // In haze a quarter of the grains, larger and stronger, does the work of all: far less to paint.
  float shown = mix(1.0, step(r.w, 0.26), step(0.6, haze));
  vAlpha = mix(0.96, 0.2, haze) * step(0.001, age) * step(0.0001, uForm) * (1.0 - smoothstep(0.82, 1.0, t)) * shown * step(fract(r.w * 7.31 + r.y), uKeep);
  float size = mix(mix(uFine, uBase, base), 8.5, haze) * mix(0.78, 1.3, r.y) * uU * uDpr;
  gl_PointSize = max(size, 1.0);
  vPoint = gl_PointSize;
  gl_Position = vAlpha < 0.004 ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(p.x / uStage.x * 2.0 - 1.0, 1.0 - p.y / uStage.y * 2.0, 0.0, 1.0);
}`;

export const fragment = /* glsl */ `
precision highp float;
varying vec3 vColor;
varying float vAlpha, vSoft, vPoint;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float hard = vPoint < 2.0 ? 1.0 : 1.0 - smoothstep(1.0 - 2.0 / vPoint, 1.0, d);
  float soft = (1.0 - d * d) * step(d, 1.0);
  float a = vAlpha * mix(hard, soft, vSoft);
  gl_FragColor = vec4(min(vColor, 1.0) * a, a);
}`;

/** The typewriter's ribbon: a thin line of grains from the top edge down to the paper. */
export const threadVertex = /* glsl */ `
attribute vec4 aRandom;
uniform vec2 uStage, uFrom, uTo;
uniform float uHead, uTail, uU, uDpr;
varying vec3 vColor;
varying float vAlpha, vSoft, vPoint;
void main() {
  float t = position.x;
  vec2 a = uFrom;
  vec2 b = vec2(uFrom.x, mix(uFrom.y, uTo.y, 0.75));
  vec2 c = vec2(uTo.x, mix(uFrom.y, uTo.y, 0.25));
  float s = 1.0 - t;
  vec2 p = s * s * s * a + 3.0 * s * s * t * b + 3.0 * s * t * t * c + t * t * t * uTo;
  p += (aRandom.xy - 0.5) * 2.4 * uU;
  vColor = vec3(1.0, 0.31, 0.12);
  vSoft = 0.0;
  vAlpha = 0.96 * step(t, uHead) * step(uTail, t);
  gl_PointSize = vPoint = max(1.7 * uU * uDpr, 1.0);
  gl_Position = vAlpha < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(p.x / uStage.x * 2.0 - 1.0, 1.0 - p.y / uStage.y * 2.0, 0.0, 1.0);
}`;
