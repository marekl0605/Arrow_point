/**
 * Generic assertion function that throws a Response with a 400 status if the condition is false
 * @param condition The condition to check
 * @param errorMessage The error message to include in the response
 * @throws Response with status 400 if the condition is false
 */
export function assert(condition: boolean, errorMessage: string): asserts condition {
  if (!condition) {
    throw new Response(errorMessage, { status: 400 });
  }
}

/**
 * Generic type assertion function that validates an object against a type guard
 * @param obj The object to validate
 * @param typeGuard The type guard function to use for validation
 * @param errorMessage The error message to include in the response if validation fails
 * @returns The validated object with the correct type
 * @throws Response with status 400 if validation fails
 */
export function assertType<T>(
  obj: unknown,
  typeGuard: (obj: unknown) => obj is T,
  errorMessage: string
): T {
  if (!typeGuard(obj)) {
    throw new Response(errorMessage, { status: 400 });
  }
  return obj;
}
