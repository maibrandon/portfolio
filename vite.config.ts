import { buildExterior } from './src/exteriorModel'
import { blockEncoder } from './src/instanceData'
import tailwind from '@tailwindcss/vite'
import { buildMaiTea } from './src/maiTeaModel'

const modelId = 'virtual:mai-tea'
export default {
  plugins: [
    tailwind(),
    {
      name: 'prebuild-exterior',
      resolveId(id: string) {
        if (id === modelId || id === 'virtual:exterior') return '\0' + id
      },
      load(id: string) {
        if (id === '\0virtual:exterior') {
          const encoder = blockEncoder()
          return Object.entries({
            ...buildExterior(encoder.encode),
            palette: encoder.palette(),
          })
            .map(
              ([name, value]) =>
                'export const ' + name + '=' + JSON.stringify(value),
            )
            .join('\n')
        }
        if (id === '\0' + modelId)
          return 'export default ' + JSON.stringify(buildMaiTea())
      },
    },
  ],
  base: './',
}
