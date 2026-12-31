"use client";

import { startTransition, useActionState } from "react";

/**
 * useActionState sin el vaciado automático: React 19 reinicia el formulario al
 * terminar la acción, también cuando hubo un error, y el usuario perdería lo que
 * escribió. `action` queda para cuando el JavaScript aún no ha cargado.
 */
export function useFormAction<State>(
  action: (previous: Awaited<State>, formData: FormData) => State | Promise<State>,
  initialState: Awaited<State>
) {
  const [state, dispatch, pending] = useActionState(action, initialState);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { submitter } = event.nativeEvent as SubmitEvent;
    const formData = new FormData(event.currentTarget, submitter);
    startTransition(() => dispatch(formData));
  }

  return { state, pending, formProps: { action: dispatch, onSubmit } };
}
