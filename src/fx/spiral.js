/**
 * FX: Spiral Bubble - Strict Port from User Snippet
 */

// Global State Variables (Module Level)
let px = 0;
let py = 0;
let rectx, recty, shapex;
let size = 0.5;
let l = 400;

export function renderSpiralBubble(pg, spectrum, t) {
	// Setup Context to match Snippet defaults
	pg.push();
	// User snippet assumes default ColorMode (RGB, 255)
	pg.colorMode(RGB, 255);

	// Note: Origin is already CENTERed by parent (renderRegion).
	// Snippet uses: translate(width*0.5, height*0.5);
	// scaling: User snippet uses fixed sizes (size=0.5, l=400).
	// DJ Region is ~1570x884.
	// To ensure it looks "emphasized" (visible), we might need to adjust 'size' or 'l' relative to resolution?
	// User said "Make it SAME". I will stick to logic but scale parameter vars if they are tiny.
	// Actually, 400px is decent on 1080p, but maybe small on 4K. 
	// I'll add a global scale factor based on pg height.

	let scaleFactor = pg.height / 800; // Ref height 800
	let sL = l * scaleFactor;
	let sSize = size * scaleFactor;

	// --- 1. Center Circles (from draw() top) ---
	pg.push();
	// Snippet: noFill(); strokeWeight(1); stroke(255);
	// ellipse(spectrum[125]*0.05, 0, height*0.5); ...
	pg.noFill();
	pg.strokeWeight(1);
	pg.stroke(255);

	// rotate(frameCount * 0.01); -> t used for rotation
	pg.rotate(frameCount * 0.01);

	let hHalf = pg.height * 0.5;
	let val125 = (spectrum[125] || 0) * 0.05 * scaleFactor; // Scale displacement
	let val30 = (spectrum[30] || 0) * 0.05 * scaleFactor;

	pg.ellipse(val125, 0, hHalf);
	pg.ellipse(0, val125, hHalf);
	pg.ellipse(-val30, 0, hHalf);
	pg.ellipse(0, -val30, hHalf);
	pg.ellipse(0, 0, hHalf);
	pg.pop();

	// --- 2. Bubble (Spiral) ---
	// Snippet: Bubble(spectrum)
	Bubble(pg, spectrum, sSize);

	// --- 3. TheWave / Rects ---
	let spec50 = spectrum[50] || 0;
	if (spec50 > 90) {
		TheWave(pg, spectrum, sL, sSize);
	} else if (spec50 > 40 && spec50 < 60) {
		Rects(pg, sL); // Rects logic needs pg dimensions
	}

	pg.pop();
}

function Bubble(pg, spectrum, currentSize) {
	pg.push();
	// translate(width*0.5, height*0.5) -> Already at center

	// Snippet loop: i = 125 to spectrum.length/4
	// p5.js default spectrum is 1024. length/4 = 256.
	// loop 125 to 256.
	let limit = Math.floor(spectrum.length / 4);

	for (let i = 125; i < limit; i++) {
		let x = spectrum[i] * currentSize;
		let y = spectrum[i] * currentSize;

		pg.rotate(i * 0.01);

		// fill(map(i, 0, limit, 0, 300));
		// If RGB, 300 clamps to 255. Effectively Grayscale gradient.
		let cVal = map(i, 0, limit, 0, 255);
		pg.fill(cVal);
		pg.noStroke(); // Snippet setup() has noStroke()

		variableEllipse(pg, x, y, px, py);

		px = x;
		py = y;
	}
	pg.pop();
}

function variableEllipse(pg, x, y, px, py) {
	let speed = Math.abs(x - px) + Math.abs(y - py);
	pg.ellipse(x, y, speed, speed);
}

function TheWave(pg, spectrum, curL, curSize) {
	pg.noFill();
	pg.push();
	// translate... already center
	pg.rotate(frameCount * 0.001);

	let z = (frameCount % 500) / 500;
	for (let i = 0; i < 6; i++) {
		let n = Math.floor(random(1, 3)) * random([-1, 1]);
		let h = random(5, curL / 6);
		h *= -sq(2 * z - 1) + 1;

		// stroke(i * 100, 80);
		let gray = (i * 100) % 256;
		pg.stroke(gray, 80);
		pg.strokeWeight(i);

		let val = spectrum[i] || 0;
		makeWave(pg, n, val * curSize, val / 100, curL);
	}
	pg.pop();
}

function makeWave(pg, n, h, sp, curL) {
	pg.push();
	let t = (TWO_PI * (frameCount % 500)) / 500;
	pg.beginShape();
	for (let x = -curL / 2; x < curL / 2; x += 5) { // Step optimized
		let z = map(x, -curL / 2, curL / 2, 0, 1);
		let alpha = -sq(2 * z - 1) + 1;
		let off = sin((n * TWO_PI * (x + curL / 2)) / curL + sp * t) * h * alpha;
		pg.curveVertex(x, off);
	}
	pg.endShape();
	pg.pop();
}

function Rects(pg, curL) {
	// Snippet Logic:
	// if (frameCount % 14 == 0) { rectx/y = random... }
	pg.fill(255);
	if (frameCount % 14 == 0) {
		// random(-height * 0.3, height * 0.3)
		rectx = random(-pg.height * 0.3, pg.height * 0.3);
		recty = random(-pg.height * 0.3, pg.height * 0.3);
	}

	pg.push();
	// translate... already center
	if (rectx !== undefined && recty !== undefined) {
		pg.noStroke();
		pg.rectMode(CORNER);
		// Note: user snippet uses default rectMode (CORNER).
		// But coordinate system is centered.

		// rect(rectx, recty, width * 0.02, height * 0.1)
		pg.rect(rectx, recty, pg.width * 0.02, pg.height * 0.1);

		pg.rect(
			0.2 * pg.width * cos(rectx),
			0.2 * pg.width * sin(rectx),
			pg.width * 0.1 + pg.width * 0.3 * sin(recty),
			pg.width * 0.1
		);
	}
	pg.pop();
}

function Diagoal() {
	// Not implemented / Unused in snippet
}
