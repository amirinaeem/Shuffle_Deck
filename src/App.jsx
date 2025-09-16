import Deck from './components/Deck.jsx'

export default function App() {
  return (
    <div className="app">
      <header className="header">
        <h1>Effects & Refs: Click to Draw</h1>
        <p className="muted">
          Built with <code>useEffect</code> + <code>useRef</code> using the Deck of Cards API.
        </p>
      </header>
      <Deck />
      <footer className="footer">
        <span>
          Deck of Cards API: <a href="https://deckofcardsapi.com/" target="_blank" rel="noreferrer">deckofcardsapi.com</a>
        </span>
      </footer>
    </div>
  )
}
