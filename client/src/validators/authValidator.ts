export type ValidationError = {
  field: string;
  message: string;
};

export type AuthValidationResult = {
  valid: boolean;
  errors: ValidationError[];
};

const MIN_USERNAME_LENGTH = 3;
const MAX_USERNAME_LENGTH = 40;
const MIN_PASSWORD_LENGTH = 8;

const validateUsername = (username: string): ValidationError[] => {
  const errors: ValidationError[] = [];

  if (!username || username.trim() === "") {
    errors.push({ field: "username", message: "Username is required." });
    return errors;
  }

  const trimmed = username.trim();

  if (trimmed.length < MIN_USERNAME_LENGTH) {
    errors.push({
      field: "username",
      message: `Username must be at least ${MIN_USERNAME_LENGTH} characters long.`,
    });
  }

  if (trimmed.length > MAX_USERNAME_LENGTH) {
    errors.push({
      field: "username",
      message: `Username cannot exceed ${MAX_USERNAME_LENGTH} characters.`,
    });
  }

  return errors;
};

const validateEmail = (email: string): ValidationError[] => {
  const errors: ValidationError[] = [];
  const trimmed = email.trim();

  if (!trimmed) {
    errors.push({ field: "email", message: "Email address is required." });
    return errors;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    errors.push({ field: "email", message: "Please enter a valid email address." });
  }

  return errors;
};

const validatePassword = (password: string): ValidationError[] => {
  const errors: ValidationError[] = [];

  if (!password) {
    errors.push({ field: "password", message: "Password is required." });
    return errors;
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    errors.push({
      field: "password",
      message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`,
    });
    return errors;
  }

  if (!/[A-Z]/.test(password)) {
    errors.push({
      field: "password",
      message: "Password must contain at least one uppercase letter.",
    });
  }

  if (!/[0-9]/.test(password)) {
    errors.push({
      field: "password",
      message: "Password must contain at least one number.",
    });
  }

  return errors;
};

export const validateLoginForm = (
  username: string,
  password: string,
): AuthValidationResult => {
  const errors: ValidationError[] = [];
  errors.push(...validateUsername(username));
  errors.push(...validatePassword(password));
  return { valid: errors.length === 0, errors };
};

export const validateRegisterForm = (
  username: string,
  email: string,
  password: string,
  confirmPassword: string,
): AuthValidationResult => {
  const errors: ValidationError[] = [];
  errors.push(...validateUsername(username));
  errors.push(...validateEmail(email));
  errors.push(...validatePassword(password));

  if (!confirmPassword) {
    errors.push({
      field: "confirmPassword",
      message: "Please confirm your password.",
    });
  } else if (password !== confirmPassword) {
    errors.push({
      field: "confirmPassword",
      message: "Passwords do not match.",
    });
  }

  return { valid: errors.length === 0, errors };
};