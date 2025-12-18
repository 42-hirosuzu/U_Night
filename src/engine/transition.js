// Transition Engine
// Scene間のディゾルブ遷移を管理する

import { CONFIG } from '../config.js';

export class TransitionManager {
	constructor() {
		this.fading = false;
		this.startTime = 0;
		this.duration = CONFIG.transition.duration;
		this.progress = 0; // 0.0 -> 1.0
	}

	start() {
		this.fading = true;
		this.startTime = millis() / 1000;
		this.progress = 0;
	}

	update(t) {
		if (!this.fading) return 0;

		const now = t || (millis() / 1000);
		const elapsed = now - this.startTime;
		this.progress = constrain(elapsed / this.duration, 0, 1);

		if (this.progress >= 1.0) {
			this.fading = false;
			return 1.0; // Complete
		}
		return this.progress;
	}

	stop() {
		this.fading = false;
		this.progress = 0;
	}
}
