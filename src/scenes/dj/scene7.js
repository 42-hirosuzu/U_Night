// Scene: DJ 7 (Unified Mixed Scene)
// グラデーション、キックフラッシュ、ガウス粒子、パルス、波形/矩形を統合したシーン

import { drawGradient } from '../../utils/draw.js';
import { flashOnKick } from '../../fx/flash.js';
import { drawRandomGauss } from '../../fx/noise.js';
import { renderShapes, renderCenterPulse } from '../../fx/shapes.js';

export const DJScene7 = {
	name: "DJ: Unified 7",

	init(ctx, region) { },

	render(pg, ctx, region) {
		pg.push();
		// Layer 1 (Back) を表示するため、ここでは塗りつぶしを行わない

		// キックフラッシュ
		flashOnKick(pg, ctx.audio);

		// ランダムガウス粒子
		drawRandomGauss(pg);

		// 中央パルス
		renderCenterPulse(pg, ctx.audio.spectrum);

		// 波形または矩形
		renderShapes(pg, ctx.audio.spectrum);

		pg.pop();
	}
};
