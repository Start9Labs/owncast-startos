import { i18n } from './i18n'
import { sdk } from './sdk'
import {
  adminInterfaceId,
  hostId,
  rtmpInterfaceId,
  rtmpPort,
  rtmpsPort,
  uiInterfaceId,
  uiPort,
} from './utils'

export const setInterfaces = sdk.setupInterfaces(async ({ effects }) => {
  const host = sdk.MultiHost.of(effects, hostId)

  const uiOrigin = await host.bindPort(uiPort, { protocol: 'http' })
  const ui = sdk.createInterface(effects, {
    name: i18n('Web Interface'),
    id: uiInterfaceId,
    description: i18n('The stream page viewers watch and chat on'),
    type: 'ui',
    masked: false,
    schemeOverride: null,
    username: null,
    path: '',
    query: {},
  })
  const admin = sdk.createInterface(effects, {
    name: i18n('Admin Dashboard'),
    id: adminInterfaceId,
    description: i18n(
      'Where you configure Owncast, manage stream keys and moderate chat. Sign in as admin.',
    ),
    type: 'ui',
    masked: false,
    schemeOverride: null,
    username: null,
    path: '/admin/',
    query: {},
  })

  // RTMP carries the stream key in cleartext, and whoever holds a key can
  // broadcast to the audience. secure: null keeps the plaintext port on the
  // box (services such as Jibri push to it over the bridge); everything off
  // the box reaches the RTMPS port, where StartOS terminates TLS.
  const rtmpOrigin = await host.bindPort(rtmpPort, {
    protocol: null,
    transport: 'tcp',
    preferredExternalPort: rtmpPort,
    secure: null,
    addSsl: { preferredExternalPort: rtmpsPort, alpn: null },
  })
  const rtmp = sdk.createInterface(effects, {
    name: i18n('Stream Ingest'),
    id: rtmpInterfaceId,
    description: i18n(
      'The RTMPS server address to enter in OBS or any other broadcasting software',
    ),
    type: 'api',
    masked: false,
    schemeOverride: { ssl: 'rtmps', noSsl: 'rtmp' },
    username: null,
    path: '/live',
    query: {},
  })

  return [await uiOrigin.export([ui, admin]), await rtmpOrigin.export([rtmp])]
})
