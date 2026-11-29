import { request } from './request';

export function get(path) {
  return request(path);
}

export function post(path, body) {
  return request(path, { method: 'POST', body: body || {} });
}

export function put(path, body) {
  return request(path, { method: 'PUT', body: body || {} });
}

// Loads a list: the answer is { [key]: [...] } and the list comes back alone.
export function getList(path, key) {
  return get(path)
    .then(function (answer) {
      return answer[key] || [];
    })
    .catch(function () {
      return [];
    });
}
