import { describe, expect, it } from 'vitest'
import { packCircles } from './packCircles'

const GAP = 6

function distance(a: { x: number; y: number }, b: { x: number; y: number }) {
	return Math.hypot(a.x - b.x, a.y - b.y)
}

describe('packCircles', () => {
	const diameters = [130, 150, 160, 190, 220, 100]
	const radii = diameters.map((diameter) => diameter / 2)
	const centers = packCircles(radii, GAP)

	it('returns one center per circle, in the same order', () => {
		expect(centers).toHaveLength(radii.length)
	})

	it('puts a single circle at the origin', () => {
		expect(packCircles([50], GAP)).toEqual([{ x: 0, y: 0 }])
	})

	it('never overlaps two circles', () => {
		for (let i = 0; i < centers.length; i++) {
			for (let j = i + 1; j < centers.length; j++) {
				const minDistance = radii[i] + radii[j] + GAP
				expect(distance(centers[i], centers[j])).toBeGreaterThanOrEqual(minDistance - 0.001)
			}
		}
	})

	it('touches every circle to at least one other, so they form one group', () => {
		centers.forEach((center, i) => {
			const touches = centers.some(
				(other, j) => j !== i && Math.abs(distance(center, other) - (radii[i] + radii[j] + GAP)) < 0.001,
			)
			expect(touches).toBe(true)
		})
	})

	it('stacks circles vertically too, not only in a row', () => {
		const ys = centers.map((center) => center.y)
		expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan(50)
	})
})
