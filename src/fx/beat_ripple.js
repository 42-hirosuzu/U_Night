// FX: Beat Ripple
// キックに合わせて広がる波紋エフェクト

export class BeatRippleManager {
	constructor() {
		this.ripples = [];
		this.maxRipples = 20; // 最大同時表示数
	}

	/**
	 * 波紋を発生させる
	 * @param {number} x 発生位置X
	 * @param {number} y 発生位置Y
	 */
	spawn(x, y) {
		// 上限を超えたら古いものを削除
		if (this.ripples.length >= this.maxRipples) {
			this.ripples.shift();
		}

		this.ripples.push({
			x: x,
			y: y,
			size: 10,
			alpha: 255,
			hue: random(0, 360), // ランダムな色相
			speed: random(10, 20), // 広がる速度
			maxSize: 1000 // 最大サイズ(画面外まで)
		});
	}

	update(dt) {
		for (let i = this.ripples.length - 1; i >= 0; i--) {
			let r = this.ripples[i];

			// 拡大処理
			r.size += r.speed;

			// フェードアウト
			// サイズが大きくなるにつれて透明にする map(current, min, max, start, stop)
			r.alpha = map(r.size, 0, r.maxSize, 255, 0);

			// 完全に消えるか最大サイズを超えたら削除
			if (r.alpha <= 0 || r.size > r.maxSize) {
				this.ripples.splice(i, 1);
			}
		}
	}

	render(pg) {
		pg.push();
		pg.noFill();
		pg.strokeWeight(3);

		// 色空間設定
		// HSBモード(360, 255, 255)で描画する
		// DJ scene等ではRGBの場合があるため、ここで明示的にHSBへ切り替える
		pg.colorMode(HSB, 360, 255, 255, 255);

		for (let r of this.ripples) {
			// メインのリング
			pg.stroke(r.hue, 200, 255, r.alpha);
			pg.ellipse(r.x, r.y, r.size, r.size);

			// 内側のセカンダリリング (エコー表現)
			pg.stroke(r.hue, 200, 255, r.alpha * 0.5);
			pg.ellipse(r.x, r.y, r.size * 0.7, r.size * 0.7);
		}
		pg.pop();
	}
}
