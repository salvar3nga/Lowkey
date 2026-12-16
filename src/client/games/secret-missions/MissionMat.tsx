import { useEffect, useState } from 'react';
import { useI18n } from '../../i18n';

const SECONDS_FACE_UP = 10;

interface MissionMatProps {
  targetName: string;
  task: string;
}

export function MissionMat({ targetName, task }: MissionMatProps) {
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
        aria-pressed={isFaceUp}
        onClick={() => setIsFaceUp(!isFaceUp)}
      >
        <span className="mat-turn">
          <span className="mat-face mat-front" aria-hidden={isFaceUp}>
            <span className="mat-maker">{text.appName}</span>
            <span className="mat-title">{text.gameName}</span>
            <span className="visually-hidden">{text.flipHint}</span>
          </span>
          <span className="mat-face mat-back" aria-hidden={!isFaceUp}>
            <span className="mat-target">{targetName}</span>
            <span className="mat-task">{task}</span>
          </span>
        </span>
      </button>
      <p className="hint">{text.flipHint}</p>
    </>
  );
}
