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
    if (prefersReducedMotion()) {
      root.classList.add('reduced-motion')
      return () => root.classList.remove('reduced-motion')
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
      })
      return () => trigger.kill()
    })

    if (!cancelled) {
      lenis = new Lenis({ duration: 1.05, smoothWheel: true, touchMultiplier: 1.1 })
      activeLenis = lenis
      lenis.on('scroll', ScrollTrigger.update)
      ticker = (time) => lenis.raf(time * 1000)
      gsap.ticker.add(ticker)
      gsap.ticker.lagSmoothing(0)
      ScrollTrigger.refresh()
      document.fonts?.ready
        .then(() => {
          if (!cancelled) ScrollTrigger.refresh()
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
