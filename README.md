# n8n-nodes-memberarea

n8n community node for [MemberArea](https://memberarea.io/integrations-api?source=n8n), the membership platform for courses, community, payments and a member CRM under one login. No MemberArea account yet? [Start a free 14-day trial](https://app.memberarea.io/signup?source=n8n), no credit card needed. It talks to the MemberArea v1 REST API and lets you automate members, groups, courses, community content, datasets and commerce, and start workflows from MemberArea events.

This package ships two nodes:

- **MemberArea** (action node): read and write members, tags, leads, groups, global/custom fields, datasets, courses, events, products, orders, subscriptions, conversions and community content.
- **MemberArea Trigger**: subscribes to a MemberArea event (via the `/hooks` REST hook API) and starts a workflow when it fires. The delivery signature (`X-Maio-Signature`, HMAC-SHA256) is verified against the subscription secret.

## Installation

Community node install (n8n 0.187+):

1. In n8n go to **Settings > Community Nodes > Install**.
2. Enter `n8n-nodes-memberarea` and confirm.

Manual install for a self hosted n8n:

```bash
cd ~/.n8n/nodes
npm install n8n-nodes-memberarea
```

## Credentials

Two credential types are supported. API Key is the simplest for self hosted n8n.

### API Key (recommended)

1. In MemberArea open **Settings > API Keys** and create a key. It starts with `mak_`.
2. In n8n create a **MemberArea API** credential and paste the key.
3. Leave **Base URL** at `https://api.memberarea.io/v1` unless you run against staging.

The key is sent as the `X-Api-Key` header. Its scopes decide which operations are allowed. For the trigger node the key needs the `webhooks:manage` scope.

### OAuth2

Use this if you want per user consent instead of a shared key.

1. On the MemberArea backend register an OAuth client with your n8n callback URL:

   ```bash
   php artisan oauth:client-create \
     --redirect="https://<your-n8n-host>/rest/oauth2-credential/callback" \
     --scopes="members:read members:write groups:read groups:write fields:read fields:write community:read community:write datasets:read datasets:write leads:read leads:write conversions:write webhooks:manage"
   ```

2. In n8n create a **MemberArea OAuth2 API** credential and enter the returned `client_id` and `client_secret`.
3. Click **Connect** and approve the workspace.

Supported grants are `authorization_code` and `refresh_token`.

## Trigger events

The trigger node covers every event exposed by the MemberArea hook API, including `member.signup`, `member.login`, `order.paid`, `subscription.renewed`, `refund.created`, `affiliate.commission.created`, `course.completed`, `lesson.completed`, `event.registered`, `community.post_created`, `community.badge_earned`, `popup.interacted`, `dataset.row_created` and more.

n8n manages the subscription lifecycle automatically: it creates the `/hooks` subscription when the workflow is activated and deletes it when the workflow is deactivated.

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
| Product / Order / Subscription | Get, Get Many |
| Conversion | Create |
| Community Area / Forum / Post / Comment / Badge | Create, Get, Get Many, Update, Delete (Post also Get Comments, Create Comment) |

## Compatibility

Requires n8n with `n8nNodesApiVersion` 1 and Node.js 18.10 or newer.

## Resources

- MemberArea API reference: `https://api.memberarea.io/v1/openapi.json`
- [n8n community nodes documentation](https://docs.n8n.io/integrations/community-nodes/)

## License

MIT

## Support

- Help center: https://help.memberarea.io
- API reference and integration overview: https://memberarea.io/integrations-api?source=n8n
- Questions and bug reports: support@memberarea.io
