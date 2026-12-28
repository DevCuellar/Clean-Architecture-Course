// Configuración de Jest: usa el preset oficial jest-expo para transpilar TypeScript del proyecto.
// Entorno node (el dominio es puro, sin React Native) y solo recoge los tests bajo /tests.
module.exports = {
  preset: 'jest-expo',
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.ts'],
  // Cobertura: mide las entidades del dominio (lo que cubren estos tests) aunque algún archivo
  // no se importe directamente, para no dar falsa sensación de cobertura total.
  collectCoverageFrom: ['src/**/domain/entities/*.entity.ts'],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov'],
};
