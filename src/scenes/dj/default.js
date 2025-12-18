// Scene: DJ Default
// パルス＋波形 (Original Logic) ＋ 追加エフェクト (Ripple, Flash, Noise)

import { drawGradient } from '../../utils/draw.js';
import { flashOnKick, drawVocalOverlay } from '../../fx/overlay.js';
import { drawRandomGauss } from '../../fx/wave.js';
import { renderTheWave, renderRects } from '../../fx/wave.js';
import { BeatRippleManager } from '../../fx/beat_ripple.js';
import { renderWideColorfulVisual } from '../../fx/ripple.js';
import { drawRandomNoise } from '../../fx/noise.js';

export const DJDefault = {
	name: "DJ: Full Spec",

	// Lazy init to avoid load order issues
	ripples: null,

	init(ctx, region) {
		this.ripples = new BeatRippleManager();
	},

	update(ctx, region) {
		if (!this.ripples) this.ripples = new BeatRippleManager();
		this.ripples.update(ctx.dt);
	},

	render(pg, ctx, region) {
		const { t, audio } = ctx;
		const { spectrum, beat } = audio;

		// Safety check
		if (!this.ripples) this.ripples = new BeatRippleManager();

		// 1. Beat Ripple Spawn
		if (beat && beat.kick) {
			this.ripples.spawn(0, 0);
		}

		pg.push();

		// --- Background: Gradient ---
		let c1 = color(0, 50, 0, 80);
		let c2 = color(0, 20, 20, 80);
		drawGradient(pg, c1, c2);

		// --- Layer 1: Spectrum Ripple (Background) ---
		pg.push();
		renderWideColorfulVisual(pg, spectrum, t);
		pg.pop();

		// --- Layer 2: Beat Ripple (Expanding Rings) ---
		this.ripples.render(pg);

		// --- Layer 3: Overlay FX ---
		flashOnKick(pg, ctx);
		drawRandomGauss(pg);
		drawVocalOverlay(pg, ctx);
		drawRandomNoise(pg);

		// --- Layer 4: Center Pulse (Original Sketch Logic) ---
		pg.push();
		pg.noFill();
		pg.strokeWeight(1);
		pg.stroke(255);
		pg.scale(0.5);

		let beatVal = spectrum[125] || 0;
		let bass = spectrum[30] || 0;
		pg.ellipse(beatVal * 0.05, 0, pg.height * 1.0);
		pg.ellipse(0, beatVal * 0.05, pg.height * 1.0);
		pg.ellipse(-bass * 0.05, 0, pg.height * 1.0);
		pg.ellipse(0, -bass * 0.05, pg.height * 1.0);
		pg.ellipse(0, 0, pg.height * 1.0);
		pg.rotate(frameCount * 0.01);
		pg.pop();

		// --- Layer 5: Wave / Rects (Original Sketch Logic) ---
		let mid = audio.energy.mid || 0; // Use energy from audio analysis
		// Or strictly use spectrum index 50 like original?
		// Original: let mid = spectrum[50] || 0;
		// spectrum[50] is roughly ~860Hz (at 44.1k/1024bins). This matches 'mid'.

		let specMid = spectrum[50] || 0;

		pg.push();
		pg.scale(0.5);
		if (specMid > 90) {
			renderTheWave(pg, spectrum);
		} else if (specMid > 40 && specMid < 60) {
			renderRects(pg);
		}
		pg.pop();

		pg.pop();
	}
};
