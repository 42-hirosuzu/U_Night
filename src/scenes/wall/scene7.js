// Scene: Wall 7 (Unified Mixed Scene)
// グラデーション、波紋、ボーカルオーバーレイ、ノイズを統合したシーン

import { drawGradient } from '../../utils/draw.js';
import { renderWideColorfulVisual } from '../../fx/ripple.js';
import { drawVocalOverlay } from '../../fx/flash.js';
import { drawRandomNoise } from '../../fx/noise.js';

export const WallScene7 = {
	name: "Wall: Unified 7",

	init(ctx, region) { },

	render(pg, ctx, region) {
		pg.push();
		// Layer 1 (Back) を表示するため、ここでは塗りつぶしを行わない

		// 波紋 (Ripple)
		renderWideColorfulVisual(pg, ctx.audio.spectrum, ctx.t);

		// ボーカル反応による色付きオーバーレイ
		drawVocalOverlay(pg, ctx.audio);

		// ランダムノイズ
		drawRandomNoise(pg);

		pg.pop();
	}
};
