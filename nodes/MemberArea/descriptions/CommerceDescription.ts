import { INodeProperties } from 'n8n-workflow';
import { bodyFieldsCollection, idField, listField, paginationFields } from './shared';

export const productOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['product'] } },
		options: [
			{ name: 'Get', value: 'get', action: 'Get a product', description: 'Retrieve a single product' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many products', description: 'Retrieve many products' },
		],
		default: 'getAll',
	},
];

export const productFields: INodeProperties[] = [
	idField('product', ['get'], 'Product ID', 'id', 'UUID of the product'),
	...paginationFields('product'),
];

export const orderOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['order'] } },
		options: [
			{ name: 'Get', value: 'get', action: 'Get an order', description: 'Retrieve a single order' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many orders', description: 'Retrieve many orders' },
		],
		default: 'getAll',
	},
];

export const orderFields: INodeProperties[] = [
	idField('order', ['get'], 'Order ID', 'id', 'UUID of the order'),
	...paginationFields('order'),
];

export const subscriptionOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['subscription'] } },
		options: [
			{ name: 'Get', value: 'get', action: 'Get a subscription', description: 'Retrieve a single subscription' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many subscriptions', description: 'Retrieve many subscriptions' },
		],
		default: 'getAll',
	},
];

export const subscriptionFields: INodeProperties[] = [
	idField('subscription', ['get'], 'Subscription ID', 'id', 'UUID of the subscription'),
	...paginationFields('subscription'),
];

export const conversionOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['conversion'] } },
		options: [
			{ name: 'Create', value: 'create', action: 'Create a conversion', description: 'Register an external affiliate conversion' },
		],
		default: 'create',
	},
];

export const conversionFields: INodeProperties[] = [
	bodyFieldsCollection('conversion', ['create']),
];

export const affiliateCommissionOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['affiliateCommission'] } },
		options: [
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many affiliate commissions',
				description: 'Retrieve many affiliate commissions',
			},
		],
		default: 'getAll',
	},
];

export const affiliateCommissionFields: INodeProperties[] = [
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: { show: { resource: ['affiliateCommission'], operation: ['getAll'] } },
		options: [
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				default: 'pending',
				description: 'Filter commissions by lifecycle status',
				options: [
					{ name: 'Locked', value: 'locked' },
					{ name: 'Paid', value: 'paid' },
					{ name: 'Pending', value: 'pending' },
					{ name: 'Reversed', value: 'reversed' },
				],
			},
			{
				displayName: 'Affiliate Code',
				name: 'affiliateCode',
				type: 'string',
				default: '',
				description: 'Filter commissions to a single affiliate code',
			},
			{
				displayName: 'Is Test',
				name: 'isTest',
				type: 'boolean',
				default: false,
				description: 'Whether to return only test mode commissions',
			},
		],
	},
	...paginationFields('affiliateCommission'),
];

export const bundleOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['bundle'] } },
		options: [
			{ name: 'Get', value: 'get', action: 'Get a bundle', description: 'Retrieve a single bundle' },
			{ name: 'Get Many', value: 'getAll', action: 'Get many bundles', description: 'Retrieve many bundles' },
		],
		default: 'getAll',
	},
];

export const bundleFields: INodeProperties[] = [
	listField('bundle', ['get'], 'Bundle', 'id', 'getBundles'),
	...paginationFields('bundle'),
];
