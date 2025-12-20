// FX: Flash & Vocal Overlay
// オーディオ反応によるフラッシュとオーバーレイ効果

/**
 * キック（低音）に反応して画面をフラッシュさせる
 * @param {p5.Graphics} pg 描画対象
 * @param {Object} audio Audio解析データ
 */
export function flashOnKick(pg, audio) {
	let bassEnergy = audio.energy.bass; // 0 - 255

	// エネルギー閾値(200)を超えたら画面を白く飛ばす（フラッシュ）
	if (bassEnergy > 200) {
		pg.push();
		pg.noStroke();

		// bassEnergyに応じて不透明度をマッピング (50-200)
		let alpha = map(bassEnergy, 200, 255, 50, 200);

		pg.fill(255, alpha);
		pg.rectMode(CENTER);
		pg.rect(0, 0, pg.width, pg.height);
		pg.pop();
	}
}

/**
 * ボーカル帯域（中音）に反応して色を変化させるオーバーレイ
 * @param {p5.Graphics} pg 描画対象
 * @param {Object} audio Audio解析データ
 */
export function drawVocalOverlay(pg, audio) {
	// ボーカルは主に中音域 (mid / highMid)
	let vocalEnergy = audio.energy.mid;

	// 音の「重心」(spectral centroid)を取得。高い声なら数値が高くなる
	let centroid = audio.centroid || 0;

	if (vocalEnergy > 100) {
		pg.push();
		pg.colorMode(HSB, 360, 100, 100, 100);
		pg.noStroke();

		// 重心を色相（Hue）にマッピング
		// Centroidは概ね 500Hz(低) ~ 5000Hz(高) の範囲を変動する
		let hueVal = map(centroid, 500, 5000, 0, 360);
		let constrainedHue = constrain(hueVal, 0, 360);

		// 画面全体に薄く色を重ねる (Tint)
		pg.fill(constrainedHue, 80, 100, 20);
		pg.rectMode(CENTER);
		pg.rect(0, 0, pg.width, pg.height);

		pg.pop();
	}
}
