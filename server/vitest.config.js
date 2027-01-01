import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['tests/**/*.test.js'],
    // Dung CSDL rieng de test khong dung vao du lieu dev (pawcare)
    env: {
      BANK_BIN: '970407',
      BANK_ACCOUNT: '0123456789',
      BANK_HOLDER: 'NGUYEN VAN A',
      NODE_ENV: 'test',
      MONGODB_URI: 'mongodb://127.0.0.1:27017/pawcare_test',
      MAIL_DRIVER: 'log',
      // Test khong goi AI that
      NVIDIA_API_KEY: '',
    },
    testTimeout: 30000,
    hookTimeout: 60000,
    // Cac file test dung chung 1 CSDL nen chay tuan tu
    fileParallelism: false,
  },
})
