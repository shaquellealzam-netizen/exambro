# LiveKit Media Server Integration Notes

## Default target
- Media server implementation target: LiveKit.
- Alternatives in PRD (`Janus`, `mediasoup`) are not implemented in this track.

## Session mapping
- Exam session IDs map to media room IDs with format:
  - `room-<exam_id>`
- Student publisher and admin subscriber must use same room mapping.

## Runtime requirements
- Secure transport only (HTTPS/WSS).
- Stream token should be minted by backend function boundary (`stream-session-token`).

## Validation checklist
- [ ] Function deploy success (`stream-session-token`)
- [ ] Student publisher receives stream token payload
- [ ] Admin stream view resolves room ID from exam ID
- [ ] Publisher/subscriber use identical room mapping format
