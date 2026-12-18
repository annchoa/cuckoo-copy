export interface Point {
	x: number
	y: number
}

/**
 * Packs circles into one compact group around the origin.
 * Each circle touches at least one other circle, with `gap` pixels between them.
 * The result has the same order as `radii`.
 */
export function packCircles(radii: number[], gap: number): Point[] {
	const centers: Point[] = new Array(radii.length)
	const placed: number[] = []

	// Large circles first: they form the core and small ones fill the sides.
	const order = radii.map((_, index) => index).sort((a, b) => radii[b] - radii[a])

	for (const index of order) {
		centers[index] = placed.length === 0 ? { x: 0, y: 0 } : bestSpot(index, placed)
		placed.push(index)
	}
	return centers

	function bestSpot(index: number, others: number[]): Point {
		const candidates = candidateSpots(index, others)
		const free = candidates.filter((spot) => others.every((other) => !overlaps(index, spot, other)))
		return free.reduce((best, spot) => (fromOrigin(spot) < fromOrigin(best) ? spot : best))
	}

	// A new circle that touches two placed circles has two possible spots.
	// With one placed circle, it can touch on any side: eight angles are enough.
	function candidateSpots(index: number, others: number[]): Point[] {
		const spots: Point[] = []
		for (const a of others) {
			for (let step = 0; step < 8; step++) {
				const angle = (step * Math.PI) / 4
				const distance = radii[a] + radii[index] + gap
				spots.push({
					x: centers[a].x + distance * Math.cos(angle),
					y: centers[a].y + distance * Math.sin(angle),
				})
			}
			for (const b of others) {
				if (b > a) spots.push(...spotsTouchingBoth(index, a, b))
			}
		}
		return spots
	}

	function spotsTouchingBoth(index: number, a: number, b: number): Point[] {
		const da = radii[a] + radii[index] + gap
		const db = radii[b] + radii[index] + gap
		const dx = centers[b].x - centers[a].x
		const dy = centers[b].y - centers[a].y
		const d = Math.hypot(dx, dy)
		if (d > da + db || d < Math.abs(da - db)) return []

		const along = (da * da - db * db + d * d) / (2 * d)
		const across = Math.sqrt(Math.max(0, da * da - along * along))
		const baseX = centers[a].x + (along * dx) / d
		const baseY = centers[a].y + (along * dy) / d
		return [
			{ x: baseX + (across * dy) / d, y: baseY - (across * dx) / d },
			{ x: baseX - (across * dy) / d, y: baseY + (across * dx) / d },
		]
	}

	function overlaps(index: number, spot: Point, other: number): boolean {
		const minDistance = radii[index] + radii[other] + gap
		// The small tolerance keeps touching circles from counting as overlapping.
		return Math.hypot(spot.x - centers[other].x, spot.y - centers[other].y) < minDistance - 0.001
	}

	function fromOrigin(spot: Point): number {
		return Math.hypot(spot.x, spot.y)
	}
}
