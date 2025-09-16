import { useEffect, useRef, useState } from 'react'
import Card from './Card.jsx'

const API = 'https://deckofcardsapi.com/api/deck'

export default function Deck() {
  const [deckId, setDeckId] = useState(null)
  const [remaining, setRemaining] = useState(null)
  const [cards, setCards] = useState([])
  const [loadingDeck, setLoadingDeck] = useState(true)
  const [drawLoading, setDrawLoading] = useState(false)
  const [shuffleLoading, setShuffleLoading] = useState(false)
  const [autoDraw, setAutoDraw] = useState(false)
  const [flash, setFlash] = useState(null) // on-screen alert text

  const intervalRef = useRef(null)

  // Create a brand-new shuffled deck on mount
  useEffect(() => {
    const ac = new AbortController()
    async function init() {
      try {
        setLoadingDeck(true)
        const res = await fetch(`${API}/new/shuffle/?deck_count=1`, { signal: ac.signal })
        const data = await res.json()
        setDeckId(data.deck_id)
        setRemaining(data.remaining)
      } catch (err) {
        console.error(err)
        setFlash('Failed to initialize deck. Check your connection and refresh.')
      } finally {
        setLoadingDeck(false)
      }
    }
    init()

    // Cleanup: stop any running interval
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [])

  // Draw one card
  async function drawOne() {
    if (!deckId || drawLoading || loadingDeck) return
    if (remaining === 0) {
      notifyNoCards()
      return
    }
    try {
      setDrawLoading(true)
      const res = await fetch(`${API}/${deckId}/draw/?count=1`)
      const data = await res.json()
      if (!data.success) throw new Error('Draw failed')
      const c = data.cards?.[0]
      setCards(prev => [c, ...prev]) // newest first
      setRemaining(data.remaining)
      if (data.remaining === 0) {
        notifyNoCards()
        stopAuto()
      }
    } catch (err) {
      console.error(err)
      setFlash('Could not draw a card. Please try again.')
    } finally {
      setDrawLoading(false)
    }
  }

  // Shuffle existing deck back to full 52 and clear screen
  async function shuffleDeck() {
    if (!deckId || shuffleLoading) return
    try {
      setShuffleLoading(true)
      // Shuffle the current deck back to full
      const res = await fetch(`${API}/${deckId}/shuffle/`)
      const data = await res.json()
      if (!data.success) throw new Error('Shuffle failed')
      setCards([])
      setRemaining(data.remaining ?? 52)
      setFlash(null)
    } catch (err) {
      console.error(err)
      setFlash('Could not shuffle the deck. Please try again.')
    } finally {
      setShuffleLoading(false)
    }
  }

  function notifyNoCards() {
    const msg = 'Error: no cards remaining!'
    setFlash(msg)
    // also show a browser alert per the spec
    try { alert(msg) } catch {}
  }

  function startAuto() {
    if (intervalRef.current) return
    intervalRef.current = setInterval(() => {
      drawOne()
    }, 1000)
    setAutoDraw(true)
  }

  function stopAuto() {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    setAutoDraw(false)
  }

  function toggleAuto() {
    if (autoDraw) stopAuto()
    else startAuto()
  }

  const canDraw = !!deckId && !loadingDeck && !drawLoading && remaining > 0 && !autoDraw
  const canAuto = !!deckId && !loadingDeck && remaining > 0
  const canShuffle = !!deckId && !loadingDeck && !shuffleLoading && !autoDraw

  return (
    <section className="deck-wrap panel">
      <div className="stack">
        <div className="status">
          <div><strong>Deck:</strong> {deckId || '—'}</div>
          <div><strong>Remaining:</strong> {remaining ?? '—'}</div>
          <div><strong>Cards on screen:</strong> {cards.length}</div>
        </div>

        <p className="help">
          Click <strong>Draw</strong> to add a card. Use <strong>Shuffle</strong> to reset the deck and clear the screen.
          Toggle <strong>Auto-draw</strong> to draw one per second using <code>useRef</code> + <code>setInterval</code>.
        </p>

        {flash && <div className="alert">{flash}</div>}

        <div className="controls">
          <button className="btn btn-primary" onClick={drawOne} disabled={!canDraw}>
            {drawLoading ? 'Drawing…' : 'Draw'}
          </button>
          <button className="btn btn-ok" onClick={toggleAuto} disabled={!canAuto}>
            {autoDraw ? 'Stop auto-draw' : 'Start auto-draw'}
          </button>
          <button className="btn btn-danger" onClick={shuffleDeck} disabled={!canShuffle}>
            {shuffleLoading ? 'Shuffling…' : 'Shuffle deck'}
          </button>
        </div>

        <div className="cards panel">
          {cards.length === 0 && (
            <div className="muted">No cards drawn yet.</div>
          )}
          {cards.map(c => (
            <Card key={c.code + c.image} image={c.image} code={c.code} value={c.value} suit={c.suit} />
          ))}
        </div>
      </div>
    </section>
  )
}
