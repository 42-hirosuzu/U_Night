// Layout Engine
// Offscreen Graphics (pg) の生成・管理

import { CONFIG } from '../config.js';

export const Layout = {
	// 3つのpgを作成して返す
	createCanvases() {
		const { window, dj, wall } = CONFIG.layout;

		// Note: global 'createGraphics' and 'WEBGL' are from p5.js
		const gWindow = createGraphics(window.width, window.height, WEBGL);
		const gDJ = createGraphics(dj.width, dj.height, WEBGL);
		const gWall = createGraphics(wall.width, wall.height, WEBGL);

		return { gWindow, gDJ, gWall };
	},

	// Main Canvasへの合成描画
	// ctx: { pgWindow, pgDJ, pgWall } (描画済みのものを受け取る想定)
	// しかし main.js の draw でやるほうが柔軟かも？
	// 一応ヘルパーとして提供
	compose(mainCanvas, pgs) {
		const { window: wInfo, dj: dInfo, wall: waInfo } = CONFIG.layout;

		mainCanvas.background(0);

		// Window
		if (pgs.gWindow) mainCanvas.image(pgs.gWindow, wInfo.x, wInfo.y);

		// DJ
		if (pgs.gDJ) mainCanvas.image(pgs.gDJ, dInfo.x, dInfo.y);

		// Wall
		if (pgs.gWall) mainCanvas.image(pgs.gWall, waInfo.x, waInfo.y);
	}
};
