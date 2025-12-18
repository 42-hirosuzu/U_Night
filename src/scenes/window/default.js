// Scene: Window Default
// 赤〜紫のグラデーション背景＋波紋エフェクト＋ボーカル反応

import { drawGradient } from '../../utils/draw.js';
import { renderWideColorfulVisual } from '../../fx/ripple.js';
import { drawVocalOverlay } from '../../fx/overlay.js';
import { drawRandomNoise } from '../../fx/noise.js';

export const WindowDefault = {
	name: "Window: Default (Ripple)",

	init(ctx, region) {
		// 必要なら変数初期化
	},

	update(ctx, region) {
		// ロジック更新（特になし）
	},

	render(pg, ctx, region) {
		const { t, audio } = ctx;
		const { spectrum } = audio;

		pg.push();
		// 背景: 赤〜紫のグラデーション
		let c1 = color(100, 0, 0, 80);
		let c2 = color(50, 0, 50, 80);
		drawGradient(pg, c1, c2);

		// 波紋エフェクト
		renderWideColorfulVisual(pg, spectrum, t);

		// ボーカルの色変化
		drawVocalOverlay(pg, ctx);

		// ノイズ
		drawRandomNoise(pg);

		pg.pop();
	}
};
