import { Children, cloneElement, isValidElement, useEffect, useRef, useState, type ReactNode } from 'react'
import { NOTES } from '../data/content'
import { useSiteTheme } from '../quiet/theme'

function ReadingProgress() {
	const bar = useRef<HTMLDivElement>(null)

	useEffect(() => {
		let frame = 0
		const update = () => {
			frame = 0
			const max = document.documentElement.scrollHeight - window.innerHeight
			const fraction = max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0
			if (bar.current) bar.current.style.transform = `scaleX(${fraction})`
		}
		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(update)
		}
		update()
		window.addEventListener('scroll', schedule, { passive: true })
		window.addEventListener('resize', schedule)
		return () => {
			window.removeEventListener('scroll', schedule)
			window.removeEventListener('resize', schedule)
			cancelAnimationFrame(frame)
		}
	}, [])

	return <div ref={bar} className='note-progress' aria-hidden='true' />
}

type NoteShellProps = {
	children: ReactNode
	progress?: boolean
}

export function NoteShell({ children, progress = false }: NoteShellProps) {
	const { dark, toggleTheme } = useSiteTheme()
	const home = import.meta.env.BASE_URL

	return (
		<>
			{progress && <ReadingProgress />}
			<a className='note-skip' href='#main-content'>Skip to content</a>
			<header className='note-header'>
				<a href={home} className='note-brand'>
					<span className='note-brace'>{'{'}</span> ouden{' '}
					<span className='note-brace'>{'}'}</span>
				</a>
				<nav className='note-nav' aria-label='Notes'>
					<a href={`${home}notes/`}>all notes</a>
					<button
						className='note-theme'
						onClick={toggleTheme}
						type='button'
						aria-pressed={dark}
						aria-label='Dark theme'
					>
						<span aria-hidden="true"/>
					</button>
				</nav>
			</header>

			{children}

			<footer className='note-footer'>
				<a href={home} className='text-link'>
					← back to ouden
				</a>
				<span>written by @oud8n</span>
			</footer>
		</>
	)
}

type NoteLayoutProps = {
	title: ReactNode
	date: string
	readTime: string
	lead: string
	children: ReactNode
}

type Section = { id: string; label: string }

function headingText(children: ReactNode): string {
	return Children.toArray(children).map(child => {
		if (typeof child === 'string' || typeof child === 'number') return String(child)
		if (isValidElement<{ children?: ReactNode; className?: string }>(child) && child.props.className !== 'h-num') {
			return headingText(child.props.children)
		}
		return ''
	}).join('')
}

function indexSections(children: ReactNode) {
	const entries: Section[] = []
	const content = Children.map(children, child => {
		if (!isValidElement<{ id?: string; children?: ReactNode }>(child) || child.type !== 'h2') return child
		const id = child.props.id || `section-${entries.length + 1}`
		entries.push({ id, label: headingText(child.props.children).trim() })
		return cloneElement(child, { id })
	})
	return { entries, content }
}

export function NoteLayout({
	title,
	date,
	readTime,
	lead,
	children,
}: NoteLayoutProps) {
	const body = useRef<HTMLElement>(null)
	const portable = useRef<HTMLDetailsElement>(null)
	const [active, setActive] = useState('')
	const { entries, content } = indexSections(children)
	const slug = location.pathname.split('/').filter(Boolean).filter(segment => segment !== 'index.html').at(-1)
	const idx = Math.max(0, NOTES.findIndex(note => note.slug === slug))
	const next = NOTES[(idx + 1) % NOTES.length]

	useEffect(() => {
		const headings = Array.from(body.current?.querySelectorAll<HTMLElement>(':scope > h2') ?? [])
		let frame = 0
		function measure() {
			frame = 0
			const edge = window.innerHeight * .32
			const current = headings.findLast(el => el.getBoundingClientRect().top <= edge)
			setActive(current?.id ?? '')
		}
		function schedule() {
			if (!frame) frame = requestAnimationFrame(measure)
		}
		const target = headings.find(el => `#${el.id}` === location.hash)
		target?.scrollIntoView({ behavior: 'instant' })
		schedule()
		window.addEventListener('scroll', schedule, { passive: true })
		window.addEventListener('resize', schedule)
		return () => {
			cancelAnimationFrame(frame)
			window.removeEventListener('scroll', schedule)
			window.removeEventListener('resize', schedule)
		}
	}, [])

	return (
		<NoteShell progress>
			<main className='note reader' id='main-content' tabIndex={-1}>
				<header className='folio-top'>
					<div className='edition'>
						<span>Engineering notes <i>№ {String(NOTES.length - idx).padStart(2, '0')}</i></span>
						<span>{NOTES[idx].tags.join('　·　')}</span>
					</div>
					<div className='story-head'>
						<h1 className='note-title'>{title}</h1>
						<div className='introductory'>
							<p className='note-lead'>{lead}</p>
							<div className='by'><b>@oud8n</b><span>{date}</span><span>{readTime}</span></div>
						</div>
					</div>
				</header>
				<div className='reading-grid'>
					<aside className='guide'>
						<nav aria-label='Article sections'>
							<h2>In this article</h2>
							{entries.map(({ id, label }, i) => (
								<a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}>
									<small aria-hidden='true'>{String(i + 1).padStart(2, '0')}</small>{label}
								</a>
							))}
						</nav>
						<a className='return' href='#main-content'>Back to top ↑</a>
					</aside>
					<details className='portable' ref={portable}>
						<summary>In this article</summary>
						<nav aria-label='Article sections'>
							{entries.map(({ id, label }) => (
								<a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}
									onClick={() => { if (portable.current) portable.current.open = false }}>
									{label}
								</a>
							))}
						</nav>
					</details>
					<article ref={body} className='note-body'>{content}</article>
				</div>
				<a className='next-note' href={`${import.meta.env.BASE_URL}notes/${next.slug}/`}>
					<i>Read next</i><strong>{next.title}</strong><span aria-hidden='true'>→</span>
				</a>
			</main>
		</NoteShell>
	)
}
