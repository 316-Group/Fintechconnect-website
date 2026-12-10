"use client"

import { useEffect, useRef } from "react"
import createGlobe, { type COBEOptions } from "cobe"

import { cn } from "@/lib/utils"

/*
 * A spinning dotted globe (cobe, WebGL).
 *
 * cobe runs a fairly heavy shader for every pixel of its canvas, so the cost is set by the
 * canvas's pixel count and how often it's drawn. To keep pages light, this component:
 * - only draws the part of the globe that can be seen: the canvas covers the globe's box
 *   cut down to its clipping parent (a section with overflow hidden), and cobe's scale and
 *   offset keep the globe exactly where and as big as it was;
 * - draws at most 1.5 device pixels per CSS pixel (it was a fixed 2);
 * - draws 30 frames a second instead of every display refresh; the spin is slow, so it
 *   looks the same;
 * - only starts WebGL once the globe is near the viewport, and stops drawing while it's
 *   off-screen or the tab is hidden;
 * - turns off multisample antialiasing (cobe smooths the sphere and dots in its shader);
 * - shows a still globe for people who ask for reduced motion.
 */

const MAX_PIXEL_RATIO = 1.5
const FRAME_INTERVAL = 1000 / 30
/** Radians per second. */
const SPIN_SPEED = 0.3
/** Extra CSS px kept around the visible part, for the section's scale-in animation. */
const CROP_MARGIN = 24

const MARKERS: COBEOptions["markers"] = [
  { location: [14.5995, 120.9842], size: 0.03 },
  { location: [19.076, 72.8777], size: 0.1 },
  { location: [23.8103, 90.4125], size: 0.05 },
  { location: [30.0444, 31.2357], size: 0.07 },
  { location: [39.9042, 116.4074], size: 0.08 },
  { location: [-23.5505, -46.6333], size: 0.1 },
  { location: [19.4326, -99.1332], size: 0.1 },
  { location: [40.7128, -74.006], size: 0.1 },
  { location: [34.6937, 135.5022], size: 0.05 },
  { location: [41.0082, 28.9784], size: 0.06 },
]

const GLOBE_CONFIG: COBEOptions = {
  width: 1200,
  height: 1200,
  scale: 1.3,
  onRender: () => {},
  devicePixelRatio: 2,
  phi: 0,
  theta: 0.3,
  dark: 0,
  diffuse: 0.4,
  mapSamples: 16000,
  mapBrightness: 1.2,
  baseColor: [1, 1, 1],
  markerColor: [251 / 255, 100 / 255, 21 / 255],
  glowColor: [1, 1, 1],
  markers: MARKERS,
}

/** slate-900 (#0f172a), the product pages' dark sections. */
const SLATE_900: [number, number, number] = [15 / 255, 23 / 255, 42 / 255]

/*
 * For dark sections: the sphere is the section's own colour, with light dots. In cobe's dark
 * mode the sphere's surface is baseColor x 0.1, so baseColor is 10 x the background (values
 * over 1 are fine in the shader), and the dots brighten from there. The glow is the
 * background colour too, so the globe's edge blends into the section instead of a white halo.
 */
export const DARK_GLOBE_CONFIG: COBEOptions = {
  ...GLOBE_CONFIG,
  dark: 1,
  diffuse: 1.2,
  // Higher makes the markers blend past their colour over land (dark speckles).
  mapBrightness: 1.2,
  baseColor: [SLATE_900[0] * 10, SLATE_900[1] * 10, SLATE_900[2] * 10],
  glowColor: SLATE_900,
}

/** The nearest ancestor that clips its overflow, which is what the visitor can ever see of the globe. */
function clippingParent(element: HTMLElement): HTMLElement | null {
  for (let node = element.parentElement; node && node !== document.body; node = node.parentElement) {
    const { overflow, overflowX, overflowY } = getComputedStyle(node)
    if ([overflow, overflowX, overflowY].some((value) => value === "hidden" || value === "clip")) return node
  }
  return null
}

export function Globe({
  className,
  theme = "light",
  config,
}: {
  className?: string
  /** "dark" for dark (slate-900) sections. */
  theme?: "light" | "dark"
  config?: COBEOptions
}) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const options = config ?? (theme === "dark" ? DARK_GLOBE_CONFIG : GLOBE_CONFIG)

  useEffect(() => {
    const wrapper = wrapperRef.current
    const canvas = canvasRef.current
    if (!wrapper || !canvas) return

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
    const baseScale = options.scale ?? 1
    const clip = clippingParent(wrapper)

    let globe: ReturnType<typeof createGlobe> | null = null
    // What cobe draws this frame: the canvas size and where the globe sits in it (device px).
    let view = { width: 0, height: 0, scale: baseScale, offset: [0, 0] as [number, number] }
    let phi = options.phi
    let frame = 0
    let lastDraw = 0
    let lastTime = 0
    let inView = false

    /**
     * Sizes the canvas to the visible part of the globe's box (in the box's own CSS px, so the
     * box's transforms don't matter) and works out cobe's scale and offset for it.
     */
    const layout = () => {
      const size = wrapper.offsetWidth
      if (!size) return
      // At scale over 1.25 the sphere (radius 0.4 x scale x size) is wider than the box; let the
      // canvas reach past the box so the sphere isn't cut off in a straight line.
      const reach = Math.ceil(Math.max(0, 0.4 * baseScale * size - size / 2) + size * 0.03)
      let left = -reach
      let top = -reach
      let right = size + reach
      let bottom = size + reach
      if (clip) {
        const box = wrapper.getBoundingClientRect()
        const area = clip.getBoundingClientRect()
        const k = box.width / size || 1
        left = Math.max(left, Math.floor((area.left - box.left) / k) - CROP_MARGIN)
        top = Math.max(top, Math.floor((area.top - box.top) / k) - CROP_MARGIN)
        right = Math.min(right, Math.ceil((area.right - box.left) / k) + CROP_MARGIN)
        bottom = Math.min(bottom, Math.ceil((area.bottom - box.top) / k) + CROP_MARGIN)
      }
      const cropWidth = Math.max(1, right - left)
      const cropHeight = Math.max(1, bottom - top)
      const sizeChanged = canvas.style.width !== `${cropWidth}px` || canvas.style.height !== `${cropHeight}px`
      Object.assign(canvas.style, { left: `${left}px`, top: `${top}px`, width: `${cropWidth}px`, height: `${cropHeight}px` })

      // cobe sizes its sphere by the canvas height and centres it, shifted by `offset`
      // (device px, times scale / 2). Keep the sphere the size it is in the full square box,
      // centred on the box's centre.
      const width = cropWidth * pixelRatio
      const height = cropHeight * pixelRatio
      const scale = (baseScale * size) / cropHeight
      const centreX = (size / 2 - left) * pixelRatio
      const centreY = (size / 2 - top) * pixelRatio
      view = {
        width,
        height,
        scale,
        offset: [(2 * (centreX - width / 2)) / scale, (2 * (centreY - height / 2)) / scale],
      }
      // Resizing reallocates the canvas, so only when its size actually changed.
      if (sizeChanged) globe?.resize()
    }

    const draw = () => globe?.render()
    // cobe loads its map (the land dots) after it starts. A still globe (reduced motion) keeps
    // redrawing until then, here for its first few seconds, so it doesn't stay without land.
    let stillUntil = 0
    const loop = (now: number) => {
      if (reduceMotion && now > stillUntil) {
        frame = 0
        return
      }
      frame = requestAnimationFrame(loop)
      if (now - lastDraw < FRAME_INTERVAL) return
      if (!reduceMotion) phi += (SPIN_SPEED * Math.min(now - (lastTime || now), 100)) / 1000
      lastTime = now
      lastDraw = now
      draw()
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
      lastTime = 0
    }
    const start = () => {
      if (!globe) {
        layout()
        globe = createGlobe(canvas, {
          ...options,
          devicePixelRatio: pixelRatio,
          width: view.width,
          height: view.height,
          context: { antialias: false, ...options.context },
          onRender: (state) => {
            state.phi = phi
            state.width = view.width
            state.height = view.height
            state.scale = view.scale
            state.offset = view.offset
          },
        })
        // This component decides when to draw, not cobe's own every-refresh loop.
        globe.toggle(false)
        draw()
        canvas.style.opacity = "1"
        stillUntil = performance.now() + 3000
      }
      if ((!reduceMotion || performance.now() < stillUntil) && !frame && !document.hidden) frame = requestAnimationFrame(loop)
    }
    const update = () => (inView && !document.hidden ? start() : stop())

    // Start WebGL a little before the globe scrolls into view; pause once it's gone.
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting
        update()
      },
      { rootMargin: "200px" },
    )
    observer.observe(wrapper)
    document.addEventListener("visibilitychange", update)

    // Re-crop when the section or the globe's box changes size, or the box finishes moving.
    const relayout = () => {
      if (!globe) return
      layout()
      draw()
    }
    const resizeObserver = new ResizeObserver(relayout)
    resizeObserver.observe(wrapper)
    if (clip) resizeObserver.observe(clip)
    // Only transitions that move the globe's box (e.g. a scale-in on its container), not the
    // section's text fading in.
    const onTransitionEnd = (event: TransitionEvent) => {
      if (event.target instanceof Node && event.target.contains(wrapper)) relayout()
    }
    clip?.addEventListener("transitionend", onTransitionEnd)
    window.addEventListener("resize", relayout)

    return () => {
      stop()
      observer.disconnect()
      resizeObserver.disconnect()
      clip?.removeEventListener("transitionend", onTransitionEnd)
      document.removeEventListener("visibilitychange", update)
      window.removeEventListener("resize", relayout)
      if (globe) {
        const gl = (globe as unknown as { gl?: WebGLRenderingContext }).gl
        globe.destroy()
        // Free the GPU context now rather than whenever it's garbage-collected.
        gl?.getExtension("WEBGL_lose_context")?.loseContext()
      }
    }
  }, [options])

  return (
    <div
      ref={wrapperRef}
      className={cn(
        "absolute inset-0 mx-auto aspect-square w-full max-w-[600px] md:max-w-[1000px] pointer-events-none",
        className
      )}
    >
      <canvas
        ref={canvasRef}
        aria-hidden
        className="absolute left-0 top-0 size-full opacity-0 transition-opacity duration-500 contain-[layout_paint_size]"
      />
    </div>
  )
}
