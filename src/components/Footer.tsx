export function Footer({ onTerminal }: { onTerminal: () => void }) {
	return <div className="colophon"><span>© 2026 ouden</span><button onClick={onTerminal}>&gt;_ Terminal · ~</button><a href="#top">Back to top ↑</a></div>
}
