// Scene: Window Ripple (Original)
// sketch.js の renderWideColorfulVisual を忠実に再現

import { renderWideColorfulVisual } from '../../fx/ripple.js';

export const WindowScene6 = {
	name: "Window: Original Ripple",

	init(ctx, region) { },

	update(ctx, region) { },

	render(pg, ctx, region) {
		pg.push();
		pg.background(0); // Solid black background (Classic look)
		renderWideColorfulVisual(pg, ctx.audio.spectrum, ctx.t);
		pg.pop();
	}
};
