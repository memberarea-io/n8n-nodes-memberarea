import { INodeProperties } from 'n8n-workflow';
import { bodyFieldsCollection, idField, paginationFields } from './shared';

export const groupOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['group'] } },
		options: [
			{ name: 'Create', value: 'create', action: 'Create a group', description: 'Create a new group' },
			{ name: 'Delete', value: 'delete', action: 'Delete a group', description: 'Delete a group' },
			{ name: 'Get', value: 'get', action: 'Get a group', description: 'Retrieve a single group' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many groups', description: 'Retrieve many groups' },
			{ name: 'Update', value: 'update', action: 'Update a group', description: 'Update an existing group' },
			{ name: 'Get Members', value: 'getMembers', action: 'Get group members', description: 'List the members of a group' },
			{ name: 'Add Member', value: 'addMember', action: 'Add a member to a group', description: 'Add a member to a group' },
			{ name: 'Remove Member', value: 'removeMember', action: 'Remove a member from a group', description: 'Remove a member from a group' },
		],
		default: 'getAll',
	},
];

export const groupFields: INodeProperties[] = [
	idField(
		'group',
		['get', 'update', 'delete', 'getMembers', 'addMember', 'removeMember'],
		'Group ID',
		'id',
		'UUID of the group',
	),
	bodyFieldsCollection('group', ['create', 'update']),
	{
		displayName: 'Member ID',
		name: 'memberId',
		type: 'string',
		required: true,
		default: '',
		description: 'UUID of the member',
		displayOptions: { show: { resource: ['group'], operation: ['addMember', 'removeMember'] } },
	},
	...paginationFields('group', 'getAll'),
	...paginationFields('group', 'getMembers'),
];
