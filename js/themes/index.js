import { blocks } from './blocks.js';
import { cyber } from './cyber.js';
import { western } from './western.js';

export const THEMES = { blocks, cyber, western };
export const getTheme = (id) => THEMES[id] || THEMES.blocks;
