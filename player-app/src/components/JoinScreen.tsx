import { useState } from 'react';

interface JoinScreenProps {
  onJoin: (code: string, name: string) => void;
  error: string | null;
}

export function JoinScreen({ onJoin, error }: JoinScreenProps) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length === 6 && name.trim()) {
      onJoin(code.toUpperCase(), name.trim());
    }
  };

  const isValid = code.length === 6 && name.trim().length > 0;

  return (
    <div className="card">
      <h1>Rejoindre un Quiz</h1>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Code du quiz</label>
          <input
            type="text"
            className="code-input"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 6))}
            placeholder="ABC123"
            maxLength={6}
          />
        </div>

        <div className="form-group">
          <label>Ton pseudo</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ton nom"
            maxLength={20}
          />
        </div>

        <button type="submit" className="btn" disabled={!isValid}>
          Rejoindre
        </button>
      </form>
    </div>
  );
}
