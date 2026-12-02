module.exports = {
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/src'],
  testMatch: ['**/*.test.{js,jsx}'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '\\.module\\.s[ac]ss$': 'identity-obj-proxy',
    '\\.(s[ac]ss|css)$': '<rootDir>/test/styleStub.js',
    '\\.(svg|png|jpe?g|gif|webp)$': '<rootDir>/test/fileStub.js',
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  collectCoverageFrom: [
    'src/**/*.{js,jsx}',
    '!src/index.jsx',
    '!src/core/index.js',
    '!src/**/__tests__/**',
  ],
};
