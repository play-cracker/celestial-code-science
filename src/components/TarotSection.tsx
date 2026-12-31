import { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, Layers3, RotateCcw } from 'lucide-react';
import { analyseSpread, defaultTarotDeckId, shuffleDeck, tarotDecks, type ArcanaMode, type TarotDeckId } from '@/lib/tarot';

const positions = ['The Heart', 'The Challenge', 'The Past', 'The Future', 'Guidance', 'The Outcome'];
const cardCount = positions.length;
const dealtCount = 18;
const revealDelay = 460;
const resetHint = 'Changing decks clears your current picks.';

function CardBack({ symbol }: { symbol: string }) {
  return (
    <span className="tarot-deck-back" aria-hidden="true">
      <span className="tarot-deck-back__mark">{symbol}</span>
    </span>
  );
}

function CardArtwork({ deckId, cardId, symbol }: { deckId: TarotDeckId; cardId: number; symbol: string }) {
  const [failed, setFailed] = useState(false);

  return failed ? (
    <span className="tarot-spread__symbol" aria-hidden="true">{symbol}</span>
  ) : (
    <img
      className="tarot-spread__artwork"
      src={`/tarot-art/${deckId}/${cardId}.webp`}
      alt=""
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}

function deal(deckId: TarotDeckId, scope: ArcanaMode) {
  return shuffleDeck(deckId, scope).slice(0, dealtCount);
}

export default function TarotSection({ embedded = false }: { embedded?: boolean }) {
  const Container = embedded ? 'section' : 'main';
  const Heading = embedded ? 'h2' : 'h1';
  const Subheading = embedded ? 'h3' : 'h2';
  const CardTitle = embedded ? 'h4' : 'h3';
  const deckPickerName = useId();
  const resetHintId = `${deckPickerName}-reset-hint`;
  const [deckId, setDeckId] = useState<TarotDeckId>(defaultTarotDeckId);
  const [scope, setScope] = useState<ArcanaMode>('full');
  const [deck, setDeck] = useState(() => deal(defaultTarotDeckId, 'full'));
  const [picked, setPicked] = useState<number[]>([]);
  const [phase, setPhase] = useState<'pick' | 'reveal'>('pick');
  const [revealedCount, setRevealedCount] = useState(0);
  const [isShuffling, setIsShuffling] = useState(false);
  const shuffleTimer = useRef<number | undefined>(undefined);
  const heading = useRef<HTMLHeadingElement>(null);
  const spreadHeading = useRef<HTMLHeadingElement>(null);
  const focusHeading = useRef(false);
  const activeDeck = tarotDecks.find((entry) => entry.id === deckId) ?? tarotDecks[0];

  useEffect(() => () => window.clearTimeout(shuffleTimer.current), []);

  useEffect(() => {
    if (!focusHeading.current) return;
    focusHeading.current = false;
    const target = phase === 'reveal' ? spreadHeading.current : heading.current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'start' });
  }, [phase]);

  useEffect(() => {
    if (phase !== 'reveal' || revealedCount >= cardCount) return;
    const nextCard = window.setTimeout(() => setRevealedCount((count) => count + 1), revealDelay);
    return () => window.clearTimeout(nextCard);
  }, [phase, revealedCount]);

  function prepareDeck(nextDeck: TarotDeckId, nextScope: ArcanaMode) {
    window.clearTimeout(shuffleTimer.current);
    setIsShuffling(false);
    setDeckId(nextDeck);
    setScope(nextScope);
    setDeck(deal(nextDeck, nextScope));
    setPicked([]);
    setRevealedCount(0);
  }

  function startNewReading() {
    prepareDeck(deckId, scope);
    focusHeading.current = true;
    setPhase('pick');
  }

  function shuffleCards() {
    if (isShuffling) return;
    prepareDeck(deckId, scope);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    setIsShuffling(true);
    shuffleTimer.current = window.setTimeout(() => setIsShuffling(false), 600);
  }

  function togglePick(index: number) {
    if (phase !== 'pick' || isShuffling) return;
    setPicked((current) => {
      if (current.includes(index)) return current.filter((cardIndex) => cardIndex !== index);
      if (current.length < cardCount) return [...current, index];
      return current;
    });
  }

  function reveal() {
    if (picked.length !== cardCount || isShuffling) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setRevealedCount(cardCount);
    focusHeading.current = true;
    setPhase('reveal');
  }

  function showAllCards() {
    setRevealedCount(cardCount);
    spreadHeading.current?.focus({ preventScroll: true });
  }

  const chosen = picked.map((deckIndex, order) => ({ ...deck[deckIndex], position: positions[order] }));
  const analysis = phase === 'reveal' && revealedCount === cardCount ? analyseSpread(chosen, activeDeck.usesReversals) : null;

  return (
    <Container
      id={embedded ? undefined : 'main-content'}
      tabIndex={embedded ? undefined : -1}
      aria-labelledby="tarot-title"
      className={embedded ? 'tarot-experience' : 'celestial-shell celestial-tool-main tarot-experience'}
      data-tarot-deck={activeDeck.id}
    >
      <header className="celestial-tool-intro">
        <Heading id="tarot-title" ref={heading} tabIndex={-1}>Tarot Reading</Heading>
        <p className="celestial-tool-lede">Bring a question to mind. Choose a deck and draw six cards to explore it.</p>
      </header>

      {phase === 'pick' ? (
        <>
          <fieldset className="tarot-deck-picker">
            <legend className="tarot-deck-picker__heading">Choose your deck</legend>
            <div className="tarot-deck-picker__grid">
              {tarotDecks.map((option) => {
                const labelId = `${deckPickerName}-${option.id}-label`;
                const descriptionId = `${deckPickerName}-${option.id}-description`;
                return (
                  <label key={option.id} data-tarot-deck={option.id} className="tarot-deck-choice">
                    <input className="sr-only" type="radio" name={deckPickerName} value={option.id}
                      aria-labelledby={labelId} aria-describedby={picked.length ? `${descriptionId} ${resetHintId}` : descriptionId}
                      checked={deckId === option.id} onChange={() => prepareDeck(option.id, scope)} />
                    <span className="tarot-deck-choice__preview"><CardBack symbol={option.symbol} /></span>
                    <span className="tarot-deck-choice__copy"><strong id={labelId}>{option.label}</strong><small id={descriptionId}>{option.description}</small></span>
                  </label>
                );
              })}
            </div>
            <p className="tarot-deck-picker__description" aria-hidden="true">{picked.length ? resetHint : activeDeck.description}</p>
            {picked.length > 0 && <p className="tarot-deck-picker__hint tarot-deck-picker__reset-hint" id={resetHintId}>{resetHint}</p>}
          </fieldset>

          <section className="tarot-deck" aria-labelledby="tarot-deck-title" data-has-picks={picked.length > 0}>
            <div className="tarot-deck__toolbar">
              <div>
                <Subheading id="tarot-deck-title">Choose six cards</Subheading>
                <p className="tarot-deck__count" role="status">{picked.length} of {cardCount} selected</p>
              </div>
              <div className="tarot-deck__settings">
                <label className="tarot-deck__scope">
                  Cards in play
                  <select value={scope} onChange={(event) => prepareDeck(deckId, event.target.value === 'major' ? 'major' : 'full')}>
                    <option value="full">Full deck</option>
                    <option value="major">Major Arcana only</option>
                  </select>
                </label>
                <button className="tarot-neutral-button" type="button" onClick={shuffleCards} disabled={isShuffling}>
                  <RotateCcw size={15} aria-hidden="true" />
                  {isShuffling ? 'Shuffling…' : 'Shuffle cards'}
                </button>
              </div>
            </div>

            <div className={`tarot-deck__cards${isShuffling ? ' tarot-deck__cards--shuffling' : ''}`} role="group" aria-label="Dealt cards">
              {deck.map((_, index) => {
                const order = picked.indexOf(index);
                const selected = order !== -1;
                return (
                  <button
                    type="button"
                    key={index}
                    className="tarot-deck__card"
                    aria-label={selected ? `Card ${index + 1}, pick ${order + 1}` : `Card ${index + 1}`}
                    aria-pressed={selected}
                    disabled={isShuffling || (!selected && picked.length === cardCount)}
                    onClick={() => togglePick(index)}
                  >
                    <CardBack symbol={activeDeck.symbol} />
                    {selected && <span className="tarot-deck__pick-order" aria-hidden="true">{order + 1}</span>}
                  </button>
                );
              })}
            </div>

            <div className="tarot-deck__actions">
              <p className="tarot-deck__pool">{deck.length} cards dealt from the {scope === 'full' ? activeDeck.cards.length : activeDeck.cards.filter((card) => card.arcana === 'major').length}-card selection.</p>
              <p className="tarot-deck__progress" aria-hidden="true"><strong>{picked.length} of {cardCount}</strong> selected</p>
              <button type="button" className="celestial-button tarot-reveal-button" disabled={picked.length < cardCount || isShuffling} onClick={reveal}>
                Reveal my reading <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
          </section>
        </>
      ) : (
        <section className="tarot-spread" aria-labelledby="tarot-spread-title">
          <div className="tarot-spread__table">
            <div className="tarot-spread__heading">
              <div>
                <p className="tarot-spread__deck"><Layers3 size={15} aria-hidden="true" /> {activeDeck.label}</p>
                <Subheading id="tarot-spread-title" ref={spreadHeading} tabIndex={-1}>Your six-card spread</Subheading>
              </div>
              <div className="tarot-spread__actions">
                <p role="status">{analysis ? 'All cards revealed' : 'The cards are turning…'}</p>
                <button type="button" className="tarot-neutral-button" onClick={analysis ? startNewReading : showAllCards}>
                  {analysis ? 'New spread' : 'Show all cards'}
                </button>
              </div>
            </div>

            <ol className="tarot-spread__cards">
              {chosen.map((card, index) => {
                const isRevealed = index < revealedCount;
                const orientation = card.reversed_orientation ? 'Reversed' : 'Upright';
                return (
                  <li key={card.id} className="tarot-spread__item">
                    <p>{card.position}</p>
                    <div className="tarot-spread__card" data-revealed={isRevealed}>
                      <div className="tarot-spread__card-inner">
                        <div className="tarot-spread__back" aria-hidden="true"><CardBack symbol={activeDeck.symbol} /></div>
                        <div className="tarot-spread__face" data-reversed={card.reversed_orientation} aria-hidden="true">
                          <CardArtwork deckId={activeDeck.id} cardId={card.id} symbol={card.symbol} />
                        </div>
                      </div>
                    </div>
                    <div className="tarot-spread__caption" aria-hidden={!isRevealed}>
                      <span className="tarot-spread__number">{card.numberLabel}</span>
                      <strong>{card.name}</strong>
                      <span className="tarot-spread__suit">{card.subtitle ?? card.suit ?? 'Major Arcana'}{activeDeck.usesReversals && ` · ${orientation}`}</span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {analysis && (
            <div className="tarot-meanings">
              <article className="tarot-meanings__summary">
                <div className="tarot-meanings__heading">
                  <Subheading>Reading the spread</Subheading>
                  <p>{activeDeck.usesReversals ? `${analysis.uprightCount} upright · ${analysis.reversedCount} reversed` : 'Upright reading'}</p>
                </div>
                <p>{analysis.summary}</p>
                <ul className="tarot-meanings__tags" aria-label="Themes">
                  {analysis.themes.map((theme) => <li key={theme}>{theme}</li>)}
                </ul>
              </article>

              <Subheading className="tarot-meanings__cards-title">Card by card</Subheading>
              <div className="tarot-meanings__cards">
                {chosen.map((card) => (
                  <article className="tarot-meanings__card" key={card.id}>
                    <p className="tarot-meanings__position">{card.position}{activeDeck.usesReversals && (card.reversed_orientation ? ' · Reversed' : ' · Upright')}</p>
                    <CardTitle>{card.name}{card.subtitle && ` · ${card.subtitle}`}</CardTitle>
                    <p>{card.reversed_orientation ? card.reversed : card.upright}</p>
                    <ul className="tarot-meanings__tags" aria-label="Keywords">
                      {card.keywords.map((keyword) => <li key={keyword}>{keyword}</li>)}
                    </ul>
                  </article>
                ))}
              </div>

              <button className="tarot-neutral-button tarot-start-over" type="button" onClick={startNewReading}>
                <RotateCcw size={15} aria-hidden="true" /> New reading
              </button>
            </div>
          )}
        </section>
      )}

      <p className="tarot-deck-picker__hint">
        {activeDeck.artworkCredit}
        {activeDeck.source && <> <a href={activeDeck.source.href} target="_blank" rel="noopener noreferrer">{activeDeck.source.label}</a></>}
      </p>
    </Container>
  );
}
