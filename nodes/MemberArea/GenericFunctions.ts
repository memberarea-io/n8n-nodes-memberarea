import {
	IDataObject,
	IExecuteFunctions,
	IHookFunctions,
	IHttpRequestMethods,
	IHttpRequestOptions,
	ILoadOptionsFunctions,
	IWebhookFunctions,
	JsonObject,
	NodeApiError,
} from 'n8n-workflow';

const DEFAULT_BASE_URL = 'https://api.memberarea.io/v1';

type RequestContext =
	| IExecuteFunctions
	| ILoadOptionsFunctions
	| IHookFunctions
	| IWebhookFunctions;

export async function memberAreaApiRequest(
	this: RequestContext,
	method: IHttpRequestMethods,
	endpoint: string,
	body: IDataObject = {},
	qs: IDataObject = {},
): Promise<IDataObject> {
	const authentication = this.getNodeParameter('authentication', 0) as string;
	const credentialType =
		authentication === 'oAuth2' ? 'memberAreaOAuth2Api' : 'memberAreaApi';

	let baseUrl = DEFAULT_BASE_URL;
	if (authentication !== 'oAuth2') {
		const credentials = await this.getCredentials('memberAreaApi');
		if (typeof credentials.baseUrl === 'string' && credentials.baseUrl !== '') {
			baseUrl = credentials.baseUrl.replace(/\/+$/, '');
		}
	}

	const options: IHttpRequestOptions = {
		method,
		body,
		qs,
		url: `${baseUrl}${endpoint}`,
		json: true,
	};

	if (Object.keys(body).length === 0) {
		delete options.body;
	}
	if (Object.keys(qs).length === 0) {
		delete options.qs;
	}

	try {
		return (await this.helpers.httpRequestWithAuthentication.call(
			this,
			credentialType,
			options,
		)) as IDataObject;
	} catch (error) {
		throw new NodeApiError(this.getNode(), error as JsonObject);
	}
}

export async function memberAreaApiRequestAllItems(
	this: IExecuteFunctions | ILoadOptionsFunctions | IHookFunctions,
	method: IHttpRequestMethods,
	endpoint: string,
	body: IDataObject = {},
	qs: IDataObject = {},
): Promise<IDataObject[]> {
	const items: IDataObject[] = [];
	let page = 1;
	const perPage = 100;

	for (;;) {
		const response = await memberAreaApiRequest.call(this, method, endpoint, body, {
			...qs,
			page,
			per_page: perPage,
		});

		const data = (response?.data ?? response) as unknown;
		if (Array.isArray(data)) {
			items.push(...(data as IDataObject[]));
		} else {
			break;
		}

		const meta = response?.meta as { page?: number; last_page?: number } | undefined;
		const currentPage = meta?.page ?? page;
		const lastPage = meta?.last_page;

		if (data.length === 0 || lastPage === undefined || currentPage >= lastPage) {
			break;
		}

		page += 1;
	}

	return items;
}

export function toOptions(
	items: IDataObject[],
	nameKeys: string[] = ['name', 'title'],
	valueKey = 'id',
): Array<{ name: string; value: string }> {
	return items
		.filter((item) => item && item[valueKey] !== undefined && item[valueKey] !== null)
		.map((item) => {
			const label = nameKeys
				.map((key) => item[key])
				.find((value) => typeof value === 'string' && value.trim() !== '');
			return { name: String(label ?? item[valueKey]), value: String(item[valueKey]) };
		});
}
