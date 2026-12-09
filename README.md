# n8n-nodes-memberarea

n8n community node for [MemberArea](https://memberarea.io/integrations-api?source=n8n), the membership platform for courses, community, payments and a member CRM under one login. No MemberArea account yet? [Start a free 14-day trial](https://app.memberarea.io/signup?source=n8n), no credit card needed.

The package talks to the MemberArea v1 REST API. It lets you automate members, groups, courses, community content, datasets and commerce, and start workflows from MemberArea events.

It ships two nodes:

- **MemberArea** (action node): read and write members, contacts, tags, leads, groups, global and custom fields, datasets, courses with enrollment and progress, events with registrations and check-in, bundle access, products, orders, subscriptions, conversions, affiliate commissions, automations and community content. The node can also be used as a tool by the n8n AI Agent.
- **MemberArea Trigger**: subscribes to a MemberArea event through the `/hooks` REST hook API and starts a workflow when the event fires. Every delivery is verified with the `X-Maio-Signature` header (HMAC-SHA256 over the raw body, keyed with the subscription secret).

## Installation

In n8n open **Settings > Community Nodes > Install**, enter `n8n-nodes-memberarea` and confirm.

For a self-hosted n8n without the community node UI:

```bash
cd ~/.n8n/nodes
npm install n8n-nodes-memberarea
```

Restart n8n afterwards.

## Credentials

Both credential types work with both nodes. Pick the one that fits your setup in the **Authentication** field of the node.

### API key

1. In MemberArea open **Settings > API** and create a key. It starts with `mak_`.
2. Select the permissions the workflow needs. The trigger node needs `webhooks:manage`, the event Automation Step also `automations:read`.
3. In n8n create a **MemberArea API** credential and paste the key.
4. Leave **Base URL** at `https://api.memberarea.io/v1`.

The key is sent as the `X-Api-Key` header. n8n tests the credential against `GET /me`.

### OAuth2

Use OAuth2 when a workspace owner should approve the connection in the browser instead of handing out a key. You register the OAuth app yourself in the MemberArea admin, no support ticket needed.

1. In n8n create a **MemberArea OAuth2 API** credential and copy the **OAuth Redirect URL** it shows, for example `https://<your-n8n-host>/rest/oauth2-credential/callback`.
2. In MemberArea open **Settings > OAuth Apps** and click **Add OAuth App**.
3. Enter a name, paste the redirect URL, keep the type **Confidential** and select the permissions the workflow needs. Add `webhooks:manage` if you use the trigger node.
4. Save and copy the **Client ID** and the **Client Secret**. The secret is shown only once.
5. Paste both into the n8n credential and click **Connect my account**. Approve the workspace in the MemberArea consent screen.

The credential asks for every permission the node can use. MemberArea grants only the ones you selected on the OAuth app, so an operation outside that selection answers with a missing scope error.

OAuth apps are available on every paid MemberArea plan. The supported grants are `authorization_code` and `refresh_token`. You can revoke a connection at any time under **Settings > OAuth Apps**.

## Example workflows

### Welcome new members in Slack and log them in Google Sheets

1. **MemberArea Trigger** with the event **Member Signed Up**.
2. **Slack**, operation **Send Message**, text `New member: {{ $json.data.first_name }} {{ $json.data.last_name }} ({{ $json.data.email }})`.
3. **Google Sheets**, operation **Append Row**, mapping `email`, `first_name`, `last_name` and `created_at` from the trigger output.

Activate the workflow. n8n registers the hook in MemberArea and removes it again when you deactivate the workflow.

### Give buyers from an external shop access to a course group

1. **Webhook** (or the trigger node of your shop system) that receives the paid order with the buyer's email and name.
2. **MemberArea**, resource **Member**, operation **Get by Email** with the buyer's email, **Settings > On Error** set to **Continue**.
3. **If** the previous node returned an error (no member with that email):
   - true branch: **MemberArea**, resource **Member**, operation **Create** with first name, last name and email.
4. **MemberArea**, resource **Group**, operation **Add Member**, with the UUID of your course group and the member UUID from step 2 or 3.
5. Optional: **MemberArea**, resource **Member**, operation **Add Tag** to mark the purchase source.

Members get access to everything the group unlocks as soon as step 4 runs.

## Trigger events

| Event | Hook name |
| --- | --- |
| Affiliate Commission Approved | `affiliate.commission.approved` |
| Affiliate Commission Created | `affiliate.commission.created` |
| Affiliate Created | `affiliate.created` |
| Affiliate Payout Paid | `affiliate.payout.paid` |
| Automation Step | `automation.app_step` |
| Community Badge Earned | `community.badge_earned` |
| Community Comment Created | `community.comment_created` |
| Community Level Up | `community.level_up` |
| Community Post Created | `community.post_created` |
| Contact Created | `contact.created` |
| Course Access Granted | `course.access_granted` |
| Course Access Revoked | `course.access_revoked` |
| Course Completed | `course.completed` |
| Dataset Row Created | `dataset.row_created` |
| Dataset Row Updated | `dataset.row_updated` |
| Event Attended | `event.attended` |
| Event Registered | `event.registered` |
| Event Registration Cancelled | `event.registration_cancelled` |
| Form Submitted | `form.submitted` |
| Funnel Completed | `funnel.completed` |
| Inbox Message Received | `inbox.message_received` |
| Inbox Ticket Created | `inbox.ticket_created` |
| Invoice Paid | `invoice.paid` |
| Lead Created | `lead.created` |
| Lesson Completed | `lesson.completed` |
| Member Deleted | `member.deleted` |
| Member Field Changed | `member.field_changed` |
| Member Logged In | `member.login` |
| Member Signed Up | `member.signup` |
| Member Tag Added | `member.tag_added` |
| Member Tag Removed | `member.tag_removed` |
| Member Updated | `member.updated` |
| Order Paid | `order.paid` |
| Order Payment Failed | `order.payment_failed` |
| Order Payment Pending | `order.payment_pending` |
| Popup Interacted | `popup.interacted` |
| Refund Created | `refund.created` |
| Subscription Cancelled | `subscription.cancelled` |
| Subscription Created | `subscription.created` |
| Subscription Expired | `subscription.expired` |
| Subscription Paused | `subscription.paused` |
| Subscription Payment Failed | `subscription.payment_failed` |
| Subscription Renewed | `subscription.renewed` |
| Subscription Resumed | `subscription.resumed` |

### Trigger filters

Add **Filters** to the trigger to start the workflow only for matching deliveries. Each filter is a dot path into the event payload and the value it must have, for example:

| Path | Value | Effect |
| --- | --- | --- |
| `course.id` | UUID of a course | Course Completed fires only for that course |
| `event.id` | UUID of an event | Event Registered fires only for that event |
| `tag.id` | UUID of a tag | Member Tag Added fires only for that tag |
| `dataset.id` | UUID of a dataset | Dataset Row Created fires only for that dataset |

Add the same path twice to accept either value. A trigger takes up to five different paths, MemberArea checks them before it sends the delivery. Changing the filters re-registers the hook when the workflow is activated again.

### Automation Step

Start a workflow from inside a MemberArea automation without copying a webhook URL:

1. In n8n add the **MemberArea Trigger** with the event **Automation Step** and enter a **Step Name**, for example `New customer`. Activate the workflow.
2. In MemberArea add the step **Send to n8n** to an automation and enter the same step name. Add **Extra data** with placeholders such as `{email}` if the workflow needs more than the member.

The delivery carries `step`, `automation`, `run`, `member` and `data`. The trigger only receives steps sent to n8n, steps for Zapier or ManyChat never reach it. Leave **Step Name** empty to receive every Send to n8n step. The event needs the permission `automations:read` next to `webhooks:manage`: add it to the API key, or reconnect an OAuth2 credential created before version 1.1.0.

## Resources and operations

| Resource | Operations |
| --- | --- |
| Member | Create, Get, Get by Email, Get Many, Update, Delete, Add Tag, Remove Tag, Get Custom Fields, Set Custom Field, Create Login Link, Grant Bundle Access, Revoke Bundle Access, Set Role |
| Contact | Create, Get, Get Many, Update, Delete, Add Tag, Remove Tag |
| Tag | Create, Get, Get Many, Delete |
| Lead | Get, Get Many, Update |
| Group | Create, Get, Get Many, Update, Delete, Get Members, Add Member, Remove Member |
| Global Field | Create, Get, Get Many, Update, Set Value, Delete |
| Custom Field | Get, Get Many |
| Dataset | Get Many, Get Many Rows, Get Row, Create Row, Update Row, Delete Row |
| Course | Get, Get Many, Get Modules, Get Lessons, Enroll Member, Unenroll Member, Complete Lesson, Mark Course Completed, Reset Member Progress, Get Member Progress |
| Event | Get, Get Many, Get Registrations, Register Member, Cancel Registration, Check In Member |
| Product, Bundle, Order, Subscription | Get, Get Many |
| Conversion | Create |
| Affiliate | Create, Get, Get Many, Get by Code, Get by Member, Get Payouts, Get Claim, Set Claim, Remove Claim, Get Reward Balance, Redeem Reward |
| Affiliate Commission | Get Many |
| Automation | Get, Get Many, Get Runs, Start |
| Community Area, Forum | Create, Get, Get Many, Update, Delete |
| Community Badge | Create, Get, Get Many, Update, Delete, Award to Member, Revoke From Member |
| Community Post | Create, Get, Get Many, Update, Delete, Get Comments, Create Comment |
| Community Comment | Get, Update, Delete |
| Inbox Conversation, Inbox Ticket | Get, Get Many |

Tags, groups, courses, lessons, events, bundles, datasets, automations, roles, badges and inbox channels are picked from a dropdown that loads them from your MemberArea. Switch a field to an expression to pass an ID instead.

Each operation needs the matching permission on the API key or OAuth app: for example `courses:write` to enroll, `events:write` to register or check in, `payments:write` for bundle access, `contacts:write` for contacts, `members:login` for login links, `roles:write` to set a role, `affiliates:write` to create affiliates or set claims, `affiliates:redeem` for reward balances, `inbox:read` for the inbox and `automations:trigger` to start an automation.

## Compatibility

Uses `n8nNodesApiVersion` 1 and is built with `@n8n/node-cli` 0.55 against `n8n-workflow` 2.16. Development is tested with Node.js 24 LTS.

## Development

```bash
npm ci
npm run dev
```

`npm run dev` starts a local n8n with the node linked and rebuilds on change. `npm run lint` runs the n8n community node rules, `npm run build` writes `dist/`.

The package is developed inside the MemberArea monorepo and mirrored to [memberarea-io/n8n-nodes-memberarea](https://github.com/memberarea-io/n8n-nodes-memberarea), where `package.json` sits at the root. To release:

1. Bump `version` in `package.json` and commit.
2. Run `scripts/n8n-node-split.sh --tag` from the monorepo root. It splits the package history, pushes it to the mirror's `main` and pushes a tag named after the version.
3. The tag starts `.github/workflows/publish.yml` in the mirror, which lints, builds and publishes to npm with provenance.

Without arguments the script only builds the split branch locally, `--push` updates the mirror without a release.

## Resources

- [MemberArea API reference](https://api.memberarea.io/v1/openapi.json)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/community-nodes/)

## Support

- Help center: https://help.memberarea.io
- API reference and integration overview: https://memberarea.io/integrations-api?source=n8n
- Questions and bug reports: support@memberarea.io

## License

MIT
