import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

let activeLenis = null
const NAV_OFFSET = 64

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function refreshLandingMotion() {
  if (!prefersReducedMotion()) ScrollTrigger.refresh()
}

export function scrollToLandingTarget(target, { offset = NAV_OFFSET } = {}) {
  const immediate = prefersReducedMotion()
  if (target === 'top' || target === 0) {
    if (activeLenis) activeLenis.scrollTo(0, { immediate })
    else window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' })
    return
  }

  const element =
    typeof target === 'string'
      ? document.getElementById(target.replace(/^#/, ''))
      : target
  if (!element) return

  const top = element.getBoundingClientRect().top + window.scrollY - offset
  if (activeLenis) activeLenis.scrollTo(top, { immediate })
  else window.scrollTo({ top, behavior: immediate ? 'auto' : 'smooth' })
}

export default function useLandingMotion() {
  useEffect(() => {
    const root = document.documentElement
    const reduced = prefersReducedMotion()
    const flowRoot = document.querySelector('[data-flow-path]')
    const flowTrack = flowRoot?.querySelector('.flow-track')
    const flowSteps = Array.from(document.querySelectorAll('[data-flow-step]'))
    const getMarkers = () =>
      flowSteps.map((step) => step.querySelector('.flow-marker')).filter(Boolean)

    const updateFlowGeometry = () => {
      if (!flowRoot || !flowTrack) return
      const markers = getMarkers()
      if (markers.length < 2) return

      const rootRect = flowRoot.getBoundingClientRect()
      const first = markers[0].getBoundingClientRect()
      const last = markers[markers.length - 1].getBoundingClientRect()
      const firstX = first.left + first.width / 2 - rootRect.left
      const lastX = last.left + last.width / 2 - rootRect.left
      const firstY = first.top + first.height / 2 - rootRect.top
      const lastY = last.top + last.height / 2 - rootRect.top

      flowTrack.style.right = 'auto'
      flowTrack.style.width = '1px'
      flowTrack.style.height = 'auto'

      if (window.matchMedia('(min-width: 1024px)').matches) {
        flowTrack.style.left = `${firstX - 0.5}px`
        flowTrack.style.top = `${firstY - 0.5}px`
        flowTrack.style.right = `${Math.max(0, rootRect.width - lastX - 0.5)}px`
        flowTrack.style.height = '1px'
        flowTrack.style.width = 'auto'
      } else {
        flowTrack.style.left = `${firstX - 0.5}px`
        flowTrack.style.top = `${firstY}px`
        flowTrack.style.height = `${Math.max(0, lastY - firstY)}px`
      }
    }

    const setFlowProgress = (progress) => {
      if (!flowRoot || flowSteps.length === 0) return
      const clamped = Math.min(1, Math.max(0, progress))
      const active = Math.min(flowSteps.length - 1, Math.round(clamped * (flowSteps.length - 1)))
      flowRoot.style.setProperty('--flow-progress', String(active / (flowSteps.length - 1 || 1)))
      flowSteps.forEach((step, index) => {
        step.dataset.active = String(index === active)
        step.dataset.passed = String(index <= active)
      })
    }

    const reducedFlowProgress = () => {
      if (!flowRoot) return 0
      const rect = flowRoot.getBoundingClientRect()
      const start = window.innerHeight * 0.78
      const end = window.innerHeight * 0.62
      return (start - rect.top) / Math.max(1, rect.height + start - end)
    }

    if (reduced) {
      root.classList.add('reduced-motion')
      const update = () => setFlowProgress(reducedFlowProgress())
      const handleResize = () => {
        updateFlowGeometry()
        update()
      }
      const observer =
        typeof ResizeObserver !== 'undefined' && flowRoot
          ? new ResizeObserver(handleResize)
          : null

      updateFlowGeometry()
      update()
      window.addEventListener('scroll', update, { passive: true })
      window.addEventListener('resize', handleResize)
      observer?.observe(flowRoot)

      return () => {
        root.classList.remove('reduced-motion')
        window.removeEventListener('scroll', update)
        window.removeEventListener('resize', handleResize)
        observer?.disconnect()
      }
    }

    let lenis
    let ticker
    let cancelled = false

    const ctx = gsap.context(() => {
      const intro = gsap.timeline({ defaults: { ease: 'power3.out' } })
      intro
        .from('[data-hero-eyebrow]', {
          y: 10,
          opacity: 0,
          duration: 0.45,
        })
        .from(
          '[data-hero-word]',
          {
            yPercent: 110,
            opacity: 0,
            duration: 0.7,
            stagger: 0.045,
          },
          '-=0.2',
        )
        .from(
          '[data-hero-fade]',
          {
            y: 14,
            opacity: 0,
            duration: 0.55,
            stagger: 0.07,
          },
          '-=0.35',
        )

      gsap.utils.toArray('[data-reveal]').forEach((element) => {
        gsap.from(element, {
          y: 18,
          opacity: 0,
          duration: 0.7,
          ease: 'power2.out',
          scrollTrigger: { trigger: element, start: 'top 88%', once: true },
        })
      })
    })

    const mm = gsap.matchMedia()
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const flow = document.querySelector('[data-pin-flow]')
      if (!flow) return undefined
      const trigger = ScrollTrigger.create({
        trigger: flow,
        start: 'top top+=96',
        end: '+=260',
        pin: true,
        pinSpacing: true,
        onUpdate: (self) => setFlowProgress(self.progress),
        onLeave: () => setFlowProgress(1),
        onLeaveBack: () => setFlowProgress(0),
      })
      return () => trigger.kill()
    })

    mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
      if (!flowRoot) return undefined
      const trigger = ScrollTrigger.create({
        trigger: flowRoot,
        start: 'top 78%',
        end: 'bottom 62%',
        onUpdate: (self) => setFlowProgress(self.progress),
        onLeave: () => setFlowProgress(1),
        onLeaveBack: () => setFlowProgress(0),
      })
      return () => trigger.kill()
    })

    const handleResize = () => updateFlowGeometry()
    window.addEventListener('resize', handleResize)
    ScrollTrigger.addEventListener('refresh', updateFlowGeometry)
    const observer =
      typeof ResizeObserver !== 'undefined' && flowRoot
        ? new ResizeObserver(updateFlowGeometry)
        : null
    if (flowRoot) observer?.observe(flowRoot)

    if (!cancelled) {
      lenis = new Lenis({ duration: 1.05, smoothWheel: true, touchMultiplier: 1.1 })
      activeLenis = lenis
      lenis.on('scroll', ScrollTrigger.update)
      ticker = (time) => lenis.raf(time * 1000)
      gsap.ticker.add(ticker)
      gsap.ticker.lagSmoothing(0)
      ScrollTrigger.refresh()
      updateFlowGeometry()
      document.fonts?.ready
        .then(() => {
          if (!cancelled) {
            ScrollTrigger.refresh()
            updateFlowGeometry()
          }
        })
        .catch(() => {})
    }

    const magnets = gsap.utils.toArray('[data-magnetic]')
    const magneticHandlers = magnets.map((element) => {
      const move = (event) => {
        const rect = element.getBoundingClientRect()
        const x = (event.clientX - rect.left - rect.width / 2) * 0.12
        const y = (event.clientY - rect.top - rect.height / 2) * 0.12
        gsap.to(element, { x, y, duration: 0.35, ease: 'power2.out' })
      }
      const leave = () => gsap.to(element, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' })
      if (window.matchMedia('(pointer: fine)').matches) {
        element.addEventListener('pointermove', move)
        element.addEventListener('pointerleave', leave)
      }
      return { element, move, leave }
    })

    return () => {
      cancelled = true
      window.removeEventListener('resize', handleResize)
      ScrollTrigger.removeEventListener('refresh', updateFlowGeometry)
      observer?.disconnect()
      mm.revert()
      ctx.revert()
      magneticHandlers.forEach(({ element, move, leave }) => {
        element.removeEventListener('pointermove', move)
        element.removeEventListener('pointerleave', leave)
      })
      if (ticker) gsap.ticker.remove(ticker)
      if (lenis) {
        lenis.off('scroll', ScrollTrigger.update)
        lenis.destroy()
        if (activeLenis === lenis) activeLenis = null
      }
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill())
    }
  }, [])
}
