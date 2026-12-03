"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";

/**
 * One fixed, full-screen silk shader behind the whole page. Sections with a
 * transparent background let it show through; white sections cover it — so the
 * page alternates silk / white with a single WebGL context.
 *
 * Raw WebGL (no three.js), capped pixel budget, ~30 fps, paused when the tab is
 * hidden, and a single still frame for reduced-motion visitors. Without WebGL
 * the CSS gradient underneath is shown instead.
 */

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uC0;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;

vec2 hash(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(dot(hash(i), f), dot(hash(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
    mix(dot(hash(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)), dot(hash(i + vec2(1.0)), f - vec2(1.0)), u.x),
    u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.0; a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = uv;
  p.x *= uRes.x / uRes.y;
  float t = uTime * 0.04;

  vec2 q = vec2(fbm(p * 1.1 + t), fbm(p * 1.1 + vec2(5.2, 1.3) - t));
  float f = fbm(p * 1.4 + 2.2 * q + vec2(t * 0.7, -t * 0.5));

  float folds = sin((p.x * 1.3 + p.y * 1.9 + f * 3.2) * 3.14159);
  float fine = sin((p.x * 2.6 + p.y * 3.4 + f * 5.0 + q.x * 1.5) * 3.14159);
  float crest = 0.5 + 0.5 * folds;
  float sheen = pow(crest, 16.0) * 0.08 + pow(0.5 + 0.5 * fine, 24.0) * 0.04;

  vec3 col = mix(uC0, uC1, smoothstep(-0.3, 1.1, uv.y * 0.55 + f * 0.6));
  col = mix(col, uC2, pow(1.0 - crest, 1.6) * 0.42);
  col = mix(col, uC3, smoothstep(0.5, 0.95, f + 0.35) * 0.16);
  col = min(col + sheen * vec3(1.0, 0.96, 0.92), vec3(0.995));
  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.02;
  gl_FragColor = vec4(col, 1.0);
}
`;

const PALETTE = ["#fff4ee", "#f9d3d0", "#ebb4a6", "#ec9462"] as const;
const MAX_PIXELS = 1_600_000;
const FRAME_MS = 1000 / 30;

const toVec3 = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("shader compile failed");
  return s;
}

export default function SilkBackdrop() {
  const reduced = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;

    let program: WebGLProgram;
    try {
      program = gl.createProgram()!;
      gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(program);
      gl.useProgram(program);
    } catch {
      return;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "uRes");
    const uTime = gl.getUniformLocation(program, "uTime");
    PALETTE.forEach((c, i) => gl.uniform3fv(gl.getUniformLocation(program, `uC${i}`), toVec3(c)));

    const resize = () => {
      let scale = Math.min(window.devicePixelRatio || 1, 2);
      const area = cv.clientWidth * cv.clientHeight * scale * scale;
      if (area > MAX_PIXELS) scale *= Math.sqrt(MAX_PIXELS / area);
      cv.width = Math.max(1, Math.round(cv.clientWidth * scale));
      cv.height = Math.max(1, Math.round(cv.clientHeight * scale));
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(uRes, cv.width, cv.height);
    };
    const draw = (seconds: number) => {
      gl.uniform1f(uTime, seconds);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (reduced) draw(20);
    });
    ro.observe(cv);

    if (reduced) {
      draw(20);
      return () => ro.disconnect();
    }

    let raf = 0;
    let last = 0;
    const start = performance.now() - 20_000;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < FRAME_MS) return;
      last = now;
      draw((now - start) / 1000);
    };
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(loop);
    };
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [reduced]);

  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10"
      style={{ background: `linear-gradient(170deg, ${PALETTE[0]} 0%, ${PALETTE[1]} 60%, ${PALETTE[2]} 100%)` }}
      aria-hidden
    >
      <canvas ref={canvas} className="block h-full w-full" />
    </div>
  );
}
