module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    // Components passed as props (e.g. `left={props => <List.Icon />}`,
    // `headerRight={() => <IconButton />}`) are a common React Native / Paper
    // pattern and are safe — they don't cause subtree unmounts.
    'react/no-unstable-nested-components': ['warn', { allowAsProps: true }],
  },
};
