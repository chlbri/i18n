import { defineProject } from 'vite-plus';

export default defineProject({
  resolve: { tsconfigPaths: true },

  test: {
    name: 'complex',
    bail: 100,
    maxConcurrency: 100,
    testTimeout: 30000,
    env: { NODE_ENV: 'test' },
    globals: true,
    typecheck: { enabled: true, ignoreSourceErrors: false },
  },
});
