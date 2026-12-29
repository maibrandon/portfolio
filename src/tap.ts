import { bar, service } from './roomPlan'

// The end tap leaves a clear path off the drip tray toward the guest.
export const tap = {
  x: bar.x + 0.33,
  z: service.z - 0.34,
  tray: service.top + 0.075,
  nozzle: service.top + 0.676,
}
