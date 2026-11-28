export const AUTH_MESSAGES = {
  LOGIN_SUCCESS: "Uspesno ste prijavljeni.",
  LOGIN_ERROR_INVALID_CREDENTIALS: "Korisnicko ime ili lozinka nisu ispravni.",
  LOGIN_ERROR_GENERIC: "Nije moguce se prijaviti. Pokusajte ponovo.",
  REGISTER_SUCCESS: "Nalog je uspesno kreiran. Dobrodosli!",
  REGISTER_ERROR_EXISTS: "Korisnicko ime ili email su vec zauzeti.",
  REGISTER_ERROR_GENERIC: "Nije moguce kreirati nalog. Pokusajte ponovo.",
  NETWORK_ERROR: "Greska pri komunikaciji sa serverom. Pokusajte ponovo.",
} as const;
