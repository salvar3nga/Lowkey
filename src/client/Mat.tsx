import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { useI18n } from './i18n';

const SECONDS_FACE_UP = 10;

interface MatProps {
  title: string;
  hint: string;
  /** The back face, shown only while the mat is turned over. */
  children: ReactNode;
}

export function Mat({ title, hint, children }: MatProps) {
  const { text } = useI18n();
  const [isFaceUp, setIsFaceUp] = useState(false);

  useEffect(() => {
    if (!isFaceUp) return;
    const turnBack = () => setIsFaceUp(false);
    const timer = setTimeout(turnBack, SECONDS_FACE_UP * 1000);
    document.addEventListener('visibilitychange', turnBack);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', turnBack);
    };
  }, [isFaceUp]);

  return (
    <>
      <button
        type="button"
        className="mat"
        style={{ '--face-up': `${SECONDS_FACE_UP}s` } as CSSProperties}
        aria-pressed={isFaceUp}
        onClick={() => setIsFaceUp(!isFaceUp)}
      >
        <span className="mat-turn">
          <span className="mat-face mat-front" aria-hidden={isFaceUp}>
            <span className="mat-maker">{text.appName}</span>
            <span className="mat-title">{title}</span>
            <span className="visually-hidden">{hint}</span>
          </span>
          <span className="mat-face mat-back" aria-hidden={!isFaceUp}>
            {children}
            <span className="mat-timer" aria-hidden="true" />
          </span>
        </span>
      </button>
      <p className="hint">{hint}</p>
    </>
  );
}
