import { useEffect, useRef, useState, type MouseEvent, type RefObject } from 'react'
import { useMedia } from '../quiet/motion'
import '../quiet/mobile-menu.css'

const navigation = ['About', 'Experience', 'Stack', 'Notes', 'Projects', 'Contact']
const mobileNavigation = navigation
const compactQuery = '(max-width: 880px)'

interface HeaderProps {
	cover: RefObject<HTMLElement | null>
	dark: boolean
	onTheme: () => void
	onTerminal: () => void
}

export function Header({ cover, dark, onTheme, onTerminal }: HeaderProps) {
	const [open, setOpen] = useState(false)
	const compact = useMedia(compactQuery)
	const expanded = compact && open
	const menu = useRef<HTMLButtonElement>(null)
	const header = useRef<HTMLElement>(null)
	const nav = useRef<HTMLElement>(null)
	const focusFrame = useRef(0)

	useEffect(() => {
		const el = header.current
		const art = cover.current
		if (!el || !art) return
		let observer: IntersectionObserver | undefined
		let height = 0
		function watch() {
			if (!el || !art || el.offsetHeight === height) return
			height = el.offsetHeight
			observer?.disconnect()
			el.toggleAttribute('data-over-cover', art.getBoundingClientRect().bottom > height)
			observer = new IntersectionObserver(([entry]) => {
				el.toggleAttribute('data-over-cover', entry.isIntersecting)
			}, { rootMargin: `-${height}px 0px 0px` })
			observer.observe(art)
		}
		const size = new ResizeObserver(watch)
		size.observe(el)
		watch()
		return () => { observer?.disconnect(); size.disconnect() }
	}, [cover])

	useEffect(() => {
		const media = matchMedia(compactQuery)
		const resize = () => { if (!media.matches) setOpen(false) }
		media.addEventListener('change', resize)
		return () => media.removeEventListener('change', resize)
	}, [])

	useEffect(() => {
		if (!expanded) return
		function leave(e: PointerEvent) {
			if (!header.current?.contains(e.target as Node)) setOpen(false)
		}
		function key(e: KeyboardEvent) {
			const el = header.current
			if (!el || document.querySelector('dialog[open]')) return
			if (e.key === 'Escape') {
				e.preventDefault()
				setOpen(false)
				menu.current?.focus({ preventScroll: true })
			} else if (e.key === 'Tab') {
				const targets = Array.from(el.querySelectorAll<HTMLElement>('a[href],button:not(:disabled)')).filter(target => target.getClientRects().length > 0)
				const focus = document.activeElement as HTMLElement | null
				if (!focus || !targets.includes(focus) || focus === (e.shiftKey ? targets[0] : targets.at(-1))) {
					e.preventDefault()
					const next = e.shiftKey ? targets.at(-1) : targets[0]
					next?.focus()
				}
			}
		}
		document.addEventListener('pointerdown', leave)
		document.addEventListener('keydown', key)
		return () => {
			document.removeEventListener('pointerdown', leave)
			document.removeEventListener('keydown', key)
			cancelAnimationFrame(focusFrame.current)
		}
	}, [expanded])

	function toggleMenu(e: MouseEvent<HTMLButtonElement>) {
		setOpen(prev => !prev)
		if (!expanded && e.detail === 0) focusFrame.current = requestAnimationFrame(() => nav.current?.querySelector('a')?.focus())
	}

	function openTerminal() {
		menu.current?.focus({ preventScroll: true })
		setOpen(false)
		onTerminal()
	}

	return <header className="masthead" ref={header} data-over-cover data-menu-open={expanded || undefined}>
		<nav id="site-nav" aria-label="Main navigation">
			{navigation.map(item => <a href={'#' + item.toLowerCase()} key={item}>{item}</a>)}
		</nav>
		<div className="toolbar">
			<button className="desktop-terminal" onClick={onTerminal} aria-label="Open terminal" title="Terminal (~)">&gt;_</button>
			<button className="theme-control" onClick={onTheme} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} aria-pressed={dark}><span/></button>
			<button className="menu-toggle" ref={menu} onClick={toggleMenu} aria-label={expanded ? 'Close menu' : 'Open menu'} aria-controls="mobile-site-nav" aria-expanded={expanded}>
				<span className="burger-lines" aria-hidden="true"><span/><span/><span/></span>
			</button>
		</div>
		<nav id="mobile-site-nav" className="mobile-menu" ref={nav} data-open={expanded || undefined} inert={!expanded} aria-label="Main navigation">
			<div className="mobile-menu-links">
				{mobileNavigation.map((item, index) => <a className="mobile-menu-link" href={'#' + item.toLowerCase()} key={item} onClick={() => setOpen(false)}>
					<span className="mobile-menu-num" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
					<span className="mobile-menu-label">{item}</span>
					<span className="mobile-menu-arrow" aria-hidden="true">↘</span>
				</a>)}
			</div>
			<div className="mobile-menu-footer">
				<span>ouden.dev</span>
				<button className="mobile-menu-terminal" onClick={openTerminal} aria-label="Open terminal">&gt;_ Terminal</button>
			</div>
		</nav>
	</header>
}
