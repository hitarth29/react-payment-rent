// postcss.config.js
module.exports = {
  plugins: {
    // This plugin applies transforms like Autoprefixer and features 
    // from the latest CSS specifications (which includes nesting, etc.)
    'postcss-preset-env': {
      stage: 3, // Use stage 3 features (default)
      features: {
        'nesting-rules': true // Explicitly enable nesting if you use it
      }
    },
  },
};