import apiInstance from './instance';
import { handleMockApi } from './mockApi';
import type { AxiosRequestConfig } from 'axios';

// HTTP 메서드 상수
export const HttpMethod = {
    GET: 'GET',
    POST: 'POST',
    PUT: 'PUT',
    DELETE: 'DELETE',
    PATCH: 'PATCH',
} as const;

export type HttpMethodType = typeof HttpMethod[keyof typeof HttpMethod];

// 백엔드 서버 없이 프론트엔드 단독 실행 모드 (필요 시 VITE_USE_BACKEND=true로 전환 가능)
const USE_BACKEND = import.meta.env.VITE_USE_BACKEND === 'true';

/**
 * 공통 API 호출 함수
 * @param endpoint API 주소
 * @param method HTTP 메서드
 * @param data Body 데이터
 * @param params Query 파라미터
 * @param extraConfig 추가 Axios 설정 (timeout, headers, responseType 등)
 */
const callApi = async <T = any>(
    endpoint: string,
    method: HttpMethodType = HttpMethod.GET,
    data: any = null,
    params: any = null,
    extraConfig: AxiosRequestConfig = {}
): Promise<T | null> => {
    if (!USE_BACKEND) {
        const effectiveParams = method === HttpMethod.GET && data && !params ? data : params;
        return handleMockApi<T>(endpoint, method, data, effectiveParams);
    }

    try {
        const config: AxiosRequestConfig = {
            url: endpoint,
            method,
            params: params,
            data: data,
            ...extraConfig
        };

        // GET 요청 편의성 로직 (data를 params로 이동)
        if (method === HttpMethod.GET && data && !params) {
            config.params = data;
            config.data = null;
        }

        const response = await apiInstance(config);
        return response as T;
    } catch (error) {
        console.error(`[API Error] ${endpoint} 호출 실패:`, error);
        return null;
    }
};

export default callApi;