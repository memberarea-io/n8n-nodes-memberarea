import { INodeProperties } from 'n8n-workflow';
import { bodyFieldsCollection, idField, paginationFields } from './shared';

export const globalFieldOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['globalField'] } },
		options: [
			{ name: 'Create', value: 'create', action: 'Create a global field', description: 'Create a new global field' },
			{ name: 'Delete', value: 'delete', action: 'Delete a global field', description: 'Delete a global field' },
			{ name: 'Get', value: 'get', action: 'Get a global field', description: 'Retrieve a single global field' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many global fields', description: 'Retrieve many global fields' },
			{ name: 'Set Value', value: 'setValue', action: 'Set a global field value', description: 'Set the value of a global field' },
			{ name: 'Update', value: 'update', action: 'Update a global field', description: 'Update an existing global field' },
		],
		default: 'getAll',
	},
];

export const globalFieldFields: INodeProperties[] = [
	idField(
		'globalField',
		['get', 'update', 'delete', 'setValue'],
		'Global Field ID',
		'id',
		'UUID of the global field',
	),
	bodyFieldsCollection('globalField', ['create', 'update']),
	{
		displayName: 'Value',
		name: 'value',
		type: 'string',
		default: '',
		description: 'Value to store for the global field',
		displayOptions: { show: { resource: ['globalField'], operation: ['setValue'] } },
	},
	...paginationFields('globalField'),
];

export const customFieldOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['customField'] } },
		options: [
			{ name: 'Get', value: 'get', action: 'Get a custom field', description: 'Retrieve a single custom field' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many custom fields', description: 'Retrieve many custom fields' },
		],
		default: 'getAll',
	},
];

export const customFieldFields: INodeProperties[] = [
	idField('customField', ['get'], 'Custom Field ID', 'id', 'UUID of the custom field'),
	...paginationFields('customField'),
];
