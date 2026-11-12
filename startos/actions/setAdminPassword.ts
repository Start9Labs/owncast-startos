import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { getSecret, runOwner } from '../utils'

export const setAdminPassword = sdk.Action.withoutInput(
  'set-admin-password',

  async ({ effects }) => {
    const isSet = await storeJson.read((s) => s.adminPasswordSet).const(effects)
    return {
      name: isSet ? i18n('Reset Admin Password') : i18n('Set Admin Password'),
      description: i18n(
        'Generate a new random password for the Owncast admin dashboard. Run it with Owncast stopped.',
      ),
      warning: isSet
        ? i18n(
            'Replaces the current admin password, including one you changed in the Owncast dashboard.',
          )
        : null,
      allowedStatuses: 'only-stopped',
      group: null,
      visibility: 'enabled',
    }
  },

  async ({ effects }) => {
    const password = getSecret()
    await runOwner(effects, 'set-admin-password', { ADMIN_PASSWORD: password })
    await storeJson.merge(effects, { adminPasswordSet: true })

    return {
      version: '1',
      title: i18n('Admin Password Set'),
      message: i18n(
        'Sign in to the Admin Dashboard interface. You can change this password there afterwards.',
      ),
      result: {
        type: 'group',
        value: [
          {
            type: 'single',
            name: i18n('Username'),
            description: null,
            value: 'admin',
            masked: false,
            copyable: true,
            qr: false,
            launchable: false,
          },
          {
            type: 'single',
            name: i18n('Password'),
            description: null,
            value: password,
            masked: true,
            copyable: true,
            qr: false,
            launchable: false,
          },
        ],
      },
    }
  },
)
