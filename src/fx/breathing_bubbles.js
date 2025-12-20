/**
 * FX: Breathing Bubbles (B Key)
 * Bubbles that expand from center and return based on audio.
 */
export function renderBreathingBubbles(pg, spectrum, t) {
	pg.push();
	pg.translate(pg.width / 2, pg.height / 2);
	pg.colorMode(HSB, 360, 100, 100, 100);
	pg.noStroke();

	// Use low/mid energy to control "expansion"
	let bass = spectrum[20] || 0;
	let mid = spectrum[100] || 0;

	// Total radius of the cloud
	// Audio Loud -> Large Radius
	// Quiet -> Small Radius (Return to center)
	let cloudRadius = map(bass, 0, 255, 50, pg.height * 0.8);

	let count = 40;
	randomSeed(1234); // Stable random for "breathing" feel

	for (let i = 0; i < count; i++) {
		// Each bubble has a "direction" and "offset"
		let angle = random(TWO_PI);
		// Normalized distance 0.0 - 1.0
		let distNorm = random(0.2, 1.0);

		// Current R is based on Audio Energy * distNorm
		let r = cloudRadius * distNorm;

		let x = cos(angle) * r;
		let y = sin(angle) * r;

		// Bubble size also reactive
		let size = map(mid, 0, 255, 10, 80) * random(0.5, 1.5);

		let hue = (t * 50 + distNorm * 100) % 360;

		pg.fill(hue, 70, 100, 80);
		pg.ellipse(x, y, size);

		// Connecting lines (Web) when close
		if (bass > 150 && i % 2 === 0) {
			pg.stroke(255, 50);
			pg.strokeWeight(1);
			pg.line(0, 0, x, y);
			pg.noStroke();
		}
	}

	// Center Core
	pg.fill(255, 200);
	let coreSize = map(bass, 0, 255, 20, 100);
	pg.ellipse(0, 0, coreSize);

	pg.pop();
}
