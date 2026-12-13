// ============================================================================
// src/render/shaders.ts
// GLSL ES 3.00 instanced quad shaders for WebGL2Renderer.
// World-space key light, warm grade, and edge glow sit on top of the atlas
// so every sprite, floor tile, and particle shares one lighting model.
// ============================================================================

export const SPRITE_VERT_SHADER = `#version 300 es
precision highp float;

layout(location = 0) in vec2 aCorner;

layout(location = 1) in vec4 aPosSize;
layout(location = 2) in vec4 aUvRect;
layout(location = 3) in vec4 aColor;
layout(location = 4) in vec4 aExtra;

uniform vec2 uCamPos;
uniform vec2 uViewHalfWorld;

out vec2 vUv;
out vec4 vUvRect;
out vec4 vColor;
out vec2 vWorld;
out float vHitFlash;
out float vOutlineMode;

void main() {
  float flipCode = aExtra.w;
  float fx = (flipCode == 1.0 || flipCode == 3.0) ? -1.0 : 1.0;
  float fy = (flipCode == 2.0 || flipCode == 3.0) ? -1.0 : 1.0;

  vec2 local = vec2(aCorner.x * aPosSize.z * fx, aCorner.y * aPosSize.w * fy);
  float c = cos(aExtra.x);
  float s = sin(aExtra.x);
  vec2 rotated = vec2(
    local.x * c - local.y * s,
    local.x * s + local.y * c
  );

  vec2 worldPos = aPosSize.xy + rotated;
  vec2 rel = worldPos - uCamPos;
  vec2 ndc = vec2(rel.x / uViewHalfWorld.x, -rel.y / uViewHalfWorld.y);

  gl_Position = vec4(ndc, 0.0, 1.0);

  vec2 uvFrac = aCorner + vec2(0.5);
  vUv = mix(aUvRect.xy, aUvRect.zw, uvFrac);
  vUvRect = aUvRect;
  vColor = aColor;
  vWorld = worldPos;
  vHitFlash = aExtra.y;
  vOutlineMode = aExtra.z;
}
`;

export const SPRITE_FRAG_SHADER = `#version 300 es
precision highp float;

uniform sampler2D uAtlas;
uniform vec2 uTexelSize;
uniform vec2 uLightPos;
uniform float uTime;

in vec2 vUv;
in vec4 vUvRect;
in vec4 vColor;
in vec2 vWorld;
in float vHitFlash;
in float vOutlineMode;

out vec4 outColor;

vec3 getOutlineColor(float mode) {
  if (mode < 1.5) return vec3(0.42, 0.86, 1.0);
  if (mode < 2.5) return vec3(0.78, 0.48, 1.0);
  if (mode < 3.5) return vec3(1.0, 0.32, 0.42);
  return vec3(1.0, 0.82, 0.38);
}

void main() {
  vec4 tex = texture(uAtlas, vUv);
  vec4 col = tex * vColor;

  if (vOutlineMode > 0.5 && col.a < 0.25) {
    vec2 stepUv = uTexelSize * 2.4;
    vec2 uvMin = vUvRect.xy + uTexelSize * 0.5;
    vec2 uvMax = vUvRect.zw - uTexelSize * 0.5;

    float nA = texture(uAtlas, clamp(vUv + vec2(stepUv.x, 0.0), uvMin, uvMax)).a;
    nA = max(nA, texture(uAtlas, clamp(vUv - vec2(stepUv.x, 0.0), uvMin, uvMax)).a);
    nA = max(nA, texture(uAtlas, clamp(vUv + vec2(0.0, stepUv.y), uvMin, uvMax)).a);
    nA = max(nA, texture(uAtlas, clamp(vUv - vec2(0.0, stepUv.y), uvMin, uvMax)).a);

    if (nA > 0.35) {
      vec3 outline = getOutlineColor(vOutlineMode);
      outColor = vec4(outline, vColor.a * 0.95);
      return;
    }
  }

  if (col.a < 0.01) {
    discard;
  }

  float dist = distance(vWorld, uLightPos);
  float key = exp(-dist * dist / (540.0 * 540.0));
  float fill = 0.78 + 0.38 * key;
  float pulse = 0.5 + 0.5 * sin(uTime * 1.7 + vWorld.x * 0.015 + vWorld.y * 0.02);

  vec3 graded = col.rgb;
  graded = mix(graded, graded * vec3(1.08, 0.94, 0.82) + vec3(0.04, 0.015, 0.0), 0.4);
  graded *= fill;
  graded += vec3(1.0, 0.48, 0.16) * key * 0.1;

  float edge = smoothstep(0.15, 0.7, tex.a) * (1.0 - smoothstep(0.7, 0.98, tex.a));
  graded += vec3(0.25, 0.85, 0.78) * edge * (0.22 + 0.1 * pulse) * vColor.a;

  float rune = smoothstep(0.72, 1.0, max(graded.r, max(graded.g, graded.b)));
  graded += vec3(1.0, 0.62, 0.28) * rune * pulse * 0.07;

  if (vHitFlash > 0.01) {
    graded = mix(graded, vec3(1.0, 0.93, 0.72), clamp(vHitFlash, 0.0, 1.0));
  }

  outColor = vec4(graded, col.a);
}
`;
