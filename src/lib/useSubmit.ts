"use client";

import { startTransition, type FormEvent } from "react";

/**
 * Submits a form to a useActionState dispatcher WITHOUT React's automatic form reset,
 * so users keep what they typed when the server returns validation errors.
 */
export function submitWith(dispatch: (fd: FormData) => void) {
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  };
}
