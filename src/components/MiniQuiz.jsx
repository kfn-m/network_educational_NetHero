import { useState } from 'react';

export default function MiniQuiz({ question, accent }) {
  const [selected, setSelected] = useState(null);
  const answered = selected !== null;
  const correct = selected === question.answer;

  return (
    <div className="quiz" style={{ '--accent': accent }}>
      <div className="quiz__head">
        <span className="quiz__label">تحقق سريع</span>
        <p className="quiz__prompt">{question.prompt}</p>
      </div>

      <div className="quiz__options">
        {question.options.map((option, index) => {
          const isSelected = selected === index;
          const isAnswer = index === question.answer;
          let state = '';
          if (answered && isAnswer) state = 'is-correct';
          else if (answered && isSelected) state = 'is-wrong';

          return (
            <button
              key={option}
              type="button"
              className={`quiz__option ${state}`}
              onClick={() => !answered && setSelected(index)}
              aria-pressed={isSelected}
              disabled={answered}
            >
              <span className="quiz__marker" aria-hidden="true">
                {String.fromCharCode(65 + index)}
              </span>
              <span className="quiz__text">{option}</span>
            </button>
          );
        })}
      </div>

      <div className={`quiz__result ${answered ? 'is-show' : ''}`} aria-live="polite">
        {answered && (
          <>
            <strong className={correct ? 'ok' : 'no'}>
              {correct ? 'إجابة صحيحة.' : 'إجابة غير دقيقة.'}
            </strong>{' '}
            <span>{question.why}</span>
          </>
        )}
      </div>
    </div>
  );
}
