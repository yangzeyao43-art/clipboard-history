import { app } from 'electron'

export function enableAutoLaunch() {
  app.setLoginItemSettings({
    openAtLogin: true,
    path: process.execPath
  })
}

export function disableAutoLaunch() {
  app.setLoginItemSettings({
    openAtLogin: false
  })
}

export function isAutoLaunchEnabled(): boolean {
  return app.getLoginItemSettings().openAtLogin
}
