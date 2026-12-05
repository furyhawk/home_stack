export class ApiError extends Error {
  readonly body: unknown
  readonly status: number

  constructor(body: unknown, status = 0) {
    super(
      typeof body === "object" &&
        body !== null &&
        "detail" in body &&
        typeof body.detail === "string"
        ? body.detail
        : `Request failed with status ${status}`,
    )
    this.body = body
    this.status = status
  }
}
