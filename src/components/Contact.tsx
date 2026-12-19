import type { RefObject } from 'react'
import { footerGrain } from '../assets/quiet'
import { Footer } from './Footer'
import { CONTACTS } from '../data/content'

const texture = 'WE KEEP THE RECORD. WHO KEEPS THE MOMENT?　'.repeat(4)

export function Contact({ end, onTerminal }: { end: RefObject<HTMLElement | null>; onTerminal: () => void }) {
	return <footer id="contact" className="contact" ref={end} aria-labelledby="contact-title" tabIndex={-1}>
		<div className="printfield" aria-hidden="true"><div className="printblock"><div className="type-texture">{Array.from({ length: 42 }, (_, i) => <span key={i}>{texture}</span>)}</div><div className="grain" style={{ backgroundImage: 'url(' + footerGrain + ')' }}/></div></div>
		<div className="zoom-content"><div className="contact-copy"><h2 id="contact-title">Get in touch<span>.</span></h2>
			<p>Open to remote work. Email is best for job offers, Telegram for a quick chat.</p>
		</div>
		<div className="contact-links">{CONTACTS.map(c => <a key={c.id} href={c.url}><small>{c.name} ↗</small>{c.handle}</a>)}</div>
		<Footer onTerminal={onTerminal}/>
	</div></footer>
}
