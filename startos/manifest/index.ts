import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'owncast',
  title: 'Owncast',
  license: 'MIT',
  packageRepo: 'https://github.com/Start9Labs/owncast-startos',
  upstreamRepo: 'https://github.com/owncast/owncast',
  marketingUrl: 'https://owncast.online',
  donationUrl: 'https://owncast.online/donate',
  description: { short, long },
  volumes: ['main'],
  images: {
    owncast: {
      source: { dockerTag: 'owncast/owncast:0.3.0' },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
