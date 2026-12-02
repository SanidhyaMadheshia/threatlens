// Set before anything reads it: Babel (preset-react dev mode) and browserslist env both key off NODE_ENV.
process.env.NODE_ENV = process.env.NODE_ENV || 'production';

const { merge } = require('webpack-merge');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');
const common = require('./webpack.common');

const plugins = [
  new MiniCssExtractPlugin({
    filename: 'css/[name].[contenthash:8].css',
    chunkFilename: 'css/[name].[contenthash:8].chunk.css',
  }),
];

// `npm run analyze` (ANALYZE=true) writes a static treemap report to dist/report.html
if (process.env.ANALYZE === 'true') {
  const { BundleAnalyzerPlugin } = require('webpack-bundle-analyzer');
  plugins.push(new BundleAnalyzerPlugin({ analyzerMode: 'static', openAnalyzer: false }));
}

module.exports = merge(common(true), {
  mode: 'production',
  devtool: 'source-map', // separate .map files; not inlined into bundles
  output: {
    filename: 'js/[name].[contenthash:8].js',
    chunkFilename: 'js/[name].[contenthash:8].chunk.js',
  },
  optimization: {
    minimizer: ['...', new CssMinimizerPlugin()], // '...' keeps the default Terser minimizer
    runtimeChunk: 'single',
    moduleIds: 'deterministic',
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        react: {
          test: /[\\/]node_modules[\\/](react|react-dom|scheduler|react-router)[\\/]/,
          name: 'vendor-react',
          priority: 20,
        },
        vendors: { test: /[\\/]node_modules[\\/]/, name: 'vendors', priority: 10 },
      },
    },
  },
  performance: {
    hints: 'warning',
    maxEntrypointSize: 400 * 1024,
    maxAssetSize: 400 * 1024,
    assetFilter: (f) => /\.(js|css)$/.test(f),
  },
  plugins,
});
