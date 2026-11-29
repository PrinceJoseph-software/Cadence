/**
 * Opening animation for the landing page: the Cadence mark draws itself, then the overlay lifts.
 * Pure CSS (runs from first paint, no JavaScript needed), never blocks clicks, plays once per
 * browser session, and is skipped entirely for visitors who prefer reduced motion.
 */
const SEEN_SCRIPT =
  "try{if(sessionStorage.getItem('cadence.intro')){document.documentElement.classList.add('intro-seen')}else{sessionStorage.setItem('cadence.intro','1')}}catch(e){}";

export function IntroSplash() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SEEN_SCRIPT }} />
      <div className="intro" aria-hidden="true">
        <div className="intro-mark">
          <svg viewBox="0 0 36 36" width="88" height="88" fill="none">
            <rect className="intro-tile" width="36" height="36" rx="9" fill="#0F172A" />
            <g transform="translate(1.8 1.8) scale(0.9)">
              <path
                className="intro-arc intro-arc-outer"
                pathLength={1}
                d="M 29.08 9.47 A 12.75 12.75 0 1 0 11.40 27.77"
                stroke="#FFFFFF"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              <path
                className="intro-arc intro-arc-inner"
                pathLength={1}
                d="M 15.10 12.64 A 7.0 7.0 0 1 0 24.80 22.68"
                stroke="#3B82F6"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              <circle className="intro-node" cx="29.08" cy="26.53" r="2.1" fill="#FFFFFF" />
            </g>
          </svg>
          <span className="intro-word">Cadence</span>
        </div>
      </div>
    </>
  );
}
