// Scene: Window Ripple (Effect)
// シンプルな波紋エフェクトのみ

import { renderWideColorfulVisual, renderBubbleWave } from '../../fx/ripple.js';

export const WindowSimple = {
	name: "Window: Ripple FX",

	init(ctx, region) { },
	update(ctx, region) { },

	render(pg, ctx, region) {
		pg.push();

		// 残像効果 (薄い黒で上書き)
		pg.noStroke();
		pg.fill(0, 50); // 透明度50で塗りつぶし
		pg.rectMode(CORNER);
		// WEBGLは中心(0,0)基準だが、全画面覆うように描画
		pg.rect(-pg.width / 2, -pg.height / 2, pg.width, pg.height);

		// 波紋エフェクト (Bubble Wave)
		renderBubbleWave(pg, ctx.audio.spectrum, ctx.t);

		pg.pop();
	}
};
