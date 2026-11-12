# Owncast

## Documentation

- [Owncast documentation](https://owncast.online/docs) — the upstream guide to broadcasting, configuration, chat, federation and plugins.

## What you get on StartOS

- **Web Interface** — the page your viewers open to watch and chat. Viewers never sign in, so it has no login button.
- **Admin Dashboard** — where you configure Owncast. Your browser asks for the username and password.
- **Stream Ingest** — the RTMPS address your broadcasting software sends to. It is encrypted, because anyone with your stream key could broadcast to your audience.
- Owncast's default `abc123` admin password and stream key are replaced before it ever starts.

## Getting set up

1. Run **Set Admin Password** when StartOS asks, and save the password it shows.
2. Start Owncast, open the **Admin Dashboard**, and sign in as `admin` with that password.
3. In the dashboard, open **Server Setup → Stream Keys** and copy your stream key. You can add more keys here, one per person or machine, and delete any that leaks.
4. In OBS, open **Settings → Stream**, choose **Custom**, and enter:
   - **Server**: the **Stream Ingest** address, for example `rtmps://<your address>:1936/live`
   - **Stream Key**: the key from step 3
5. Start streaming in OBS. Your stream appears on the Web Interface within a few seconds.

Your broadcasting software must trust the server's certificate. With a public domain using a Let's Encrypt certificate it works out of the box. On a `.local` or IP address, the computer running OBS must trust your server's root certificate authority.

## Using Owncast

### Admin Dashboard

Everything about the stream — its name, video quality, chat, moderation, plugins, storage — is configured in the **Admin Dashboard**. Leave the web server port, RTMP port and RTMP bind address under **Server Setup** as they are: the ports revert on restart, and changing the bind address stops broadcasts from connecting.

To federate with the Fediverse, list in the Owncast directory, or have share links use the right address, set **Server URL** in the dashboard to the public HTTPS address your viewers use.

Every viewer downloads the stream from your server, so your upload bandwidth needs to be roughly the number of viewers times your stream's bitrate.

### Actions

- **Set Admin Password** — generates a new admin password. You can change your password in the dashboard at any time; use this action when you have lost it. Stop Owncast first.
