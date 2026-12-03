import { Ajv, type ErrorObject, type Schema } from "ajv";

const ajv = new Ajv({ allErrors: true });

export function validate(
  schema: Schema,
  value: unknown,
): { valid: true } | { valid: false; errors: ErrorObject[] } {
  if (ajv.validate(schema, value)) {
    return { valid: true };
  }

  return { valid: false, errors: ajv.errors ?? [] };
}
