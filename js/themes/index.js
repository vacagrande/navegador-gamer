import { blocks } from './blocks.js';
import { cyber } from './cyber.js';
import { western } from './western.js';
import { city } from './city.js';

export const THEMES = { blocks, cyber, western, city };
export const getTheme = (id) => THEMES[id] || THEMES.blocks;
