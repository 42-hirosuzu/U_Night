// Global Configuration
// 座標・サイズ・設定値の集約定義

export const CONFIG = {
	// Main Output Canvas (会場へ出力される1920x1080の1枚絵 -> 4K 3840x2160)
	canvas: {
		width: 3840,
		height: 2160
	},

	// Layout Definitions (3分割レイアウト)
	// 各領域の座標とサイズを定義 (全て2倍にスケールアップ)
	layout: {
		// 上部ウィンドウ
		window: {
			width: 2772, // 1386 * 2
			height: 638, // 319 * 2
			x: 0,
			y: 0
		},
		// DJブース (中央)
		dj: {
			width: 1570, // 785 * 2
			height: 884, // 442 * 2
			x: 0,
			y: 638  // 319 * 2
		},
		// 壁面 (下部)
		wall: {
			width: 3840, // 1920 * 2
			height: 638, // 319 * 2
			x: 0,
			y: 1522 // 761 * 2
		}
	},

	// Audio Settings (音響反応設定)
	audio: {
		sensitivity: 1.0,   // 感度調整用の一律ゲイン
		beatThreshold: 200, // Beat検出のエネルギー閾値
		beatCooldown: 15    // Beat検出後の不感帯 (フレーム数)
	},

	// Transition Settings (シーン切り替え)
	transition: {
		duration: 0.5, // フェード時間のデフォルト (秒)
	},

	// Debug
	debug: {
		showHud: false // デバッグオーバーレイの表示有無
	}
};
