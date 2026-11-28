import { request } from './request.ts';

export function fetchMemberList(sort = 'name', dir = 'asc'): Promise<any> {
  return request(`/api/members?sort=${sort}&dir=${dir}`);
}

export function fetchProfile(id: number | string): Promise<any> {
  return request(`/api/members/${id}`);
}

export function saveContact(id: number | string, contact: any): Promise<any> {
  return request(`/api/members/${id}`, { method: 'PUT', body: contact });
}
