/** What an answer says when the details are in `fields`, next to each field of the form. */
export const FIELDS_MESSAGE = 'Check the highlighted fields';

/** An answer the API gives on purpose: the status and the message the front desk reads. */
export class HttpError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

/** 404: what the request names does not exist. */
export class NotFoundError extends HttpError {
  constructor(message) {
    super(404, message);
  }
}

/** 409: the request is well formed, and the state of the member, the plan or the payment does not allow it. */
export class ConflictError extends HttpError {
  constructor(message, extra) {
    super(409, message);
    this.extra = extra;
  }
}

/** 422: the request is understood and a value in it is not acceptable; `fields` says which. */
export class UnprocessableError extends HttpError {
  constructor(fields, message = FIELDS_MESSAGE) {
    super(422, message, fields);
  }
}
