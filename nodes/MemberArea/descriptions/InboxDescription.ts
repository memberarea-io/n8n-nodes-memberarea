import { INodeProperties } from 'n8n-workflow';
import { idField, paginationFields } from './shared';

function readOperations(resource: string, label: string): INodeProperties {
	return {
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: [resource] } },
		options: [
			{ name: 'Get', value: 'get', action: `Get a ${label}`, description: `Retrieve a single ${label}` },
			{ name: 'Get Many', value: 'getAll', action: `Get many ${label}s`, description: `Retrieve many ${label}s` },
		],
		default: 'getAll',
	};
}

export const inboxConversationOperations: INodeProperties[] = [
	readOperations('inboxConversation', 'conversation'),
];

export const inboxConversationFields: INodeProperties[] = [
	idField('inboxConversation', ['get'], 'Conversation ID', 'id', 'UUID of the conversation'),
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: { resource: ['inboxConversation'], operation: ['getAll'] } },
		options: [
			{
				displayName: 'Channel Name or ID',
				name: 'channel',
				type: 'options',
				typeOptions: { loadOptionsMethod: 'getInboxChannels' },
				default: '',
				description:
					'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>',
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{ name: 'Done', value: 'done' },
					{ name: 'Open', value: 'open' },
					{ name: 'Snoozed', value: 'snoozed' },
				],
				default: 'open',
			},
			{
				displayName: 'Unread',
				name: 'unread',
				type: 'boolean',
				default: true,
				description: 'Whether to return only unread or only read conversations',
			},
		],
	},
	...paginationFields('inboxConversation'),
];

export const inboxTicketOperations: INodeProperties[] = [readOperations('inboxTicket', 'ticket')];

export const inboxTicketFields: INodeProperties[] = [
	idField('inboxTicket', ['get'], 'Ticket ID', 'id', 'UUID of the ticket'),
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: { resource: ['inboxTicket'], operation: ['getAll'] } },
		options: [
			{
				displayName: 'Assignee ID',
				name: 'assignee',
				type: 'string',
				default: '',
				description: 'UUID of the team member the ticket is assigned to',
			},
			{
				displayName: 'Priority',
				name: 'priority',
				type: 'options',
				options: [
					{ name: 'High', value: 'high' },
					{ name: 'Low', value: 'low' },
					{ name: 'Normal', value: 'normal' },
				],
				default: 'normal',
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{ name: 'In Progress', value: 'in_progress' },
					{ name: 'Open', value: 'open' },
					{ name: 'Resolved', value: 'resolved' },
				],
				default: 'open',
			},
		],
	},
	...paginationFields('inboxTicket'),
];
