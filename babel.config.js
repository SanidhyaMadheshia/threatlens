/**
 * Babel transpiles modern JS/JSX down to the targets in package.json "browserslist".
 * - preset-env: syntax transforms per target (env-specific browserslist via BROWSERSLIST_ENV/NODE_ENV)
 * - preset-react (automatic runtime): no `import React` needed for JSX
 */
module.exports = (api) => {
  const isTest = api.env('test');
  api.cache.using(() => process.env.NODE_ENV);
  return {
    presets: [
      [
        '@babel/preset-env',
        isTest ? { targets: { node: 'current' } } : { modules: false, bugfixes: true },
      ],
      [
        '@babel/preset-react',
        { runtime: 'automatic', development: process.env.NODE_ENV === 'development' },
      ],
    ],
  };
};
