import { INodeProperties } from 'n8n-workflow';
import { idField, paginationFields } from './shared';

export const courseOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['course'] } },
		options: [
			{ name: 'Get', value: 'get', action: 'Get a course', description: 'Retrieve a single course' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many courses', description: 'Retrieve many courses' },
			{ name: 'Get Modules', value: 'getModules', action: 'Get course modules', description: 'List the modules of a course' },
		],
		default: 'getAll',
	},
];

export const courseFields: INodeProperties[] = [
	idField('course', ['get', 'getModules'], 'Course ID', 'id', 'UUID of the course'),
	...paginationFields('course'),
];

export const eventOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['event'] } },
		options: [
			{ name: 'Get', value: 'get', action: 'Get an event', description: 'Retrieve a single event' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many events', description: 'Retrieve many events' },
		],
		default: 'getAll',
	},
];

export const eventFields: INodeProperties[] = [
	idField('event', ['get'], 'Event ID', 'id', 'UUID of the event'),
	...paginationFields('event'),
];
