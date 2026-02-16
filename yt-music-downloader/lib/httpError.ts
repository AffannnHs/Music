export class HttpError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export function getErrorStatus(err: unknown, fallback = 500) {
  if (err instanceof HttpError) return err.status
  return fallback
}

export function getErrorMessage(err: unknown, fallback = 'Server error') {
  if (err instanceof Error && err.message) return err.message
  return fallback
}

