import { useEffect, useRef } from 'react'
import { reducedMotion } from './motion'
import './viewport-reveal.css'

const entrances = [
	['#notes', '.section-rule'],
	['#projects', '.file-index-line'],
	['#contact', '.contact-copy'],
] as const

const sectionSelector = entrances.map(([section]) => section).join(',')

function fragmentTarget(fragment: string) {
	try { return document.getElementById(decodeURIComponent(fragment.slice(1))) } catch { return null }
}

export function useViewportReveal() {
	const site = useRef<HTMLDivElement>(null)
	const visited = useRef(new WeakSet<HTMLElement>())

	useEffect(() => {
		const root = site.current
		const reduced = matchMedia(reducedMotion)
		if (!root || reduced.matches || !('IntersectionObserver' in window)) return
		const seen = visited.current
		const firstHash = location.hash
		const waiting = new Map<Element, HTMLElement>()
		const moving = new Set<HTMLElement>()
		let frame = 0

		const observer = new IntersectionObserver(entries => {
			for (const { target, isIntersecting } of entries) {
				const section = waiting.get(target)
				if (!isIntersecting || !section) continue
				observer.unobserve(target)
				waiting.delete(target)
				if (seen.has(section)) continue
				seen.add(section)
				if (reduced.matches || document.hidden || section.matches(':focus-within')) continue
				section.setAttribute('data-viewport-reveal', '')
				moving.add(section)
			}
		}, { rootMargin: '0px 0px 8px 0px' })

		function register() {
			if (!root || reduced.matches) return
			const anchor = fragmentTarget(firstHash)
			for (const [selector, marker] of entrances) {
				const section = root.querySelector<HTMLElement>(selector)
				const target = section?.querySelector(marker)
				if (!section || !target || seen.has(section)) continue
				const box = target.getBoundingClientRect()
				const directProject = selector === '#projects' && firstHash && section.querySelector('.file-scene[data-open=true]')
				if (section.contains(anchor) || directProject || section.matches(':focus-within') || (box.top < innerHeight && box.bottom > 0)) {
					seen.add(section)
				} else {
					waiting.set(target, section)
					observer.observe(target)
				}
			}
		}

		function clear(section: HTMLElement) {
			if (moving.delete(section)) section.removeAttribute('data-viewport-reveal')
		}

		function complete(event: AnimationEvent) {
			if (event.animationName !== 'quiet-viewport-enter' || !(event.target instanceof Element)) return
			const section = event.target.closest<HTMLElement>(sectionSelector)
			if (section) clear(section)
		}

		function focus(event: FocusEvent) {
			if (!(event.target instanceof Element)) return
			const section = event.target.closest<HTMLElement>(sectionSelector)
			if (!section) return
			seen.add(section)
			clear(section)
			for (const [target, owner] of waiting) {
				if (owner !== section) continue
				observer.unobserve(target)
				waiting.delete(target)
			}
		}

		function stop() {
			observer.disconnect()
			waiting.clear()
			moving.forEach(clear)
		}

		function preference() { if (reduced.matches) stop() }
		function start() { frame = requestAnimationFrame(register) }

		if (firstHash && document.readyState !== 'complete') window.addEventListener('load', start, { once: true })
		else start()
		reduced.addEventListener('change', preference)
		root.addEventListener('animationend', complete)
		root.addEventListener('animationcancel', complete)
		root.addEventListener('focusin', focus)
		return () => {
			cancelAnimationFrame(frame)
			stop()
			window.removeEventListener('load', start)
			reduced.removeEventListener('change', preference)
			root.removeEventListener('animationend', complete)
			root.removeEventListener('animationcancel', complete)
			root.removeEventListener('focusin', focus)
		}
	}, [])

	return site
}
