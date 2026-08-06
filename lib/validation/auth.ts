import * as Yup from "yup";

/**
 * The shapes of the two auth forms, validated with the same schema on the
 * client (through Formik) and again in `authorize` / `signUp` on the server —
 * a schema is a convenience in the browser and the real check on the server.
 *
 * ⚠ Every message here is an **i18n key**, not display text. Yup has no access
 * to `t`, and building the schema per-language would mean rebuilding it on
 * every render, so the key travels as the error and whoever renders it calls
 * `t(error, { min: MIN_PASSWORD_LENGTH })`. Add a message, add the key to
 * `login.errors` in both locale files.
 */

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_NAME_LENGTH = 80;

const email = Yup.string().trim().lowercase().email("login.errors.emailInvalid").required("login.errors.emailRequired");

export const signInSchema = Yup.object({
  email,
  password: Yup.string().required("login.errors.passwordRequired"),
});

export const signUpSchema = Yup.object({
  email,
  name: Yup.string().trim().max(MAX_NAME_LENGTH, "login.errors.nameTooLong").required("login.errors.nameRequired"),
  password: Yup.string()
    .min(MIN_PASSWORD_LENGTH, "login.errors.passwordTooShort")
    .required("login.errors.passwordRequired"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "login.errors.passwordMismatch")
    .required("login.errors.confirmRequired"),
});

export type SignInValues = Yup.InferType<typeof signInSchema>;
export type SignUpValues = Yup.InferType<typeof signUpSchema>;
