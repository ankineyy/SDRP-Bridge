import { QueryParams } from "../interfaces/query.interface";

const initQuery = (params: QueryParams, path: string) => {
    const queryParams = new URLSearchParams();

    if (params?.skip) queryParams.append('skip', params.skip.toString());
    if (params?.take) queryParams.append('take', params.take.toString());
    if (params?.q) queryParams.append('q', params.q.toString());

    const queryString = queryParams.toString();

    const result = queryString ? path + `?${queryString}` : path;

    return result;
};

export {
    initQuery
};