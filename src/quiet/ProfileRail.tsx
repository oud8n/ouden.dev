import { About, Experience, Stack } from './Editorial'
import './profile-rail.css'

const sections = ['about', 'experience', 'stack']
export function ProfileRail({ onProject }: { onProject: (index: number) => void }) {
	return <div id="rail">
		<div id="pin"><nav id="railnav" aria-label="Profile sections">
			{sections.map(id => <a key={id} href={'#' + id} data-slide>{id[0].toUpperCase() + id.slice(1)}</a>)}
			<a href="#notes" className="rail-skip">Skip<span> to notes</span> ↓</a>
			<span className="rail-progress" aria-hidden="true"/>
		</nav><div id="track"><About/><Experience onProject={onProject}/><Stack/></div></div>
	</div>
}
