export const getErrorMessage = (error: unknown) => {
    if (error instanceof Error) return error.message;
    if (typeof error === 'string') return error;
    if (typeof error === 'object' && error !== null && 'message' in error) {
        const msg = (error as Record<string, unknown>).message;
        if (typeof msg === 'string') return msg;
    }
    return 'Something went wrong';
};
