/**
 * FX: Clear & Slow Style (O, K, Z, X)
 * Jキー(Stars)のような、ゆっくりでクリアな表現
 */

export function renderClearCircles(pg, t) {
	// O Key: "Transparent Center -> White Outer" Circles
	pg.push();
	pg.noFill();

	let tSlow = t * 0.2;
	randomSeed(100);

	for (let i = 0; i < 15; i++) {
		let x = noise(i, tSlow) * pg.width;
		let y = noise(i + 100, tSlow) * pg.height;
		let r = (noise(i + 200, tSlow) * 200) + 50;

		// Gradient effect: Multiple rings
		// 1. Weak Inner Glow (Transparent center)
		// 2. Strong Outer Edge (White)

		// Outer sharp white ring
		pg.strokeWeight(2);
		pg.stroke(255);
		pg.ellipse(x, y, r);

		// Inner fading rings (Simulate gradient towards center)
		// Draw a few rings inside with decreasing alpha
		for (let j = 1; j <= 10; j++) {
			let alpha = map(j, 1, 10, 200, 0); // Fade out towards center
			pg.stroke(255, alpha);
			pg.strokeWeight(1); // Finer inner rings
			// Slightly smaller radius
			let innerR = r - j * 2;
			if (innerR > 0) pg.ellipse(x, y, innerR);
		}
	}
	pg.pop();
}

export function renderClearSquares(pg, t) {
	// K Key: Slowly rotating clear squares
	pg.push();
	pg.rectMode(CENTER);
	pg.noFill();
	pg.strokeWeight(2);
	pg.stroke(255, 100);

	let tSlow = t * 0.15;
	randomSeed(200);

	for (let i = 0; i < 10; i++) {
		let x = noise(i, tSlow) * pg.width;
		let y = noise(i + 50, tSlow) * pg.height;
		let s = (noise(i + 100, tSlow) * 150) + 50;
		let rot = tSlow * (i % 2 === 0 ? 1 : -1) + i;

		pg.push();
		pg.translate(x, y);
		pg.rotate(rot);
		pg.rect(0, 0, s, s);
		pg.pop();
	}
	pg.pop();
}

export function renderClearLines(pg, t) {
	// Z Key: Glittering Wave Lines
	pg.push();
	pg.blendMode(ADD); // Glittering light
	pg.strokeWeight(2);

	let tSlow = t * 0.4;
	let count = 25;

	randomSeed(400); // Consistent random for structure

	for (let i = 0; i < count; i++) {
		let x = (pg.width / count) * i;
		// Wave movement
		let offset = sin(tSlow + i * 0.3) * 120;
		let lineX = x + offset;

		// Draw Glittering Line (Gradient/Segments)
		let segments = 30;
		for (let j = 0; j < segments; j++) {
			let alpha = map(sin(t * 5 + j * 0.5 + i), -1, 1, 50, 255); // Twinkle
			pg.stroke(255, alpha); // White scatter

			// Slightly scattered x for "dust" look
			let scatter = random(-2, 2);
			let y1 = (pg.height / segments) * j;
			let y2 = (pg.height / segments) * (j + 0.6); // Gaps between segments

			pg.line(lineX + scatter, y1, lineX - scatter, y2);
		}

		// Add Sparkles
		if (random() < 0.1) {
			pg.noStroke();
			pg.fill(255, 255, 200, 200);
			let sy = random(pg.height);
			pg.ellipse(lineX, sy, 4, 4);
		}
	}
	pg.pop();
}

export function renderClearCrosses(pg, t) {
	// X Key: Glowing Orbs (Extra Smooth)
	pg.push();
	pg.blendMode(ADD);
	pg.noStroke();

	let tSlow = t * 0.3;
	randomSeed(500);

	for (let i = 0; i < 15; i++) {
		let x = noise(i, tSlow) * pg.width;
		let y = noise(i + 50, tSlow) * pg.height;

		let r = (noise(i + 100, tSlow) * 60) + 30; // 30-90
		let pulse = 0.8 + 0.4 * sin(t * 2 + i);
		let size = r * pulse;

		let hue = (t * 20 + i * 30) % 360;

		pg.push();
		pg.translate(x, y);
		pg.colorMode(HSB, 360, 100, 100);

		// Use Canvas API Shadow for perfect smooth glow (No Banding)
		// Accessing the native context of the graphics buffer
		let ctx = pg.drawingContext;

		// 1. Strong Glow
		ctx.shadowBlur = size * 1.5;
		ctx.shadowColor = pg.color(hue, 80, 100).toString();
		pg.fill(hue, 60, 100, 50); // Semi-transparent core
		pg.ellipse(0, 0, size);

		// 2. White Hot Center
		ctx.shadowBlur = size * 0.5;
		ctx.shadowColor = 'white';
		pg.fill(255);
		pg.ellipse(0, 0, size * 0.5);

		// Reset shadow for next iteration safety
		ctx.shadowBlur = 0;

		pg.pop();
	}
	pg.pop();
}
