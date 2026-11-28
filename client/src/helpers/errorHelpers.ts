import type { ValidationError } from "../validators/authValidator";

export const getFieldErrors = (
  field: string,
  errors: ValidationError[],
): ValidationError[] => errors.filter((error) => error.field === field);
