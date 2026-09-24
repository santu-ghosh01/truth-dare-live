function RandomQuestionButton({ onGenerate, disabled }) {
  function handleGenerate() {
    onGenerate()
  }

  return (
    <button className="button secondary" type="button" onClick={handleGenerate} disabled={disabled}>
      Generate Random
    </button>
  )
}

export default RandomQuestionButton