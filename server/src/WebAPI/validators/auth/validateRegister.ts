import { ValidationResult } from "../../../Domain/types/ValidationResult";

export const validateRegister = (
  u: string,
  e: string,
  p: string,
): ValidationResult => {
  if (!u || u.trim().length < 3 || u.trim().length > 40) {
    return {
      valid: false,
      message: "Polja nisu validna. Proverite unete podatke.",
      errors: [
        {
          field: "username",
          message: "Korisnicko ime mora imati izmedju 3 i 40 karaktera.",
        },
      ],
    };
  }

  if (!e || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) {
    return {
      valid: false,
      message: "Polja nisu validna. Proverite unete podatke.",
      errors: [
        {
          field: "email",
          message: "Email adresa nije validna.",
        },
      ],
    };
  }

  if (!p || p.length < 8 || !/[A-Z]/.test(p) || !/[0-9]/.test(p)) {
    return {
      valid: false,
      message: "Polja nisu validna. Proverite unete podatke.",
      errors: [
        {
          field: "password",
          message: "Lozinka mora imati najmanje 8 karaktera, jedno veliko slovo i jedan broj.",
        },
      ],
    };
  }

  return { valid: true };
};
