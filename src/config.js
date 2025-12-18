// Global Configuration
// 座標・サイズ・設定値の集約

export const CONFIG = {
	// Main Output Canvas (会場へ出る1枚)
	canvas: {
		width: 1920,
		height: 1080
	},

	// Layout Definitions (3分割)
	layout: {
		// 上部ウィンドウ
		window: {
			width: 1386, // Sketch.js: 1386
			height: 319, // Sketch.js: 319
			x: 0,
			y: 0
		},
		// DJブース (中央)
		dj: {
			width: 785, // Sketch.js: 785
			height: 442, // Sketch.js: 442
			x: 0,
			y: 319
		},
		// 壁面 (下部)
		wall: {
			width: 1920, // Sketch.js: 1920
			height: 319, // Sketch.js: 319
			x: 0,
			y: 761 // Sketch.js: 761
		}
	},

	// Audio Settings
	audio: {
		sensitivity: 1.0, // 感度調整
		beatThreshold: 200, // Beat検出閾値
		beatCooldown: 15 // フレーム数
	},

	// Transition Settings
	transition: {
		duration: 0.5, // 秒
	},

	// Debug
	debug: {
		showHud: false
	}
};
