// FX: Beat Ripple
// キックに合わせて広がる波紋エフェクト

export class BeatRippleManager {
	constructor() {
		this.ripples = [];
		this.maxRipples = 20;
	}

	spawn(x, y) {
		if (this.ripples.length >= this.maxRipples) {
			this.ripples.shift(); // 古いものを削除
		}

		this.ripples.push({
			x: x,
			y: y,
			size: 10,
			alpha: 255,
			hue: random(0, 360), // ランダムな色相
			speed: random(10, 20),
			maxSize: 1000 // 画面外まで
		});
	}

	update(dt) {
		for (let i = this.ripples.length - 1; i >= 0; i--) {
			let r = this.ripples[i];

			// 拡大
			r.size += r.speed;

			// フェードアウト (サイズが大きくなるにつれて、または時間経過)
			// ここではサイズベースで薄くする
			r.alpha = map(r.size, 0, r.maxSize, 255, 0);

			if (r.alpha <= 0 || r.size > r.maxSize) {
				this.ripples.splice(i, 1);
			}
		}
	}

	render(pg) {
		pg.push();
		pg.noFill();
		pg.strokeWeight(3);
		// HSBモード推奨だが、pgの現在のモードに依存する。
		// ここでは安全にcolor()を使うか、呼び出し元でColorModeを設定済みと想定するか。
		// DJ scene等はHSB設定していない場合もあるので、push/pop内で設定する。
		pg.colorMode(HSB, 360, 255, 255, 255);

		for (let r of this.ripples) {
			pg.stroke(r.hue, 200, 255, r.alpha);
			pg.ellipse(r.x, r.y, r.size, r.size);

			// 二重リング
			pg.stroke(r.hue, 200, 255, r.alpha * 0.5);
			pg.ellipse(r.x, r.y, r.size * 0.7, r.size * 0.7);
		}
		pg.pop();
	}
}
