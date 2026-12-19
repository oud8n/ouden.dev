import { useEffect, useRef, useSyncExternalStore } from 'react'

export const reducedMotion = '(prefers-reduced-motion: reduce)'
export const desktopMotion = '(min-width: 881px) and (min-height: 580px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

export function useMedia(query: string) {
	return useSyncExternalStore(
		notify => {
			const media = matchMedia(query)
			media.addEventListener('change', notify)
			return () => media.removeEventListener('change', notify)
		},
		() => matchMedia(query).matches,
		() => false,
	)
}

const clampDepth = (n: number, max: number) => Math.min(max, Math.max(0, n))

export function useDepth() {
	const cover = useRef<HTMLElement>(null)
	const end = useRef<HTMLElement>(null)
	useEffect(() => {
		const top = cover.current
		const bottom = end.current
		if (!top || !bottom) return
		const media = matchMedia(desktopMotion)
		let frame = 0, dirty = true
		let coverTop = 0, coverHeight = 0, footerEnd = 0, footerHeight = 0, viewport = 0
		let rawCover: number | undefined, rawFooter: number | undefined

		function draw() {
			frame = 0
			if (!top || !bottom) return
			const y = scrollY
			if (dirty && media.matches) {
				const heroBox = top.getBoundingClientRect()
				const footerBox = bottom.getBoundingClientRect()
				coverTop = heroBox.top + y
				coverHeight = heroBox.height
				footerEnd = footerBox.bottom + y
				footerHeight = footerBox.height
				viewport = innerHeight
				dirty = false
			}
			const journey = media.matches ? clampDepth(y - coverTop, coverHeight) : 0
			const depth = media.matches ? clampDepth(footerEnd - viewport - y, footerHeight) : 0
			if (rawCover !== journey) {
				rawCover = journey
				top.style.setProperty('--travel', journey * .32 + 'px')
				top.style.setProperty('--title-travel', journey * .11 + 'px')
			}
			if (rawFooter !== depth) {
				rawFooter = depth
				bottom.style.setProperty('--paperY', -depth * .84 + 'px')
				bottom.style.setProperty('--copyY', -depth * .55 + 'px')
			}
		}
		function schedule() { if (!frame) frame = requestAnimationFrame(draw) }
		function invalidate() { dirty = true; schedule() }
		function onScroll() {
			if (frame || !media.matches) return
			const y = scrollY
			if (dirty || rawCover !== clampDepth(y - coverTop, coverHeight) || rawFooter !== clampDepth(footerEnd - viewport - y, footerHeight)) schedule()
		}
		draw()
		const size = new ResizeObserver(invalidate)
		size.observe(top)
		size.observe(bottom)
		const site = top.closest('.quiet-site')
		if (site) size.observe(site)
		window.addEventListener('scroll', onScroll, { passive: true })
		window.addEventListener('resize', invalidate)
		media.addEventListener('change', invalidate)
		return () => {
			size.disconnect()
			window.removeEventListener('scroll', onScroll)
			window.removeEventListener('resize', invalidate)
			media.removeEventListener('change', invalidate)
			cancelAnimationFrame(frame)
		}
	}, [])
	return { cover, end }
}
