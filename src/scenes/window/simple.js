// Scene: Window Ripple (Effect)
// シンプルな波紋エフェクトのみ

import { renderWideColorfulVisual } from '../../fx/ripple.js';

export const WindowSimple = {
	name: "Window: Ripple FX",

	init(ctx, region) { },
	update(ctx, region) { },

	render(pg, ctx, region) {
		pg.push();

		// Fading tail effect (black with alpha)
		pg.noStroke();
		pg.fill(0, 50);
		pg.rectMode(CORNER);
		// WEBGL assumes 0,0 center. Cover whole area.
		pg.rect(-pg.width / 2, -pg.height / 2, pg.width, pg.height);

		renderWideColorfulVisual(pg, ctx.audio.spectrum, ctx.t);

		pg.pop();
	}
};
