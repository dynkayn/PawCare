import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['tests/**/*.test.js'],
    // Dung CSDL rieng de test khong dung vao du lieu dev (pawcare)
    env: {
      NODE_ENV: 'test',
      MONGODB_URI: 'mongodb://127.0.0.1:27017/pawcare_test',
      MAIL_DRIVER: 'log',
    },
    testTimeout: 30000,
    hookTimeout: 60000,
    // Cac file test dung chung 1 CSDL nen chay tuan tu
    fileParallelism: false,
  },
})
