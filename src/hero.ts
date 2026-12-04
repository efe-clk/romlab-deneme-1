/**
 * romlab.dev — ana sayfadaki canlı arka plan (WebGL2).
 * Akışkan bir "devre kartı" ızgarası çizer, fareyi izler, ekranda değilken
 * durur, "hareketi azalt" ayarına uyar. WebGL ya da JS yoksa CSS yedeği görünür.
 *
 * Derleme: `npm run build` → themes/rom/assets/js/hero.js
 */

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse;
uniform vec3 uAccent; uniform vec3 uAccent2; uniform vec3 uBg; uniform float uDark;
out vec4 o;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y);
}
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p=p*2.03+17.; a*=.5; } return v; }

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - .5*uRes) / uRes.y;
  float t = uTime * .06;
  vec2 q = vec2(fbm(p*1.6 + t), fbm(p*1.6 - t + 4.2));
  vec2 m = (uMouse - .5) * vec2(uRes.x/uRes.y, 1.);
  float md = exp(-3.5 * length(p - m));
  float f = fbm(p*1.8 + 2.2*q + vec2(t*2., -t) + md*.6);

  vec3 col = mix(uBg, uAccent, smoothstep(.35, .95, f) * .55);
  col = mix(col, uAccent2, smoothstep(.55, 1.05, q.y) * .25);

  vec2 gc = fract(gl_FragCoord.xy / 22.) - .5;
  float dotMask = smoothstep(.12, .05, length(gc));
  float glow = smoothstep(.45, .9, f) + md*.8;
  col = mix(col, uAccent, dotMask * clamp(glow, 0., 1.) * (uDark > .5 ? .9 : .6));
  col += dotMask * .035 * (uDark > .5 ? 1. : -1.);

  float vig = smoothstep(1.25, .25, length((uv - vec2(.6, .55)) * vec2(1.2, 1.6)));
  o = vec4(mix(uBg, col, vig), 1.);
}`;

const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });

/** CSS değişkenindeki rengi (oklch, light-dark…) sRGB'ye çevirir. */
function cssColor(el: Element, name: string): [number, number, number] {
  const tmp = document.createElement("span");
  tmp.style.color = `var(${name})`;
  el.appendChild(tmp);
  const value = getComputedStyle(tmp).color;
  tmp.remove();
  if (!probe) return [0, 0, 0];
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = value;
  probe.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0] = probe.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}

function isDark(): boolean {
  const forced = document.documentElement.dataset.theme;
  if (forced) return forced === "dark";
  if (document.querySelector<HTMLInputElement>("#t-dark")?.checked) return true;
  if (document.querySelector<HTMLInputElement>("#t-light")?.checked) return false;
  return matchMedia("(prefers-color-scheme: dark)").matches;
}

class HeroCanvas extends HTMLElement {
  #stop: (() => void) | null = null;

  connectedCallback(): void {
    const canvas = this.querySelector("canvas");
    const gl = canvas?.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!canvas || !gl) return; // CSS yedeği kalır

    const shader = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
      return s;
    };
    const prog = gl.createProgram()!;
    try {
      gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
    } catch (e) {
      console.warn(e);
      return;
    }
    gl.linkProgram(prog);
    gl.useProgram(prog);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = u("uRes"), uTime = u("uTime"), uMouse = u("uMouse");

    const setColors = () => {
      gl.uniform3fv(u("uAccent"), cssColor(this, "--accent"));
      gl.uniform3fv(u("uAccent2"), cssColor(this, "--accent-2"));
      gl.uniform3fv(u("uBg"), cssColor(this, "--bg"));
      gl.uniform1f(u("uDark"), isDark() ? 1 : 0);
    };
    setColors();

    const scale = Math.min(devicePixelRatio, 1.5) * 0.75;
    const resize = () => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
    };
    const ro = new ResizeObserver(() => { resize(); draw(performance.now()); });
    ro.observe(canvas);
    resize();

    const target = { x: 0.7, y: 0.6 };
    const mouse = { ...target };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      target.x = (e.clientX - r.left) / r.width;
      target.y = 1 - (e.clientY - r.top) / r.height;
    };
    addEventListener("pointermove", onMove, { passive: true });

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now() - 20_000;
    let raf = 0;
    let visible = true;
    const draw = (now: number) => {
      mouse.x += (target.x - mouse.x) * 0.04;
      mouse.y += (target.y - mouse.y) * 0.04;
      gl.uniform1f(uTime, (now - t0) / 1000);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (now: number) => {
      draw(now);
      if (!reduced && visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const play = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); };

    const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; if (visible) play(); });
    io.observe(this);
    const onVisibility = () => { if (!document.hidden) play(); };
    document.addEventListener("visibilitychange", onVisibility);
    // Tema değişince renkleri yeniden oku (bir kare sonra, CSS uygulandıktan sonra)
    const onTheme = () => requestAnimationFrame(() => { setColors(); play(); });
    document.addEventListener("rom:theme", onTheme);
    document.querySelectorAll('input[name="theme"]').forEach((i) => i.addEventListener("change", onTheme));
    const mq = matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", onTheme);

    play();
    requestAnimationFrame(() => this.setAttribute("data-ready", ""));

    this.#stop = () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("rom:theme", onTheme);
      mq.removeEventListener("change", onTheme);
    };
  }

  disconnectedCallback(): void {
    this.#stop?.();
    this.#stop = null;
  }
}

if (!customElements.get("hero-canvas")) customElements.define("hero-canvas", HeroCanvas);

export {};
