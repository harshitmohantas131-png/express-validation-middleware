const { z } = require('zod');

// Schema implementing the 10 validation rules
const userSchema = z.object({
  username: z
    .string({
      required_error: "username is required",
      invalid_type_error: "username must be a string",
    })
    .trim()
    .min(3, { message: "username must be between 3 and 30 characters" })
    .max(30, { message: "username must be between 3 and 30 characters" }),

  email: z
    .string({
      required_error: "email is required",
      invalid_type_error: "email must be a string",
    })
    .trim()
    .toLowerCase()
    .email({ message: "email must be a valid email format" }),

  password: z
    .string({
      required_error: "password is required",
      invalid_type_error: "password must be a string",
    })
    .min(6, { message: "password must be at least 6 characters" })
    .refine((val) => /[a-zA-Z]/.test(val) && /[0-9]/.test(val), {
      message: "password must contain at least one letter and one number",
    }),

  age: z
    .number({
      required_error: "age is required",
      invalid_type_error: "age must be a number type",
    })
    .min(18, { message: "age must have a minimum value of 18" }),

  role: z
    .enum(["user", "admin"], {
      errorMap: (issue, ctx) => {
        return { message: 'role must be exactly either "user" or "admin"' };
      }
    }),

  website: z
    .string()
    .url({ message: "website must be a valid URL string" })
    .optional()
    .or(z.literal("").transform(() => undefined))
    .or(z.null().transform(() => undefined)),
});

function validateUser(req, res, next) {
  const result = userSchema.safeParse(req.body);

  if (!result.success) {
    // Return 400 Bad Request with an array of error messages
    const errorMessages = result.error.errors.map(err => err.message);
    return res.status(400).json(errorMessages);
  }

  // Mutate req.body with the sanitized/transformed payload
  req.body = result.data;
  next();
}

module.exports = validateUser;