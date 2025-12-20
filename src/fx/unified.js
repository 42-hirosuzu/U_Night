/**
 * FX: Unified 7 (Placeholder)
 * 全体に反映される幾何学的オーバーレイ
 */
export function renderUnified7(pg, spectrum, t) {
	pg.push();
	pg.noFill();
	pg.rectMode(CENTER);

	// Audio Reactivity Calculation
	// Taking the average of low-mid frequencies for "oomph"
	let bassEnergy = 0;
	if (spectrum) {
		for (let i = 0; i < 20; i++) {
			bassEnergy += spectrum[i] || 0;
		}
		bassEnergy /= 20; // 0-255 average
	}

	// Map volume to scale factor (Quiet=1.0, Loud=3.0)
	let scaleFactor = map(bassEnergy, 0, 255, 0.8, 3.0);

	// Thick Lines
	pg.strokeWeight(8);

	// Screen Shake on Kick
	let shake = 0;
	if (bassEnergy > 100) {
		shake = map(bassEnergy, 100, 255, 0, 20);
		pg.translate(random(-shake, shake), random(-shake, shake));
	}

	// Expanding Squares Motif (Super Fast & Intense)
	let numSquares = 12;
	for (let i = 0; i < numSquares; i++) {
		// FAST expansion speed (t * 1500)
		let timeOffset = t * 1500 + i * 200;
		let baseSize = timeOffset % (pg.width * 1.5);

		let finalSize = baseSize * scaleFactor;

		let alpha = map(baseSize, 0, pg.width, 255, 0);
		if (alpha < 0) alpha = 0;

		pg.push();
		// Fast Rotation
		let dir = (i % 2 === 0) ? 1 : -1;
		pg.rotate(t * 8.0 * dir + i * 0.1);

		// Draw Square 1 (Cyan)
		pg.stroke(0, 255, 255, alpha);
		pg.rect(0, 0, finalSize, finalSize * 0.6);

		// Draw Square 2 (Magenta, slightly offset/smaller)
		pg.stroke(255, 0, 255, alpha);
		pg.rect(0, 0, finalSize * 0.9, finalSize * 0.5);
		pg.pop();
	}

	// Center Impact (Kick reaction)
	if (bassEnergy > 150) {
		pg.stroke(255, 200);
		pg.strokeWeight(15);
		let r = map(bassEnergy, 150, 255, 100, pg.height);
		pg.rotate(t * 20); // Fast spin on kick
		pg.rect(0, 0, r, r * 0.6);
	}

	pg.pop();
}
