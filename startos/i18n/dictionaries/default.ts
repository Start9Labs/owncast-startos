export const DEFAULT_LANG = 'en_US'

const dict = {
  // main.ts
  'Starting Owncast!': 0,
  'Web Interface': 1,
  'The web interface is ready': 2,
  'The web interface is not ready': 3,

  // interfaces.ts
  'The stream page viewers watch and chat on': 4,
  'Stream Ingest': 5,
  'The RTMPS server address to enter in OBS or any other broadcasting software': 6,
  'Admin Dashboard': 16,
  'Where you configure Owncast, manage stream keys and moderate chat. Sign in as admin.': 17,

  // actions/setAdminPassword.ts
  'Reset Admin Password': 7,
  'Set Admin Password': 8,
  'Generate a new random password for the Owncast admin dashboard. Run it with Owncast stopped.': 9,
  'Replaces the current admin password, including one you changed in the Owncast dashboard.': 10,
  'Admin Password Set': 11,
  'Sign in to the Admin Dashboard interface. You can change this password there afterwards.': 12,
  Username: 13,
  Password: 14,

  // init/setup.ts
  'Set an admin password to sign in to the Owncast dashboard.': 15,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
