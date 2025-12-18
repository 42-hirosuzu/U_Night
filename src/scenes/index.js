import { WindowDefault } from './window/default.js';
import { DJDefault } from './dj/default.js';
import { WallDefault } from './wall/default.js';

import { WindowSimple } from './window/simple.js';
import { DJSimple } from './dj/simple.js';
import { WallSimple } from './wall/simple.js';

import { WindowCyber } from './window/cyber.js';
import { DJCyber } from './dj/cyber.js';
import { WallCyber } from './wall/cyber.js';

import { WindowUniverse } from './window/universe.js';
import { DJUniverse } from './dj/universe.js';
import { WallUniverse } from './wall/universe.js';

import { WindowAggressive } from './window/aggressive.js';
import { DJAggressive } from './dj/aggressive.js';
import { WallAggressive } from './wall/aggressive.js';

import { WindowScene6 } from './window/scene6.js'; // Scene 6
import { DJScene6 } from './dj/scene6.js';
import { WallScene6 } from './wall/scene6.js';

export const Scenes = {
	window: [
		WindowDefault,
		WindowSimple,
		WindowCyber,
		WindowUniverse,
		WindowAggressive,
		WindowScene6
	],
	dj: [
		DJDefault,
		DJSimple,
		DJCyber,
		DJUniverse,
		DJAggressive,
		DJScene6
	],
	wall: [
		WallDefault,
		WallSimple,
		WallCyber,
		WallUniverse,
		WallAggressive,
		WallScene6
	]
};
