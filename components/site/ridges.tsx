"use client"

import { useEffect, useRef } from "react"

const VERT = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`

// Hill country at dawn, seen side on: seven forested ridges stepping back into haze, fog lying in
// the valleys between them and drifting, and the sun clearing the far ridge as the page settles.
// Night in dark mode: the same ridges as silhouettes under a few stars and a pre-dawn glow.
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes,uFade;
uniform float uT,uSeed,uDark;
uniform vec3 uPaper;
out vec4 o;
// Integer hashes (pcg): exact on every GPU, where float sin/fract hashes tear under fast-math.
uint pcg(uint v){uint s=v*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return (w>>22u)^w;}
float h1(float x){return float(pcg(uint(int(x)))>>8)/16777216.;}
float h2(vec2 p){uvec2 v=uvec2(ivec2(p));return float(pcg(v.x+pcg(v.y))>>8)/16777216.;}
float n1(float x){float i=floor(x),f=fract(x);return mix(h1(i),h1(i+1.),f*f*(3.-2.*f));}
float n2(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+vec2(1,0)),u.x),mix(h2(i+vec2(0,1)),h2(i+1.),u.x),u.y);}
float f2(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+vec2(17.1,3.7);a*=.5;}return s/.9375;}
// A ridge line: rounded hills with sharper crests, like the hill country's forested spurs.
float ridge(float x){
  float s=0.,a=.5,w=0.;
  for(int i=0;i<5;i++){float n=n1(x);s+=a*mix(n,1.-abs(2.*n-1.),.45);w+=a;x=x*2.07+11.3;a*=.48;}
  return s/w;
}
const int LAYERS=7;
void main(){
  float H=uRes.y;
  float alpha=smoothstep(0.,uFade.x+1.,H-gl_FragCoord.y)*smoothstep(0.,uFade.y+1.,gl_FragCoord.y);
  if(alpha<.002){o=vec4(0);return;} // faded out: nothing to draw
  vec2 uv=vec2(gl_FragCoord.x,gl_FragCoord.y)/H; // y up, 1 = canvas height
  float aspect=uRes.x/H,px=1./H,dk=uDark;
  float rise=smoothstep(0.,45.,uT); // the sun clears the far ridge over the first minute

  // Palettes: dawn haze on paper, or night.
  vec3 zen=uPaper;
  vec3 hor=mix(vec3(.99,.84,.70),vec3(.16,.17,.26),dk);
  vec3 sunC=mix(vec3(1.,.83,.58),vec3(.55,.35,.28),dk);
  vec3 hazeC=mix(mix(hor,zen,.35),vec3(.13,.15,.21),dk);
  vec3 forestS=mix(vec3(.18,.25,.24),vec3(.035,.05,.06),dk);
  vec3 forestL=mix(vec3(.38,.44,.30),vec3(.06,.08,.085),dk);
  vec3 fogC=mix(vec3(.98,.95,.90),vec3(.22,.24,.30),dk);

  float horizon=.52;
  vec2 sun=vec2(aspect*.52,horizon-.04+mix(-.06,.12,rise)*(1.-dk));
  float sd=length((uv-sun)*vec2(1.,1.));

  // Sky: paper at the top, warm toward the horizon, glowing around the sun.
  float sy=clamp((uv.y-horizon+.1)/(1.1-horizon),0.,1.);
  vec3 col=mix(hor,zen,pow(sy,.6));
  col+=sunC*(exp(-sd*7.)*.45+exp(-sd*2.2)*.18)*(.55+.45*rise);
  col=mix(col,vec3(1.,.79,.52)+.12*smoothstep(.026,0.,sd),(1.-smoothstep(.02,.03,sd))*(1.-dk)); // the disc, hotter at the core
  if(dk>.5){ // a few stars, fading toward the horizon
    vec2 g=floor(gl_FragCoord.xy/6.),q=fract(gl_FragCoord.xy/6.)-.5;float s=h2(g+uSeed*91.);
    vec2 off=vec2(h2(g+7.),h2(g+13.))-.5; // a round point somewhere in its cell, not a square block
    float star=step(.993,s)*smoothstep(.16,.0,length(q-off*.6));
    col+=vec3(.85)*star*smoothstep(horizon,1.,uv.y)*(.6+.4*sin(uT*1.3+s*80.));
  }

  // Near to far, front to back: each ridge or fog bank adds what still shows through (T), and the
  // loop stops once a ridge hides everything behind it. Same picture as painting far to near, but
  // most pixels evaluate one or two ridges instead of seven.
  float drift=uT*.004;
  vec3 acc=vec3(0);
  float T=1.;
  for(int i=LAYERS-1;i>=0;i--){
    float z=float(i)/float(LAYERS-1); // 0 far, 1 near
    float base=horizon-.06-.40*z, amp=.07+.16*z;
    // Valley fog pooled at this ridge's foot, in front of it, drifting slowly sideways.
    float fy=uv.y-(base-.015);
    float env=exp(-max(fy,0.)*(26.-10.*z))*smoothstep(-.06,0.,fy)*(.65-.25*z);
    if(env>.003){ // the wisp noise only where fog can show
      float wisp=f2(vec2(uv.x*(3.+2.*z)-uT*.006*(1.+z)+float(i)*5.,uv.y*14.-uT*.01));
      float a=env*smoothstep(.25,.75,wisp);
      acc+=T*a*mix(fogC,sunC,.2*rise*(1.-dk));
      T*=1.-a;
    }
    if(uv.y>base+amp+.01) continue; // above this ridge's highest possible crest
    float x=uv.x*(1.6-.6*z)+uSeed*3.1+float(i)*7.3+drift*(.3+z);
    float r=ridge(x*1.4);
    float top=base+amp*r;
    top+=.0035*(n1(x*260.)-.5)*z*z+.006*(n1(x*70.)-.5)*z; // tree crowns break the near skylines
    float cov=smoothstep(-px,px,top-uv.y);
    if(cov<=0.) continue;
    // The skyline slope lights the crest; lower down, spurs and gullies take over and the face
    // settles into shade, so the light doesn't streak straight down the hillside.
    float d=max(top-uv.y,0.);
    float e=.02,sl=(ridge((x+e)*1.4)-r)/e*amp*1.4/(1.6-.6*z);
    float crest=clamp(.5+sl*clamp((sun.x-uv.x)*3.,-1.,1.)*1.6,0.,1.); // no hard flip under the sun
    float spur=f2(vec2(x*5.,d*(6.+10.*z)+float(i)*3.));
    float face=mix(crest,spur*.8,smoothstep(0.,.05+.05*z,d))*(.4+.6*rise)*(1.-.45*smoothstep(0.,.18,d));
    vec3 c=mix(forestS,forestL,face);
    c*=.9+.2*f2(vec2(uv.x,uv.y*1.6)*(30.+70.*z)+float(i)*13.); // canopy texture
    c+=sunC*.35*exp(-d/(.004+.004*z))*face*(1.-dk)*rise; // rim light on the crest
    // Aerial perspective: distance and depth below the crest both fade into haze.
    float air=(1.-z)*.85+.15*smoothstep(0.,.25,d)*(1.-z);
    c=mix(c,mix(hazeC,sunC,.25*exp(-sd*2.5)*(1.-dk)),clamp(air,0.,.95));
    acc+=T*cov*c;
    T*=1.-cov;
    if(T<.004) break;
  }
  col=acc+T*col; // the sky behind it all
  col+=(h2(gl_FragCoord.xy+uSeed)-.5)*.012; // grain: no banding in the long gradients

  o=vec4(col*alpha,alpha);
}`

type Props = {
  /** Different seed, different ridges. */
  seed: number
  /** Token the canvas paints as sky at the top: it must match the surface behind it. */
  paper: "background" | "surface"
  /** Fade-out at the top and bottom edge, in CSS px. */
  fade: [number, number]
  className?: string
}

const FPS = 15 // fog and sun move under 1px a frame at this rate, so more frames buy nothing
const MAX_PIXELS = 1.2e6
const STILL_T = 60 // reduced motion: one frame, sun already up

// Dawn over the hill country on a WebGL2 canvas. Decorative: without WebGL2 the canvas stays
// transparent and the surface behind it shows; with reduced motion it draws one still frame.
export function Ridges({ seed, paper, fade, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [fadeTop, fadeBottom] = fade

  useEffect(() => {
    const cv = ref.current!
    const root = document.documentElement
    const still = matchMedia("(prefers-reduced-motion: reduce)")
    let t = 0
    let dpr = 1
    let frame = 0
    let last = 0
    let shown = true
    let draw: (() => void) | null = null
    let free = () => {}
    const ink = { paper: [0, 0, 0], dark: 0 }

    // Resolve the theme token to RGB through a hidden probe, so the canvas follows the CSS.
    const probe = document.createElement("i")
    probe.style.display = "none"
    cv.parentElement!.appendChild(probe)
    const theme = () => {
      probe.style.color = `hsl(var(--${paper}))`
      const m = getComputedStyle(probe).color.match(/[\d.]+/g) ?? ["0", "0", "0"]
      ink.paper = m.slice(0, 3).map((c) => Number(c) / 255)
      ink.dark = root.classList.contains("dark") ? 1 : 0
    }

    const init = () => {
      const gl = cv.getContext("webgl2", {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "low-power",
      })
      if (!gl) return null
      const shader = (type: number, src: string) => {
        const s = gl.createShader(type)!
        gl.shaderSource(s, src)
        gl.compileShader(s)
        return s
      }
      const vs = shader(gl.VERTEX_SHADER, VERT)
      const fs = shader(gl.FRAGMENT_SHADER, FRAG)
      const prog = gl.createProgram()!
      gl.attachShader(prog, vs)
      gl.attachShader(prog, fs)
      gl.linkProgram(prog)
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        if (!gl.isContextLost()) console.warn("Ridges shader:", gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(prog))
        return null
      }
      gl.useProgram(prog)
      const u = (n: string) => gl.getUniformLocation(prog, n)
      const [uRes, uFade, uT, uDark, uPaper] = ["uRes", "uFade", "uT", "uDark", "uPaper"].map(u)
      gl.uniform1f(u("uSeed"), seed)
      free = () => {
        gl.deleteProgram(prog)
        gl.deleteShader(vs)
        gl.deleteShader(fs)
      }
      return () => {
        if (!cv.width || !cv.height) return
        gl.viewport(0, 0, cv.width, cv.height)
        gl.uniform2f(uRes, cv.width, cv.height)
        gl.uniform2f(uFade, fadeTop * dpr, fadeBottom * dpr)
        gl.uniform1f(uT, still.matches ? STILL_T : t % 10000)
        gl.uniform1f(uDark, ink.dark)
        gl.uniform3fv(uPaper, ink.paper)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
        cv.dataset.ready = ""
      }
    }

    const size = () => {
      const { width, height } = cv.getBoundingClientRect()
      dpr = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(MAX_PIXELS / Math.max(width * height, 1)))
      cv.width = Math.round(width * dpr)
      cv.height = Math.round(height * dpr)
      draw?.()
    }
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      if (now - last < 1000 / FPS - 2) return
      t += Math.min(now - last, 100) / 1000 // a stalled tab doesn't jump the scene
      last = now
      draw?.()
    }
    const run = () => {
      cancelAnimationFrame(frame)
      frame = 0
      if (draw && shown && !document.hidden && !still.matches) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      } else draw?.()
    }
    const lost = (e: Event) => {
      e.preventDefault()
      cancelAnimationFrame(frame)
      draw = null
    }
    const restored = () => {
      draw = init()
      run()
    }

    // Shader compile waits for an idle moment, off the first paint and first input.
    const idle = "requestIdleCallback" in window
      ? (cb: () => void) => requestIdleCallback(cb, { timeout: 1500 })
      : (cb: () => void) => setTimeout(cb, 200)
    const cancelIdle = window.cancelIdleCallback ?? clearTimeout
    const handle = idle(() => {
      theme()
      draw = init()
      size()
      run()
    })

    const ro = new ResizeObserver(size)
    ro.observe(cv)
    const io = new IntersectionObserver(([e]) => {
      shown = e.isIntersecting
      run()
    })
    io.observe(cv)
    const mo = new MutationObserver(() => {
      theme()
      draw?.()
    })
    mo.observe(root, { attributes: true, attributeFilter: ["class"] })
    still.addEventListener("change", run)
    document.addEventListener("visibilitychange", run)
    cv.addEventListener("webglcontextlost", lost)
    cv.addEventListener("webglcontextrestored", restored)
    return () => {
      cancelIdle(handle as number)
      cancelAnimationFrame(frame)
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      still.removeEventListener("change", run)
      document.removeEventListener("visibilitychange", run)
      cv.removeEventListener("webglcontextlost", lost)
      cv.removeEventListener("webglcontextrestored", restored)
      probe.remove()
      free()
    }
  }, [seed, paper, fadeTop, fadeBottom])

  return <canvas ref={ref} aria-hidden="true" className={`scene-canvas ${className ?? ""}`} />
}
