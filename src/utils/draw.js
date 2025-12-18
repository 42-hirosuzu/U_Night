// Utility Functions (Drawing, Math)

// WEBGL用グラデーション (sketch.jsより移植)
// center: (0,0) assumption
export function drawGradient(pg, c1, c2) {
	pg.push();
	pg.noStroke();
	pg.beginShape();

	// 上2点 (Top-Left, Top-Right)
	pg.fill(c1);
	pg.vertex(-pg.width / 2, -pg.height / 2);
	pg.vertex(pg.width / 2, -pg.height / 2);

	// 下2点 (Bottom-Right, Bottom-Left)
	pg.fill(c2);
	pg.vertex(pg.width / 2, pg.height / 2);
	pg.vertex(-pg.width / 2, pg.height / 2);

	pg.endShape(CLOSE);
	pg.pop();
}

// 毎フレーム呼び出す初期化ヘルパー
// WEBGLの座標系リセットなどを担当
export function beginPg(pg) {
	// 現在のところ特になしだが、将来的に center/corner 統一に使う
	// Default WEBGL is center (0,0).
	// if using translate to top-left: pg.translate(-pg.width/2, -pg.height/2);
	// 今はCenter基準で統一する
}
