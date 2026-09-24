function AnswerInput({ choice, value, onChange, onSubmit }) {
  const isTruth = choice === 'truth'

  return (
    <div className="response-form">
      <label htmlFor={`${choice}-answer`}>{isTruth ? 'Your answer' : 'Response'} {!isTruth && <span>(optional)</span>}</label>
      <textarea
        id={`${choice}-answer`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={isTruth ? 'Write your answer...' : 'Add a comment about the dare...'}
        required={isTruth}
      />
      <button className="button" type="button" onClick={onSubmit}>{isTruth ? 'Submit Answer' : 'Complete Dare'}</button>
    </div>
  )
}

export default AnswerInput