import {trainFrames,trainPoster} from '../assets/quiet'
import './folio.css'
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { GITHUB_REPOS_URL, NOTES, PROJECTS, type Project } from '../data/content'
import '../quiet/projects.css'

const root = import.meta.env.BASE_URL
const ids = PROJECTS.map(({ name }) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-'))
const last = PROJECTS.length - 1

function label(project: Project) {
	return project.name === 'this site' ? 'ouden.dev' : project.name
}

function fragmentIndex(fragment: string) {
	let value: string
	try { value = decodeURIComponent(fragment.slice(1)).toLowerCase() } catch { return -1 }
	if (value === 'project-sheet') return 0
	if (/^file-tab-\d+$/.test(value)) {
		const tab = Number(value.slice(9))
		return tab <= last ? tab : -1
	}
	const id = value.replace(/^projects?[/-]/, '').replace(/[.\s]+/g, '-')
	return ids.indexOf(id === 'ouden-dev' ? 'this-site' : id)
}

function ProjectPrint({project}:{project:Project}){
 const modal=useRef<HTMLDialogElement>(null)
 const [frame,setFrame]=useState(7)
 const img=project.name==='Nymph'?'projects/nymphe.png':project.image
 if(img)return <>
 <button className="inspect" type="button" aria-label={'Enlarge '+label(project)} onClick={()=>modal.current?.showModal()}>
 <img src={root+img} alt={label(project)+' interface'} decoding="async" loading="lazy"/><span>Enlarge ＋</span>
 </button>
 <dialog ref={modal} className="large-print" aria-label={label(project)} onClick={()=>modal.current?.close()} onKeyDown={e=>e.stopPropagation()}>
 <button onClick={()=>modal.current?.close()}>Close ×</button>
 <img src={root+img} alt={label(project)+' interface'} loading="lazy"/></dialog></>
 if(project.name==='this site')return <a className="proof" aria-label="Return to the cover" href="#top"><img src={trainPoster} alt=""/><b>OUDEN</b></a>
 return <div className="cutfilm"><div className="monitor"><img src={trainFrames[frame]} alt=""/><output>{String(frame+1).padStart(2,'0')}</output></div><div className="scrubber"><div className="clips">{trainFrames.map(url=><img key={url} src={url} alt=""/>)}</div><div className="wave">{Array.from({length:112},(_,i)=><i key={i} style={{height:12+Math.abs(Math.cos(i*.32)*Math.sin(i*.72))*88+'%'}}/>)}</div><input type="range" min="0" max={trainFrames.length-1} aria-label="Film frame" value={frame} onChange={e=>setFrame(Number(e.target.value))}/></div></div>
}
function ProjectLinks({ project }: { project: Project }) {
	if (project.name === 'Nymph') {
		return <div className="file-links"><a href="https://nymphe.vercel.app/">Visit Nymphe <span aria-hidden="true">↗</span></a></div>
	}
	if (project.name === 'GoEdit') {
		return <div className="file-links"><a href="https://github.com/oud8n/goedit">View on GitHub <span aria-hidden="true">↗</span></a></div>
	}
	if (project.url) {
		return <div className="file-links"><a href={project.url}>View on GitHub ↗</a></div>
	}
	if (project.name !== 'physics.ai') return null
	return <div className="file-links">
		{NOTES.slice(0, 2).map(note => <a key={note.slug} href={root + 'notes/' + note.slug + '/'} title={note.title} aria-label={note.title}>
			{note.slug === 'credits' ? 'Credits note' : 'LLM physics note'} ↗
		</a>)}
	</div>
}

function ProjectSheet({project,position,showing,onClose,leaving=false}:{leaving?:boolean;project:Project;position:number;showing:boolean;onClose:()=>void}){
 return <article className="folio-page" data-i={position} hidden={!showing&&!leaving} inert={!showing} data-leaving={leaving||undefined} id={'file-sheet-'+ids[position]} role="tabpanel" aria-labelledby={'file-tab-'+position}>
 <div className="folio-label"><span><i>0{position+1}</i>{project.status ?? (position===1?'Time tracking for Hyprland':'Open source portfolio')}</span><button aria-label={'Close '+label(project)} onClick={onClose}>Close ×</button></div>
 <div className="spread">
 <figure>{(showing||leaving) && <ProjectPrint project={project}/>}</figure>
 <div className="folio-text"><h3>{label(project)}</h3><p>{project.desc}</p>
 <div className="materials">{project.tags.map(tag=><span key={tag}>{tag}</span>)}</div><ProjectLinks project={project}/></div>
 </div></article>
}
export function Projects({ index, onProject }: { index: number; onProject: (index: number) => void }) {
	const [previous,setPrevious]=useState(-1)

	const [open, setOpen] = useState(() => fragmentIndex(location.hash) >= 0)
	const section = useRef<HTMLElement>(null)
	const tabs = useRef<HTMLDivElement>(null)
	const selected = index >= 0 && index <= last ? index : 0

	useEffect(()=>{
    if(previous<0)return
    const timer=window.setTimeout(()=>setPrevious(-1),1100)
    return ()=>window.clearTimeout(timer)
 },[previous,selected])

 function focusTab(position: number) {
		tabs.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[position]?.focus({ preventScroll: true })
	}

	useEffect(() => {
		let frame = 0

		function openFromLink(position: number, animate: boolean, keyboard = false) {
			onProject(position)
			setOpen(true)
			cancelAnimationFrame(frame)
			frame = requestAnimationFrame(() => {
				if (keyboard) focusTab(position)
				const target = section.current
				if (!target) return
				if (animate) return
				else target.scrollTop=0
			})
		}

		function restoreLink() {
			const position = fragmentIndex(location.hash)
			if (position >= 0) openFromLink(position, false)
			else if (location.hash === '#projects' || !location.hash) setOpen(false)
		}

		function followLink(event: MouseEvent) {
			if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || !(event.target instanceof Element)) return
			const link = event.target.closest<HTMLAnchorElement>('a[href]')
			if (!link || (link.target && link.target.toLowerCase() !== '_self') || link.hasAttribute('download')) return
			if (link.origin !== location.origin || link.pathname !== location.pathname || link.search !== location.search) return
			const position = fragmentIndex(link.hash)
			if (position < 0) return
			event.preventDefault()
			if (link.hash !== location.hash) history.pushState(history.state, '', link.hash)
			openFromLink(position, true, event.detail === 0 || (event instanceof PointerEvent && event.pointerType === ''))
		}

		window.addEventListener('hashchange', restoreLink)
		document.addEventListener('click', followLink)
		frame = requestAnimationFrame(restoreLink)
		return () => {
			window.removeEventListener('hashchange', restoreLink)
			document.removeEventListener('click', followLink)
			cancelAnimationFrame(frame)
		}
	}, [onProject])

	function choose(position: number) {
  if(open&&position===selected){close();return}

  setPrevious(open&&!matchMedia('(prefers-reduced-motion: reduce)').matches?selected:-1)
		setOpen(true)
        section.current?.scrollTo({top:0,behavior:"instant"})
		onProject(position)
		const hash = '#project-' + ids[position]
		if (location.hash !== hash) history.replaceState(history.state, '', hash)
	}

	function close() {
  section.current?.scrollTo({top:0,behavior:"instant"})
  setPrevious(selected)
		setOpen(false)
		if (fragmentIndex(location.hash) >= 0) history.replaceState(history.state, '', '#projects')
		focusTab(selected)
	}

	function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, position: number) {
		const key = event.key
		const next = key === 'ArrowRight' ? (position + 1) % PROJECTS.length
			: key === 'ArrowLeft' ? (position + last) % PROJECTS.length
			: key === 'Home' ? 0
			: key === 'End' ? last
			: -1
		if (next < 0) return
		event.preventDefault()
		choose(next)
		focusTab(next)
	}

	function escape(event: KeyboardEvent<HTMLDivElement>) {
		if (!open || event.key !== 'Escape') return
		event.preventDefault()
		close()
	}

	return <section id="projects" className="project-index outer-section" aria-labelledby="archive-title" ref={section}>
		<h2 id="archive-title" className="file-visually-hidden">Projects</h2>
		<div className="file-anchor-bank" aria-hidden="true">
			{ids.map(id => <span key={id} id={'project-' + id} />)}
		</div>
		<div className="file-index">

       <div className="file-scene folio archive" data-open={open} data-swap={open&&previous>=0||undefined} onKeyDown={escape}>
        <div className="files" ref={tabs} role="tablist" aria-label="Projects">
         {PROJECTS.map((project,i)=>{
          const current=open&&selected===i
          const leaving=previous===i&&!current
          return <div key={project.name} className="dossier" data-i={i} data-raised={current||undefined} data-return={leaving||undefined} style={{'--i':i} as CSSProperties}>
            <button type="button" className="leaf" id={'file-tab-'+i} role="tab" aria-selected={current} tabIndex={i===selected?0:-1} aria-controls={'file-sheet-'+ids[i]} onClick={()=>choose(i)} onKeyDown={e=>navigateTabs(e,i)}>
             <svg viewBox="0 0 240 52" preserveAspectRatio="none" aria-hidden="true"><path d="M0 52C19 52 9 0 32 0H208C231 0 221 52 240 52Z"/></svg>
             <span>{label(project)}</span>
            </button>
            <div className="stock"><ProjectSheet project={project} position={i} showing={current} leaving={leaving} onClose={close}/></div>
          </div>
         })}
        </div>
        <div className="pocket">
         <button type="button" className="cover-open" hidden={open} onClick={()=>{choose(selected);focusTab(selected)}} aria-label="Open projects">
           <span className="evidence" aria-hidden="true">
             <span className="proof-print print-rail"><img loading="lazy" decoding="async" src={trainFrames[7]} alt=""/><small>GoEdit</small></span>
             <span className="proof-print print-time"><img loading="lazy" decoding="async" src={root+'projects/chronly.webp'} alt=""/><small>chronly</small></span>
             <span className="proof-print print-exam"><img loading="lazy" decoding="async" src={root+'projects/physics-ai.webp'} alt=""/><small>physics.ai</small></span>
             <span className="proof-print print-shop"><img loading="lazy" decoding="async" src={root+'projects/nymphe.png'} alt=""/><small>Nymph</small></span>
             <span className="memo local">Keep it local.<br/><u>SQLite</u></span>
             <span className="memo test">Solve it twice.<br/>Check the answer!</span>
             <span className="memo export">4K or 720p?<br/>Export as MP4.</span>
             <span className="impression">Ouden.dev<br/><b>01 — 05</b></span>
             <span className="foil-main"><span>Projects</span></span>
           </span>
         </button>
         <div className="file-switch" hidden={!open}>
          {PROJECTS.map((project,i)=><button type="button" key={project.name} aria-pressed={i===selected} onClick={()=>choose(i)}>{label(project)}</button>)}
         </div>
        </div>
       </div>
            <a className="file-more" href={GITHUB_REPOS_URL}>More on GitHub <span aria-hidden="true">↗</span></a>
		</div>
	</section>
}
