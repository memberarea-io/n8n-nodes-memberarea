# Changelog

## 1.1.2

- **Redeem Reward**: the default idempotency key now has the prefix `n8n-redeem-`, so it meets the API minimum of 8 characters on instances with low execution IDs. The field description says to map a stable value for retry-safe redemptions.

## 1.1.0

- Trigger event **Automation Step** (`automation.app_step`): a MemberArea automation starts the workflow with the step Send to n8n, no webhook URL needed.
- Optional **Step Name** on the trigger. The hook always filters on `step.app = n8n`, so steps for other apps never start the workflow.
- Dropdowns for tags, groups, courses, lessons, events, bundles, datasets, automations, roles, badges and inbox channels.
- Resource **Affiliate**: create, look up by ID, code or member, payouts, claims and reward redemption.
- Resources **Inbox Conversation** and **Inbox Ticket** (read), operations **Set Role** on members and **Award to Member**, **Revoke From Member** on badges.

## 1.0.0

- First release: MemberArea node with members, contacts, groups, fields, courses, events, community, datasets and commerce, MemberArea Trigger with 43 events and payload filters, API key and OAuth2 credentials.
