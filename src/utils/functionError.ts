/** Reads a business error without replacing or consuming the original error. */
export async function getFunctionErrorCode(
    error: unknown,
): Promise<string | undefined> {
    if (!error || typeof error !== 'object' || !('context' in error)) return;
    if (!(error.context instanceof Response)) return;
    try {
        const body: unknown = await error.context.clone().json();
        if (
            body &&
            typeof body === 'object' &&
            'code' in body &&
            typeof body.code === 'string'
        ) {
            return body.code;
        }
    } catch {
        // Transport/non-JSON errors keep their original handling.
    }
}
