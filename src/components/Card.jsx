export default function Card({ image, code, value, suit }) {
  return (
    <div className="card" aria-label={`Card ${code}`}>
      <img src={image} alt={`${value} of ${suit}`} loading="lazy" />
    </div>
  )
}
