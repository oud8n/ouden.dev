import { useCallback, useState } from 'react'
import { flushSync } from 'react-dom'
import { reducedMotion } from './motion'

export function useSiteTheme() {
	const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark-theme'))
	const toggleTheme = useCallback(() => {
		const update = () => {
			const next = document.documentElement.classList.toggle('dark-theme')
			flushSync(() => setDark(next))
			try { localStorage.setItem('theme', next ? 'dark' : 'light') } catch { return }
		}
		if (!document.startViewTransition || matchMedia(reducedMotion).matches || document.querySelector('dialog[open]')) {
			update()
			return
		}
		void document.startViewTransition(update).ready.catch(() => {})
	}, [])
	return { dark, toggleTheme }
}
