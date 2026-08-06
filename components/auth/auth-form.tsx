"use client";

import { useState } from "react";
import { Formik, Form, type FormikHelpers } from "formik";
import { useT } from "next-i18next/client";
import { Button } from "@/components/button";
import { SegmentedToggle } from "@/components/segmented-toggle";
import { TextField } from "@/components/text-field";
import { signInAction, signUpAction } from "@/lib/actions/auth";
import { MIN_PASSWORD_LENGTH, signInSchema, signUpSchema } from "@/lib/validation/auth";

/**
 * Sign in / sign up, as one form with a toggle over it.
 *
 * Both halves share the email and password fields, so they share one Formik
 * instance and only the schema and the extra fields swap — switching keeps
 * whatever has already been typed rather than emptying the form.
 *
 * Every error here is an i18n key, not a message: Yup produces them (see
 * lib/validation/auth.ts) and so do the server actions, and both go through the
 * same `t(key, { min })` on the way to the screen.
 */

type Mode = "signin" | "signup";

interface AuthValues {
  email: string;
  name: string;
  password: string;
  confirmPassword: string;
}

const EMPTY: AuthValues = { email: "", name: "", password: "", confirmPassword: "" };

export function AuthForm({ redirectTo = "/" }: { redirectTo?: string }) {
  const { t } = useT();
  const [mode, setMode] = useState<Mode>("signin");

  const isSignUp = mode === "signup";

  async function handleSubmit(values: AuthValues, helpers: FormikHelpers<AuthValues>) {
    helpers.setStatus(undefined);

    // On success neither action returns — signIn() throws the redirect that
    // navigates away — so everything below this line is a failure.
    const result = isSignUp
      ? await signUpAction({ ...values, email: values.email.trim().toLowerCase() }, redirectTo)
      : await signInAction({ email: values.email.trim().toLowerCase(), password: values.password }, redirectTo);

    if (result.ok) return;

    if (result.error === "email-taken") {
      helpers.setFieldError("email", "login.errors.emailTaken");
      return;
    }

    helpers.setStatus(
      result.error === "invalid-credentials" ? "login.errors.invalidCredentials" : "login.errors.unknown"
    );
  }

  return (
    <Formik initialValues={EMPTY} validationSchema={isSignUp ? signUpSchema : signInSchema} onSubmit={handleSubmit}>
      {({
        values,
        errors,
        touched,
        status,
        isSubmitting,
        handleChange,
        handleBlur,
        setErrors,
        setTouched,
        setStatus,
      }) => {
        /** Shows a field's error only once it has been visited or submitted. */
        const errorFor = (field: keyof AuthValues) =>
          touched[field] && errors[field] ? t(errors[field], { min: MIN_PASSWORD_LENGTH }) : undefined;

        return (
          <Form className="flex flex-col gap-2" noValidate>
            <SegmentedToggle
              label={t("login.switchLabel")}
              value={mode}
              onChange={(next) => {
                setMode(next);
                // The other half validates different fields, so anything already
                // flagged is about a form that is no longer on screen.
                setErrors({});
                setTouched({});
                setStatus(undefined);
              }}
              className="mb-2 self-center"
              options={[
                { value: "signin", label: t("login.signIn.tab") },
                { value: "signup", label: t("login.signUp.tab") },
              ]}
            />

            {isSignUp ? (
              <TextField
                name="name"
                label={t("login.fields.name")}
                autoComplete="name"
                value={values.name}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errorFor("name")}
              />
            ) : null}

            <TextField
              name="email"
              type="email"
              label={t("login.fields.email")}
              autoComplete="email"
              value={values.email}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errorFor("email")}
            />

            <TextField
              name="password"
              type="password"
              label={t("login.fields.password")}
              autoComplete={isSignUp ? "new-password" : "current-password"}
              value={values.password}
              onChange={handleChange}
              onBlur={handleBlur}
              error={errorFor("password")}
            />

            {isSignUp ? (
              <TextField
                name="confirmPassword"
                type="password"
                label={t("login.fields.confirmPassword")}
                autoComplete="new-password"
                value={values.confirmPassword}
                onChange={handleChange}
                onBlur={handleBlur}
                error={errorFor("confirmPassword")}
              />
            ) : null}

            {/* role="alert" so a failed submit is announced — it lands far from
                the button that caused it and is easy to miss. */}
            {status ? (
              <p role="alert" className="text-error">
                {t(status)}
              </p>
            ) : null}

            <Button type="submit" size="lg" disabled={isSubmitting} className="mt-2 w-full">
              {isSubmitting ? t("login.submitting") : t(isSignUp ? "login.signUp.action" : "login.signIn.action")}
            </Button>
          </Form>
        );
      }}
    </Formik>
  );
}

export default AuthForm;
