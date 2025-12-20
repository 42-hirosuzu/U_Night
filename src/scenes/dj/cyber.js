// Scene: DJ Cyber (Wireframe Grid)
// 3Dグリッドと幾何学図形によるサイバーパンク表現

export const DJCyber = {
	name: "DJ: Cyber",

	init(ctx, region) { },

	update(ctx, region) { },

	render(pg, ctx, region) {
		const { t, audio } = ctx;

		pg.push();
		// pg.background(0); // Layer 1 (Back) を表示するためクリアなし

		pg.stroke(0, 255, 100);
		pg.strokeWeight(1);
		pg.noFill();

		// 移動するグリッド床 (2D平面化)
		pg.push();
		// pg.rotateX(PI / 3); // 3D削除

		// 疑似3Dパースペクティブ (台形法)
		// 上部(地平線)に向かって収束する線を描く
		let horizonY = -pg.height * 0.2;
		let bottomY = pg.height * 0.6;

		// 放射状の縦線
		for (let x = -1000; x <= 1000; x += 100) {
			// 下端のX座標
			let x1 = x;
			// 上端(消失点)への線
			// シンプルに放射状にする
			pg.line(x * 0.1, horizonY, x * 2.0, bottomY);
		}

		// 横線 (迫ってくる演出)
		let offset = (t * 200) % 200; // 移動
		// 下に行くほど間隔を広げる(簡易パース)は計算が重いので等間隔で妥協、または単純なZ割り
		// ここでは単純に流れる横線を描画
		for (let y = horizonY; y < bottomY; y += 20) {
			// Y座標に応じて少し加速させる(パース感)
			let yPos = y + offset * ((y - horizonY) / (bottomY - horizonY));
			if (yPos > bottomY) yPos -= (bottomY - horizonY);

			pg.line(-pg.width, yPos, pg.width, yPos);
		}
		pg.pop();

		// 中央のワイヤーフレームボックス -> 2D回転矩形
		// 画面サイズが4Kになったため、基本サイズを大きくする
		let size = 300 + audio.energy.bass * 1.5; // 100 -> 300
		pg.push();
		// pg.rotateX(t * 0.5); // 3D削除
		// pg.rotateY(t * 0.8);

		// 2Dで回転 + スケール変化で擬似3D回転
		pg.rotate(t * 0.5);
		pg.scale(Math.sin(t * 0.8), 1); // Y軸回転風のアニメーション

		pg.stroke(0, 255, 200);
		pg.strokeWeight(2);
		pg.rectMode(CENTER);
		pg.rect(0, 0, size, size); // box -> rect
		pg.pop();

		// 周囲のリング
		pg.push();
		pg.rotate(t); // rotateZ -> rotate
		pg.stroke(0, 200, 100);
		pg.strokeWeight(4);
		pg.ellipse(0, 0, size * 3.0, size * 3.0);
		pg.pop();

		pg.pop();
	}
};
