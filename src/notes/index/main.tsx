import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../../coast'
import '../../quiet/theme.css'
import '../note.scss'
import { NotesIndex } from './NotesIndex'

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<NotesIndex />
	</StrictMode>,
)
