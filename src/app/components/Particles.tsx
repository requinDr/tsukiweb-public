import { type CSSProperties, memo, useEffect, useRef, useState } from "react"
import styles from "./particles.module.scss"

const PARTICLE_COUNT = 40
const PARTICLE_BASE_SIZE = 3
const COLOR = "153, 255, 255"
const SPRITE_SIZE = 32
const MOUSE_RADIUS = 100
const MOUSE_RADIUS_SQ = MOUSE_RADIUS * MOUSE_RADIUS
const STAR_DENSITY = 1 / 16000
const BRIGHT_STAR_DENSITY = 1 / 140000
const STAR_COLORS = ["#fff", "#fff", "hsl(198 100% 85%)", "hsl(210 100% 90%)"]
const STAR_GROUPS = [
	{ duration: "7s", delay: "0s" },
	{ duration: "4.5s", delay: "-2.3s" },
	{ duration: "10s", delay: "-6.1s" },
]

function makeGlowSprite() {
	const sprite = document.createElement("canvas")
	sprite.width = sprite.height = SPRITE_SIZE
	const ctx = sprite.getContext("2d")!
	const r = SPRITE_SIZE / 2
	const gradient = ctx.createRadialGradient(r, r, 0, r, r, r)
	gradient.addColorStop(0, "rgb(255 255 255 / 100%)")
	gradient.addColorStop(.18, "rgb(200 245 255 / 90%)")
	gradient.addColorStop(.45, "rgb(120 210 255 / 28%)")
	gradient.addColorStop(1, "rgb(120 210 255 / 0%)")
	ctx.fillStyle = gradient
	ctx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE)
	return sprite
}

interface Particle {
	x: number; y: number; vx: number; vy: number;
	baseSize: number; life: number; vLife: number;
}

interface Props {
	active: boolean
}

/**
 * Interactive particles that react to the mouse
 */
const Particles = ({ active }: Props) => {
	const canvasRef = useRef<HTMLCanvasElement>(null)
	const starsRefs = useRef<(HTMLCanvasElement | null)[]>([])
	const [starGroups] = useState(() =>
		window.matchMedia("(pointer: coarse)").matches ? STAR_GROUPS.slice(0, 1) : STAR_GROUPS)
	const pointer = useRef({ x: -1000, y: -1000 })
	const particles = useRef<Particle[]>([])
	const dimensions = useRef({ width: 0, height: 0 })
	const setActiveRef = useRef<(active: boolean)=>void>(null)

	useEffect(() => {
		const contexts = starsRefs.current
			.map(canvas => canvas?.getContext("2d", { alpha: true }))
			.filter((ctx): ctx is CanvasRenderingContext2D => !!ctx)
		if (contexts.length === 0) return
		const glow = makeGlowSprite()

		const drawStars = () => {
			const dpr = Math.min(window.devicePixelRatio || 1, 2)
			const { width, height } = contexts[0].canvas.getBoundingClientRect()
			for (const ctx of contexts) {
				ctx.canvas.width = Math.floor(width * dpr)
				ctx.canvas.height = Math.floor(height * dpr)
				ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
				ctx.clearRect(0, 0, width, height)
			}

			const pick = () => contexts[Math.floor(Math.random() * contexts.length)]

			const count = Math.round(width * height * STAR_DENSITY)
			for (let i = 0; i < count; i++) {
				const ctx = pick()
				ctx.globalAlpha = 0.4 + Math.random() * 0.6
				ctx.fillStyle = STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)]
				ctx.beginPath()
				ctx.arc(Math.random() * width, Math.random() * height, 0.4 + Math.random() * 0.5, 0, Math.PI * 2)
				ctx.fill()
			}

			const brightCount = Math.max(3, Math.round(width * height * BRIGHT_STAR_DENSITY))
			for (let i = 0; i < brightCount; i++) {
				const ctx = pick()
				const x = Math.random() * width
				const y = Math.random() * height * 0.7
				const size = 7 + Math.random() * 7
				ctx.globalAlpha = 0.7 + Math.random() * 0.3
				ctx.drawImage(glow, x - size / 2, y - size / 2, size, size)
				ctx.globalAlpha *= 0.35
				ctx.drawImage(glow, x - size * 1.6, y - .5, size * 3.2, 1)
				ctx.drawImage(glow, x - .5, y - size * 1.6, 1, size * 3.2)
			}
			for (const ctx of contexts) ctx.globalAlpha = 1
		}

		drawStars()
		window.addEventListener("resize", drawStars, { passive: true })
		return () => window.removeEventListener("resize", drawStars)
	}, [])

	useEffect(() => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
		let raf = 0

		const canvas = canvasRef.current
		if (!canvas) return
		const ctx = canvas.getContext("2d", { alpha: true })
		if (!ctx) return

		const initParticle = (first = false): Particle => ({
			x: Math.random() * dimensions.current.width,
			y: dimensions.current.height + (first ? Math.random() * 600 : 20),
			vx: (Math.random() - 0.5) * 0.4,
			vy: -(Math.random() * 0.4 + 0.2),
			baseSize: Math.random() * PARTICLE_BASE_SIZE + 1,
			life: 0,
			vLife: 0.001 + Math.random() * 0.002,
		})

		const resize = () => {
			const dpr = Math.min(window.devicePixelRatio || 1, 2)
			const rect = canvas.getBoundingClientRect()
			dimensions.current.width = rect.width
			dimensions.current.height = rect.height
			canvas.width = Math.floor(rect.width * dpr)
			canvas.height = Math.floor(rect.height * dpr)
			ctx.setTransform(1, 0, 0, 1, 0, 0)
			ctx.scale(dpr, dpr)
			particles.current = Array.from({ length: PARTICLE_COUNT }, () => initParticle(true))
		}

		const onPointerMove = (e: PointerEvent) => {
			pointer.current.x = e.clientX
			pointer.current.y = e.clientY
		}

		resize()
		window.addEventListener("resize", resize, { passive: true })
		window.addEventListener("pointermove", onPointerMove, { passive: true })

		const draw = () => {
			ctx.clearRect(0, 0, dimensions.current.width, dimensions.current.height)
			ctx.fillStyle = `rgb(${COLOR})`

			for (let i = 0; i < particles.current.length; i++) {
				const p = particles.current[i]
				const dx = pointer.current.x - p.x
				const dy = pointer.current.y - p.y
				const distSq = dx * dx + dy * dy

				if (distSq < MOUSE_RADIUS_SQ) {
					const force = (MOUSE_RADIUS - Math.sqrt(distSq)) / MOUSE_RADIUS
					p.x -= dx * force * 0.05
					p.y -= dy * force * 0.05
				}

				p.x += p.vx
				p.y += p.vy
				p.life += p.vLife

				if (p.y < -20 || p.life > 1) {
					particles.current[i] = initParticle()
					continue
				}

				let alpha = 1
				if (p.life < 0.1) alpha = p.life / 0.1
				else if (p.life > 0.8) alpha = 1 - (p.life - 0.8) / 0.2

				const size = p.baseSize * (Math.sin(p.life * 10) * 0.4 + 1)

				ctx.globalAlpha = Math.max(0, alpha * 0.3)
				ctx.beginPath()
				ctx.arc(p.x, p.y, size, 0, Math.PI * 2)
				ctx.fill()
			}

			ctx.globalAlpha = 1
			raf = requestAnimationFrame(draw)
		}

		const start = () => {
			if (!raf) raf = requestAnimationFrame(draw)
		}

		const stop = () => {
			if (raf) cancelAnimationFrame(raf)
			raf = 0
		}

		const setActive = (value: boolean) => value ? start() : stop()
		setActiveRef.current = setActive

		return () => {
			stop()
			if (setActiveRef.current === setActive) setActiveRef.current = null
			window.removeEventListener("resize", resize)
			window.removeEventListener("pointermove", onPointerMove)
		}
	}, [])

	useEffect(() => {
		setActiveRef.current?.(active)
	}, [active])

	return (
		<div className={styles.particles} data-active={active} aria-hidden>
			{starGroups.map(({ duration, delay }, i) =>
				<canvas key={i} ref={el => { starsRefs.current[i] = el }} className={styles.stars}
					style={{ "--twinkle-duration": duration, "--twinkle-delay": delay } as CSSProperties} />
			)}
			<canvas ref={canvasRef} />
		</div>
	)
}

export default memo(Particles)