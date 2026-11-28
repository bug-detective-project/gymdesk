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

/** 400: the request asks for something the API does not know how to answer. */
export class BadRequestError extends HttpError {
  constructor(message) {
    super(400, message);
  }
}

/** 404: what the request names does not exist. */
export class NotFoundError extends HttpError {
  constructor(message) {
    super(404, message);
  }
}

/**
 * 409: the request is well formed, and the state of the member, the plan or the payment does not
 * allow it. `fields` names the field of the form the conflict is about, when there is one.
 */
export class ConflictError extends HttpError {
  constructor(message, fields) {
    super(409, message, fields);
  }
}

/** 422: the request is understood and a value in it is not acceptable; `fields` says which. */
export class UnprocessableError extends HttpError {
  constructor(fields, message = FIELDS_MESSAGE) {
    super(422, message, fields);
  }
}

/** 409 from the turnstile: the member may not come in, and `reason` says which rule refused. */
export class DeniedError extends HttpError {
  constructor(message, reason) {
    super(409, message);
    this.reason = reason;
  }
}
