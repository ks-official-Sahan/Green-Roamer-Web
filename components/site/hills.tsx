"use client"

import { useEffect, useRef } from "react"

const VERT = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`

// Hill country seen from above, engraved like a stamp: contour lines, shade hatched in lines whose
// weight follows the slope's darkness, mist pooling in the valleys, cloud shadow drifting across,
// and a walker's dotted route that the map scrolls past as they head north.
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes,uFade;
uniform float uDpr,uT,uSeed,uDark,uHead,uMotion,uAmp;
uniform vec3 uPaper,uInk,uRoute;
out vec4 o;
// Integer hash (pcg2d): exact, so neighbouring cells agree on shared corners. A float sin/fract hash
// drifts under GPU fast-math and tears the noise into flat shards.
float hash(vec2 p){uvec2 v=uvec2(ivec2(p))*1664525u+1013904223u;
  v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;
  return float(v.x>>8)/16777216.;}
float vn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
const mat2 R=mat2(.8,.6,-.6,.8);
float fbm(vec2 p,int n){float a=.5,s=0.,w=0.;for(int i=0;i<5;i++){if(i>=n)break;s+=a*vn(p);w+=a;p=R*p*2.03+17.1;a*=.5;}return s/w;}
float terrain(vec2 p){
  p*=.42; // broad hills: a few ridges per screen, not texture
  vec2 q=vec2(fbm(p*.5+uSeed,2),fbm(p*.5+uSeed+5.2,2));
  p+=1.4*(q-.5);
  float b=fbm(p*.55,4),r=1.-abs(2.*fbm(p*.8+3.1,2)-1.);
  return clamp(.7*b+.5*r*r*b,0.,1.);
}
float route(float y){return uAmp*(.66*sin(y*.45+uSeed)+.34*sin(y*1.13+2.*uSeed));}
float routeD(float y){return uAmp*(.297*cos(y*.45+uSeed)+.3842*cos(y*1.13+2.*uSeed));}
// Anti-aliased line at every integer of v, half-width w device px; k is v's change per device px.
float iso(float v,float k,float w){float d=abs(fract(v+.5)-.5)/max(k,1e-4);return 1.-smoothstep(w-.6,w+.6,d);}
void main(){
  float ppu=220.*uDpr,walk=uT*.02;
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  vec2 p=vec2((px.x-.5*uRes.x)/ppu,px.y/ppu-walk+uSeed*7.);
  // Slope by finite differences, one device px apart: screen derivatives are too coarse for hairlines.
  float e=1./ppu,h=terrain(p);
  vec2 g=vec2(terrain(p+vec2(e,0))-h,terrain(p+vec2(0,e))-h)/e;

  // Hillshade from the slope, light from the top left; shade becomes engraved hatching.
  vec3 n=normalize(vec3(-g*.35,1.)),L=normalize(vec3(-.6,-.5,.7));
  float dark=clamp((L.z-dot(n,L))*2.2,0.,1.);
  float hd=abs(fract(dot(px,vec2(.7071))/(4.*uDpr)+.5)-.5)*4.*uDpr;
  float hw=smoothstep(.35,1.,dark)*1.2*uDpr; // only real shade is engraved
  float hatch=hw>.05?1.-smoothstep(hw-.6,hw+.6,hd):0.;

  float v=h*16.,k=16.*length(g)*e,crowd=smoothstep(.25,.6,k);
  float a=max(iso(v,k,.5*uDpr)*.2*(1.-.7*crowd),iso(v/5.,k/5.,.8*uDpr)*.34)+hatch*.12;

  vec2 drift=vec2(uT*.012,uT*.004);
  float mist=smoothstep(.42,.2,h)*smoothstep(.25,.75,fbm(p*1.1+drift+uSeed,3));
  float cloud=smoothstep(.55,.8,fbm(p*.28+vec2(-uT*.018,uT*.01)+uSeed*3.,3));
  a*=1.-.85*mist;
  vec3 paper=uPaper+(hash(floor(gl_FragCoord.xy))-.5)*.012;
  paper=mix(paper,paper+vec3(.035),mist*.6);
  paper=uDark>.5?paper+.022*(1.-cloud):paper*(1.-.045*cloud);
  vec3 col=mix(paper,uInk,clamp(a,0.,1.));

  // The walk: dots behind the walker, fading with distance; ahead of them the map is unwalked.
  float yh=uHead*uRes.y/ppu-walk+uSeed*7.,behind=p.y-yh;
  float dw=abs(p.x-route(p.y))/sqrt(1.+pow(routeD(p.y),2.))*ppu;
  float s=fract(p.y*14.)-.5,dot1=1.-smoothstep(1.1*uDpr,2.1*uDpr,length(vec2(dw,s/14.*ppu)));
  float ra=behind>0.?dot1*.6*exp(-behind/2.5):0.;
  float hp=length(vec2(p.x-route(yh),behind))*ppu/uDpr;
  ra=max(ra,1.-smoothstep(3.5,4.5,hp));
  float ph=fract(uT/3.),rr=4.+18.*ph;
  ra=max(ra,uMotion*(1.-ph)*.5*(1.-smoothstep(.6,1.6,abs(hp-rr))));
  col=mix(col,uRoute,ra*(1.-.7*mist));

  float alpha=smoothstep(0.,uFade.x+1.,px.y)*smoothstep(0.,uFade.y+1.,uRes.y-px.y);
  o=vec4(col*alpha,alpha);
}`

type Props = {
  /** Different seed, different hills. */
  seed: number
  /** Token the canvas paints as paper: it must match the surface behind it. */
  paper: "background" | "surface"
  /** Fade-out at the top and bottom edge, in CSS px. */
  fade: [number, number]
  /** Walker's height on the canvas, 0 top to 1 bottom. */
  head?: number
  /** How far the route swings either side of centre, in map units (1 unit = 220 CSS px). */
  wander?: number
  className?: string
}

const FPS = 20 // the map moves ~4px a second: 20 frames is smooth and spares the GPU
const MAX_PIXELS = 1.2e6 // three terrain samples a pixel: cap the work on big screens

// Engraved hill country on a WebGL2 canvas. Purely decorative: without WebGL2 the canvas stays
// transparent and the surface behind it shows; with reduced motion it draws one still frame.
export function Hills({ seed, paper, fade, head = 0.4, wander = 1.2, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = ref.current!
    const root = document.documentElement
    const still = matchMedia("(prefers-reduced-motion: reduce)")
    let t = 30 + Math.random() * 300 // each visit starts somewhere else on the walk
    let dpr = 1
    let frame = 0
    let last = 0
    let shown = true
    let draw: (() => void) | null = null
    let free = () => {}
    const ink = { paper: [0, 0, 0], ink: [0, 0, 0], route: [0, 0, 0], dark: 0 }

    // Resolve the theme tokens to RGB through a hidden probe, so the canvas follows the CSS.
    const probe = document.createElement("i")
    probe.style.display = "none"
    cv.parentElement!.appendChild(probe)
    const rgb = (token: string) => {
      probe.style.color = `hsl(var(--${token}))`
      const m = getComputedStyle(probe).color.match(/[\d.]+/g) ?? ["0", "0", "0"]
      return m.slice(0, 3).map((c) => Number(c) / 255)
    }
    const theme = () => {
      ink.paper = rgb(paper)
      ink.ink = rgb("foreground")
      ink.route = rgb("primary")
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
        if (!gl.isContextLost()) console.warn("Hills shader:", gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(prog))
        return null
      }
      gl.useProgram(prog)
      const u = (n: string) => gl.getUniformLocation(prog, n)
      const [uRes, uFade, uDpr, uT, uDark, uHead, uMotion, uPaper, uInk, uRoute] = [
        "uRes", "uFade", "uDpr", "uT", "uDark", "uHead", "uMotion", "uPaper", "uInk", "uRoute",
      ].map(u)
      gl.uniform1f(u("uSeed"), seed)
      gl.uniform1f(u("uAmp"), wander)
      free = () => {
        gl.deleteProgram(prog)
        gl.deleteShader(vs)
        gl.deleteShader(fs)
      }
      return () => {
        if (!cv.width || !cv.height) return
        gl.viewport(0, 0, cv.width, cv.height)
        gl.uniform2f(uRes, cv.width, cv.height)
        gl.uniform2f(uFade, fade[0] * dpr, fade[1] * dpr)
        gl.uniform1f(uDpr, dpr)
        gl.uniform1f(uT, t % 10000)
        gl.uniform1f(uDark, ink.dark)
        gl.uniform1f(uHead, head)
        gl.uniform1f(uMotion, still.matches ? 0 : 1)
        gl.uniform3fv(uPaper, ink.paper)
        gl.uniform3fv(uInk, ink.ink)
        gl.uniform3fv(uRoute, ink.route)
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
      t += Math.min(now - last, 100) / 1000 // a stalled tab doesn't jump the walk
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
    const idle = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 200))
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
    }, [seed, paper, fade[0], fade[1], head, wander]) // eslint-disable-line react-hooks/exhaustive-deps -- fade compared by value

  return <canvas ref={ref} aria-hidden="true" className={`hills ${className ?? ""}`} />
}
