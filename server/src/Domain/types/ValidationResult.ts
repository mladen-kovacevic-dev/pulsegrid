export type ValidationResult = {
  valid: boolean;
  message?: string;
  errors?: Array<{ field: string; message: string }>;
};
