/**
 * FX: Mosaic (G Key)
 * Previously Mandala, now Random Color Mosaic (Full Screen)
 * "全体にランダムなカラーモザイク"
 */
export function renderMandala(pg, spectrum, t) {
	// Function name kept as renderMandala to avoid breaking imports in main.js
	// But the implementation is now "Random Color Mosaic"

	pg.push();
	pg.colorMode(HSB, 360, 100, 100, 100);
	pg.noStroke();

	// Grid Settings
	// Adjust tileSize for "mosaic" feel. 
	// 50-100px seems good for 4K/HD.
	let tileSize = 80;
	let cols = Math.ceil(pg.width / tileSize);
	let rows = Math.ceil(pg.height / tileSize);

	// Audio Energy for Global Intensity
	let bass = spectrum ? (spectrum[10] || 0) : 0;
	let mid = spectrum ? (spectrum[100] || 0) : 0;

	// Create a stable random look that changes over time
	// We use noise to make it "random but cohesive" or strict random?
	// User said "Random Color Mosaic". Strict random might be too flickering (epilepsy warning).
	// We'll use noise(frame) or simple random with a time seed derived per block to make it flow.

	randomSeed(Math.floor(t * 5)); // Change pattern 5 times a second (strobe-ish but controlled)
	// Or use smooth noise? User asked for "Random Color Mosaic".

	// Let's iterate grid
	for (let x = 0; x < cols; x++) {
		for (let y = 0; y < rows; y++) {
			let px = x * tileSize;
			let py = y * tileSize;

			// Per-cell randomness
			// We want "Random Colors".
			// Use noise for smooth color transition across screen, OR strict random for "Mosaic"?
			// "Random Mosaic" implies independent cells.

			// Map audio spectrum to grid to make it reactive?
			// Index 0-128 roughly mapped to grid
			let specIdx = Math.floor(map(x + y * cols, 0, cols * rows, 0, 100)) % spectrum.length;
			let val = spectrum[specIdx] || 0;

			// Random Hue
			// Seed based on x,y and time to make it glitter
			// Using random() here with the seed set above implies frame-based update.

			// Let's add per-cell noise to make it glitter
			let cellNoise = noise(x * 0.1, y * 0.1, t * 0.5);

			let hue = (cellNoise * 720 + t * 50) % 360;
			if (random() > 0.5) hue = (hue + 180) % 360; // Complementary colors

			// Brightness / Opacity reactive to audio
			// Quiet = Darker/Transparent. Loud = Bright/Opaque.
			let alpha = map(val, 0, 255, 20, 100);
			let bri = map(val, 0, 255, 30, 100);

			// Occasionally some white/black tiles for "mosaic" feel
			let rnd = random();
			if (rnd > 0.95) {
				pg.fill(0, 0, 100, alpha); // White
			} else if (rnd < 0.05) {
				pg.fill(0, 0, 0, alpha); // Black
			} else {
				pg.fill(hue, 80, bri, alpha);
			}

			pg.rect(px, py, tileSize - 2, tileSize - 2); // -2 for slight gap grid effect
		}
	}

	pg.pop();
}

/**
 * FX: Fine Mosaic (H Key)
 * "Gよりさらに細かいカラーモザイク"
 */
export function renderFineMosaic(pg, spectrum, t) {
	pg.push();
	pg.colorMode(HSB, 360, 100, 100, 100);
	pg.noStroke();

	// Fine Grid Settings
	let tileSize = 30; // Much smaller than 80
	let cols = Math.ceil(pg.width / tileSize);
	let rows = Math.ceil(pg.height / tileSize);

	randomSeed(Math.floor(t * 8)); // Faster flickering change

	for (let x = 0; x < cols; x++) {
		for (let y = 0; y < rows; y++) {
			let px = x * tileSize;
			let py = y * tileSize;

			// Map audio spectrum
			let specIdx = Math.floor(map(x + y * cols, 0, cols * rows, 0, 100)) % spectrum.length;
			let val = spectrum[specIdx] || 0;

			// Per-cell noise
			let cellNoise = noise(x * 0.2, y * 0.2, t * 0.8); // Faster change

			let hue = (cellNoise * 720 + t * 100) % 360;

			// Vivid colors
			let alpha = map(val, 0, 255, 40, 100);
			let bri = map(val, 0, 255, 50, 100);

			// Some digital glitch tiles
			if (random() > 0.90) {
				pg.fill(0, 0, 100, alpha); // White
			} else if (random() < 0.10) {
				pg.fill(0, 0, 0, alpha); // Black
			} else {
				pg.fill(hue, 80, bri, alpha);
			}

			pg.rect(px, py, tileSize - 1, tileSize - 1);
		}
	}
	pg.pop();
}
