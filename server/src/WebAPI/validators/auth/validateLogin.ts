import { ValidationResult } from "../../../Domain/types/ValidationResult";

export const validateLogin = (u: string, p: string): ValidationResult => {
  if (!u || u.trim().length < 3) {
    return {
      valid: false,
      message: "Polja nisu validna. Proverite unete podatke.",
      errors: [
        {
          field: "username",
          message: "Korisnicko ime mora imati najmanje 3 karaktera.",
        },
      ],
    };
  }

  if (!p || p.length < 6) {
    return {
      valid: false,
      message: "Polja nisu validna. Proverite unete podatke.",
      errors: [
        {
          field: "password",
          message: "Lozinka mora imati najmanje 6 karaktera.",
        },
      ],
    };
  }

  return { valid: true };
};
