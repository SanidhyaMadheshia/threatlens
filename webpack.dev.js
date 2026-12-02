// Set before anything reads it: Babel (preset-react dev mode) and browserslist env both key off NODE_ENV.
process.env.NODE_ENV = process.env.NODE_ENV || 'development';

const path = require('node:path');
const { merge } = require('webpack-merge');
const common = require('./webpack.common');

module.exports = merge(common(false), {
  mode: 'development',
  devtool: 'eval-cheap-module-source-map',
  output: { filename: '[name].js', chunkFilename: '[name].chunk.js' },
  devServer: {
    // Bind to loopback only - never expose the dev server on all interfaces.
    host: '127.0.0.1',
    port: 3000,
    hot: true,
    open: false,
    historyApiFallback: true, // client-side routing (react-router)
    static: { directory: path.resolve(__dirname, 'public') },
    client: { overlay: { errors: true, warnings: false } },
  },
});
