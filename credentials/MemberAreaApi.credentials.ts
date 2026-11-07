import {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	Icon,
	INodeProperties,
} from 'n8n-workflow';

export class MemberAreaApi implements ICredentialType {
	name = 'memberAreaApi';

	displayName = 'MemberArea API';

	icon: Icon = { light: 'file:../icons/memberarea.svg', dark: 'file:../icons/memberarea.dark.svg' };

	documentationUrl = 'https://api.memberarea.io/v1/openapi.json';

	properties: INodeProperties[] = [
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://api.memberarea.io/v1',
			description:
				'Root of the MemberArea v1 API. Change only for staging or self hosted installations.',
		},
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'Your MemberArea API key (starts with "mak_"). Create one in Settings, API Keys.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'X-Api-Key': '={{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl}}',
			url: '/me',
		},
	};
}
