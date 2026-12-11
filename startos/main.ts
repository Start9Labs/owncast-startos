import { i18n } from './i18n'
import { sdk } from './sdk'
import { mounts, rtmpPort, uiPort } from './utils'

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n('Starting Owncast!'))

  return sdk.Daemons.of(effects).addDaemon('owncast', {
    subcontainer: await sdk.SubContainer.of(
      effects,
      { imageId: 'owncast' },
      mounts,
      'owncast',
    ),
    // Each flag is saved to Owncast's database, so passing them every start
    // re-asserts the ports the interfaces bind over any edit in the dashboard.
    exec: {
      command: [
        '/app/owncast',
        '-webserverip',
        '0.0.0.0',
        '-webserverport',
        String(uiPort),
        '-rtmpport',
        String(rtmpPort),
      ],
      cwd: '/app',
    },
    ready: {
      display: i18n('Web Interface'),
      fn: (signal) =>
        sdk.healthCheck.checkWebUrl(
          effects,
          `http://127.0.0.1:${uiPort}/api/status`,
          {
            signal,
            successMessage: i18n('The web interface is ready'),
            errorMessage: i18n('The web interface is not ready'),
          },
        ),
    },
    requires: [],
  })
})
