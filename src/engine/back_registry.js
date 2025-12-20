// Background Registry
// Layer 1: The foundation visual (背景レイヤー)
// 最背面で描画され、シーンの雰囲気を決定づける

export const BackRegistry = {
	// 完全な黒 (デフォルト)
	black: {
		name: "Black",
		render(pg, ctx) {
			pg.push();
			pg.background(0);
			pg.pop();
		}
	},
	// 青系グラデーション
	blue_grad: {
		name: "Blue Grad",
		render(pg, ctx) {
			pg.push();
			// 単純な線形グラデーション
			pg.noStroke();
			for (let y = 0; y <= pg.height; y += 10) {
				let inter = map(y, 0, pg.height, 0, 1);
				let c = lerpColor(color(0, 0, 50), color(0, 50, 100), inter);
				pg.fill(c);
				pg.rectMode(CORNER);
				pg.rect(-pg.width / 2, -pg.height / 2 + y, pg.width, 10);
			}
			pg.pop();
		}
	},
	// 赤系グラデーション + ラジアルライト
	red_grad: {
		name: "Red Grad",
		render(pg, ctx) {
			pg.push();
			pg.noStroke();
			let c1 = color(50, 0, 0);   // 暗い赤
			let c2 = color(100, 0, 0);  // 明るい赤
			pg.fill(c1);
			pg.rect(-pg.width / 2, -pg.height / 2, pg.width, pg.height);
			// 中央の光
			pg.fill(c2);
			pg.ellipse(0, 0, pg.width, pg.height);
			pg.pop();
		}
	},
	// レトロなワイヤーフレームグリッド床
	grid: {
		name: "Retro Grid",
		render(pg, ctx) {
			pg.push();
			pg.background(20, 0, 20); // ダークパープル背景
			pg.stroke(0, 255, 200, 50); // シアン色の線
			pg.strokeWeight(3); // 1->3 (4K)

			// 手前に流れてくる床グリッドアニメーション
			let t = ctx.time;
			// pg.rotateX(PI / 3); // 3D回転を削除 (2D化)

			// 疑似的な奥行きを作る代わりに、単純なトップダウンの移動グリッドにする
			// または、台形描画で擬似3Dにする手法もあるが、軽量化優先で平面グリッドとする
			let offsetY = (t * 50) % 100;
			pg.translate(0, offsetY);

			// グリッド描画範囲 (画面より少し広めに描画)
			const w = pg.width;
			const h = pg.height;

			// 縦線
			for (let x = -w / 2 - 100; x < w / 2 + 100; x += 100) {
				pg.line(x, -h / 2 - 100, x, h / 2 + 100);
			}
			// 横線
			for (let y = -h / 2 - 100; y < h / 2 + 100; y += 100) {
				pg.line(-w / 2 - 100, y - offsetY, w / 2 + 100, y - offsetY);
			}
			pg.pop();
		}
	}
};
