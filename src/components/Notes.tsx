import { NOTES, NOTES_UPCOMING } from '../data/content'

const home = import.meta.env.BASE_URL + 'notes/'

export function Notes() {
	return <section id="notes" className="contents outer-section" aria-labelledby="notes-title" tabIndex={-1}>
		<div className="zoom-content"><div className="section-rule"><h2 id="notes-title">Notes</h2></div>
		<div className="shelf">{NOTES.map(note => {
			const title = 'quiet-note-' + note.slug
			return <a key={note.slug} className="story" href={home + note.slug + '/'} aria-labelledby={title}>
				<small className="story-meta">
					<span className="story-topic">{note.tags[0]}</span>
					<span className="story-edition">{note.date}<span aria-hidden="true"> · </span>{note.readTime}</span>
				</small>
				<strong id={title}>{note.title}</strong>
				<svg className="story-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
					<path d="M3 12h16m-6-6 6 6-6 6"/>
				</svg>
			</a>
		})}</div>
		<details><summary>On the desk <small>{String(NOTES_UPCOMING.length).padStart(2, '0')}</small></summary>
			<div className="desk-items">{NOTES_UPCOMING.map(n => <article key={n.title}><small className="rubric">{n.status}</small><b>{n.title}</b><p>{n.pitch}</p></article>)}</div>
		</details><a className="more" href={home}>All notes ↗</a>
	</div></section>
}
