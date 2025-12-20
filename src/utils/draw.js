// Utility Functions (Drawing, Math)
// 描画や計算のヘルパー関数群

// WEBGL用グラデーション描画 (Quad使用)
// 座標系は Center(0,0) を前提とする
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

// 毎フレーム呼び出す描画初期化ヘルパー
// WEBGLの座標系リセットなどを担当
export function beginPg(pg) {
	// 将来的に center mode 以外の対応が必要になった場合に使用
	// 現在はWEBGLデフォルトの Center(0,0) を採用
}
