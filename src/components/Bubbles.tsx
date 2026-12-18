import { packCircles } from './packCircles'

interface BubblesProps {
	minutes: number[]
	skipLabel: string
	onPick: (minutes: number) => void
	onSkip: () => void
}

const MIN_DIAMETER = 100
const MAX_DIAMETER = 220
const GAP = 6

function diameterFor(minutes: number, maxMinutes: number): number {
	const share = minutes / maxMinutes
	return MIN_DIAMETER + share * (MAX_DIAMETER - MIN_DIAMETER)
}

export function Bubbles({ minutes, skipLabel, onPick, onSkip }: BubblesProps) {
	const maxMinutes = Math.max(...minutes)
	// The skip bubble is the last one, with the smallest size.
	const diameters = [...minutes.map((value) => diameterFor(value, maxMinutes)), MIN_DIAMETER]
	const centers = packCircles(
		diameters.map((diameter) => diameter / 2),
		GAP,
	)

	function positionOf(index: number) {
		const size = diameters[index]
		return {
			width: size,
			height: size,
			left: `calc(50% + ${centers[index].x - size / 2}px)`,
			top: `calc(50% + ${centers[index].y - size / 2}px)`,
		}
	}

	return (
		<div className="bubbles">
			{minutes.map((value, index) => (
				<button
					type="button"
					key={value}
					className="bubble"
					style={positionOf(index)}
					onClick={() => onPick(value)}
				>
					<span className="bubble__text bubble__text--number">{value}</span>
				</button>
			))}
			<button
				type="button"
				className="bubble bubble--skip"
				style={positionOf(minutes.length)}
				onClick={onSkip}
			>
				<span className="bubble__text bubble__text--label">{skipLabel}</span>
			</button>
		</div>
	)
}
