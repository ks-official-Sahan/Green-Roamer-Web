"use client"

import { useEffect, useRef } from "react"

const VERT = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`

export type ShaderScene = {
  /** Name for the console warning if the shader fails to build. */
  name: string
  /** Fragment shader. Gets uRes, uFade, uDpr, uT, uDark, uMotion each frame, plus `tokens` and `uniforms`. */
  frag: string
  fps: number
  /** Cap on device pixels drawn: bounds the GPU work on big screens. */
  maxPixels: number
  /** Scene time under reduced motion; leave out to keep the start time. */
  stillT?: number
  /** Start time range in seconds, picked at random per visit. */
  start?: [number, number]
}

type Props = {
  scene: ShaderScene
  /** Uniform name to theme token, resolved to RGB and kept in step with the theme. */
  tokens: Record<string, string>
  /** Fixed float uniforms, set once. */
  uniforms?: Record<string, number>
  /** Fade-out at the top and bottom edge, in CSS px. */
  fade: [number, number]
  className?: string
}

// A decorative WebGL2 scene. Compiles at an idle moment, draws at the scene's frame rate only while
// on screen and the tab is visible, draws one still frame under reduced motion, follows theme
// changes, and survives a lost GPU context. Without WebGL2 the canvas stays transparent.
export function ShaderCanvas({ scene, tokens, uniforms, fade, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  // Objects from the parent are new each render: compare them by value.
  const key = JSON.stringify([tokens, uniforms ?? {}, fade])

  useEffect(() => {
    const [tokens, uniforms, fade] = JSON.parse(key) as [Record<string, string>, Record<string, number>, [number, number]]
    const { name, frag, fps, maxPixels, stillT, start: from = [0, 0] } = scene
    const cv = ref.current!
    const root = document.documentElement
    const still = matchMedia("(prefers-reduced-motion: reduce)")
    let t = from[0] + Math.random() * (from[1] - from[0])
    let dpr = 1
    let frame = 0
    let last = 0
    let shown = true
    let draw: (() => void) | null = null
    let free = () => {}
    let dark = 0
    const colours: Record<string, number[]> = {}

    // Resolve theme tokens to RGB through a hidden probe, so the canvas follows the CSS.
    const probe = document.createElement("i")
    probe.style.display = "none"
    cv.parentElement!.appendChild(probe)
    const theme = () => {
      for (const [u, token] of Object.entries(tokens)) {
        probe.style.color = `hsl(var(--${token}))`
        const m = getComputedStyle(probe).color.match(/[\d.]+/g) ?? ["0", "0", "0"]
        colours[u] = m.slice(0, 3).map((c) => Number(c) / 255)
      }
      dark = root.classList.contains("dark") ? 1 : 0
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
      const fs = shader(gl.FRAGMENT_SHADER, frag)
      const prog = gl.createProgram()!
      gl.attachShader(prog, vs)
      gl.attachShader(prog, fs)
      gl.linkProgram(prog)
      free = () => {
        gl.deleteProgram(prog)
        gl.deleteShader(vs)
        gl.deleteShader(fs)
      }
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        if (!gl.isContextLost()) console.warn(`${name} shader:`, gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(prog))
        free()
        return null
      }
      gl.useProgram(prog)
      const u = (n: string) => gl.getUniformLocation(prog, n)
      for (const [n, v] of Object.entries(uniforms)) gl.uniform1f(u(n), v)
      const [uRes, uFade, uDpr, uT, uDark, uMotion] = ["uRes", "uFade", "uDpr", "uT", "uDark", "uMotion"].map(u)
      const uTokens = Object.keys(tokens).map((n) => [n, u(n)] as const)
      return () => {
        if (!cv.width || !cv.height) return
        gl.viewport(0, 0, cv.width, cv.height)
        gl.uniform2f(uRes, cv.width, cv.height)
        gl.uniform2f(uFade, fade[0] * dpr, fade[1] * dpr)
        gl.uniform1f(uDpr, dpr)
        gl.uniform1f(uT, still.matches && stillT !== undefined ? stillT : t % 10000)
        gl.uniform1f(uDark, dark)
        gl.uniform1f(uMotion, still.matches ? 0 : 1)
        for (const [n, loc] of uTokens) gl.uniform3fv(loc, colours[n])
        gl.drawArrays(gl.TRIANGLES, 0, 3)
        cv.dataset.ready = ""
      }
    }

    const size = () => {
      const { width, height } = cv.getBoundingClientRect()
      dpr = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(maxPixels / Math.max(width * height, 1)))
      const w = Math.round(width * dpr)
      const h = Math.round(height * dpr)
      if (w === cv.width && h === cv.height) return // resizing clears the canvas: only when it changed
      cv.width = w
      cv.height = h
      draw?.()
    }
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      if (now - last < 1000 / fps - 2) return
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

    // Shader compile waits until the canvas nears the screen, then for an idle moment, off the
    // first paint and first input. A hidden canvas (display: none) never compiles.
    const idle = "requestIdleCallback" in window
      ? (cb: () => void) => requestIdleCallback(cb, { timeout: 1500 })
      : (cb: () => void) => setTimeout(cb, 200)
    const cancelIdle = window.cancelIdleCallback ?? clearTimeout
    let handle: number | undefined
    const start = () => {
      theme()
      draw = init()
      size()
      run()
    }

    const ro = new ResizeObserver(size)
    ro.observe(cv)
    const io = new IntersectionObserver(
      ([e]) => {
        shown = e.isIntersecting
        if (shown && handle === undefined) handle = idle(start) as number
        run()
      },
      { rootMargin: "200px 0px" },
    )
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
      if (handle !== undefined) cancelIdle(handle)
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
  }, [scene, key])

  return <canvas ref={ref} aria-hidden="true" className={`scene-canvas ${className ?? ""}`} />
}
