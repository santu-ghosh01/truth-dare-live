import AnswerInput from './AnswerInput.jsx'

function QuestionCard({ choice, question, askerName, isActivePlayer, response, onResponseChange, onComplete }) {
  return (
    <div className={`question-card ${choice}`}>
      <span className="card-label">{choice}</span>
      <p className="question-status"><strong>{askerName}</strong> asked:</p>
      <h2>{question}</h2>
      <p className="question-status">Question locked</p>
      {isActivePlayer ? (
        <AnswerInput
          choice={choice}
          value={response}
          onChange={onResponseChange}
          onSubmit={onComplete}
        />
      ) : (
        <p className="question-status">Waiting for the active player&apos;s {choice === 'truth' ? 'answer' : 'dare completion'}...</p>
      )}
    </div>
  )
}

export default QuestionCard