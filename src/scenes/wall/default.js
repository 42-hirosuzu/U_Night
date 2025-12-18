// Scene: Wall Default
// 青〜水色グラデーション＋Windowと同じ波紋＋ボーカル反応

import { drawGradient } from '../../utils/draw.js';
import { renderWideColorfulVisual } from '../../fx/ripple.js';
import { drawVocalOverlay } from '../../fx/overlay.js';
import { drawRandomNoise } from '../../fx/noise.js';

export const WallDefault = {
	name: "Wall: Default (Blue Ripple)",

	init(ctx, region) { },
	update(ctx, region) { },

	render(pg, ctx, region) {
		const { t, audio } = ctx;
		const { spectrum } = audio;

		pg.push();
		// 背景: 青〜水色のグラデーション
		let c1 = color(0, 0, 100, 80);
		let c2 = color(0, 50, 100, 80);
		drawGradient(pg, c1, c2);

		renderWideColorfulVisual(pg, spectrum, t);
		drawVocalOverlay(pg, ctx);
		drawRandomNoise(pg);

		pg.pop();
	}
};
