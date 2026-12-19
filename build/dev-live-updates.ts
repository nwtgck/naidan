import { createRequire } from 'node:module';
import path from 'node:path';
import type { Plugin } from 'vite';

const clientId = 'virtual:naidan-dev-live-updates';
const kitId = 'virtual:naidan-dev-live-updates-vue-devtools';

export function createDevLiveUpdatesPlugin(): Plugin {
  let root: string;
  return {
    name: 'naidan-dev-live-updates',
    apply: 'serve',
    configResolved(config) {
      root = config.root;
    },
    resolveId(source) {
      if (source === clientId) {
        return path.resolve(root, 'build/dev-live-updates-client.ts');
      }
      if (source === kitId) {
        // Resolve the same kit instance as the installed DevTools overlay,
        // including layouts where npm does not hoist the dependency.
        const devtools = createRequire(path.join(root, 'package.json')).resolve('vite-plugin-vue-devtools');
        return this.resolve('@vue/devtools-kit', devtools, { skipSelf: true });
      }
      return undefined;
    },
    transformIndexHtml(_html, { server }) {
      if (!server || server.config.server.hmr === false || server.config.server.ws === false) {
        return undefined;
      }
      return [{
        tag: 'script',
        injectTo: 'head-prepend',
        attrs: { type: 'module', src: `${server.config.base}@id/${clientId}` },
      }];
    },
  };
}
