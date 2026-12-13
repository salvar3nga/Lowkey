import { useId, useRef } from 'react';
import { en } from './i18n/en';

interface ConfirmButtonProps {
  label: string;
  question: string;
  warning: string;
  confirmLabel: string;
  disabled: boolean;
  onConfirm: () => void;
}

export function ConfirmButton(props: ConfirmButtonProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const questionId = useId();

  return (
    <>
      <button
        type="button"
        disabled={props.disabled}
        onClick={() => dialogRef.current?.showModal()}
      >
        {props.label}
      </button>
      <dialog ref={dialogRef} aria-labelledby={questionId}>
        <h2 id={questionId}>{props.question}</h2>
        <p>{props.warning}</p>
        <form method="dialog">
          <button>{en.cancel}</button>
          <button onClick={props.onConfirm}>{props.confirmLabel}</button>
        </form>
      </dialog>
    </>
  );
}
