// Region FX Registry
// Layer 3: Post-processing effects applied per region

export const RegionFXRegistry = {
	invert: {
		name: "Invert",
		apply(pg, ctx) {
			pg.filter(INVERT);
		}
	},
	rgb_shift: {
		name: "RGB Shift",
		apply(pg, ctx) {
			// Manual RGB shift hard to do efficiently in p5 WEBGL without Shader.
			// Using simple Noise tint shift fallback or just Threshold for now as p5 filters are limited.
			// Let's do THRESHOLD for "Glitchy" look as standard p5 filter.
			pg.filter(THRESHOLD, 0.5);
		}
	},
	scanline: {
		name: "Scanline",
		apply(pg, ctx) {
			pg.push();
			pg.stroke(0, 150);
			pg.strokeWeight(2);
			for (let y = -pg.height / 2; y < pg.height / 2; y += 4) {
				pg.line(-pg.width / 2, y, pg.width / 2, y);
			}
			pg.pop();
		}
	}
};
