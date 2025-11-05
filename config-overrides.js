// // config-overrides.js
// const { override, addWebpackModuleRule } = require('customize-cra');

// module.exports = override(
//     // Handle .mjs files in pdfjs-dist
//     addWebpackModuleRule({
//         test: /\.mjs$/,
//         include: /node_modules\/pdfjs-dist/,
//         type: 'javascript/auto',
//         use: {
//             loader: 'babel-loader',
//             options: {
//                 presets: ['@babel/preset-env'],
//             },
//         },
//     }),
//     // Custom function to modify Webpack config
//     (config) => {
//         // Find the source-map-loader rule
//         const sourceMapLoaderRule = config.module.rules.find(rule =>
//             rule.enforce === 'pre' && rule.use && rule.use.some(use => use.loader === 'source-map-loader')
//         );

//         if (sourceMapLoaderRule) {
//             // Exclude pdfjs-dist from source-map-loader
//             sourceMapLoaderRule.exclude = [
//                 ...(sourceMapLoaderRule.exclude || []),
//                 /node_modules\/pdfjs-dist/,
//             ];
//         }

//         return config;
//     }
// );