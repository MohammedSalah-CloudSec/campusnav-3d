export type CameraAction = 'zoom-in' | 'zoom-out' | 'reset' | 'top-down'

// A fresh object represents each action, including consecutive identical clicks.
export interface CameraCommand {
  readonly action: CameraAction
}
