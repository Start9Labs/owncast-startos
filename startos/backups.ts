import { sdk } from './sdk'

// hls/ holds the live segments, tmp/ the thumbnail and transcoder scratch, and
// logs/ rotating logs: all regenerated, none worth restoring.
export const { createBackup, restoreInit } = sdk.setupBackups(async () =>
  sdk.Backups.withOptions({
    exclude: ['/data/hls', '/data/tmp', '/data/logs'],
  }).addVolume('main'),
)
