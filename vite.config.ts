import tailwind from '@tailwindcss/vite'
import { buildMaiTea } from './src/maiTeaModel'

const modelId = 'virtual:mai-tea'
export default {
  plugins: [
    tailwind(),
    {
      name: 'prebuild-mai-tea',
      resolveId(id: string) {
        if (id === modelId) return '\0' + modelId
      },
      load(id: string) {
        if (id === '\0' + modelId)
          return 'export default ' + JSON.stringify(buildMaiTea())
      },
    },
  ],
  base: './',
}
