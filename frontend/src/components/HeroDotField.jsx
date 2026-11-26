import { useEffect, useRef } from 'react'

export default function HeroDotField() {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const context = canvas.getContext('2d')
    let frame = 0
    let visible = false
    let width = 0
    let height = 0
    let phase = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      draw()
    }

    const draw = () => {
      context.clearRect(0, 0, width, height)
      const mobile = width < 640
      const gap = mobile ? 34 : 26
      const alpha = mobile ? 0.12 : 0.2
      context.fillStyle = `rgba(203, 213, 225, ${alpha})`
      for (let y = gap; y < height; y += gap) {
        for (let x = gap; x < width; x += gap) {
          const drift = Math.sin(phase + x * 0.01 + y * 0.008) * 1.4
          context.beginPath()
          context.arc(x + drift, y, mobile ? 0.7 : 0.9, 0, Math.PI * 2)
          context.fill()
        }
      }
    }

    const loop = () => {
      if (!visible || document.hidden) return
      phase += 0.006
      draw()
      frame = window.requestAnimationFrame(loop)
    }

    const start = () => {
      if (visible && !frame && !document.hidden) frame = window.requestAnimationFrame(loop)
    }

    const stop = () => {
      if (frame) window.cancelAnimationFrame(frame)
      frame = 0
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible) start()
        else stop()
      },
      { threshold: 0.05 }
    )

    const onVisibility = () => {
      if (document.hidden) stop()
      else start()
    }

    observer.observe(canvas)
    resize()
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      stop()
      observer.disconnect()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full opacity-70"
      aria-hidden="true"
    />
  )
}
