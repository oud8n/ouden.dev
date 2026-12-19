import { useEffect } from 'react'
import { reducedMotion } from './motion'

const anchors = new Set(['#top', '#hero-top', '#notes', '#projects', '#contact'])
let stopActive: (() => void) | undefined

function destination(target: HTMLElement) {
	if (target.id === 'top' || target.id === 'hero-top') return 0
	const page = document.documentElement
	const padding = parseFloat(getComputedStyle(page).scrollPaddingTop) || 0
	const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0
	const top = window.scrollY + target.getBoundingClientRect().top - padding - margin
	return Math.max(0, Math.min(top, page.scrollHeight - page.clientHeight))
}

function focusDestination(target: HTMLElement) {
	if (!target.hasAttribute('tabindex')) {
		target.tabIndex = -1
		target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true })
	}
	target.focus({ preventScroll: true })
}

export function scrollToAnchor(target: HTMLElement) {
	stopActive?.()
	const reduced = matchMedia(reducedMotion)
	const finish = () => window.scrollTo({ top: destination(target), behavior: 'instant' })
	if (reduced.matches) { finish(); return }

	const controller = new AbortController()
	const { signal } = controller
	let frame = 0

	function stop() {
		cancelAnimationFrame(frame)
		controller.abort()
		stopActive = undefined
	}

	function interruptWheel(event: WheelEvent) {
		if (event.deltaX || event.deltaY || event.deltaZ) stop()
	}

	stopActive = stop
	window.addEventListener('wheel', interruptWheel, { capture: true, passive: true, signal })
	document.addEventListener('pointerdown', stop, { capture: true, passive: true, signal })
	document.addEventListener('keydown', stop, { capture: true, signal })
	window.addEventListener('popstate', stop, { signal })
	window.addEventListener('hashchange', stop, { signal })
	window.addEventListener('pagehide', stop, { signal })

	frame = requestAnimationFrame(started => {
		const from = window.scrollY
		const distance = destination(target) - from
		const duration = Math.min(1750, 360 + Math.abs(distance) * .24)
		let last = from

		function step(now: number) {
			if (Math.abs(window.scrollY - last) > 1 || !target.isConnected) { stop(); return }
			const t = reduced.matches || Math.abs(distance) < 1 ? 1 : Math.min((now - started) / duration, 1)
			if (t === 1) { stop(); finish(); return }
			window.scrollTo({ top: from + distance * t * t * (3 - 2 * t), behavior: 'instant' })
			last = window.scrollY
			frame = requestAnimationFrame(step)
		}
		step(started)
	})
}

export function useAnchorNavigation() {
	useEffect(() => {
		function activate(e: MouseEvent) {
			if (e.defaultPrevented || e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !(e.target instanceof Element)) return
			const link = e.target.closest<HTMLAnchorElement>('a[href]')
			if (!link || !anchors.has(link.hash) || (link.target && link.target.toLowerCase() !== '_self') || link.hasAttribute('download')) return
			if (link.origin !== location.origin || link.pathname !== location.pathname || link.search !== location.search) return
			if (e.detail === 0 && link.matches('.skip-link,.rail-skip')) return
			const target = document.getElementById(link.hash.slice(1))
			if (!target) return
			e.preventDefault()
			if (location.hash !== link.hash) history.pushState(history.state, '', link.hash)
			focusDestination(target)
			scrollToAnchor(target)
		}
		function restoreFocus() {
			if (!anchors.has(location.hash)) return
			const target = document.getElementById(location.hash.slice(1))
			if (target) focusDestination(target)
		}
		document.addEventListener('click', activate)
		window.addEventListener('popstate', restoreFocus)
		return () => {
			document.removeEventListener('click', activate)
			window.removeEventListener('popstate', restoreFocus)
			stopActive?.()
		}
	}, [])
}
