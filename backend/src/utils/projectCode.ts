import { randomInt } from "node:crypto";

// Excludes visually ambiguous characters (0, O, 1, I, L) for readability.
const PROJECT_CODE_CHARACTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function generateProjectCode(length = 8): string {
  let code = "";

  for (let i = 0; i < length; i++) {
    const index = randomInt(PROJECT_CODE_CHARACTERS.length);
    code += PROJECT_CODE_CHARACTERS[index];
  }

  return code;
}
