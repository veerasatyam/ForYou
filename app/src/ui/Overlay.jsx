import { useEffect } from 'react'
import { useValley } from '../store'
import { setAmbience, setAmbienceMode } from '../audio/ambience'

const Icon = {
  sun: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4.2" fill="currentColor" stroke="none" />
      <path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M18.7 5.3L17 7M7 17l-1.7 1.7" fill="none" />
    </svg>
  ),
  sunset: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 4.5v2.2M5.2 9l1.6 1.5M18.8 9l-1.6 1.5M3 16.5h18M6.5 20h11" fill="none" />
      <path d="M7.5 16.5a4.5 4.5 0 0 1 9 0" fill="currentColor" stroke="none" />
    </svg>
  ),
  moon: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.2 14.3A8.2 8.2 0 1 1 9.7 3.8a6.6 6.6 0 0 0 10.5 10.5z" fill="currentColor" stroke="none" />
      <circle cx="18.2" cy="6.2" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  ),
  soundOn: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" stroke="none" />
      <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" />
    </svg>
  ),
  soundOff: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" stroke="none" />
      <path d="M17 9.5l5 5M22 9.5l-5 5" fill="none" />
    </svg>
  ),
  full: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" />
    </svg>
  ),
}

const MODES = [
  { id: 'day', label: 'Day', title: 'Golden hour daylight (D)', icon: Icon.sun },
  { id: 'dusk', label: 'Dusk', title: 'Sunset twilight (S)', icon: Icon.sunset },
  { id: 'night', label: 'Night', title: 'Moonlit glowing flowers (N)', icon: Icon.moon },
]

export default function Overlay() {
  const { ready, started, mode, scrolled, focus, sound, set } = useValley()

  useEffect(() => {
    setAmbienceMode(mode)
  }, [mode])

  const selectMode = (m) => {
    set({ mode: m })
  }
  const toggleSound = () => {
    setAmbience(!sound)
    setAmbienceMode(mode)
    set({ sound: !sound })
  }
  const toggleFull = () => (
    document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen?.()
  )

  const focusNote = focus
    ? (mode === 'night' ? (focus.night || focus.day) : focus.day)
    : ''

  return (
    <>
      <div className={`loader ${ready ? 'done' : ''}`} aria-hidden={ready}>
        <div className="loader-inner">
          <div className="loader-petal" />
          <span className="loader-title">For You</span>
          <span className="loader-sub">Growing your garden…</span>
        </div>
      </div>

      <div className="ui" data-theme={mode}>
        <header className="bar">
          <h1 className="brand">
            For You
            <small>
              {mode === 'night'
                ? 'Moonlit blossoms in bloom'
                : mode === 'dusk'
                  ? 'Golden hour turns to twilight'
                  : 'A garden that never wilts'}
            </small>
          </h1>

          <nav aria-label="Garden controls">
            <div className="mode-switch" role="group" aria-label="Time of day">
              <span
                className="mode-thumb"
                aria-hidden="true"
                style={{ transform: `translateX(${MODES.findIndex((m) => m.id === mode) * 100}%)` }}
              />
              {MODES.map((m) => (
                <button
                  key={m.id}
                  id={`mode-${m.id}`}
                  type="button"
                  className={`mode-btn ${mode === m.id ? 'active' : ''}`}
                  onClick={() => selectMode(m.id)}
                  aria-pressed={mode === m.id}
                  title={m.title}
                >
                  {m.icon}
                  <span>{m.label}</span>
                </button>
              ))}
            </div>

            <button
              id="btn-sound"
              type="button"
              className="pill icon-opt"
              onClick={toggleSound}
              aria-pressed={sound}
              aria-label={sound ? 'Mute nature sounds' : 'Play nature sounds'}
              title={sound ? 'Mute ambience' : 'Nature ambience'}
            >
              {sound ? Icon.soundOn : Icon.soundOff}
              <span className="label-hide-sm">{sound ? 'Sound' : 'Muted'}</span>
            </button>

            <button
              id="btn-fullscreen"
              type="button"
              className="pill icon"
              onClick={toggleFull}
              aria-label="Toggle fullscreen"
              title="Fullscreen"
            >
              {Icon.full}
            </button>
          </nav>
        </header>

        <div className={`scroll-hint ${started && scrolled < 0.24 && !focus ? 'on' : ''}`}>
          <span className="track"><span className="dot" /></span>
          <span>Scroll to wander · drag to look · tap a flower</span>
        </div>

        <div className="journey" aria-hidden="true">
          <span style={{ transform: `scaleY(${Math.max(0.03, scrolled)})` }} />
        </div>

        <aside className={`focus-card ${focus ? 'on' : ''}`} aria-live="polite">
          {focus && (
            <>
              <span className="focus-phase">
                {mode === 'night' ? 'Night bloom' : mode === 'dusk' ? 'Twilight' : 'Day bloom'}
              </span>
              <strong>{focus.name}</strong>
              <em>{focus.latin}</em>
              {focusNote && <p>{focusNote}</p>}
              <div className="focus-actions">
                <button
                  type="button"
                  className="pill"
                  onClick={() => set({ mode: mode === 'night' ? 'day' : 'night' })}
                >
                  {mode === 'night' ? Icon.sun : Icon.moon}
                  <span>{mode === 'night' ? 'View in daylight' : 'See night twin'}</span>
                </button>
                <button type="button" className="pill subtle" onClick={() => set({ focus: null })}>
                  Return to path
                </button>
              </div>
            </>
          )}
        </aside>
      </div>
    </>
  )
}
