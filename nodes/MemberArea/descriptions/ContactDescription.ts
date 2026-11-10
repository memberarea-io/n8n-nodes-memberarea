import { INodeProperties } from 'n8n-workflow';
import { idField, paginationFields } from './shared';

export const contactOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['contact'] } },
		options: [
			{ name: 'Add Tag', value: 'addTag', action: 'Add a tag to a contact', description: 'Attach a tag to a contact' },
			{ name: 'Create', value: 'create', action: 'Create a contact', description: 'Create an audience contact without a member login' },
			{ name: 'Delete', value: 'delete', action: 'Delete a contact', description: 'Delete a contact' },
			{ name: 'Get', value: 'get', action: 'Get a contact', description: 'Retrieve a single contact' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many contacts', description: 'Retrieve many contacts' },
			{ name: 'Remove Tag', value: 'removeTag', action: 'Remove a tag from a contact', description: 'Detach a tag from a contact' },
			{ name: 'Update', value: 'update', action: 'Update a contact', description: 'Update an existing contact' },
		],
		default: 'getAll',
	},
];

function contactDetailFields(): INodeProperties[] {
	return [
		{
			displayName: 'Email Consent',
			name: 'consent_email',
			type: 'boolean',
			default: false,
			description:
				'Whether to record that the contact agreed to receive emails. Turning it off does not withdraw consent, set Status to unsubscribed for an opt-out.',
		},
		{ displayName: 'First Name', name: 'first_name', type: 'string', default: '' },
		{
			displayName: 'Language',
			name: 'language',
			type: 'string',
			default: '',
			description: 'ISO language code, for example de or en',
		},
		{ displayName: 'Last Name', name: 'last_name', type: 'string', default: '' },
		{ displayName: 'Phone', name: 'phone', type: 'string', default: '' },
		{
			displayName: 'Phone Consent',
			name: 'consent_phone',
			type: 'boolean',
			default: false,
			description:
				'Whether to record that the contact agreed to be contacted by phone. Turning it off does not withdraw consent.',
		},
		{
			displayName: 'Status',
			name: 'status',
			type: 'string',
			default: '',
			description: 'Contact status, for example active or unsubscribed',
		},
		{ displayName: 'Website', name: 'website', type: 'string', default: '' },
	];
}

export const contactFields: INodeProperties[] = [
	idField(
		'contact',
		['get', 'update', 'delete', 'addTag', 'removeTag'],
		'Contact ID',
		'id',
		'UUID of the contact',
	),
	{
		displayName: 'Email',
		name: 'email',
		type: 'string',
		placeholder: 'name@email.com',
		required: true,
		default: '',
		displayOptions: { show: { resource: ['contact'], operation: ['create'] } },
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['contact'], operation: ['create'] } },
		options: contactDetailFields(),
	},
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['contact'], operation: ['update'] } },
		options: ([
			...contactDetailFields(),
			{
				displayName: 'Email',
				name: 'email',
				type: 'string',
				placeholder: 'name@email.com',
				default: '',
			},
		] as INodeProperties[]).sort((a, b) => a.displayName.localeCompare(b.displayName)),
	},
	{
		displayName: 'Tag ID',
		name: 'tagId',
		type: 'string',
		required: true,
		default: '',
		description: 'UUID of the tag to attach or detach',
		displayOptions: { show: { resource: ['contact'], operation: ['addTag', 'removeTag'] } },
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: { resource: ['contact'], operation: ['getAll'] } },
		options: [
			{
				displayName: 'Search',
				name: 'search',
				type: 'string',
				default: '',
				description: 'Filter contacts by name or email',
			},
			{
				displayName: 'Source',
				name: 'source',
				type: 'string',
				default: '',
				description: 'Only return contacts from this source, for example api or form',
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'string',
				default: '',
				description: 'Only return contacts with this status',
			},
		],
	},
	...paginationFields('contact'),
];
