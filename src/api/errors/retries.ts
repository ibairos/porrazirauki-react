const nonRetryableErrors: Error[] = [];

const isRetryable = (error: Error, failureCount: number): boolean => {
    return (
        !nonRetryableErrors.some(
            nonRetryableError => typeof(error) === typeof(nonRetryableError)
        ) && failureCount < 2
    );
}

export { isRetryable };
