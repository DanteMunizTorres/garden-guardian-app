module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    '@babel/plugin-transform-export-namespace-from',
    // Si tienes otros plugins como 'react-native-reanimated/plugin', van después
  ],
};
