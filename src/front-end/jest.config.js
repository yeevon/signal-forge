export default {
  testEnvironment: 'jsdom',
  // Only unit tests in src/. Playwright tests live in e2e/.
  roots: ['<rootDir>/src'],
  setupFiles: ['<rootDir>/jest.polyfills.js'],
  setupFilesAfterEnv: ['@testing-library/jest-dom'],
  // Jest can't read CSS files, so swap them for an empty stand-in.
  moduleNameMapper: { '\\.css$': 'identity-obj-proxy' },
  // Turns JSX and import/export into code Jest can run.
  transform: {
    '\\.jsx?$': [
      'babel-jest',
      {
        presets: [
          ['@babel/preset-env', { targets: { node: 'current' } }],
          ['@babel/preset-react', { runtime: 'automatic' }],
        ],
      },
    ],
  },
}
