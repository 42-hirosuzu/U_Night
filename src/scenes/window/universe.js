// Scene: Window Universe (Starfield)
// 宇宙空間を移動するような星空エフェクト

export const WindowUniverse = {
	name: "Window: Universe",

	init(ctx, region) {
		// 星の配列を初期化
		region.stars = [];
		for (let i = 0; i < 100; i++) {
			region.stars.push({
				x: random(-1000, 1000),
				y: random(-500, 500),
				z: random(0, 2000) // 奥方向
			});
		}
	},

	update(ctx, region) {
		// 初期化されていない場合は初期化
		if (!region.stars) this.init(ctx, region);
	},

	render(pg, ctx, region) {
		const { t, audio } = ctx;

		pg.push();
		// pg.background(0, 0, 20); // Layer 1 (Back) を表示するため、ここでは塗りつぶし無効化

		pg.translate(0, 0, -500); // カメラを少し引く
		pg.stroke(255);
		pg.strokeWeight(2);

		// 中音域のエネルギーで速度変化
		let speed = 20 + audio.energy.mid * 0.5;

		// 星の描画と更新
		if (region.stars) {
			for (let s of region.stars) {
				s.z -= speed;
				if (s.z < 1) {
					// 画面手前まで来たら奥へリセット
					s.z = 2000;
					s.x = random(-1000, 1000);
					s.y = random(-500, 500);
				}

				// 透視投影計算
				let sx = map(s.x / s.z, 0, 1, 0, pg.width);
				let sy = map(s.y / s.z, 0, 1, 0, pg.height);
				// 近いほど大きく、遠いほど小さく
				let r = map(s.z, 0, 2000, 8, 0);

				pg.strokeWeight(r);
				pg.point(sx, sy);
			}
		}
		pg.pop();
	}
};
