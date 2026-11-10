# Changelog

## 1.1.0

- Trigger event **Automation Step** (`automation.app_step`): a MemberArea automation starts the workflow with the step Send to n8n, no webhook URL needed.
- Optional **Step Name** on the trigger. The hook always filters on `step.app = n8n`, so steps for other apps never start the workflow.

## 1.0.0

- First release: MemberArea node with members, contacts, groups, fields, courses, events, community, datasets and commerce, MemberArea Trigger with 43 events and payload filters, API key and OAuth2 credentials.
