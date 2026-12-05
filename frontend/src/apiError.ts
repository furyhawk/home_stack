export class ApiError extends Error {
  readonly body: unknown
  readonly status: number

  constructor(body: unknown, status = 0) {
    const detail =
      typeof body === "object" && body !== null && "detail" in body
        ? (body as { detail?: unknown }).detail
        : undefined

    super(
      typeof detail === "string" ? detail : `Request failed with status ${status}`,
    )
    this.body = body
    this.status = status
  }
}
