/**
 * FX: Dynamic Rays (L Key)
 * Audio reactive rays extending from center to screen edges.
 */
export function renderDynamicRays(pg, spectrum, t, seed = 0) {
	pg.push();
	pg.colorMode(HSB, 360, 100, 100, 100);
	pg.noStroke();

	let bass = spectrum[10] || 0;

	// 1. Global Shake on Kick
	if (bass > 210) {
		let zoom = map(bass, 210, 255, 1.0, 1.02);
		pg.translate(pg.width / 2, pg.height / 2);
		pg.scale(zoom);
		pg.translate(-pg.width / 2, -pg.height / 2);
	}

	// 2. Spectrum Bars (Volume Mixer Style)
	// Vary phase/offset by seed (region index)
	// seed 0: Window, 1: DJ, 2: Wall

	let bars = 64;
	let barW = pg.width / bars;

	// Rotate color palette per region
	let hueOffset = seed * 40;
	// Offset time per region slightly
	let timeOffset = seed * 123.45;

	for (let i = 0; i < bars; i++) {
		// Scramble spectrum access based on seed to make them look different
		// e.g. Region 1 reads normal, Region 2 reads reverse?
		// Or just offset index.
		let specIdx = (Math.floor(map(i, 0, bars, 0, 60)) + seed * 5) % 60;
		let val = spectrum[specIdx] || 0;

		let normX = map(i, 0, bars, -1, 1);
		let dist = Math.abs(normX);

		let gain = 0.2 + Math.pow(dist, 2) * 2.5;

		let barH = map(val, 0, 255, 0, pg.height * 0.4) * gain;

		let hue = (t * 50 + timeOffset + i * 5 + hueOffset) % 360;
		if (val > 200) hue = (hue + 180) % 360;

		pg.fill(hue, 80, 100, 90);

		// Variation: Jitter height per region
		if (seed % 2 === 1) barH *= 0.8 + Math.random() * 0.4; // Jittery on DJ?

		pg.rect(i * barW, 0, barW - 2, barH);
		pg.rect(i * barW, pg.height - barH, barW - 2, barH);
	}

	// 3. Center Subtle Element
	if (bass > 150) {
		pg.push();
		pg.translate(pg.width / 2, pg.height / 2);
		pg.rotate(t * 0.5 + seed); // Rotate differently
		pg.noFill();
		pg.stroke(0, 0, 100, 20);
		pg.strokeWeight(2);
		pg.rect(0, 0, bass, bass);
		pg.pop();
	}

	pg.pop();
}
