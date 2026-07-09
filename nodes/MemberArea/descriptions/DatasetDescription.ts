import { INodeProperties } from 'n8n-workflow';
import { paginationFields } from './shared';

export const datasetOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['dataset'] } },
		options: [
			{ name: 'Get Many', value: 'getAll', action: 'Get many datasets', description: 'List the datasets in the business' },
			{ name: 'Get Many Rows', value: 'getRows', action: 'Get many dataset rows', description: 'List the rows of a dataset' },
			{ name: 'Get Row', value: 'getRow', action: 'Get a dataset row', description: 'Retrieve a single dataset row' },
			{ name: 'Create Row', value: 'createRow', action: 'Create a dataset row', description: 'Create a new dataset row' },
			{ name: 'Update Row', value: 'updateRow', action: 'Update a dataset row', description: 'Update an existing dataset row' },
			{ name: 'Delete Row', value: 'deleteRow', action: 'Delete a dataset row', description: 'Delete a dataset row' },
		],
		default: 'getRows',
	},
];

export const datasetFields: INodeProperties[] = [
	{
		displayName: 'Dataset ID',
		name: 'datasetId',
		type: 'string',
		required: true,
		default: '',
		description: 'UUID of the dataset',
		displayOptions: {
			show: {
				resource: ['dataset'],
				operation: ['getRows', 'getRow', 'createRow', 'updateRow', 'deleteRow'],
			},
		},
	},
	{
		displayName: 'Row ID',
		name: 'rowId',
		type: 'string',
		required: true,
		default: '',
		description: 'UUID of the dataset row',
		displayOptions: {
			show: { resource: ['dataset'], operation: ['getRow', 'updateRow', 'deleteRow'] },
		},
	},
	{
		displayName: 'Row Data (JSON)',
		name: 'data',
		type: 'json',
		default: '{}',
		description: 'Row data as a JSON object of column names to values',
		displayOptions: { show: { resource: ['dataset'], operation: ['createRow', 'updateRow'] } },
	},
	...paginationFields('dataset', 'getAll'),
	...paginationFields('dataset', 'getRows'),
];
