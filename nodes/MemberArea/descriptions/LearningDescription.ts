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
			{ name: 'Complete Lesson', value: 'completeLesson', action: 'Complete a lesson for a member', description: 'Mark one lesson as completed for a member' },
			{ name: 'Enroll Member', value: 'enroll', action: 'Enroll a member in a course', description: 'Give a member access to a course' },
			{ name: 'Get', value: 'get', action: 'Get a course', description: 'Retrieve a single course' },
			{ name: 'Get Lessons', value: 'getLessons', action: 'Get course lessons', description: 'List the lessons of a course' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many courses', description: 'Retrieve many courses' },
			{ name: 'Get Member Progress', value: 'getProgress', action: 'Get the course progress of a member', description: 'Retrieve how far a member got in a course' },
			{ name: 'Get Modules', value: 'getModules', action: 'Get course modules', description: 'List the modules of a course' },
			{ name: 'Mark Course Completed', value: 'markCompleted', action: 'Mark a course as completed for a member', description: 'Complete every published lesson of the course for a member' },
			{ name: 'Reset Member Progress', value: 'resetProgress', action: 'Reset the course progress of a member', description: 'Clear all lesson progress of a member in a course' },
			{ name: 'Unenroll Member', value: 'unenroll', action: 'Unenroll a member from a course', description: 'Revoke the course access of a member' },
		],
		default: 'getAll',
	},
];

const courseMemberOperations = [
	'enroll',
	'unenroll',
	'completeLesson',
	'markCompleted',
	'resetProgress',
	'getProgress',
];

export const courseFields: INodeProperties[] = [
	idField(
		'course',
		['get', 'getModules', 'getLessons', ...courseMemberOperations],
		'Course ID',
		'id',
		'UUID of the course',
	),
	idField('course', courseMemberOperations, 'Member ID', 'memberId', 'UUID of the member'),
	idField('course', ['completeLesson'], 'Lesson ID', 'lessonId', 'UUID of the lesson'),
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
			{ name: 'Cancel Registration', value: 'unregister', action: 'Cancel the event registration of a member', description: 'Remove a member from an event' },
			{ name: 'Check In Member', value: 'checkIn', action: 'Check in a member at an event', description: 'Mark a member as attended' },
			{ name: 'Get', value: 'get', action: 'Get an event', description: 'Retrieve a single event' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many events', description: 'Retrieve many events' },
			{ name: 'Get Registrations', value: 'getRegistrations', action: 'Get event registrations', description: 'List the members registered for an event' },
			{ name: 'Register Member', value: 'register', action: 'Register a member for an event', description: 'Add a member to an event' },
		],
		default: 'getAll',
	},
];

const eventMemberOperations = ['register', 'unregister', 'checkIn'];

export const eventFields: INodeProperties[] = [
	idField(
		'event',
		['get', 'getRegistrations', ...eventMemberOperations],
		'Event ID',
		'id',
		'UUID of the event',
	),
	idField('event', eventMemberOperations, 'Member ID', 'memberId', 'UUID of the member'),
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['event'], operation: ['register'] } },
		options: [
			{
				displayName: 'Comment',
				name: 'comment',
				type: 'string',
				default: '',
				description: 'Note stored with the registration',
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{ name: 'Accepted', value: 'accepted' },
					{ name: 'Declined', value: 'declined' },
					{ name: 'Maybe', value: 'maybe' },
				],
				default: 'accepted',
				description: 'Answer of the member to the invitation',
			},
		],
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: { resource: ['event'], operation: ['getRegistrations'] } },
		options: [
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{ name: 'Accepted', value: 'accepted' },
					{ name: 'Declined', value: 'declined' },
					{ name: 'Maybe', value: 'maybe' },
				],
				default: 'accepted',
				description: 'Only return registrations with this answer',
			},
		],
	},
	...paginationFields('event'),
	...paginationFields('event', 'getRegistrations'),
];
