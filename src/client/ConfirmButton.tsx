import { useId, useRef } from 'react';
import { useI18n } from './i18n';

interface ConfirmButtonProps {
  className: string;
  label: string;
  question: string;
  warning: string;
  confirmLabel: string;
  disabled: boolean;
  onConfirm: () => void;
}

export function ConfirmButton(props: ConfirmButtonProps) {
  const { text } = useI18n();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const questionId = useId();

  return (
    <>
      <button
        type="button"
        className={props.className}
        disabled={props.disabled}
        onClick={() => dialogRef.current?.showModal()}
      >
        {props.label}
      </button>
      <dialog ref={dialogRef} aria-labelledby={questionId}>
        <h2 id={questionId}>{props.question}</h2>
        <p>{props.warning}</p>
        <form method="dialog" className="actions">
          <button className="button secondary">{text.cancel}</button>
          <button className="button primary" onClick={props.onConfirm}>
            {props.confirmLabel}
          </button>
        </form>
      </dialog>
    </>
  );
}
