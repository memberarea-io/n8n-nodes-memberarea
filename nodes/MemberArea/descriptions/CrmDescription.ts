import { INodeProperties } from 'n8n-workflow';
import { bodyFieldsCollection, idField, listField, paginationFields } from './shared';

export const tagOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['tag'] } },
		options: [
			{ name: 'Create', value: 'create', action: 'Create a tag', description: 'Create a new tag' },
			{ name: 'Delete', value: 'delete', action: 'Delete a tag', description: 'Delete a tag' },
			{ name: 'Get', value: 'get', action: 'Get a tag', description: 'Retrieve a single tag' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many tags', description: 'Retrieve many tags' },
		],
		default: 'getAll',
	},
];

export const tagFields: INodeProperties[] = [
	listField('tag', ['get', 'delete'], 'Tag', 'id', 'getTags'),
	{
		displayName: 'Name',
		name: 'name',
		type: 'string',
		required: true,
		default: '',
		description: 'Name of the tag',
		displayOptions: { show: { resource: ['tag'], operation: ['create'] } },
	},
	...paginationFields('tag'),
];

export const leadOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['lead'] } },
		options: [
			{ name: 'Get', value: 'get', action: 'Get a lead', description: 'Retrieve a single lead' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many leads', description: 'Retrieve many leads' },
			{ name: 'Update', value: 'update', action: 'Update a lead', description: 'Update a lead status or tags' },
		],
		default: 'getAll',
	},
];

export const leadFields: INodeProperties[] = [
	idField('lead', ['get', 'update'], 'Lead ID', 'id', 'UUID of the lead'),
	bodyFieldsCollection('lead', ['update'], 'Update Fields'),
	...paginationFields('lead'),
];
