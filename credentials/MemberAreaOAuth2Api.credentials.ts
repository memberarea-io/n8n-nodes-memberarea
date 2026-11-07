import { ICredentialType, Icon, INodeProperties } from 'n8n-workflow';

const scopes = [
	'members:read',
	'members:write',
	'groups:read',
	'groups:write',
	'fields:read',
	'fields:write',
	'community:read',
	'community:write',
	'datasets:read',
	'datasets:write',
	'leads:read',
	'leads:write',
	'conversions:write',
	'affiliates:write',
	'affiliates:redeem',
	'webhooks:manage',
];

export class MemberAreaOAuth2Api implements ICredentialType {
	name = 'memberAreaOAuth2Api';

	extends = ['oAuth2Api'];

	displayName = 'MemberArea OAuth2 API';

	icon: Icon = { light: 'file:../icons/memberarea.svg', dark: 'file:../icons/memberarea.dark.svg' };

	documentationUrl = 'https://api.memberarea.io/v1/openapi.json';

	properties: INodeProperties[] = [
		{
			displayName: 'Grant Type',
			name: 'grantType',
			type: 'hidden',
			default: 'authorizationCode',
		},
		{
			displayName: 'Authorization URL',
			name: 'authUrl',
			type: 'hidden',
			default: 'https://api.memberarea.io/oauth/authorize',
		},
		{
			displayName: 'Access Token URL',
			name: 'accessTokenUrl',
			type: 'hidden',
			default: 'https://api.memberarea.io/oauth/token',
		},
		{
			displayName: 'Scope',
			name: 'scope',
			type: 'hidden',
			default: scopes.join(' '),
		},
		{
			displayName: 'Auth URI Query Parameters',
			name: 'authQueryParameters',
			type: 'hidden',
			default: '',
		},
		{
			displayName: 'Authentication',
			name: 'authentication',
			type: 'hidden',
			default: 'header',
		},
	];
}
