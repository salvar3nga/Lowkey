import { useState, type FormEvent } from 'react';
import { MAX_NAME_LENGTH, ROOM_CODE_LENGTH, type Admission } from '../shared/protocol';
import { useI18n } from './i18n';
import { codeFromSearch, toRoomCode } from './invite';
import { enterRoom, type EnterFailure } from './useRoom';

interface HomeScreenProps {
  onEnter: (admission: Admission) => void;
  rejection?: EnterFailure;
}

export function HomeScreen({ onEnter, rejection }: HomeScreenProps) {
  const { text } = useI18n();
  const [name, setName] = useState('');
  const [code, setCode] = useState(() => codeFromSearch(location.search));
  const [error, setError] = useState(rejection);
  const [isEntering, setIsEntering] = useState(false);

  const canCreate = name.trim() !== '' && !isEntering;
  const canJoin = canCreate && code.length === ROOM_CODE_LENGTH;

  async function enter(roomCode?: string) {
    setIsEntering(true);
    setError(undefined);
    const result = await enterRoom(name, roomCode);
    if ('error' in result) {
      setError(result.error);
      setIsEntering(false);
    } else {
      onEnter(result);
    }
  }

  function join(event: FormEvent) {
    event.preventDefault();
    void enter(code);
  }

  return (
    <main>
      <h1>{text.appName}</h1>
      <form onSubmit={join}>
        <label>
          {text.nameLabel}
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={MAX_NAME_LENGTH}
            autoComplete="nickname"
          />
        </label>
        <label>
          {text.codeLabel}
          <input
            value={code}
            onChange={(event) => setCode(toRoomCode(event.target.value))}
            autoCapitalize="characters"
            autoComplete="off"
          />
        </label>
        <button type="submit" disabled={!canJoin}>
          {text.join}
        </button>
        <button type="button" disabled={!canCreate} onClick={() => void enter()}>
          {text.create}
        </button>
      </form>
      {error && <p role="alert">{text.errors[error]}</p>}
    </main>
  );
}
