module.exports = {
  testEnvironment: 'node',
  maxWorkers: 1,
  testMatch: ['**/__tests__/**/*.test.js'],
  collectCoverageFrom: ['src/**/*.js', '!src/index.js'],
  coverageDirectory: 'coverage',
  verbose: true,
};
