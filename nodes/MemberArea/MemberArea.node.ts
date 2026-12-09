import {
	IDataObject,
	IExecuteFunctions,
	ILoadOptionsFunctions,
	INodeExecutionData,
	INodePropertyOptions,
	INodeType,
	INodeTypeDescription,
	JsonObject,
	NodeApiError,
	NodeConnectionTypes,
	NodeOperationError,
} from 'n8n-workflow';

import { memberAreaApiRequest, memberAreaApiRequestAllItems, toOptions } from './GenericFunctions';
import { affiliateOperations, affiliateFields } from './descriptions/AffiliateDescription';
import {
	inboxConversationOperations,
	inboxConversationFields,
	inboxTicketOperations,
	inboxTicketFields,
} from './descriptions/InboxDescription';
import { memberOperations, memberFields } from './descriptions/MemberDescription';
import {
	tagOperations,
	tagFields,
	leadOperations,
	leadFields,
} from './descriptions/CrmDescription';
import { groupOperations, groupFields } from './descriptions/GroupDescription';
import {
	globalFieldOperations,
	globalFieldFields,
	customFieldOperations,
	customFieldFields,
} from './descriptions/FieldDescription';
import { datasetOperations, datasetFields } from './descriptions/DatasetDescription';
import {
	courseOperations,
	courseFields,
	eventOperations,
	eventFields,
} from './descriptions/LearningDescription';
import {
	productOperations,
	productFields,
	orderOperations,
	orderFields,
	subscriptionOperations,
	subscriptionFields,
	conversionOperations,
	conversionFields,
	affiliateCommissionOperations,
	affiliateCommissionFields,
	bundleOperations,
	bundleFields,
} from './descriptions/CommerceDescription';
import { contactOperations, contactFields } from './descriptions/ContactDescription';
import { automationOperations, automationFields } from './descriptions/AutomationDescription';
import {
	communityAreaOperations,
	communityAreaFields,
	communityForumOperations,
	communityForumFields,
	communityPostOperations,
	communityPostFields,
	communityCommentOperations,
	communityCommentFields,
	communityBadgeOperations,
	communityBadgeFields,
} from './descriptions/CommunityDescription';

const simpleReadEndpoints: { [resource: string]: string } = {
	product: '/products',
	order: '/orders',
	bundle: '/bundles',
	subscription: '/subscriptions',
	event: '/events',
	customField: '/custom-fields',
};

const crudEndpoints: { [resource: string]: string } = {
	communityArea: '/community/areas',
	communityForum: '/community/forums',
	communityBadge: '/community/badges',
};

async function loadOptionsFrom(
	ctx: ILoadOptionsFunctions,
	endpoint: string,
	nameKeys?: string[],
): Promise<INodePropertyOptions[]> {
	const items = await memberAreaApiRequestAllItems.call(ctx, 'GET', endpoint);
	return toOptions(items, nameKeys).sort((a, b) => a.name.localeCompare(b.name));
}

function buildBody(ctx: IExecuteFunctions, itemIndex: number): IDataObject {
	const bodyFields = ctx.getNodeParameter('bodyFields', itemIndex, {}) as IDataObject;
	const rows = (bodyFields.field as IDataObject[]) ?? [];
	const body: IDataObject = {};
	for (const row of rows) {
		const name = row.name as string;
		if (name) {
			body[name] = row.value;
		}
	}
	return body;
}

function unwrap(response: unknown): IDataObject {
	const data = (response as IDataObject | undefined)?.data ?? response;
	if (data === undefined || data === null || data === '') {
		return { success: true };
	}
	return data as IDataObject;
}

async function getMany(
	ctx: IExecuteFunctions,
	endpoint: string,
	itemIndex: number,
	qs: IDataObject = {},
): Promise<IDataObject[]> {
	const returnAll = ctx.getNodeParameter('returnAll', itemIndex, false) as boolean;
	if (returnAll) {
		return (await memberAreaApiRequestAllItems.call(ctx, 'GET', endpoint, {}, qs)) as IDataObject[];
	}
	const limit = ctx.getNodeParameter('limit', itemIndex, 50) as number;
	if (limit > 100) {
		const all = (await memberAreaApiRequestAllItems.call(
			ctx,
			'GET',
			endpoint,
			{},
			qs,
		)) as IDataObject[];
		return all.slice(0, limit);
	}
	const response = await memberAreaApiRequest.call(ctx, 'GET', endpoint, {}, {
		...qs,
		per_page: limit,
		page: 1,
	});
	const data = response?.data ?? response;
	return Array.isArray(data) ? (data as IDataObject[]).slice(0, limit) : [];
}

export class MemberArea implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'MemberArea',
		name: 'memberArea',
		icon: { light: 'file:../../icons/memberarea.svg', dark: 'file:../../icons/memberarea.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Work with members, courses, community, datasets and commerce in MemberArea',
		defaults: {
			name: 'MemberArea',
		},
		inputs: [NodeConnectionTypes.Main],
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
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				default: 'member',
				options: [
					{ name: 'Affiliate', value: 'affiliate' },
					{ name: 'Affiliate Commission', value: 'affiliateCommission' },
					{ name: 'Automation', value: 'automation' },
					{ name: 'Bundle', value: 'bundle' },
					{ name: 'Community Area', value: 'communityArea' },
					{ name: 'Community Badge', value: 'communityBadge' },
					{ name: 'Community Comment', value: 'communityComment' },
					{ name: 'Community Forum', value: 'communityForum' },
					{ name: 'Community Post', value: 'communityPost' },
					{ name: 'Contact', value: 'contact' },
					{ name: 'Conversion', value: 'conversion' },
					{ name: 'Course', value: 'course' },
					{ name: 'Custom Field', value: 'customField' },
					{ name: 'Dataset', value: 'dataset' },
					{ name: 'Event', value: 'event' },
					{ name: 'Global Field', value: 'globalField' },
					{ name: 'Group', value: 'group' },
					{ name: 'Inbox Conversation', value: 'inboxConversation' },
					{ name: 'Inbox Ticket', value: 'inboxTicket' },
					{ name: 'Lead', value: 'lead' },
					{ name: 'Member', value: 'member' },
					{ name: 'Order', value: 'order' },
					{ name: 'Product', value: 'product' },
					{ name: 'Subscription', value: 'subscription' },
					{ name: 'Tag', value: 'tag' },
				],
			},
			...memberOperations,
			...memberFields,
			...contactOperations,
			...contactFields,
			...tagOperations,
			...tagFields,
			...leadOperations,
			...leadFields,
			...groupOperations,
			...groupFields,
			...globalFieldOperations,
			...globalFieldFields,
			...customFieldOperations,
			...customFieldFields,
			...datasetOperations,
			...datasetFields,
			...courseOperations,
			...courseFields,
			...eventOperations,
			...eventFields,
			...productOperations,
			...productFields,
			...bundleOperations,
			...bundleFields,
			...orderOperations,
			...orderFields,
			...subscriptionOperations,
			...subscriptionFields,
			...conversionOperations,
			...conversionFields,
			...affiliateOperations,
			...affiliateFields,
			...affiliateCommissionOperations,
			...affiliateCommissionFields,
			...communityAreaOperations,
			...communityAreaFields,
			...communityForumOperations,
			...communityForumFields,
			...communityPostOperations,
			...communityPostFields,
			...communityCommentOperations,
			...communityCommentFields,
			...communityBadgeOperations,
			...communityBadgeFields,
			...automationOperations,
			...automationFields,
			...inboxConversationOperations,
			...inboxConversationFields,
			...inboxTicketOperations,
			...inboxTicketFields,
		],
		usableAsTool: true,
	};

	methods = {
		loadOptions: {
			async getAutomations(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				return loadOptionsFrom(this, '/automations');
			},
			async getBadges(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				return loadOptionsFrom(this, '/community/badges');
			},
			async getBundles(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				return loadOptionsFrom(this, '/bundles');
			},
			async getCourses(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				return loadOptionsFrom(this, '/courses');
			},
			async getDatasets(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				return loadOptionsFrom(this, '/datasets');
			},
			async getEvents(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				return loadOptionsFrom(this, '/events');
			},
			async getGroups(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				return loadOptionsFrom(this, '/groups');
			},
			async getInboxChannels(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				return loadOptionsFrom(this, '/inbox/channels', ['display_name', 'type']);
			},
			async getLessons(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				const courseId = this.getCurrentNodeParameter('id') as string | undefined;
				if (!courseId) {
					return [];
				}
				const response = await memberAreaApiRequest.call(
					this,
					'GET',
					`/courses/${encodeURIComponent(courseId)}/lessons`,
				);
				const data = response?.data ?? response;
				return toOptions(Array.isArray(data) ? (data as IDataObject[]) : []);
			},
			async getRoles(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				return loadOptionsFrom(this, '/roles');
			},
			async getTags(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				return loadOptionsFrom(this, '/tags');
			},
		},
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const resource = this.getNodeParameter('resource', 0) as string;
		const operation = this.getNodeParameter('operation', 0) as string;

		for (let i = 0; i < items.length; i++) {
			try {
				const responseData = await routeRequest.call(this, resource, operation, i);
				const asArray = Array.isArray(responseData) ? responseData : [responseData];
				const executionData = this.helpers.constructExecutionMetaData(
					this.helpers.returnJsonArray(asArray as IDataObject[]),
					{ itemData: { item: i } },
				);
				returnData.push(...executionData);
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: (error as Error).message },
						pairedItem: { item: i },
					});
					continue;
				}
				if (error instanceof NodeApiError) {
					error.context.itemIndex = i;
					throw new NodeApiError(this.getNode(), error as unknown as JsonObject);
				}
				if (error instanceof NodeOperationError) {
					error.context.itemIndex = i;
				}
				throw new NodeOperationError(this.getNode(), error as Error, { itemIndex: i });
			}
		}

		return [returnData];
	}
}

async function routeRequest(
	this: IExecuteFunctions,
	resource: string,
	operation: string,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	if (simpleReadEndpoints[resource]) {
		const base = simpleReadEndpoints[resource];
		if (operation === 'getAll') {
			return getMany(this, base, i);
		}
		if (operation === 'get') {
			const id = this.getNodeParameter('id', i) as string;
			return unwrap(await memberAreaApiRequest.call(this, 'GET', `${base}/${id}`));
		}
	}

	if (resource === 'communityBadge' && (operation === 'award' || operation === 'revoke')) {
		return unwrap(
			await memberAreaApiRequest.call(
				this,
				operation === 'award' ? 'POST' : 'DELETE',
				`/community/badges/${this.getNodeParameter('id', i) as string}/members/${
					this.getNodeParameter('memberId', i) as string
				}`,
			),
		);
	}

	if (crudEndpoints[resource]) {
		return crudRequest.call(this, crudEndpoints[resource], operation, i);
	}

	switch (resource) {
		case 'member':
			return memberRequest.call(this, operation, i);
		case 'tag':
			return tagRequest.call(this, operation, i);
		case 'lead':
			return leadRequest.call(this, operation, i);
		case 'group':
			return groupRequest.call(this, operation, i);
		case 'globalField':
			return globalFieldRequest.call(this, operation, i);
		case 'dataset':
			return datasetRequest.call(this, operation, i);
		case 'course':
			return courseRequest.call(this, operation, i);
		case 'event':
			return eventRequest.call(this, operation, i);
		case 'contact':
			return contactRequest.call(this, operation, i);
		case 'automation':
			return automationRequest.call(this, operation, i);
		case 'conversion':
			return unwrap(
				await memberAreaApiRequest.call(this, 'POST', '/conversions', buildBody(this, i)),
			);
		case 'affiliate':
			return affiliateRequest.call(this, operation, i);
		case 'affiliateCommission':
			return affiliateCommissionRequest.call(this, operation, i);
		case 'inboxConversation':
			return inboxRequest.call(this, '/inbox/conversations', ['status', 'channel', 'unread'], operation, i);
		case 'inboxTicket':
			return inboxRequest.call(this, '/inbox/tickets', ['status', 'priority', 'assignee'], operation, i);
		case 'communityPost':
			return communityPostRequest.call(this, operation, i);
		case 'communityComment':
			return communityCommentRequest.call(this, operation, i);
		default:
			throw new NodeOperationError(
				this.getNode(),
				`The resource "${resource}" is not supported`,
			);
	}
}

async function crudRequest(
	this: IExecuteFunctions,
	base: string,
	operation: string,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	switch (operation) {
		case 'getAll':
			return getMany(this, base, i);
		case 'get':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'GET',
					`${base}/${this.getNodeParameter('id', i) as string}`,
				),
			);
		case 'create':
			return unwrap(await memberAreaApiRequest.call(this, 'POST', base, buildBody(this, i)));
		case 'update':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'PUT',
					`${base}/${this.getNodeParameter('id', i) as string}`,
					buildBody(this, i),
				),
			);
		case 'delete':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'DELETE',
					`${base}/${this.getNodeParameter('id', i) as string}`,
				),
			);
		default:
			throw new NodeOperationError(this.getNode(), `Unsupported operation "${operation}"`);
	}
}

async function memberRequest(
	this: IExecuteFunctions,
	operation: string,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	switch (operation) {
		case 'getAll': {
			const filters = this.getNodeParameter('filters', i, {}) as IDataObject;
			const qs: IDataObject = {};
			if (filters.search) qs.search = filters.search;
			return getMany(this, '/members', i, qs);
		}
		case 'get':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'GET',
					`/members/${this.getNodeParameter('id', i) as string}`,
				),
			);
		case 'getByEmail':
			return unwrap(
				await memberAreaApiRequest.call(this, 'GET', '/members/by-email', {}, {
					email: (this.getNodeParameter('lookupEmail', i) as string).trim(),
				}),
			);
		case 'createLoginLink': {
			const options = this.getNodeParameter('loginLinkOptions', i, {}) as IDataObject;
			const body: IDataObject = {};
			if (options.to) body.to = options.to;
			if (options.expires_in_minutes) body.expires_in_minutes = options.expires_in_minutes;
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'POST',
					`/members/${this.getNodeParameter('id', i) as string}/login-link`,
					body,
				),
			);
		}
		case 'grantAccess':
		case 'revokeAccess':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					operation === 'grantAccess' ? 'POST' : 'DELETE',
					`/members/${this.getNodeParameter('id', i) as string}/bundles/${
						this.getNodeParameter('bundleId', i) as string
					}`,
				),
			);
		case 'create': {
			const body: IDataObject = {
				first_name: this.getNodeParameter('first_name', i) as string,
				last_name: this.getNodeParameter('last_name', i) as string,
				email: this.getNodeParameter('email', i) as string,
			};
			Object.assign(body, this.getNodeParameter('additionalFields', i, {}) as IDataObject);
			return unwrap(await memberAreaApiRequest.call(this, 'POST', '/members', body));
		}
		case 'update': {
			const body = this.getNodeParameter('updateFields', i, {}) as IDataObject;
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'PATCH',
					`/members/${this.getNodeParameter('id', i) as string}`,
					body,
				),
			);
		}
		case 'delete':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'DELETE',
					`/members/${this.getNodeParameter('id', i) as string}`,
				),
			);
		case 'addTag':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'POST',
					`/members/${this.getNodeParameter('id', i) as string}/tags/${
						this.getNodeParameter('tagId', i) as string
					}`,
				),
			);
		case 'removeTag':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'DELETE',
					`/members/${this.getNodeParameter('id', i) as string}/tags/${
						this.getNodeParameter('tagId', i) as string
					}`,
				),
			);
		case 'setRole':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'POST',
					`/members/${this.getNodeParameter('id', i) as string}/role`,
					{ role: this.getNodeParameter('roleId', i) as string },
				),
			);
		case 'getCustomFields':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'GET',
					`/members/${this.getNodeParameter('id', i) as string}/custom-fields`,
				),
			);
		case 'setCustomField':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'PUT',
					`/members/${this.getNodeParameter('id', i) as string}/custom-fields/${
						this.getNodeParameter('fieldId', i) as string
					}`,
					{ value: this.getNodeParameter('value', i) },
				),
			);
		default:
			throw new NodeOperationError(this.getNode(), `Unsupported operation "${operation}"`);
	}
}

async function tagRequest(
	this: IExecuteFunctions,
	operation: string,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	switch (operation) {
		case 'getAll':
			return getMany(this, '/tags', i);
		case 'get':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'GET',
					`/tags/${this.getNodeParameter('id', i) as string}`,
				),
			);
		case 'create':
			return unwrap(
				await memberAreaApiRequest.call(this, 'POST', '/tags', {
					name: this.getNodeParameter('name', i) as string,
				}),
			);
		case 'delete':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'DELETE',
					`/tags/${this.getNodeParameter('id', i) as string}`,
				),
			);
		default:
			throw new NodeOperationError(this.getNode(), `Unsupported operation "${operation}"`);
	}
}

async function leadRequest(
	this: IExecuteFunctions,
	operation: string,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	switch (operation) {
		case 'getAll':
			return getMany(this, '/leads', i);
		case 'get':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'GET',
					`/leads/${this.getNodeParameter('id', i) as string}`,
				),
			);
		case 'update':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'PATCH',
					`/leads/${this.getNodeParameter('id', i) as string}`,
					buildBody(this, i),
				),
			);
		default:
			throw new NodeOperationError(this.getNode(), `Unsupported operation "${operation}"`);
	}
}

async function groupRequest(
	this: IExecuteFunctions,
	operation: string,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	const groupId = () => this.getNodeParameter('id', i) as string;
	switch (operation) {
		case 'getAll':
			return getMany(this, '/groups', i);
		case 'get':
			return unwrap(await memberAreaApiRequest.call(this, 'GET', `/groups/${groupId()}`));
		case 'create':
			return unwrap(await memberAreaApiRequest.call(this, 'POST', '/groups', buildBody(this, i)));
		case 'update':
			return unwrap(
				await memberAreaApiRequest.call(this, 'PATCH', `/groups/${groupId()}`, buildBody(this, i)),
			);
		case 'delete':
			return unwrap(await memberAreaApiRequest.call(this, 'DELETE', `/groups/${groupId()}`));
		case 'getMembers':
			return getMany(this, `/groups/${groupId()}/members`, i);
		case 'addMember':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'POST',
					`/groups/${groupId()}/members/${this.getNodeParameter('memberId', i) as string}`,
				),
			);
		case 'removeMember':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'DELETE',
					`/groups/${groupId()}/members/${this.getNodeParameter('memberId', i) as string}`,
				),
			);
		default:
			throw new NodeOperationError(this.getNode(), `Unsupported operation "${operation}"`);
	}
}

async function globalFieldRequest(
	this: IExecuteFunctions,
	operation: string,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	const fieldId = () => this.getNodeParameter('id', i) as string;
	switch (operation) {
		case 'getAll':
			return getMany(this, '/global-fields', i);
		case 'get':
			return unwrap(await memberAreaApiRequest.call(this, 'GET', `/global-fields/${fieldId()}`));
		case 'create':
			return unwrap(
				await memberAreaApiRequest.call(this, 'POST', '/global-fields', buildBody(this, i)),
			);
		case 'update':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'PATCH',
					`/global-fields/${fieldId()}`,
					buildBody(this, i),
				),
			);
		case 'setValue':
			return unwrap(
				await memberAreaApiRequest.call(this, 'PUT', `/global-fields/${fieldId()}/value`, {
					value: this.getNodeParameter('value', i),
				}),
			);
		case 'delete':
			return unwrap(
				await memberAreaApiRequest.call(this, 'DELETE', `/global-fields/${fieldId()}`),
			);
		default:
			throw new NodeOperationError(this.getNode(), `Unsupported operation "${operation}"`);
	}
}

async function datasetRequest(
	this: IExecuteFunctions,
	operation: string,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	const datasetId = () => this.getNodeParameter('datasetId', i) as string;
	const rowId = () => this.getNodeParameter('rowId', i) as string;
	const parseData = () => {
		const raw = this.getNodeParameter('data', i, {}) as IDataObject | string;
		if (typeof raw === 'string') {
			try {
				return JSON.parse(raw || '{}') as IDataObject;
			} catch {
				throw new NodeOperationError(this.getNode(), 'Row Data must be valid JSON', {
					itemIndex: i,
				});
			}
		}
		return raw;
	};
	switch (operation) {
		case 'getAll':
			return getMany(this, '/datasets', i);
		case 'getRows':
			return getMany(this, `/datasets/${datasetId()}/rows`, i);
		case 'getRow':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'GET',
					`/datasets/${datasetId()}/rows/${rowId()}`,
				),
			);
		case 'createRow':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'POST',
					`/datasets/${datasetId()}/rows`,
					parseData(),
				),
			);
		case 'updateRow':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'PATCH',
					`/datasets/${datasetId()}/rows/${rowId()}`,
					parseData(),
				),
			);
		case 'deleteRow':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'DELETE',
					`/datasets/${datasetId()}/rows/${rowId()}`,
				),
			);
		default:
			throw new NodeOperationError(this.getNode(), `Unsupported operation "${operation}"`);
	}
}

async function courseRequest(
	this: IExecuteFunctions,
	operation: string,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	switch (operation) {
		case 'getAll':
			return getMany(this, '/courses', i);
		case 'get':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'GET',
					`/courses/${this.getNodeParameter('id', i) as string}`,
				),
			);
		case 'getModules':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'GET',
					`/courses/${this.getNodeParameter('id', i) as string}/modules`,
				),
			);
		case 'getLessons':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'GET',
					`/courses/${this.getNodeParameter('id', i) as string}/lessons`,
				),
			);
		case 'enroll':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'POST',
					`/courses/${this.getNodeParameter('id', i) as string}/enrollments`,
					{ member: this.getNodeParameter('memberId', i) as string },
				),
			);
		case 'unenroll':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'DELETE',
					`/courses/${this.getNodeParameter('id', i) as string}/enrollments/${
						this.getNodeParameter('memberId', i) as string
					}`,
				),
			);
		case 'completeLesson':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'POST',
					`/courses/${this.getNodeParameter('id', i) as string}/lessons/${
						this.getNodeParameter('lessonId', i) as string
					}/completion`,
					{ member: this.getNodeParameter('memberId', i) as string },
				),
			);
		case 'getProgress':
		case 'markCompleted':
		case 'resetProgress': {
			const memberCourse = `/members/${this.getNodeParameter('memberId', i) as string}/courses/${
				this.getNodeParameter('id', i) as string
			}`;
			if (operation === 'getProgress') {
				return unwrap(await memberAreaApiRequest.call(this, 'GET', memberCourse));
			}
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					operation === 'markCompleted' ? 'PUT' : 'DELETE',
					`${memberCourse}/progress`,
				),
			);
		}
		default:
			throw new NodeOperationError(this.getNode(), `Unsupported operation "${operation}"`);
	}
}

async function affiliateCommissionRequest(
	this: IExecuteFunctions,
	operation: string,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	if (operation === 'getAll') {
		const filters = this.getNodeParameter('filters', i, {}) as IDataObject;
		const qs: IDataObject = {};
		if (filters.status) qs.status = filters.status;
		if (filters.affiliateCode) qs.affiliate_code = filters.affiliateCode;
		if (filters.isTest !== undefined) qs.is_test = filters.isTest;
		return getMany(this, '/affiliates/commissions', i, qs);
	}
	throw new NodeOperationError(this.getNode(), `Unsupported operation "${operation}"`);
}

async function affiliateRequest(
	this: IExecuteFunctions,
	operation: string,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	const memberPath = () => `/members/${this.getNodeParameter('memberId', i) as string}`;
	switch (operation) {
		case 'getAll': {
			const filters = this.getNodeParameter('filters', i, {}) as IDataObject;
			const qs: IDataObject = {};
			if (filters.isActive !== undefined) qs.is_active = filters.isActive ? 'true' : 'false';
			return getMany(this, '/affiliates', i, qs);
		}
		case 'get':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'GET',
					`/affiliates/${this.getNodeParameter('id', i) as string}`,
				),
			);
		case 'getPayouts':
			return getMany(this, `/affiliates/${this.getNodeParameter('id', i) as string}/payouts`, i);
		case 'getByCode':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'GET',
					`/affiliates/by-code/${encodeURIComponent((this.getNodeParameter('code', i) as string).trim())}`,
				),
			);
		case 'create': {
			const body: IDataObject = {};
			if (this.getNodeParameter('identifyBy', i, 'email') === 'memberId') {
				body.member_id = (this.getNodeParameter('createMemberId', i) as string).trim();
			} else {
				body.email = (this.getNodeParameter('email', i) as string).trim();
			}
			const additional = this.getNodeParameter('additionalFields', i, {}) as IDataObject;
			for (const [key, value] of Object.entries(additional)) {
				if (value !== '' && value !== undefined && value !== null) body[key] = value;
			}
			return unwrap(await memberAreaApiRequest.call(this, 'POST', '/affiliates', body));
		}
		case 'getByMember':
			return unwrap(await memberAreaApiRequest.call(this, 'GET', `${memberPath()}/affiliate`));
		case 'getClaim':
			return unwrap(
				await memberAreaApiRequest.call(this, 'GET', `${memberPath()}/affiliate-claim`),
			);
		case 'setClaim':
			return unwrap(
				await memberAreaApiRequest.call(this, 'PUT', `${memberPath()}/affiliate-claim`, {
					affiliate_code: (this.getNodeParameter('code', i) as string).trim(),
				}),
			);
		case 'removeClaim':
			return unwrap(
				await memberAreaApiRequest.call(this, 'DELETE', `${memberPath()}/affiliate-claim`),
			);
		case 'getRewardBalance':
			return unwrap(
				await memberAreaApiRequest.call(this, 'GET', `${memberPath()}/reward-balance`),
			);
		case 'redeemReward':
			return unwrap(
				await memberAreaApiRequest.call(this, 'POST', `${memberPath()}/reward-redemptions`, {
					amount: this.getNodeParameter('amount', i) as number,
					currency: this.getNodeParameter('currency', i) as string,
					idempotency_key: String(this.getNodeParameter('idempotencyKey', i)),
				}),
			);
		default:
			throw new NodeOperationError(this.getNode(), `Unsupported operation "${operation}"`);
	}
}

async function inboxRequest(
	this: IExecuteFunctions,
	base: string,
	filterKeys: string[],
	operation: string,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	if (operation === 'get') {
		return unwrap(
			await memberAreaApiRequest.call(this, 'GET', `${base}/${this.getNodeParameter('id', i) as string}`),
		);
	}
	if (operation === 'getAll') {
		const filters = this.getNodeParameter('filters', i, {}) as IDataObject;
		const qs: IDataObject = {};
		for (const key of filterKeys) {
			if (filters[key] === undefined || filters[key] === '') continue;
			qs[key] = typeof filters[key] === 'boolean' ? (filters[key] ? 1 : 0) : filters[key];
		}
		return getMany(this, base, i, qs);
	}
	throw new NodeOperationError(this.getNode(), `Unsupported operation "${operation}"`);
}

async function communityPostRequest(
	this: IExecuteFunctions,
	operation: string,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	const postId = () => this.getNodeParameter('id', i) as string;
	switch (operation) {
		case 'getAll':
			return getMany(this, '/community/posts', i);
		case 'get':
			return unwrap(await memberAreaApiRequest.call(this, 'GET', `/community/posts/${postId()}`));
		case 'create':
			return unwrap(
				await memberAreaApiRequest.call(this, 'POST', '/community/posts', buildBody(this, i)),
			);
		case 'update':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'PUT',
					`/community/posts/${postId()}`,
					buildBody(this, i),
				),
			);
		case 'delete':
			return unwrap(
				await memberAreaApiRequest.call(this, 'DELETE', `/community/posts/${postId()}`),
			);
		case 'getComments':
			return getMany(this, `/community/posts/${postId()}/comments`, i);
		case 'createComment':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'POST',
					`/community/posts/${postId()}/comments`,
					buildBody(this, i),
				),
			);
		default:
			throw new NodeOperationError(this.getNode(), `Unsupported operation "${operation}"`);
	}
}

async function communityCommentRequest(
	this: IExecuteFunctions,
	operation: string,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	const commentId = () => this.getNodeParameter('id', i) as string;
	switch (operation) {
		case 'get':
			return unwrap(
				await memberAreaApiRequest.call(this, 'GET', `/community/comments/${commentId()}`),
			);
		case 'update':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'PUT',
					`/community/comments/${commentId()}`,
					buildBody(this, i),
				),
			);
		case 'delete':
			return unwrap(
				await memberAreaApiRequest.call(this, 'DELETE', `/community/comments/${commentId()}`),
			);
		default:
			throw new NodeOperationError(this.getNode(), `Unsupported operation "${operation}"`);
	}
}

async function eventRequest(
	this: IExecuteFunctions,
	operation: string,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	const eventId = () => this.getNodeParameter('id', i) as string;
	const memberId = () => this.getNodeParameter('memberId', i) as string;
	switch (operation) {
		case 'getRegistrations': {
			const filters = this.getNodeParameter('filters', i, {}) as IDataObject;
			const qs: IDataObject = {};
			if (filters.status) qs.status = filters.status;
			return getMany(this, `/events/${eventId()}/registrations`, i, qs);
		}
		case 'register': {
			const body: IDataObject = {
				member: memberId(),
				...(this.getNodeParameter('additionalFields', i, {}) as IDataObject),
			};
			return unwrap(
				await memberAreaApiRequest.call(this, 'POST', `/events/${eventId()}/registrations`, body),
			);
		}
		case 'unregister':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'DELETE',
					`/events/${eventId()}/registrations/${memberId()}`,
				),
			);
		case 'checkIn':
			return unwrap(
				await memberAreaApiRequest.call(this, 'POST', `/events/${eventId()}/check-in`, {
					member: memberId(),
				}),
			);
		default:
			throw new NodeOperationError(this.getNode(), `Unsupported operation "${operation}"`);
	}
}

async function contactRequest(
	this: IExecuteFunctions,
	operation: string,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	const contactId = () => this.getNodeParameter('id', i) as string;
	switch (operation) {
		case 'getAll': {
			const filters = this.getNodeParameter('filters', i, {}) as IDataObject;
			const qs: IDataObject = {};
			for (const key of ['search', 'status', 'source']) {
				if (filters[key]) qs[key] = filters[key];
			}
			return getMany(this, '/contacts', i, qs);
		}
		case 'get':
			return unwrap(await memberAreaApiRequest.call(this, 'GET', `/contacts/${contactId()}`));
		case 'create': {
			const body: IDataObject = {
				email: this.getNodeParameter('email', i) as string,
				...(this.getNodeParameter('additionalFields', i, {}) as IDataObject),
			};
			return unwrap(await memberAreaApiRequest.call(this, 'POST', '/contacts', body));
		}
		case 'update':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'PATCH',
					`/contacts/${contactId()}`,
					this.getNodeParameter('updateFields', i, {}) as IDataObject,
				),
			);
		case 'delete':
			return unwrap(await memberAreaApiRequest.call(this, 'DELETE', `/contacts/${contactId()}`));
		case 'addTag':
		case 'removeTag':
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					operation === 'addTag' ? 'POST' : 'DELETE',
					`/contacts/${contactId()}/tags/${this.getNodeParameter('tagId', i) as string}`,
				),
			);
		default:
			throw new NodeOperationError(this.getNode(), `Unsupported operation "${operation}"`);
	}
}

async function automationRequest(
	this: IExecuteFunctions,
	operation: string,
	i: number,
): Promise<IDataObject | IDataObject[]> {
	const automationId = () => this.getNodeParameter('id', i) as string;
	switch (operation) {
		case 'getAll':
			return getMany(this, '/automations', i);
		case 'get':
			return unwrap(
				await memberAreaApiRequest.call(this, 'GET', `/automations/${automationId()}`),
			);
		case 'getRuns': {
			const filters = this.getNodeParameter('filters', i, {}) as IDataObject;
			const qs: IDataObject = {};
			if (filters.status) qs.status = filters.status;
			if (filters.since) qs.since = filters.since;
			return getMany(this, `/automations/${automationId()}/runs`, i, qs);
		}
		case 'trigger': {
			const body: IDataObject = { payload: jsonObjectParameter(this, 'payload', i) };
			const memberId = (this.getNodeParameter('memberId', i, '') as string).trim();
			if (memberId) body.member = memberId;
			return unwrap(
				await memberAreaApiRequest.call(
					this,
					'POST',
					`/automations/${automationId()}/trigger`,
					body,
				),
			);
		}
		default:
			throw new NodeOperationError(this.getNode(), `Unsupported operation "${operation}"`);
	}
}

function tryParseJson(raw: string): unknown {
	try {
		return JSON.parse(raw || '{}');
	} catch {
		return undefined;
	}
}

function jsonObjectParameter(ctx: IExecuteFunctions, name: string, i: number): IDataObject {
	const raw = ctx.getNodeParameter(name, i, {}) as IDataObject | string;
	const parsed = typeof raw === 'string' ? tryParseJson(raw) : raw;
	if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
		return parsed as IDataObject;
	}
	throw new NodeOperationError(ctx.getNode(), 'Payload must be a JSON object', { itemIndex: i });
}
