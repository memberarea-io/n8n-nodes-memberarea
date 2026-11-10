import { createHmac, randomBytes, timingSafeEqual } from 'crypto';
import {
	IDataObject,
	IHookFunctions,
	INodeType,
	INodeTypeDescription,
	IWebhookFunctions,
	IWebhookResponseData,
	NodeApiError,
	NodeConnectionTypes,
	NodeOperationError,
} from 'n8n-workflow';

import { memberAreaApiRequest, memberAreaApiRequestAllItems } from './GenericFunctions';
import { APP_STEP_EVENT, buildHookFilters, HookFilters, sameFilters, withAppStep } from './TriggerFilters';

const eventOptions = [
	{ name: 'Affiliate Commission Approved', value: 'affiliate.commission.approved', description: 'An affiliate commission was approved and is ready for payout' },
	{ name: 'Affiliate Commission Created', value: 'affiliate.commission.created', description: 'An affiliate commission was created' },
	{ name: 'Affiliate Created', value: 'affiliate.created', description: 'A new affiliate joined the partner program' },
	{ name: 'Affiliate Payout Paid', value: 'affiliate.payout.paid', description: 'An affiliate payout was marked as paid' },
	{ name: 'Automation Step', value: 'automation.app_step', description: 'A MemberArea automation reached a Send to n8n step' },
	{ name: 'Community Badge Earned', value: 'community.badge_earned', description: 'A member earned a community badge' },
	{ name: 'Community Comment Created', value: 'community.comment_created', description: 'A comment was posted in the community' },
	{ name: 'Community Level Up', value: 'community.level_up', description: 'A member reached a new community level' },
	{ name: 'Community Post Created', value: 'community.post_created', description: 'A community post was published' },
	{ name: 'Contact Created', value: 'contact.created', description: 'A new audience contact was created' },
	{ name: 'Course Access Granted', value: 'course.access_granted', description: 'A member was given access to a course' },
	{ name: 'Course Access Revoked', value: 'course.access_revoked', description: 'A member lost access to a course' },
	{ name: 'Course Completed', value: 'course.completed', description: 'A member completed a course' },
	{ name: 'Dataset Row Created', value: 'dataset.row_created', description: 'A dataset row was created' },
	{ name: 'Dataset Row Updated', value: 'dataset.row_updated', description: 'A dataset row was updated' },
	{ name: 'Event Attended', value: 'event.attended', description: 'A member was checked in or attended an event' },
	{ name: 'Event Registered', value: 'event.registered', description: 'A member registered for an event' },
	{ name: 'Event Registration Cancelled', value: 'event.registration_cancelled', description: 'A member cancelled an event registration' },
	{ name: 'Form Submitted', value: 'form.submitted', description: 'Any form was submitted, including partial submits' },
	{ name: 'Funnel Completed', value: 'funnel.completed', description: 'A multi step funnel reached its final step' },
	{ name: 'Inbox Message Received', value: 'inbox.message_received', description: 'A new inbound inbox message arrived' },
	{ name: 'Inbox Ticket Created', value: 'inbox.ticket_created', description: 'A support ticket was created' },
	{ name: 'Invoice Paid', value: 'invoice.paid', description: 'An invoice was issued or paid' },
	{ name: 'Lead Created', value: 'lead.created', description: 'A new lead was submitted' },
	{ name: 'Lesson Completed', value: 'lesson.completed', description: 'A member completed a lesson' },
	{ name: 'Member Deleted', value: 'member.deleted', description: 'A member was removed from the business or erased' },
	{ name: 'Member Field Changed', value: 'member.field_changed', description: 'A member custom field value changed' },
	{ name: 'Member Logged In', value: 'member.login', description: 'A member logged in' },
	{ name: 'Member Signed Up', value: 'member.signup', description: 'A new member signed up' },
	{ name: 'Member Tag Added', value: 'member.tag_added', description: 'A tag was added to a member' },
	{ name: 'Member Tag Removed', value: 'member.tag_removed', description: 'A tag was removed from a member' },
	{ name: 'Member Updated', value: 'member.updated', description: 'A member changed name, email, language or status' },
	{ name: 'Order Paid', value: 'order.paid', description: 'An order was paid' },
	{ name: 'Order Payment Failed', value: 'order.payment_failed', description: 'An order payment was declined, including after it was booked as paid' },
	{ name: 'Order Payment Pending', value: 'order.payment_pending', description: 'A deferred payment such as SEPA or Klarna was authorised and is settling' },
	{ name: 'Popup Interacted', value: 'popup.interacted', description: 'A visitor submitted a popup' },
	{ name: 'Refund Created', value: 'refund.created', description: 'A refund was issued' },
	{ name: 'Subscription Cancelled', value: 'subscription.cancelled', description: 'A subscription was cancelled' },
	{ name: 'Subscription Created', value: 'subscription.created', description: 'A subscription was created' },
	{ name: 'Subscription Expired', value: 'subscription.expired', description: 'A subscription ended and access expired' },
	{ name: 'Subscription Paused', value: 'subscription.paused', description: 'A subscription was paused' },
	{ name: 'Subscription Payment Failed', value: 'subscription.payment_failed', description: 'A subscription payment failed and is past due' },
	{ name: 'Subscription Renewed', value: 'subscription.renewed', description: 'A subscription renewed with a recurring payment' },
	{ name: 'Subscription Resumed', value: 'subscription.resumed', description: 'A paused subscription was resumed' },
];

export class MemberAreaTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'MemberArea Trigger',
		name: 'memberAreaTrigger',
		icon: { light: 'file:../../icons/memberarea.svg', dark: 'file:../../icons/memberarea.dark.svg' },
		group: ['trigger'],
		version: 1,
		subtitle: '={{$parameter["event"]}}',
		description: 'Starts the workflow when a MemberArea event fires',
		defaults: {
			name: 'MemberArea Trigger',
		},
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'memberAreaApi',
				required: true,
				displayOptions: { show: { authentication: ['apiKey'] } },
			},
			{
				name: 'memberAreaOAuth2Api',
				required: true,
				displayOptions: { show: { authentication: ['oAuth2'] } },
			},
		],
		webhooks: [
			{
				name: 'default',
				httpMethod: 'POST',
				responseMode: 'onReceived',
				path: 'webhook',
			},
		],
		properties: [
			{
				displayName: 'Authentication',
				name: 'authentication',
				type: 'options',
				options: [
					{ name: 'API Key', value: 'apiKey' },
					{ name: 'OAuth2', value: 'oAuth2' },
				],
				default: 'apiKey',
			},
			{
				displayName: 'Event',
				name: 'event',
				type: 'options',
				required: true,
				default: 'member.signup',
				description: 'The MemberArea event that should start this workflow',
				options: eventOptions,
			},
			{
				displayName: 'Step Name',
				name: 'stepName',
				type: 'string',
				default: '',
				placeholder: 'New customer',
				description:
					'Name of the Send to n8n step in the MemberArea automation. Leave empty to start this workflow for every Send to n8n step.',
				displayOptions: { show: { event: [APP_STEP_EVENT] } },
			},
			{
				displayName: 'Filters',
				name: 'filters',
				type: 'fixedCollection',
				placeholder: 'Add Filter',
				typeOptions: { multipleValues: true },
				default: {},
				description:
					'Only start the workflow when the event payload matches. Add the same path twice to accept either value. Up to 5 different paths.',
				options: [
					{
						name: 'filter',
						displayName: 'Filter',
						values: [
							{
								displayName: 'Path',
								name: 'path',
								type: 'string',
								default: '',
								placeholder: 'member.email',
								description:
									'Dot path into the event payload, for example member.email or course.name. A past execution of this trigger shows every path the event sends.',
							},
							{
								displayName: 'Value',
								name: 'value',
								type: 'string',
								default: '',
								description: 'Value the path must have. Use true or false for flags.',
							},
						],
					},
				],
			},
			{
				displayName: 'Verify Signature',
				name: 'verifySignature',
				type: 'boolean',
				default: true,
				description:
					'Whether to drop deliveries whose HMAC signature does not match the subscription secret',
			},
		],
	};

	webhookMethods = {
		default: {
			async checkExists(this: IHookFunctions): Promise<boolean> {
				const webhookUrl = this.getNodeWebhookUrl('default') as string;
				const event = this.getNodeParameter('event') as string;
				const filters = hookFilters(this);
				const subscriptions = await memberAreaApiRequestAllItems.call(this, 'GET', '/hooks');
				const staticData = this.getWorkflowStaticData('node');
				for (const sub of subscriptions) {
					if (sub.target_url !== webhookUrl) {
						continue;
					}
					if (
						sub.event === event &&
						sameFilters(sub.filters, filters) &&
						staticData.secret &&
						staticData.subscriptionId === sub.uuid
					) {
						return true;
					}
					await memberAreaApiRequest.call(this, 'DELETE', `/hooks/${sub.uuid}`);
				}
				delete staticData.subscriptionId;
				delete staticData.secret;
				return false;
			},

			async create(this: IHookFunctions): Promise<boolean> {
				const webhookUrl = this.getNodeWebhookUrl('default') as string;
				const event = this.getNodeParameter('event') as string;
				const filters = hookFilters(this);
				const secret = randomBytes(24).toString('hex');
				const body: IDataObject = { event, target_url: webhookUrl, secret };
				if (Object.keys(filters).length > 0) {
					body.filters = filters as IDataObject;
				}
				const response = await memberAreaApiRequest.call(this, 'POST', '/hooks', body);
				const data = (response?.data ?? response) as IDataObject;
				const staticData = this.getWorkflowStaticData('node');
				staticData.subscriptionId = data.uuid as string;
				staticData.secret = secret;
				return true;
			},

			async delete(this: IHookFunctions): Promise<boolean> {
				const staticData = this.getWorkflowStaticData('node');
				const subscriptionId = staticData.subscriptionId as string | undefined;
				if (subscriptionId) {
					try {
						await memberAreaApiRequest.call(this, 'DELETE', `/hooks/${subscriptionId}`);
					} catch (error) {
						if (error instanceof NodeApiError && error.httpCode === '404') {
							delete staticData.subscriptionId;
							delete staticData.secret;
							return true;
						}
						this.logger.warn('MemberArea webhook subscription could not be deleted', {
							subscriptionId,
							error: (error as Error).message,
						});
						return false;
					}
					delete staticData.subscriptionId;
					delete staticData.secret;
				}
				return true;
			},
		},
	};

	async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
		const bodyData = this.getBodyData() as IDataObject;
		const verifySignature = this.getNodeParameter('verifySignature', true) as boolean;

		if (verifySignature) {
			const staticData = this.getWorkflowStaticData('node');
			const secret = staticData.secret as string | undefined;
			if (!secret) {
				return {};
			}
			const req = this.getRequestObject();
			const headers = this.getHeaderData() as IDataObject;
			const signature = (headers['x-maio-signature'] as string) || '';
			const rawBody = (req as unknown as { rawBody?: Buffer }).rawBody;
			const payload =
				rawBody instanceof Buffer ? rawBody.toString('utf8') : JSON.stringify(bodyData);
			const expected = createHmac('sha256', secret).update(payload).digest('hex');

			if (!signaturesMatch(signature, expected)) {
				return {};
			}
		}

		return {
			workflowData: [this.helpers.returnJsonArray(bodyData)],
		};
	}
}

function hookFilters(ctx: IHookFunctions): HookFilters {
	try {
		const filters = buildHookFilters(ctx.getNodeParameter('filters', {}) as IDataObject);
		if (ctx.getNodeParameter('event') !== APP_STEP_EVENT) {
			return filters;
		}
		return withAppStep(filters, ctx.getNodeParameter('stepName', '') as string);
	} catch (error) {
		throw new NodeOperationError(ctx.getNode(), (error as Error).message);
	}
}

function signaturesMatch(received: string, expected: string): boolean {
	if (!received || received.length !== expected.length) {
		return false;
	}
	try {
		return timingSafeEqual(Buffer.from(received, 'hex'), Buffer.from(expected, 'hex'));
	} catch {
		return false;
	}
}
