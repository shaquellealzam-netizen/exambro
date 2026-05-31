# LiveKit Infra (Local + VPS)

## Files
- `docker-compose.yml`
- `livekit.yaml`

## Start (local)
```bash
docker compose -f infra/livekit/docker-compose.yml up -d
```

## Check status
```bash
docker compose -f infra/livekit/docker-compose.yml ps
```

## Stop
```bash
docker compose -f infra/livekit/docker-compose.yml down
```

## Ports
- `7880` HTTP / WebSocket API
- `7881` RTC over TCP
- `7882/udp` RTC over UDP
- `6379` Redis

## Dev API key/secret
Configured in `livekit.yaml`:
- key: `devkey`
- secret: `devsecret`

Use these only for local/dev. Rotate for staging/prod.

## Environment to set in clients
### Admin web (`apps/admin-web/.env.local`)
```bash
NEXT_PUBLIC_LIVEKIT_URL=ws://localhost:7880
NEXT_PUBLIC_LIVEKIT_API_KEY=devkey
```

### Android (`apps/student-android/gradle.properties` or BuildConfig source)
```properties
LIVEKIT_URL=ws://10.0.2.2:7880
LIVEKIT_API_KEY=devkey
```

> `10.0.2.2` is Android emulator alias to host localhost.

## VPS notes
1. Copy `infra/livekit/` to VPS.
2. Open firewall for `7880`, `7881/tcp`, `7882/udp`.
3. Set DNS (recommended): `livekit.<domain>`.
4. Replace `devkey/devsecret` with strong keys in `livekit.yaml`.
5. Put reverse proxy / TLS in front of port `7880` for `wss://`.

## Quick HTTP probe
```bash
curl -s http://localhost:7880
```
Expected: HTTP response body from LiveKit server (if running).
