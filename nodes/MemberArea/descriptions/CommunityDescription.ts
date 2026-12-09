import { INodeProperties } from 'n8n-workflow';
import { bodyFieldsCollection, idField, listField, paginationFields } from './shared';

function crudOperations(resource: string, label: string): INodeProperties {
	return {
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: [resource] } },
		options: [
			{ name: 'Create', value: 'create', action: `Create a ${label}`, description: `Create a new ${label}` },
			{ name: 'Delete', value: 'delete', action: `Delete a ${label}`, description: `Delete a ${label}` },
			{ name: 'Get', value: 'get', action: `Get a ${label}`, description: `Retrieve a single ${label}` },
			{ name: 'Get Many', value: 'getAll', action: `Get many ${label}s`, description: `Retrieve many ${label}s` },
			{ name: 'Update', value: 'update', action: `Update a ${label}`, description: `Update an existing ${label}` },
		],
		default: 'getAll',
	};
}

export const communityAreaOperations: INodeProperties[] = [crudOperations('communityArea', 'area')];

export const communityAreaFields: INodeProperties[] = [
	idField('communityArea', ['get', 'update', 'delete'], 'Area ID', 'id', 'UUID of the area'),
	bodyFieldsCollection('communityArea', ['create', 'update']),
	...paginationFields('communityArea'),
];

export const communityForumOperations: INodeProperties[] = [
	crudOperations('communityForum', 'forum'),
];

export const communityForumFields: INodeProperties[] = [
	idField('communityForum', ['get', 'update', 'delete'], 'Forum ID', 'id', 'UUID of the forum'),
	bodyFieldsCollection('communityForum', ['create', 'update']),
	...paginationFields('communityForum'),
];

export const communityPostOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['communityPost'] } },
		options: [
			{ name: 'Create', value: 'create', action: 'Create a post', description: 'Create a new post' },
			{ name: 'Create Comment', value: 'createComment', action: 'Create a post comment', description: 'Add a comment to a post' },
			{ name: 'Delete', value: 'delete', action: 'Delete a post', description: 'Delete a post' },
			{ name: 'Get', value: 'get', action: 'Get a post', description: 'Retrieve a single post' },
			{ name: 'Get Comments', value: 'getComments', action: 'Get post comments', description: 'List the comments of a post' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many posts', description: 'Retrieve many posts' },
			{ name: 'Update', value: 'update', action: 'Update a post', description: 'Update an existing post' },
		],
		default: 'getAll',
	},
];

export const communityPostFields: INodeProperties[] = [
	idField(
		'communityPost',
		['get', 'update', 'delete', 'getComments', 'createComment'],
		'Post ID',
		'id',
		'UUID of the post',
	),
	bodyFieldsCollection('communityPost', ['create', 'update', 'createComment']),
	...paginationFields('communityPost', 'getAll'),
	...paginationFields('communityPost', 'getComments'),
];

export const communityCommentOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['communityComment'] } },
		options: [
			{ name: 'Delete', value: 'delete', action: 'Delete a comment', description: 'Delete a comment' },
			{ name: 'Get', value: 'get', action: 'Get a comment', description: 'Retrieve a single comment' },
			{ name: 'Update', value: 'update', action: 'Update a comment', description: 'Update an existing comment' },
		],
		default: 'get',
	},
];

export const communityCommentFields: INodeProperties[] = [
	idField(
		'communityComment',
		['get', 'update', 'delete'],
		'Comment ID',
		'id',
		'UUID of the comment',
	),
	bodyFieldsCollection('communityComment', ['update']),
];

const badgeCrud = crudOperations('communityBadge', 'badge');

export const communityBadgeOperations: INodeProperties[] = [
	{
		...badgeCrud,
		options: [
			{ name: 'Award to Member', value: 'award', action: 'Award a badge to a member', description: 'Give a member a badge' },
			...(badgeCrud.options ?? []),
			{ name: 'Revoke From Member', value: 'revoke', action: 'Revoke a badge from a member', description: 'Take a badge away from a member' },
		],
	},
];

export const communityBadgeFields: INodeProperties[] = [
	listField(
		'communityBadge',
		['get', 'update', 'delete', 'award', 'revoke'],
		'Badge',
		'id',
		'getBadges',
	),
	idField('communityBadge', ['award', 'revoke'], 'Member ID', 'memberId', 'UUID of the member'),
	bodyFieldsCollection('communityBadge', ['create', 'update']),
	...paginationFields('communityBadge'),
];
