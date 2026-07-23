# XAUUSD Scalping Signal Bot — Bot specification

**Archetype:** custom

**Voice:** professional and concise — write every user-facing message, button label, error, and empty state in this voice.

Telegram bot delivering private on-demand XAUUSD scalping signals on the 5-minute timeframe. Users request signals via a menu button and receive trend-following entry-on-correction signals instantly when available.

> This is the complete contract for the bot. Implement EVERY entry point, flow, feature, integration, and edge case below. The completeness review checks the bot against this document after each build pass.

## Primary audience

- retail traders
- XAUUSD scalpers
- 5-minute timeframe traders

## Success criteria

- signal delivery within 5 seconds of request when signals are available
- 100% private message delivery to requesting users
- admin alerts for 100% of signal generation failures

## Entry points

Every feature must be reachable from the bot's command/button surface (button-first; only /start and /help are slash commands).

- **/start** (command, actor: user, command: /start) — Open main menu with signal request button
- **Request Live Signal** (button, actor: user, callback: request_signal) — Submit a signal request and receive next available signal

## Flows

### onboarding_flow
_Trigger:_ /start

1. display welcome message with brief explanation
2. show main menu with 'Request Live Signal' button

_Data touched:_ User

### signal_request_flow
_Trigger:_ request_signal

1. create pending request record
2. check signal availability
3. deliver available signal immediately or queue request
4. acknowledge request to user

_Data touched:_ Signal request, Signal

### error_handling_flow
_Trigger:_ signal_generation_failure

1. notify user with apology and retry hint
2. notify admin with error details

_Data touched:_ Signal request

## Data entities

Durable data (must survive a restart) uses the toolkit's persistent store, never in-memory maps.

- **User** _(retention: persistent)_ — Telegram user with subscription status
  - fields: Telegram ID, display name, subscription status
- **Signal request** _(retention: persistent)_ — User signal request record
  - fields: timestamp, user, status
- **Signal** _(retention: persistent)_ — XAUUSD scalping signal with execution parameters
  - fields: pair, timeframe, direction, entry price, stop-loss, take-profit, rationale, timestamp

## Integrations

- **Telegram** (required) — Bot API messaging
- **Admin Telegram Notifications** (required) — Signal failure alerts
Call external APIs against their real contract (correct endpoints, ids, params); credentials from env. Do not fake responses.

## Owner controls

- admin alert channel configuration
- signal source integration
- signal availability monitoring
- user request frequency monitoring

## Notifications

- signal generation failures to admin
- user request acknowledgments
- signal delivery confirmations

## Permissions & privacy

- private message delivery only
- no data sharing with third parties
- user data stored securely

## Edge cases

- signal generation system unavailable
- multiple simultaneous signal requests
- user requests during signal generation delay

## Required tests

- end-to-end signal request and delivery flow
- error notification to admin when signal unavailable
- private message delivery validation

## Assumptions

- signal source is pre-approved by owner
- admin alert channel is pre-configured
- signal format remains consistent with default template
