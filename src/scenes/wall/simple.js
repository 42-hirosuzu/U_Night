// Scene: Wall Ripple (Effect)
// シンプルな波紋エフェクトのみ

import { renderWideColorfulVisual } from '../../fx/ripple.js';

export const WallSimple = {
	name: "Wall: Ripple FX",

	init(ctx, region) { },
	update(ctx, region) { },

	render(pg, ctx, region) {
		pg.push();

		pg.noStroke();
		pg.fill(0, 50);
		pg.rectMode(CORNER);
		pg.rect(-pg.width / 2, -pg.height / 2, pg.width, pg.height);

		renderWideColorfulVisual(pg, ctx.audio.spectrum, ctx.t);

		pg.pop();
	}
};
