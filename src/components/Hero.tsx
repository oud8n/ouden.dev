import { useEffect, useRef, useState, type RefObject } from 'react'
import { trainFrames, trainMotion, trainPoster } from '../assets/quiet'
import { GITHUB_URL } from '../data/content'
import { useMusicPlayer } from '../hooks/useMusicPlayer'
import { reducedMotion, useMedia } from '../quiet/motion'

const initialFrame = 6

export function Hero({ cover }: { cover: RefObject<HTMLElement | null> }) {
	const media = useRef<HTMLVideoElement>(null)
	const { audioRef, isPlaying, hasError, toggle: toggleMusic } = useMusicPlayer()
	const reduced = useMedia(reducedMotion)
	const [wantsPlay, setWantsPlay] = useState<boolean | null>(null)
	const [inView, setInView] = useState(false)
	const [startsAtCover] = useState(() => ['', '#top', '#hero-top'].includes(location.hash))
	const [seenCover, setSeenCover] = useState(startsAtCover)
	const [posterReady, setPosterReady] = useState(false)
	const [animated, setAnimated] = useState(false)
	const [frame, setFrame] = useState(initialFrame)
	const [userFrame, setUserFrame] = useState(initialFrame)
	const [blocked, setBlocked] = useState(false)
	const requested = (wantsPlay ?? !reduced) && inView && !blocked && (posterReady || wantsPlay === true)
	useEffect(() => {
		const el = cover.current
		if (!el) return
		let visible = false
		let arrivalFrame = 0
		const sync = () => {
			const shown = visible && !document.hidden
			setInView(shown)
			if (shown) setSeenCover(true)
		}
		const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() })
		if (startsAtCover) observer.observe(el)
		else {
			arrivalFrame = requestAnimationFrame(() => {
				arrivalFrame = requestAnimationFrame(() => observer.observe(el))
			})
		}
		document.addEventListener('visibilitychange', sync)
		return () => {
			cancelAnimationFrame(arrivalFrame)
			observer.disconnect()
			document.removeEventListener('visibilitychange', sync)
		}
	}, [cover, startsAtCover])
	useEffect(() => {
		const video = media.current
		if (!video) return
		if (!requested) { video.pause(); return }
		let cancelled = false
		if (!video.src) video.src = trainMotion
		video.play().catch(() => { if (!cancelled) setBlocked(true) })
		return () => { cancelled = true; video.pause() }
	}, [requested])
	useEffect(() => {
		const video = media.current
		if (!video || !animated || !video.requestVideoFrameCallback) return
		let token = 0
		const display = (_:number, metadata: VideoFrameCallbackMetadata) => {
			if (video.duration > 0) setFrame(Math.min(trainFrames.length - 1, Math.floor(metadata.mediaTime / video.duration * trainFrames.length)))
			token = video.requestVideoFrameCallback(display)
		}
		token = video.requestVideoFrameCallback(display)
		return () => video.cancelVideoFrameCallback(token)
	}, [animated])
	function choose(index: number) {
		const next = (index + trainFrames.length) % trainFrames.length
		setWantsPlay(false)
		setUserFrame(next)
		setFrame(next)
		if (media.current && media.current.duration > 0) media.current.currentTime = (next + .05) * media.current.duration / trainFrames.length
	}
	function toggle() {
		if (animated) choose(frame)
		else { setBlocked(false); setWantsPlay(true) }
	}
	return <section className="quiet-hero" id="hero-top" aria-label="Introduction">
		<div className="voyage"><figure className="cover" ref={cover}>
			<div className="cover-art" aria-hidden="true">
				{seenCover && <img alt="" src={userFrame === initialFrame ? trainPoster : trainFrames[userFrame]}
					fetchPriority="high" onLoad={() => setPosterReady(true)} onError={() => setPosterReady(true)}/>}
				<video ref={media} muted playsInline loop preload="none" className={animated ? 'running' : ''} onPlaying={() => setAnimated(true)} onPause={() => setAnimated(false)} onError={() => setBlocked(true)}/>
			</div>
			<div className="nameplate"><h1>Ouden</h1></div>
			<figcaption className="film">
				<button className="track-toggle" onClick={toggleMusic} aria-pressed={isPlaying} aria-label={(isPlaying ? 'Pause' : 'Play') + ' Hugo TSR — Fenêtre Sur Rue'}><b>{isPlaying ? 'Ⅱ' : '♫'}</b> Hugo TSR — Fenêtre Sur Rue</button>
				<audio ref={audioRef} preload="none" loop src={import.meta.env.BASE_URL + 'Hugo TSR - Fenêtre Sur Rue.mp3'}/>
				{hasError && <span role="status" className="audio-status">Audio unavailable.</span>}
				<div className="filmstrip" role="group" aria-label="Film frames">{trainFrames.map((url, i) => <button key={url} onClick={() => choose(i)} aria-label={'Frame ' + (i + 1)} aria-pressed={i === frame}/>)}</div>
				<div className="scan"><button onClick={toggle} aria-pressed={animated} aria-label={animated ? 'Pause film' : 'Play film'}>{animated ? 'Ⅱ Pause' : '▶ Play'}</button><button onClick={() => choose(frame - 1)} aria-label="Previous frame">←</button><button onClick={() => choose(frame + 1)} aria-label="Next frame">→</button></div>
			</figcaption>
		</figure></div>
		<div id="intro" className="identity"><figure className="reel"><figcaption>Ouden on film<button>Pause</button></figcaption></figure><div className="role">Fullstack developer<br/>from the <em className="title-emphasis">Netherlands</em><span>.</span></div>
			<div className="intro"><p>I work remotely at <a href="https://taskforce.now/">Taskforce</a> building products for clients. I also build my own, including <a href="#project-physics-ai">physics.ai</a> and <a href="#project-chronly">chronly</a>.</p>
			<div className="actions"><a className="cta" href="#contact">Get in touch</a><a href={GITHUB_URL}>GitHub</a><a href={import.meta.env.BASE_URL + 'cv.pdf'}>CV</a></div></div>
		</div>
	</section>
}
