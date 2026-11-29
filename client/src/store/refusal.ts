import { ApiError } from '../api/request.ts';

/** Why the server refused: the message, and the fields of the form it points at. */
export interface Refusal {
  message: string;
  fields: Record<string, string>;
}

/** What a failed request becomes in the store. */
export function refusalOf(error: unknown): Refusal {
  return error instanceof ApiError ? { message: error.message, fields: error.fields } : { message: 'The server could not be reached', fields: {} };
}
