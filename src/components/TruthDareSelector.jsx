function TruthDareSelector({ selectedChoice, disabled, onSelect }) {
  return (
    <div className="actions choice-actions" aria-label="Choose truth or dare">
      <button
        className={`button ${selectedChoice === 'truth' ? 'selected-choice' : ''}`}
        type="button"
        onClick={() => onSelect('truth')}
        disabled={disabled}
        aria-pressed={selectedChoice === 'truth'}
      >
        Truth
      </button>
      <button
        className={`button dare-button ${selectedChoice === 'dare' ? 'selected-choice' : ''}`}
        type="button"
        onClick={() => onSelect('dare')}
        disabled={disabled}
        aria-pressed={selectedChoice === 'dare'}
      >
        Dare
      </button>
    </div>
  )
}

export default TruthDareSelector