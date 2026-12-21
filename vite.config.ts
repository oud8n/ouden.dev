import babel from '@rolldown/plugin-babel'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Connect, type Plugin } from 'vite'

const root = import.meta.dirname
const base = '/ouden.dev/'
const articles = readdirSync(resolve(root, 'notes'), { withFileTypes: true })
	.filter(dir => dir.isDirectory())
	.map(dir => `notes/${dir.name}/index.html`)
const pages = ['index.html', 'work/index.html', 'notes/index.html', 'cv/cv.html', ...articles]

function localNowPlaying(): Plugin {
	const serve: Connect.NextHandleFunction = async (req, res, next) => {
		if (req.url?.split('?')[0] !== `${base}api/now`) return next()
		res.setHeader('content-type', 'application/json; charset=utf-8')
		res.setHeader('cache-control', 'no-store')
		const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress || '')
		if (req.method !== 'GET' || !local) {
			res.statusCode = local ? 405 : 403
			return res.end('{}')
		}
		try {
			const upstream = await fetch('http://127.0.0.1:43214/now', { signal: AbortSignal.timeout(7500), redirect: 'error' })
			if (!upstream.ok) throw new Error()
			const data: unknown = await upstream.json()
			if (!data || typeof data !== 'object') return res.end('{}')
			const track = data as Record<string, unknown>
			if (typeof track.id !== 'string' || !/^[a-zA-Z0-9]{22}$/.test(track.id) || typeof track.name !== 'string' || typeof track.artist !== 'string') return res.end('{}')
			const image = typeof track.image === 'string' && track.image.startsWith('https://i.scdn.co/image/') ? track.image : undefined
			res.end(JSON.stringify({ id: track.id, artist: track.artist, name: track.name, image }))
		} catch {
			res.end('{}')
		}
	}
	return {
		name: 'volume-local-now-playing',
		configureServer: server => { server.middlewares.use(serve) },
		configurePreviewServer: server => { server.middlewares.use(serve) },
	}
}

export default defineConfig({
	base,
	publicDir: 'volume-media',
	plugins: [
		react(), babel({ presets: [reactCompilerPreset()] }),
		...(process.env.VITE_NOW_PLAYING === '1' ? [localNowPlaying()] : []),
	],
	server: { host: '127.0.0.1' },
	preview: { host: '127.0.0.1' },
	build: { rollupOptions: { input: pages.map(page => resolve(root, page)) } },
})
