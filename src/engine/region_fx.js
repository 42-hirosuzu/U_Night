// Region FX Registry
// Layer 3: Post-processing effects applied per region (領域ごとのポストプロセス)
// シーン描画後に、その領域全体に対して適用される

export const RegionFXRegistry = {
	// 色階調の反転
	invert: {
		name: "Invert",
		apply(pg, ctx) {
			pg.filter(INVERT);
		}
	},
	// RGBずらし (簡易版)
	rgb_shift: {
		name: "RGB Shift",
		apply(pg, ctx) {
			// WebGLモードでのp5.js標準filter機能は限定的
			// 本格的なRGB ShiftにはShaderが必要だが、ここでは簡易的なThresholdで代用
			// グリッチテイストの演出として使用
			pg.filter(THRESHOLD, 0.5);
		}
	},
	// 走査線エフェクト
	scanline: {
		name: "Scanline",
		apply(pg, ctx) {
			pg.push();
			pg.stroke(0, 150); // 半透明の黒線
			pg.strokeWeight(2);
			// 画面全体に横線を引く
			for (let y = -pg.height / 2; y < pg.height / 2; y += 4) {
				pg.line(-pg.width / 2, y, pg.width / 2, y);
			}
			pg.pop();
		}
	}
};
