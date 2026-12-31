
declare module 'virtual:mai-tea' {
  const batches: ReturnType<typeof import('./maiTeaModel').buildMaiTea>
  export default batches
}
