// A timed-out request may have exhausted a shared AbortSignal in ofetch.
// Give one anonymous read a new signal. Access failures and an empty public
// result must propagate immediately, as they can signal a withdrawal.
export async function publicRead<T>(read: () => Promise<T>): Promise<T> {
  try {
    return await read()
  } catch (error) {
    if (
      error instanceof Error &&
      (error.name === 'TimeoutError' ||
        (error.cause instanceof Error && error.cause.name === 'TimeoutError'))
    )
      return read()
    throw error
  }
}
