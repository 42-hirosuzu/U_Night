// Scene: Window Ripple (Original)
// オリジナルの波紋エフェクト (sketch.js の renderWideColorfulVisual を再現)

import { renderWideColorfulVisual } from '../../fx/ripple.js';

export const WindowScene6 = {
	name: "Window: Original Ripple",

	init(ctx, region) { },

	update(ctx, region) { },

	render(pg, ctx, region) {
		pg.push();
		// Layer 1 (Back) を活かすため背景クリアは行わない
		renderWideColorfulVisual(pg, ctx.audio.spectrum, ctx.t);
		pg.pop();
	}
};
