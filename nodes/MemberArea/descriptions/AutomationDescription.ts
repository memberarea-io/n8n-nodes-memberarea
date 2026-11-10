import { INodeProperties } from 'n8n-workflow';
import { idField, paginationFields } from './shared';

export const automationOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['automation'] } },
		options: [
			{ name: 'Get', value: 'get', action: 'Get an automation', description: 'Retrieve a single automation' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many automations', description: 'Retrieve many automations' },
			{ name: 'Get Runs', value: 'getRuns', action: 'Get automation runs', description: 'List the run history of an automation' },
			{ name: 'Start', value: 'trigger', action: 'Start an automation', description: 'Start a run of a published automation' },
		],
		default: 'getAll',
	},
];

export const automationFields: INodeProperties[] = [
	idField(
		'automation',
		['get', 'getRuns', 'trigger'],
		'Automation ID',
		'id',
		'UUID of the automation',
	),
	{
		displayName: 'Member ID',
		name: 'memberId',
		type: 'string',
		default: '',
		description: 'UUID of the member the run is about. Leave empty for runs without a member.',
		displayOptions: { show: { resource: ['automation'], operation: ['trigger'] } },
	},
	{
		displayName: 'Payload',
		name: 'payload',
		type: 'json',
		default: '{}',
		description: 'Data the automation can read as trigger data',
		displayOptions: { show: { resource: ['automation'], operation: ['trigger'] } },
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: { resource: ['automation'], operation: ['getRuns'] } },
		options: [
			{
				displayName: 'Since',
				name: 'since',
				type: 'dateTime',
				default: '',
				description: 'Only return runs started at or after this time',
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{ name: 'Cancelled', value: 'cancelled' },
					{ name: 'Completed', value: 'completed' },
					{ name: 'Failed', value: 'failed' },
					{ name: 'Running', value: 'running' },
				],
				default: 'completed',
				description: 'Only return runs with this status',
			},
		],
	},
	...paginationFields('automation'),
	...paginationFields('automation', 'getRuns'),
];
