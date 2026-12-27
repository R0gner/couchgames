/** Builds the template of the SDK as somebody else would, only with the SDK as it is here instead of the released package */
import { join } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({ base: './', build: { target: ['safari14', 'chrome87'] }, resolve: { alias: { 'couchgames-sdk': join(import.meta.dirname, '../../sdk/index.ts') } } });
