# n8n-nodes-memberarea

n8n community node for [MemberArea](https://memberarea.io/integrations-api?source=n8n), the membership platform for courses, community, payments and a member CRM under one login. No MemberArea account yet? [Start a free 14-day trial](https://app.memberarea.io/signup?source=n8n), no credit card needed.

The package talks to the MemberArea v1 REST API. It lets you automate members, groups, courses, community content, datasets and commerce, and start workflows from MemberArea events.

It ships two nodes:

- **MemberArea** (action node): read and write members, tags, leads, groups, global and custom fields, datasets, courses, events, products, orders, subscriptions, conversions, affiliate commissions and community content. The node can also be used as a tool by the n8n AI Agent.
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
2. Select the permissions the workflow needs. The trigger node needs `webhooks:manage`.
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

OAuth apps are available on every paid MemberArea plan. The supported grants are `authorization_code` and `refresh_token`. You can revoke a connection at any time under **Settings > OAuth Apps**.

## Example workflows

### Welcome new members in Slack and log them in Google Sheets

1. **MemberArea Trigger** with the event **Member Signed Up**.
2. **Slack**, operation **Send Message**, text `New member: {{ $json.data.first_name }} {{ $json.data.last_name }} ({{ $json.data.email }})`.
3. **Google Sheets**, operation **Append Row**, mapping `email`, `first_name`, `last_name` and `created_at` from the trigger output.

Activate the workflow. n8n registers the hook in MemberArea and removes it again when you deactivate the workflow.

### Give buyers from an external shop access to a course group

1. **Webhook** (or the trigger node of your shop system) that receives the paid order with the buyer's email and name.
2. **MemberArea**, resource **Member**, operation **Get Many**, filter **Search** set to the buyer's email, **Limit** 1.
3. **If** the previous node returned no item:
   - true branch: **MemberArea**, resource **Member**, operation **Create** with first name, last name and email.
4. **MemberArea**, resource **Group**, operation **Add Member**, with the UUID of your course group and the member UUID from step 2 or 3.
5. Optional: **MemberArea**, resource **Member**, operation **Add Tag** to mark the purchase source.

Members get access to everything the group unlocks as soon as step 4 runs.

## Trigger events

| Event | Hook name |
| --- | --- |
| Affiliate Commission Created | `affiliate.commission.created` |
| Affiliate Payout Paid | `affiliate.payout.paid` |
| Community Badge Earned | `community.badge_earned` |
| Community Level Up | `community.level_up` |
| Community Post Created | `community.post_created` |
| Course Completed | `course.completed` |
| Dataset Row Created | `dataset.row_created` |
| Dataset Row Updated | `dataset.row_updated` |
| Event Attended | `event.attended` |
| Event Registered | `event.registered` |
| Form Submitted | `form.submitted` |
| Funnel Completed | `funnel.completed` |
| Invoice Paid | `invoice.paid` |
| Lead Created | `lead.created` |
| Lesson Completed | `lesson.completed` |
| Member Field Changed | `member.field_changed` |
| Member Logged In | `member.login` |
| Member Signed Up | `member.signup` |
| Member Tag Added | `member.tag_added` |
| Member Tag Removed | `member.tag_removed` |
| Order Paid | `order.paid` |
| Popup Interacted | `popup.interacted` |
| Refund Created | `refund.created` |
| Subscription Cancelled | `subscription.cancelled` |
| Subscription Created | `subscription.created` |
| Subscription Payment Failed | `subscription.payment_failed` |
| Subscription Renewed | `subscription.renewed` |
| API Key | `apiKey` |
| OAuth2 | `oAuth2` |

## Resources and operations

| Resource | Operations |
| --- | --- |
| Member | Create, Get, Get Many, Update, Delete, Add Tag, Remove Tag, Get Custom Fields, Set Custom Field |
| Tag | Create, Get, Get Many, Delete |
| Lead | Get, Get Many, Update |
| Group | Create, Get, Get Many, Update, Delete, Get Members, Add Member, Remove Member |
| Global Field | Create, Get, Get Many, Update, Set Value, Delete |
| Custom Field | Get, Get Many |
| Dataset | Get Many, Get Many Rows, Get Row, Create Row, Update Row, Delete Row |
| Course | Get, Get Many, Get Modules |
| Event | Get, Get Many |
| Product, Order, Subscription | Get, Get Many |
| Conversion | Create |
| Affiliate Commission | Get Many |
| Community Area, Forum, Badge | Create, Get, Get Many, Update, Delete |
| Community Post | Create, Get, Get Many, Update, Delete, Get Comments, Create Comment |
| Community Comment | Get, Update, Delete |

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
