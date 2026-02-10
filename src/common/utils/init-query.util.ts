import { QueryParams } from "../interfaces/query.interface";

const initQuery = (params: QueryParams, path: string) => {
    const queryParams = new URLSearchParams();

    if (params?.skip !== undefined) queryParams.append("skip", String(params.skip));

    if (params?.take !== undefined) queryParams.append("take", String(params.take));

    if (params?.q !== undefined) queryParams.append('q', params.q.toString());

    if (params?.created_at !== undefined) queryParams.append('created_at', params.created_at.toString());

    if (params?.updated_at !== undefined) queryParams.append('updated_at', params.updated_at.toString());

    if (params?.groups?.length) {
        params.groups.forEach((g) => queryParams.append("groups[]", g));
    }

    const queryString = queryParams.toString();

    const result = queryString ? path + `?${queryString}` : path;

    return result;
};

export {
    initQuery
};