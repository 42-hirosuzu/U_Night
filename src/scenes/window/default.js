// Scene: Window Default
// 標準シーン: 赤〜紫背景 + 波紋エフェクト + ボーカル反応

import { drawGradient } from '../../utils/draw.js';
import { renderWideColorfulVisual } from '../../fx/ripple.js';
import { drawVocalOverlay } from '../../fx/overlay.js';
import { drawRandomNoise } from '../../fx/noise.js';

export const WindowDefault = {
	name: "Window: Default (Ripple)",

	init(ctx, region) {
		// 初期化処理があればここに記述
	},

	update(ctx, region) {
		// 毎フレームのロジック更新
	},

	render(pg, ctx, region) {
		const { t, audio } = ctx;
		const { spectrum } = audio;

		pg.push();
		// 背景レイヤー: 赤〜紫のグラデーション (半透明)
		let c1 = color(100, 0, 0, 80);
		let c2 = color(50, 0, 50, 80);
		drawGradient(pg, c1, c2);

		// 波紋エフェクト (メインビジュアル)
		renderWideColorfulVisual(pg, spectrum, t);

		// ボーカル帯域に反応して色味を変えるオーバーレイ
		drawVocalOverlay(pg, ctx);

		// グリッチノイズ
		drawRandomNoise(pg);

		pg.pop();
	}
};
