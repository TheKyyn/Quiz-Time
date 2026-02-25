import { useState } from 'react';
import type { Question } from '../../../packages/shared-types/src/index';

interface CreateQuizProps {
  onSubmit: (title: string, questions: Question[]) => void;
}

interface QuestionDraft {
  text: string;
  choices: string[];
  correctIndex: number;
  timerSeconds: number;
}

const emptyQuestion = (): QuestionDraft => ({
  text: '',
  choices: ['', '', '', ''],
  correctIndex: 0,
  timerSeconds: 20
});

export function CreateQuiz({ onSubmit }: CreateQuizProps) {
  const [title, setTitle] = useState('');
  const [questions, setQuestions] = useState<QuestionDraft[]>([emptyQuestion()]);

  const updateQuestion = <K extends keyof QuestionDraft>(index: number, field: K, value: QuestionDraft[K]) => {
    const updated = [...questions];
    updated[index] = { ...updated[index], [field]: value };
    setQuestions(updated);
  };

  const updateChoice = (qIndex: number, cIndex: number, value: string) => {
    const updated = [...questions];
    updated[qIndex].choices[cIndex] = value;
    setQuestions(updated);
  };

  const addQuestion = () => {
    setQuestions([...questions, emptyQuestion()]);
  };

  const removeQuestion = (index: number) => {
    if (questions.length > 1) {
      setQuestions(questions.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = () => {
    if (!title.trim()) return;
    if (questions.some(q => !q.text.trim() || q.choices.some(c => !c.trim()))) return;

    const finalQuestions: Question[] = questions.map((q, i) => ({
      id: i + 1,
      text: q.text,
      choices: q.choices,
      correctIndex: q.correctIndex,
      timerSeconds: q.timerSeconds
    }));

    onSubmit(title, finalQuestions);
  };

  const isValid = title.trim() && questions.every(q =>
    q.text.trim() && q.choices.every(c => c.trim())
  );

  return (
    <div className="card">
      <h1>Créer un Quiz</h1>

      <div className="form-group">
        <label>Titre du quiz</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Mon super quiz"
        />
      </div>

      {questions.map((q, qIndex) => (
        <div key={qIndex} className="question-form">
          <div className="question-number">
            Question {qIndex + 1}
            {questions.length > 1 && (
              <button
                className="btn btn-danger"
                style={{ float: 'right', padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
                onClick={() => removeQuestion(qIndex)}
              >
                Supprimer
              </button>
            )}
          </div>

          <div className="form-group">
            <input
              type="text"
              value={q.text}
              onChange={(e) => updateQuestion(qIndex, 'text', e.target.value)}
              placeholder="Quelle est la capitale de la France ?"
            />
          </div>

          <div className="choices-grid">
            {q.choices.map((choice, cIndex) => (
              <div key={cIndex} className="choice-input">
                <input
                  type="radio"
                  name={`correct-${qIndex}`}
                  checked={q.correctIndex === cIndex}
                  onChange={() => updateQuestion(qIndex, 'correctIndex', cIndex)}
                />
                <input
                  type="text"
                  value={choice}
                  onChange={(e) => updateChoice(qIndex, cIndex, e.target.value)}
                  placeholder={`Choix ${cIndex + 1}`}
                  className={`choice-${cIndex}`}
                />
              </div>
            ))}
          </div>

          <div className="form-group mt-1">
            <label>Temps (secondes)</label>
            <select
              value={q.timerSeconds}
              onChange={(e) => updateQuestion(qIndex, 'timerSeconds', Number(e.target.value))}
            >
              <option value={10}>10 secondes</option>
              <option value={15}>15 secondes</option>
              <option value={20}>20 secondes</option>
              <option value={30}>30 secondes</option>
              <option value={60}>60 secondes</option>
            </select>
          </div>
        </div>
      ))}

      <button className="add-question-btn" onClick={addQuestion}>
        + Ajouter une question
      </button>

      <div className="mt-2">
        <button className="btn" onClick={handleSubmit} disabled={!isValid}>
          Créer le quiz
        </button>
      </div>
    </div>
  );
}
