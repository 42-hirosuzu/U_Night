// Scene: DJ Ripple (Effect)
// シンプルな波紋エフェクトのみ

import { renderWideColorfulVisual } from '../../fx/ripple.js';

export const DJSimple = {
	name: "DJ: Ripple FX",

	init(ctx, region) { },
	update(ctx, region) { },

	render(pg, ctx, region) {
		pg.push();

		// 背景を薄い黒で塗りつぶし (残像効果)
		pg.noStroke();
		pg.fill(0, 50);
		pg.rectMode(CORNER);
		pg.rect(-pg.width / 2, -pg.height / 2, pg.width, pg.height);

		// 波紋エフェクト
		renderWideColorfulVisual(pg, ctx.audio.spectrum, ctx.t);

		pg.pop();
	}
};
