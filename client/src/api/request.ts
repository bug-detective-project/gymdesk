/** An answer of the API that is not a success, with the message the server wrote for the desk. */
export class ApiError extends Error {
  status: number;
  fields: Record<string, string>;
  reason?: string;

  constructor(status: number, message: string, fields: Record<string, string> = {}, reason?: string) {
    super(message);
    this.status = status;
    this.fields = fields;
    this.reason = reason;
  }
}

interface ErrorBody {
  error?: string;
  fields?: Record<string, string>;
  reason?: string;
}

/** Calls the API and gives the JSON it answered. */
export async function request<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const response = await fetch(path, {
    method: init.method ?? 'GET',
    headers: init.body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as ErrorBody;
    throw new ApiError(response.status, body.error ?? `The request failed (${response.status})`, body.fields, body.reason);
  }
  return (await response.json()) as T;
}
