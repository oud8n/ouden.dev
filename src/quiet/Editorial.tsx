import { trainMotion, trainPoster } from '../assets/quiet'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { ABOUT_FACTS, EXPERIENCE_ITEMS, NOTES, PROJECTS, STACK_CHAPTERS, type StackTool } from '../data/content'
import toolLogos from '../assets/quiet/tool-logos.svg?no-inline'
import { desktopMotion, reducedMotion, useMedia } from './motion'
import './editorial.css'

function Eight() {
	const video = useRef<HTMLVideoElement>(null)
	const reduced = useMedia(reducedMotion)
	const [paused, setPaused] = useState(false)
	useEffect(() => {
		const el = video.current
		if (!el) return
		let visible = false
		function update() {
			if (!el) return
			if (visible && !el.poster) el.poster = trainPoster
			if (!visible || paused || reduced || document.hidden) { el.pause(); return }
			if (!el.src) el.src = trainMotion
			void el.play().catch(() => {})
		}
		const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update() })
		observer.observe(el)
		document.addEventListener('visibilitychange', update)
		return () => {
			observer.disconnect()
			document.removeEventListener('visibilitychange', update)
			el.pause()
		}
	}, [paused, reduced])
	return <button type="button" className="eight" disabled={reduced} onClick={() => setPaused(!paused)} aria-label={paused ? 'Play train' : 'Pause train'}>
		<video ref={video} muted playsInline loop preload="none"/>
		<svg viewBox="0 0 300 430" preserveAspectRatio="none" aria-hidden="true">
		<defs><mask id="cut8"><rect width="300" height="430" fill="white"/><text x="150" y="406" textAnchor="middle" fill="black" fontFamily="Nimbus Sans Narrow" fontSize="536" fontWeight="700" textLength="293" lengthAdjust="spacingAndGlyphs">8</text></mask></defs>
		<rect width="300" height="430" fill="var(--p)" mask="url(#cut8)"/>

		</svg>
	</button>
}


function Mast({ title, children }: { title: string; children: ReactNode }) {
	return <div className="qe-mast"><h2>{title}<b>.</b></h2>{children}</div>
}

export function About() {
	return <section className="chapter qe-section qe-about" id="about" aria-label="About">
		<Mast title="About"><em>@oud8n</em></Mast>
		<div className="qe-bio-grid">
			<h3 className="autograph">The <em className="title-emphasis">autonomous</em> one<b>.</b></h3>
			<div className="qe-bio-copy">
				<p>At work my colleagues call me “the autonomous one”. I go for the tasks where it isn’t clear at first how to build them: read the code, try things, come back with something that works.</p>
				<p>At <a href="https://taskforce.now/">Taskforce</a> I write whatever the project needs, which right now is NestJS and TypeScript on the backend and React on the front. For my own backends I reach for Go.</p>
				<dl className="qe-bio-facts">{ABOUT_FACTS.filter(f => f.key === 'languages' || f.key === 'open to').map(f => <div key={f.key}><dt>{f.key}</dt><dd>{f.value}</dd></div>)}</dl>
			</div>
			<Eight />
		</div>
	</section>
}

const productCopy = [
	'My physics exam platform checks each generated answer on the server. A second model solves the problem blind.',
	'A time tracker I built for Hyprland. It groups window activity into projects and keeps the data in a local SQLite database.',
]

function closeExperience(dialog: HTMLDialogElement) {
	if (!dialog.open || dialog.hasAttribute('data-exiting')) return
	if (matchMedia(reducedMotion).matches) {
		dialog.close()
		return
	}
	dialog.setAttribute('data-exiting', '')
	const fade = dialog.getAnimations().find(animation => 'transitionProperty' in animation && animation.transitionProperty === 'opacity')
	function finish() {
		if (!dialog.hasAttribute('data-exiting')) return
		dialog.removeAttribute('data-exiting')
		dialog.close()
	}
	if (fade) void fade.finished.then(finish, finish)
	else finish()
}

export function Experience({ onProject }: { onProject?: (index: number) => void }) {
	const [work, setWork] = useState(0)
	const dialog = useRef<HTMLDialogElement>(null)
	const opener = useRef<{ button: HTMLButtonElement; left: number; top: number; url: string } | null>(null)
	const noted = NOTES.find(n => n.slug === 'idempotency')

	useEffect(() => {
		const node = dialog.current
		if (!node) return
		function leave() {
			opener.current = null
			node?.removeAttribute('data-exiting')
			node?.close()
		}
		window.addEventListener('hashchange', leave)
		window.addEventListener('popstate', leave)
		window.addEventListener('pagehide', leave)
		return () => {
			window.removeEventListener('hashchange', leave)
			window.removeEventListener('popstate', leave)
			window.removeEventListener('pagehide', leave)
			leave()
		}
	}, [])

	function show(idx: number, button: HTMLButtonElement) {
		const node = dialog.current
		if (!node || node.open) return
		const left = scrollX, top = scrollY
		node.toggleAttribute('data-keep-gutter', document.documentElement.clientWidth < innerWidth)
		opener.current = { button, left, top, url: location.href }
		window.scrollTo({ left, top, behavior: 'instant' })
		setWork(idx)
		node.showModal()
	}

	function restore() {
		const before = opener.current
		opener.current = null
		if (!before || before.url !== location.href || !before.button.isConnected) return
		if (scrollX !== before.left || scrollY !== before.top) window.scrollTo({ left: before.left, top: before.top, behavior: 'instant' })
		before.button.focus({ preventScroll: true })
	}
	return <section className="chapter qe-section qe-experience" id="experience" aria-label="Experience">
		<Mast title="Experience"><em>Fullstack developer</em></Mast>
		<div className="qe-press-grid">
			<article>
				<div className="qe-dateline"><b><a href="https://taskforce.now/">Taskforce</a></b><span>{EXPERIENCE_ITEMS[0].year}</span></div>
				<h3>Making retries safe on <em className="title-emphasis"><a href="https://flipflow.fund/">Flip Flow</a></em></h3>
				<p>I build client products at Taskforce. On Flip Flow, I made write requests safe to retry, fixed a race in login throttling and built a reusable form generator.</p>

				<div className="qe-press-end">{noted && <a href={`${import.meta.env.BASE_URL}notes/${noted.slug}/`}>{noted.title}</a>}<button type="button" onClick={e => show(0, e.currentTarget)}>More from Taskforce</button></div>
			</article>
			<aside>
				<div className="qe-dateline"><b>Own products</b><span>Ongoing</span></div>
				{PROJECTS.slice(0, 2).map((p, i) => <div key={p.name} className="qe-product">
					<h4><a href={i === 0 ? '#project-physics-ai' : '#project-chronly'} onClick={e => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) onProject?.(i) }}>{p.name}</a></h4>
					<p>{productCopy[i]}</p><small>{p.tags.join(', ')}</small>
				</div>)}
				<div className="qe-press-end"><button type="button" onClick={e => show(1, e.currentTarget)}>More on both projects</button></div>
			</aside>
		</div>
		<dialog ref={dialog} className="qe-work-dialog" aria-labelledby="qe-work-title"
			onClose={restore}
			onCancel={e => { if (e.cancelable) { e.preventDefault(); closeExperience(e.currentTarget) } }}
			onClick={e => {
				if (e.target !== e.currentTarget) return
				const box = e.currentTarget.getBoundingClientRect()
				if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) closeExperience(e.currentTarget)
			}}>
			<div className="qe-dialog-head"><h2 id="qe-work-title">{work === 0 ? 'Taskforce' : 'Own products'}</h2><form method="dialog" onSubmit={e => { e.preventDefault(); if (dialog.current) closeExperience(dialog.current) }}><button>Close ×</button></form></div>
			<ul>{EXPERIENCE_ITEMS[work].points?.map(point => <li key={point}>{point}</li>)}</ul>
		</dialog>
	</section>
}

const plateShape = 'M15 99l185-86 185 86-185 86Z'
const stackLabels = STACK_CHAPTERS.map(c => c.title)
const stackNames = ['All projects', ...PROJECTS.map(p => p.name)]
const toolDetails: Record<StackTool['slug'], string> = {
	go: 'A compiled language for services and command-line tools.',
	typescript: 'JavaScript with static type checking.',
	javascript: 'The language that powers interactive pages and also runs on servers.',
	python: 'A general-purpose language for scripting, automation and data work.',
	react: 'A library for building interfaces from reusable components.',
	nextdotjs: 'A React framework with routing and server rendering.',
	vuedotjs: 'A framework for composing reactive web interfaces.',
	angular: 'A TypeScript framework for building web applications.',
	tailwindcss: 'A utility-first CSS framework for composing styles in markup.',
	sass: 'A CSS preprocessor with mixins, functions and modules.',
	vite: 'A development server and build tool for web applications.',
	nestjs: 'A Node.js framework for structuring server applications.',
	nodedotjs: 'A runtime for running JavaScript outside the browser.',
	postgresql: 'A relational SQL database with transactions and rich data types.',
	prisma: 'A database toolkit for type-safe queries and schema migrations.',
	redis: 'An in-memory data store used for caching, queues and fast lookups.',
	mysql: 'A relational database for storing and querying structured data.',
	sqlite: 'An embedded SQL database that needs no separate server.',
	wails: 'A framework for desktop apps with a Go backend and web interface.',
	tauri: 'A toolkit for native apps with a Rust core and a web interface.',
	linux: 'An operating system kernel used by distributions such as Arch Linux.',
	docker: 'Tools for packaging and running applications in containers.',
	git: 'A distributed version control system that tracks changes to files.',
	swagger: 'Tools for documenting and exploring OpenAPI specifications.',
	postman: 'A client for sending, inspecting and testing API requests.',
	vitest: 'A test runner for JavaScript and TypeScript projects built on Vite.',
	kotlin: 'A statically typed language used for Android app development.',
	android: 'A mobile operating system and application platform.',
	media3: 'Android Jetpack libraries for playback and media editing.',
	ffmpeg: 'A toolkit for decoding, converting and encoding audio and video.',
	payload: 'A TypeScript content management system with an admin interface.',
	'framer-motion': 'A React library for animating interfaces and transitions.',
	'tanstack-query': 'A data-fetching library that caches and refreshes server state.',
	'tanstack-virtual': 'A virtualizer that renders only the visible rows of a long list.',
	mathjax: 'A JavaScript library for rendering mathematical notation on the web.',
	tikzjax: 'A browser renderer for diagrams written in TikZ.',
	pgx: 'A PostgreSQL driver and connection pool for Go.',
	goose: 'A tool for applying and rolling back database migrations.',
	'gorilla-mux': 'An HTTP router for matching requests to handlers in Go.',
	deepseek: 'An API for the models that generate and check physics problems.',
	sharp: 'A Node.js library for resizing and encoding images with libvips.',
	'jetpack-compose': 'Android’s declarative toolkit for building interfaces in Kotlin.',
	'react-compiler': 'A build-time optimizer that can memoize React components and values automatically.',
}

type Hint = { tool: StackTool; anchor: HTMLButtonElement; source: 'hover' | 'focus' | 'tap'; open: boolean }

function useToolHint() {
	const [hint, setHint] = useState<Hint | null>(null)
	const map = useRef<HTMLDivElement>(null)
	const bubble = useRef<HTMLDivElement>(null)
	const leave = useRef(0)

	const dismiss = useCallback((anchor?: HTMLButtonElement) => {
		window.clearTimeout(leave.current)
		setHint(current => current?.open && (!anchor || anchor === current.anchor) ? { ...current, open: false } : current)
	}, [])

	function show(tool: StackTool, anchor: HTMLButtonElement, source: Hint['source']) {
		window.clearTimeout(leave.current)
		setHint(current => {
			if (current?.open && anchor === current.anchor) {
				if (source === 'tap') return { ...current, open: false }
				if (current.source === source || source === 'hover' && current.source !== 'hover') return current
			}
			return { tool, anchor, source, open: true }
		})
	}

	function leaveSoon(anchor?: HTMLButtonElement) {
		window.clearTimeout(leave.current)
		leave.current = window.setTimeout(() => setHint(current => current?.open && current.source === 'hover' && (!anchor || anchor === current.anchor) ? { ...current, open: false } : current), 140)
	}

	useEffect(() => () => window.clearTimeout(leave.current), [])

	useLayoutEffect(() => {
		const node = bubble.current, host = map.current, section = host?.closest('section')
		if (!hint?.open || !node || !host || !section) return
		const anchor = hint.anchor
		let frame = 0

		function place() {
			frame = 0
			if (!host || !section || !node) return
			const target = anchor.getBoundingClientRect(), box = host.getBoundingClientRect(), panel = section.getBoundingClientRect()
			if (section.inert || !box.width || target.bottom <= 0 || target.top >= innerHeight) {
				dismiss(anchor)
				return
			}
			const scale = box.width / host.offsetWidth || 1
			const width = node.offsetWidth * scale, height = node.offsetHeight * scale, gap = 8
			const left = Math.max(gap, panel.left + gap), right = Math.min(document.documentElement.clientWidth - gap, panel.right - gap)
			const top = Math.max(gap, box.top + gap), bottom = Math.min(innerHeight - gap, panel.bottom - gap)
			const above = target.top - height - gap, below = target.bottom + gap
			const useAbove = above >= top || (below + height > bottom && target.top - top > bottom - target.bottom)
			const x = Math.max(left, Math.min(right - width, target.left + (target.width - width) / 2))
			const y = Math.max(top, Math.min(bottom - height, useAbove ? above : below))
			node.style.left = (x - box.left) / scale + 'px'
			node.style.top = (y - box.top) / scale + 'px'
			node.dataset.side = useAbove ? 'above' : 'below'
		}

		function schedule() { if (!frame) frame = requestAnimationFrame(place) }
		function outside(e: globalThis.PointerEvent) {
			if (e.target instanceof Node && !anchor.contains(e.target) && !node?.contains(e.target)) dismiss(anchor)
		}
		function key(e: KeyboardEvent) {
			if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('dialog[open]')) return
			e.preventDefault()
			dismiss(anchor)
		}

		place()
		const size = new ResizeObserver(schedule)
		size.observe(host); size.observe(anchor); size.observe(node)
		const activity = new MutationObserver(schedule)
		activity.observe(section, { attributes: true, attributeFilter: ['inert', 'hidden', 'data-current'] })
		window.addEventListener('resize', schedule)
		window.addEventListener('scroll', schedule, { passive: true })
		document.addEventListener('pointerdown', outside)
		document.addEventListener('keydown', key)
		return () => {
			size.disconnect(); activity.disconnect()
			window.removeEventListener('resize', schedule)
			window.removeEventListener('scroll', schedule)
			document.removeEventListener('pointerdown', outside)
			document.removeEventListener('keydown', key)
			cancelAnimationFrame(frame)
		}
	}, [hint, dismiss])

	return { hint, map, bubble, show, dismiss, leaveSoon, cancelLeave: () => window.clearTimeout(leave.current) }
}

export function Stack() {
	const [project, setProject] = useState(0)
	const [active, setActive] = useState(3)
 const groups = [{title:"All tools", tools:STACK_CHAPTERS.flatMap(c=>c.tools)}, ...STACK_CHAPTERS]
	const figure = useRef<HTMLElement>(null)
	const { hint, map, bubble, show, dismiss, leaveSoon, cancelLeave } = useToolHint()
	const fineMotion = useMedia(desktopMotion)
	const selectedStack = PROJECTS[project - 1]?.stack
	const tools = selectedStack ? new Set(selectedStack) : undefined
	function lift(e: PointerEvent<HTMLElement>) {
		if (!fineMotion || !figure.current) return
		const r = e.currentTarget.getBoundingClientRect()
		figure.current.style.setProperty('--qe-lift', `${(.5 - (e.clientY - r.top) / r.height) * 15}px`)
	}
	function chooseLayer(index: number) {
		dismiss()
		setActive(index)
	}
	function toolButton(tool: StackTool) {
		const selected = Boolean(hint?.open && hint.tool.slug === tool.slug)
		const details = toolDetails[tool.slug]
		const description = `qe-tool-info-${tool.slug}`
		return <>
			<button className="qe-tool-trigger" type="button" aria-expanded={selected} aria-describedby={description}
				onPointerEnter={e => { if (e.pointerType !== 'touch') show(tool, e.currentTarget, 'hover') }}
				onPointerLeave={e => { if (e.pointerType !== 'touch') leaveSoon(e.currentTarget) }}
				onFocus={e => { if (e.currentTarget.matches(':focus-visible')) show(tool, e.currentTarget, 'focus') }}
				onBlur={e => dismiss(e.currentTarget)}
				onClick={e => show(tool, e.currentTarget, 'tap')}>
				<svg viewBox="0 0 24 24" aria-hidden="true" data-tool={tool.slug}>
      <use href={toolLogos+'#'+tool.slug}/>
    </svg>{tool.name}
			</button>
			<span id={description} hidden>{details}</span>
		</>
	}
	return <section className="chapter qe-section qe-stack" id="stack" aria-label="Stack">
		<Mast title="Stack"><div className="qe-filters" role="group" aria-label="Highlight tools by project">
			{stackNames.map((name, i) => <button key={name} type="button" onClick={() => { dismiss(); setProject(i); if(i){const list=PROJECTS[i-1].stack;const counts=STACK_CHAPTERS.map(c=>c.tools.filter(t=>list?.includes(t.slug)).length);setActive(1+counts.indexOf(Math.max(...counts)))} }} aria-pressed={i === project}>{name}</button>)}
		</div></Mast>
		<div className="qe-stack-map" ref={map} onPointerMove={lift} onPointerLeave={() => figure.current?.style.removeProperty('--qe-lift')}>
			<figure className="qe-cutaway" ref={figure}>
				<svg viewBox="0 0 400 530" role="group" aria-label="Technology layers" className="qe-plates">
					{STACK_CHAPTERS.map((c, i) => <g key={c.title} data-layer={i} className={i === active ? 'qe-active' : ''} style={{'--qe-depth':i-2} as CSSProperties}
						role="button" aria-label={c.title} aria-pressed={i === active} tabIndex={0} onFocus={() => chooseLayer(i)}
						onPointerEnter={e => { if (e.pointerType !== 'touch') chooseLayer(i) }} onClick={() => chooseLayer(i)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); chooseLayer(i) } }}>
						<g transform={`translate(0 ${76 * i + 15})`}><path className="qe-cut" d="M15 99v8l185 86 185-86v-8Z"/><path className="qe-plate" d={plateShape}/></g>
					</g>).reverse()}
				</svg>
				<figcaption>{stackLabels.map((label, i) => <span className="qe-layer-label" key={label} aria-hidden={i !== active}>{label[0].toUpperCase() + label.slice(1)}</span>)}</figcaption>
			</figure>
			<div className="qe-stack-rows" data-spotlight={hint?.open || undefined} data-all={active===0||undefined}>{groups.map((c, i) => <div className="qe-stack-row" key={c.title} data-layer-current={i === active || undefined} data-group={i}
				onClick={e => { if (e.target instanceof Element && !e.target.closest('button')) chooseLayer(i) }}>
				<button type="button" aria-label={`Highlight ${c.title} layer`} aria-pressed={i === active}
					onClick={() => chooseLayer(i)} >
					{c.title}<sup>{tools ? c.tools.filter(t=>tools.has(t.slug)).length : c.tools.length}</sup>
				</button>
				<ul>{i===active&&tools&&!c.tools.some(t=>tools.has(t.slug))&&<li className="no-match">No matching tools</li>}{(i===active?c.tools:[]).filter(tool=>!tools||tools.has(tool.slug)).map(tool => (
					<li key={tool.slug} className={tools ? tools.has(tool.slug) ? 'qe-used' : 'qe-muted' : undefined} data-hint={hint?.open && hint.tool.slug === tool.slug || undefined}>{toolButton(tool)}</li>
				))}</ul>
			</div>)}</div>
			{hint && <div key={hint.tool.slug} ref={bubble} className="qe-tool-tip" aria-hidden="true" data-open={hint.open} data-source={hint.source}
				onPointerEnter={cancelLeave} onPointerLeave={() => leaveSoon()}>
				<strong>{hint.tool.name}</strong><p>{toolDetails[hint.tool.slug]}</p>
			</div>}
		</div>
	</section>
}
