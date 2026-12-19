import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../../coast'
import '../../quiet/theme.css'
import '../note.scss'
import { LlmNote } from './LlmNote'

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<LlmNote />
	</StrictMode>,
)
