export const CARD_VERTEX = /* glsl */ `
  uniform vec2 uGrid;
  uniform vec2 uCell;
  uniform vec2 uImage;
  uniform vec2 uGutter;

  attribute float aKind;
  attribute vec3 aOffset;
  attribute vec3 aRot;
  attribute vec2 aSize;
  attribute float aTile;
  attribute vec3 aLook;

  varying vec2 vLocal;
  varying vec2 vHalf;
  varying vec2 vUv;
  varying vec3 vLook;
  varying float vKind;
  varying float vSoft;

  mat3 rotation(vec3 r) {
    float cx = cos(r.x); float sx = sin(r.x);
    float cy = cos(r.y); float sy = sin(r.y);
    float cz = cos(r.z); float sz = sin(r.z);

    mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, cx, sx, 0.0, -sx, cx);
    mat3 ry = mat3(cy, 0.0, -sy, 0.0, 1.0, 0.0, sy, 0.0, cy);
    mat3 rz = mat3(cz, sz, 0.0, -sz, cz, 0.0, 0.0, 0.0, 1.0);

    return rz * ry * rx;
  }

  void main() {
    float lift = aLook.z;
    float soft = mix(0.05, 0.2, lift) * aSize.y;

    vec2 pad = aKind < 0.5 ? vec2(soft * 2.0 + 2.0) : vec2(2.0);
    vec2 local = position.xy * (aSize + pad * 2.0);
    vec3 p = vec3(local, 0.0);

    if (aKind < 0.5) {
      p.y -= mix(0.03, 0.14, lift) * aSize.y;
      p.z -= 1.0;
    }

    gl_Position = projectionMatrix * modelViewMatrix * vec4(rotation(aRot) * p + aOffset, 1.0);

    vLocal = local;
    vHalf = aSize * 0.5;
    vLook = aLook;
    vKind = aKind;
    vSoft = soft;

    float column = mod(aTile, uGrid.x);
    float row = floor(aTile / uGrid.x);
    vec2 t = clamp(local / aSize + 0.5, 0.0, 1.0);

    vUv = vec2(
      column * uCell.x + uGutter.x + t.x * uImage.x,
      1.0 - (row * uCell.y + uGutter.y + (1.0 - t.y) * uImage.y)
    );
  }
`

export const CARD_FRAGMENT = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform vec3 uBorder;
  uniform float uHairline;

  varying vec2 vLocal;
  varying vec2 vHalf;
  varying vec2 vUv;
  varying vec3 vLook;
  varying float vKind;
  varying float vSoft;

  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;

    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    float radius = min(12.0, vHalf.y * 0.11);
    float d = roundedBox(vLocal, vHalf, radius);

    if (vKind < 0.5) {
      float shadow = (1.0 - smoothstep(-vSoft * 0.6, vSoft, d)) * vLook.z * 0.3 * vLook.x;

      gl_FragColor = vec4(0.0, 0.0, 0.0, shadow);

      return;
    }

    float edge = max(fwidth(d), 0.0001);
    float mask = clamp(0.5 - d / edge, 0.0, 1.0) * vLook.x;
    vec3 photo = texture2D(uAtlas, vUv).rgb * vLook.y;

    float border = clamp(vHalf.y * 0.035, 1.0, 5.0);
    float paper = clamp(0.5 + (d + border) / edge, 0.0, 1.0);

    float hairline = (1.0 - smoothstep(0.0, edge * 1.5, -d)) * uHairline;
    vec3 color = mix(photo, uBorder, paper) - hairline;

    gl_FragColor = vec4(color * mask, mask);
  }
`

export const VEIL_VERTEX = /* glsl */ `
  uniform vec4 uQuad;

  void main() {
    gl_Position = vec4(mix(uQuad.xy, uQuad.zw, position.xy * 0.5 + 0.5), 0.0, 1.0);
  }
`

export const VEIL_FRAGMENT = /* glsl */ `
  uniform float uBufferHeight;
  uniform float uDpr;
  uniform vec4 uRect;
  uniform float uFeather;
  uniform vec3 uPaper;

  void main() {
    vec2 p = vec2(gl_FragCoord.x, uBufferHeight - gl_FragCoord.y) / uDpr;
    vec2 centre = (uRect.xy + uRect.zw) * 0.5;
    vec2 q = abs(p - centre) - (uRect.zw - uRect.xy) * 0.5;
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
    float alpha = 0.45 * (1.0 - smoothstep(0.0, uFeather, d));

    gl_FragColor = vec4(uPaper * alpha, alpha);
  }
`
export const VIDEO_VERTEX = /* glsl */ `
  uniform vec3 uOffset;
  uniform vec3 uRot;
  uniform vec2 uSize;

  varying vec2 vLocal;
  varying vec2 vHalf;
  varying vec2 vUv;

  mat3 rotation(vec3 r) {
    float cx = cos(r.x); float sx = sin(r.x);
    float cy = cos(r.y); float sy = sin(r.y);
    float cz = cos(r.z); float sz = sin(r.z);

    mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, cx, sx, 0.0, -sx, cx);
    mat3 ry = mat3(cy, 0.0, -sy, 0.0, 1.0, 0.0, sy, 0.0, cy);
    mat3 rz = mat3(cz, sz, 0.0, -sz, cz, 0.0, 0.0, 0.0, 1.0);

    return rz * ry * rx;
  }

  void main() {
    vec2 local = position.xy * (uSize + 4.0);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(rotation(uRot) * vec3(local, 0.5) + uOffset, 1.0);

    vLocal = local;
    vHalf = uSize * 0.5;
    vUv = clamp(local / uSize + 0.5, 0.0, 1.0);
  }
`

export const VIDEO_FRAGMENT = /* glsl */ `
  uniform sampler2D uVideo;
  uniform float uAlpha;
  uniform vec3 uBorder;
  uniform float uHairline;

  varying vec2 vLocal;
  varying vec2 vHalf;
  varying vec2 vUv;

  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;

    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    float radius = min(12.0, vHalf.y * 0.11);
    float d = roundedBox(vLocal, vHalf, radius);
    float edge = max(fwidth(d), 0.0001);
    float mask = clamp(0.5 - d / edge, 0.0, 1.0) * uAlpha;
    float border = clamp(vHalf.y * 0.035, 1.0, 5.0);
    float paper = clamp(0.5 + (d + border) / edge, 0.0, 1.0);
    float hairline = (1.0 - smoothstep(0.0, edge * 1.5, -d)) * uHairline;
    vec3 color = mix(texture2D(uVideo, vUv).rgb, uBorder, paper) - hairline;

    gl_FragColor = vec4(color * mask, mask);
  }
`
