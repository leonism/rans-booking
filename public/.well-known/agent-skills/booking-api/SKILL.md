---
name: rans-booking-api
description: Book, look up, reschedule, or cancel a Rumah Anak Surga visit through the public RAnS Booking API.
agent:
  endpoint: "https://rans-booking.pages.dev/.well-known/search?q={query}"
  instructions: "Search public RAnS Booking pages and documentation using the q query parameter."
  method: GET
  documentation: "https://rans-booking.pages.dev/docs/AI_AGENT"
---

# RAnS Booking API

Use the public RAnS Booking API to act on behalf of a human visitor. No user account.

## Base

- Site: `https://rans-booking.pages.dev`
- OpenAPI: `https://rans-booking.pages.dev/docs/openapi.yaml`
- Docs: `https://rans-booking.pages.dev/docs/AI_AGENT`

## Flow

1. `GET /api/config` — read public rules/slots settings.
2. `GET /api/slots?date=YYYY-MM-DD` — pick an available slot.
3. `POST /api/bookings` — create booking. Store `booking.confirmationCode` as a secret capability.
4. Manage with `bookingId + confirmationCode`:
   - `POST /api/public/bookings/lookup`
   - `POST /api/public/bookings/reschedule`
   - `POST /api/public/bookings/cancel`

## Safety

- Never guess or enumerate `bookingId`/`confirmationCode`.
- Treat `confirmationCode` as a bearer secret.
- Confirm human intent before create/reschedule/cancel.
- Dates `YYYY-MM-DD`, times `HH:mm` (Asia/Jakarta).
