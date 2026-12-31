declare module 'virtual:mai-tea' {
  const batches: ReturnType<typeof import('./maiTeaModel').buildMaiTea>
  export default batches
}

declare module 'virtual:exterior' {
  type Exterior = ReturnType<
    typeof import('./exteriorModel').buildExterior<
      import('./instanceData').PackedBlocks
    >
  >
  export const city: Exterior['city']
  export const architecture: Exterior['architecture']
  export const roadBlocks: Exterior['roadBlocks']
  export const bookBlocks: Exterior['bookBlocks']
  export const bookHeight: number
  export const palette: number[][]
}
