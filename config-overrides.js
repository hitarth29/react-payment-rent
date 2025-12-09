// config-overrides.js
const webpack = require('webpack');
const path = require('path');

module.exports = function override(config, env) {
  // 1. Add Fallbacks for Node.js Modules
  config.resolve.fallback = {
    ...config.resolve.fallback,
    // Resolves "Can't resolve 'buffer'" (if that error returns)
    buffer: require.resolve('buffer/'),
    // These should only be needed if you still get 'crypto' or 'stream' errors
    // crypto: require.resolve('crypto-browserify'), 
    // stream: require.resolve('stream-browserify'), 
    // This is the direct fix for the 'process/browser' issue
    process: require.resolve('process/browser'),
  };

  // 2. Add Plugins to Define Global Variables
  // This resolves the errors:
  // - "Module not found: Error: Can't resolve 'process/browser'"
  // - "Cannot read properties of undefined (reading 'module')"
  // We explicitly import the 'process' polyfill here.
  config.plugins = [
    ...config.plugins,
    new webpack.ProvidePlugin({
      // The key 'process' now points directly to the installed 'process/browser' polyfill
      process: 'process', 
      Buffer: ['buffer', 'Buffer'],
    }),
  ];
  
  // This is a common fix for handling ES module compatibility in CRA
  config.module.rules.push({
    test: /\.mjs$/,
    include: /node_modules/,
    type: 'javascript/auto',
  });

  return config;
};