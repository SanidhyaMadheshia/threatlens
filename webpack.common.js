/**
 * Shared webpack config (dev + prod). Environment-specific bits live in
 * webpack.dev.js / webpack.prod.js and are combined with webpack-merge.
 */
const path = require('node:path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

/** Build the style loader chain. `modules` toggles CSS Modules for *.module.scss. */
function styleLoaders({ isProd, modules }) {
  return [
    isProd ? MiniCssExtractPlugin.loader : 'style-loader',
    {
      loader: 'css-loader',
      options: {
        importLoaders: 1,
        sourceMap: !isProd,
        modules: modules
          ? {
              localIdentName: isProd ? '[hash:base64:6]' : '[name]__[local]--[hash:base64:4]',
              namedExport: false,
              exportLocalsConvention: 'camelCase',
            }
          : false,
      },
    },
    {
      loader: 'sass-loader',
      options: {
        sourceMap: !isProd,
        sassOptions: { loadPaths: [path.resolve(__dirname, 'src/styles')] },
      },
    },
  ];
}

module.exports = (isProd) => ({
  entry: { main: path.resolve(__dirname, 'src/index.jsx') },
  output: {
    path: path.resolve(__dirname, 'dist'),
    publicPath: '/',
    clean: true,
    assetModuleFilename: 'assets/[name].[contenthash:8][ext]',
  },
  resolve: {
    extensions: ['.js', '.jsx'],
    alias: { '@': path.resolve(__dirname, 'src') },
  },
  module: {
    rules: [
      {
        test: /\.[jt]sx?$/,
        exclude: /node_modules/,
        use: { loader: 'babel-loader', options: { cacheDirectory: true } },
      },
      { test: /\.module\.s[ac]ss$/, use: styleLoaders({ isProd, modules: true }) },
      {
        test: /\.s[ac]ss$/,
        exclude: /\.module\.s[ac]ss$/,
        use: styleLoaders({ isProd, modules: false }),
      },
      // Asset modules (webpack 5 built-in, replaces file-loader/url-loader)
      {
        test: /\.(png|jpe?g|gif|webp|avif)$/i,
        type: 'asset',
        parser: { dataUrlCondition: { maxSize: 8 * 1024 } },
      },
      { test: /\.svg$/i, type: 'asset/resource' },
      {
        test: /\.(woff2?|ttf|eot)$/i,
        type: 'asset/resource',
        generator: { filename: 'fonts/[name].[contenthash:8][ext]' },
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: path.resolve(__dirname, 'src/index.html'),
      favicon: path.resolve(__dirname, 'src/assets/favicon.svg'),
      // Strict CSP for the production build only (dev needs eval source maps + HMR websocket).
      meta: isProd
        ? {
            'Content-Security-Policy': {
              'http-equiv': 'Content-Security-Policy',
              content:
                "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; " +
                "connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'",
            },
          }
        : {},
    }),
    // Copy the KEV snapshot (public/data/kev.json) to dist/data so it is served same-origin.
    new CopyWebpackPlugin({ patterns: [{ from: 'public', to: '.', noErrorOnMissing: true }] }),
  ],
});
