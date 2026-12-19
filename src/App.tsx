import { lazy, Suspense, useCallback, useRef, useEffect, useLayoutEffect, useState } from 'react'
import { quietLicenses } from './assets/quiet'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { ProfileRail } from './quiet/ProfileRail'
import { Notes } from './components/Notes'
import { Projects } from './components/Projects'
import { Contact } from './components/Contact'
import { useSiteTheme } from './quiet/theme'
import { mountStage } from './stage'
import './quiet/theme.css'
import './quiet/home.css'

const Terminal = lazy(() => import('./components/Terminal').then(m => ({ default: m.Terminal })))

export default function App() {
	useLayoutEffect(mountStage, [])
	const { dark, toggleTheme } = useSiteTheme()
	const [terminal, setTerminal] = useState<'idle' | 'open' | 'closed'>('idle')
	const [project, setProject] = useState(0)
	const cover = useRef<HTMLElement>(null)
	const end = useRef<HTMLElement>(null)
	const closeTerminal = useCallback(() => setTerminal('closed'), [])
	useEffect(() => {
		function key(e: KeyboardEvent) {
			if ((e.key !== '~' && e.key !== '`') || e.ctrlKey || e.metaKey || e.altKey || e.repeat || !(e.target instanceof Element) || e.target.closest('input,textarea,[contenteditable="true"]') || document.querySelector('dialog[open]')) return
			e.preventDefault(); setTerminal('open')
		}
		window.addEventListener('keydown', key)
		return () => window.removeEventListener('keydown', key)
	}, [])
	return <div className="quiet-site" id="top">
		<link rel="license" href={quietLicenses}/>
		<a className="skip-link" href="#about">Skip to content</a>
		<Header cover={cover} dark={dark} onTheme={toggleTheme} onTerminal={() => setTerminal('open')}/>
		<main><Hero cover={cover}/><div id="chapters">
			<ProfileRail onProject={setProject}/><Notes/><Projects index={project} onProject={setProject}/>
		</div></main>
		<Contact end={end} onTerminal={() => setTerminal('open')}/>
		{terminal !== 'idle' && <Suspense fallback={null}><Terminal open={terminal === 'open'} onClose={closeTerminal} onToggleTheme={toggleTheme}/></Suspense>}
	</div>
}
