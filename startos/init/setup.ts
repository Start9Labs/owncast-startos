import { setAdminPassword } from '../actions/setAdminPassword'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { getSecret, runOwner } from '../utils'

export const setup = sdk.setupOnInit(async (effects, kind) => {
  if (kind === 'install') {
    // Owncast ships with admin password and stream key both `abc123`. Replace
    // the key and bind RTMP on `::` through a throwaway Owncast whose random
    // admin password is never shown, so the dashboard is unreachable until
    // the user sets their own.
    await runOwner(effects, 'install-setup', {
      ADMIN_PASSWORD: getSecret(),
      STREAM_KEY: getSecret(),
    })
    await storeJson.merge(effects, { adminPasswordSet: false })
  }

  if (!(await storeJson.read((s) => s.adminPasswordSet).const(effects))) {
    await sdk.action.createOwnTask(effects, setAdminPassword, 'critical', {
      reason: i18n(
        'Set an admin password to sign in to the Owncast dashboard.',
      ),
    })
  }
})
