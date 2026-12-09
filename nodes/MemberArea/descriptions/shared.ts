import { INodeProperties } from 'n8n-workflow';

export function paginationFields(resource: string, operation = 'getAll'): INodeProperties[] {
	return [
		{
			displayName: 'Return All',
			name: 'returnAll',
			type: 'boolean',
			default: false,
			description: 'Whether to return all results or only up to a given limit',
			displayOptions: { show: { resource: [resource], operation: [operation] } },
		},
		{
			displayName: 'Limit',
			name: 'limit',
			type: 'number',
			typeOptions: { minValue: 1 },
			default: 50,
			description: 'Max number of results to return',
			displayOptions: {
				show: { resource: [resource], operation: [operation], returnAll: [false] },
			},
		},
	];
}

export function idField(
	resource: string,
	operations: string[],
	displayName: string,
	name = 'id',
	description = '',
): INodeProperties {
	return {
		displayName,
		name,
		type: 'string',
		required: true,
		default: '',
		description,
		displayOptions: { show: { resource: [resource], operation: operations } },
	};
}

export const DYNAMIC_OPTIONS_HINT =
	'Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>';

export function listField(
	resource: string,
	operations: string[],
	label: string,
	name: string,
	loadOptionsMethod: string,
	loadOptionsDependsOn: string[] = [],
): INodeProperties {
	return {
		displayName: `${label} Name or ID`,
		name,
		type: 'options',
		typeOptions: loadOptionsDependsOn.length
			? { loadOptionsMethod, loadOptionsDependsOn }
			: { loadOptionsMethod },
		required: true,
		default: '',
		description: DYNAMIC_OPTIONS_HINT,
		displayOptions: { show: { resource: [resource], operation: operations } },
	};
}

export function bodyFieldsCollection(
	resource: string,
	operations: string[],
	displayName = 'Fields',
): INodeProperties {
	return {
		displayName,
		name: 'bodyFields',
		placeholder: 'Add Field',
		type: 'fixedCollection',
		typeOptions: { multipleValues: true },
		default: {},
		description: 'Fields to send in the request body',
		displayOptions: { show: { resource: [resource], operation: operations } },
		options: [
			{
				name: 'field',
				displayName: 'Field',
				values: [
					{
						displayName: 'Name',
						name: 'name',
						type: 'string',
						default: '',
						description: 'Name of the field to set',
					},
					{
						displayName: 'Value',
						name: 'value',
						type: 'string',
						default: '',
						description: 'Value of the field to set',
					},
				],
			},
		],
	};
}
