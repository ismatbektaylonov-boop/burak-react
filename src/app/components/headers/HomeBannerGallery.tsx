import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'

const banners = [
	{ src: '/img/banner2.png', name: 'Salmon rolls and sashimi' },
	{ src: '/img/banner3.png', name: 'Salmon sashimi platter' },
	{ src: '/img/banner4.png', name: 'Assorted sushi' },
	{ src: '/img/banner1.png', name: 'Salmon ramen' },
]

const wrap = (index: number) =>
	((index % banners.length) + banners.length) % banners.length

const distanceFromCenter = (slide: number, position: number) =>
	wrap(slide - position + banners.length / 2) - banners.length / 2

type Drag = {
	pointerId: number
	x: number
	y: number
	width: number
	start: number
	moving: boolean
}

export default function HomeBannerGallery() {
	const [position, setPosition] = useState(0)
	const [active, setActive] = useState(0)
	const [dragging, setDragging] = useState(false)
	const current = useRef(0)
	const target = useRef(0)
	const frame = useRef(0)
	const drag = useRef<Drag | null>(null)
	const buttons = useRef<(HTMLButtonElement | null)[]>([])
	const wheel = useRef({ last: 0, delta: 0, stepped: false })

	useEffect(() => () => cancelAnimationFrame(frame.current), [])

	function placeSlides(next: number) {
		current.current = next
		setPosition(next)
	}

	function goTo(next: number) {
		cancelAnimationFrame(frame.current)
		target.current = next
		setActive(wrap(next))

		const from = current.current
		if (from === next || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			placeSlides(next)
			return
		}

		const start = performance.now()
		const animate = (now: number) => {
			const progress = Math.min((now - start) / 520, 1)
			const eased = 1 - Math.pow(1 - progress, 3)
			placeSlides(from + (next - from) * eased)

			if (progress < 1) frame.current = requestAnimationFrame(animate)
		}
		frame.current = requestAnimationFrame(animate)
	}

	function selectBanner(index: number) {
		goTo(target.current + distanceFromCenter(index, target.current))
	}

	function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
		if (event.key === 'Home') selectBanner(0)
		else if (event.key === 'End') selectBanner(banners.length - 1)
		else if (event.key === 'ArrowRight') goTo(target.current + 1)
		else if (event.key === 'ArrowLeft') goTo(target.current - 1)
		else return

		event.preventDefault()
		buttons.current[wrap(target.current)]?.focus()
	}

	function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
		if (!event.isPrimary || event.button !== 0) return

		event.currentTarget.setPointerCapture(event.pointerId)
		drag.current = {
			pointerId: event.pointerId,
			x: event.clientX,
			y: event.clientY,
			width: event.currentTarget.clientWidth,
			start: current.current,
			moving: false,
		}
	}

	function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
		const gesture = drag.current
		if (!gesture || gesture.pointerId !== event.pointerId) return

		const deltaX = event.clientX - gesture.x
		if (!gesture.moving) {
			const deltaY = Math.abs(event.clientY - gesture.y)
			if (Math.abs(deltaX) < 8 || Math.abs(deltaX) < deltaY) return

			cancelAnimationFrame(frame.current)
			gesture.start = current.current
			gesture.moving = true
			setDragging(true)
		}

		placeSlides(gesture.start - deltaX / gesture.width)
	}

	function finishDrag(event: PointerEvent<HTMLDivElement>) {
		const gesture = drag.current
		if (!gesture || gesture.pointerId !== event.pointerId) return

		drag.current = null
		if (!gesture.moving) return

		setDragging(false)
		const delta = current.current - gesture.start
		const movedEnough = Math.abs(delta) > 0.09
		const direction = event.type === 'pointerup' && movedEnough ? Math.sign(delta) : 0
		const start = Math.round(gesture.start)
		const nearest = Math.round(current.current)
		goTo(nearest === start ? start + direction : nearest)
	}

	return (
		<div className='home-gallery' role='region' aria-roledescription='carousel' aria-label='Featured dishes'>
			<div
				className='home-gallery-viewport'
				data-dragging={dragging || undefined}
				onPointerDown={handlePointerDown}
				onPointerMove={handlePointerMove}
				onPointerUp={finishDrag}
				onPointerCancel={finishDrag}
				onLostPointerCapture={finishDrag}
				onWheel={event => {
					const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY)
					const delta = horizontal ? event.deltaX : event.shiftKey ? event.deltaY : 0
					if (!delta || event.ctrlKey || drag.current) return

					const now = event.timeStamp
					if (now - wheel.current.last > 160) {
						wheel.current.delta = 0
						wheel.current.stepped = false
					}
					wheel.current.last = now
					wheel.current.delta += delta * (event.deltaMode === 0 ? 1 : 16)

					if (!wheel.current.stepped && Math.abs(wheel.current.delta) >= 36) {
						wheel.current.stepped = true
						goTo(target.current + Math.sign(wheel.current.delta))
					}
				}}
			>
				{banners.map((banner, index) => {
					const offset = distanceFromCenter(index, position)
					const distance = Math.abs(offset)
					const reach = Math.min(distance, 1.6)
					// Project each banner along an arc, with the center banner facing forward.
					const sag = 2.2 - Math.sqrt(2.2 ** 2 - reach ** 2)
					const angle = Math.sign(offset) * Math.asin(reach / 2.2)

					return (
						<div
							key={banner.src}
							className='home-gallery-slide'
							aria-hidden='true'
							style={{
								transform: `translate3d(${-50 + offset * 89}%, ${-50 + sag * 24}%, ${-sag * 120}px) rotate(${angle * 24}deg) rotateY(${angle * -40}deg)`,
								zIndex: Math.round(100 - distance * 20),
							}}
						>
							<img
								src={banner.src}
								alt=''
								draggable={false}
								decoding={index === 0 ? 'auto' : 'async'}
							/>
						</div>
					)
				})}
			</div>
			<div className='home-gallery-controls' onKeyDown={handleKeyDown}>
				{banners.map((banner, index) => (
					<button
						key={banner.src}
						ref={button => { buttons.current[index] = button }}
						type='button'
						aria-label={`Show ${banner.name}, ${index + 1} of ${banners.length}`}
						aria-current={active === index ? 'true' : undefined}
						tabIndex={active === index ? 0 : -1}
						onClick={() => selectBanner(index)}
					/>
				))}
			</div>
			<span className='home-gallery-status' aria-live='polite'>
				{banners[active].name}, {active + 1} of {banners.length}
			</span>
		</div>
	)
}
