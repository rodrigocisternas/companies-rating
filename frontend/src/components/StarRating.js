import React, { useState } from 'react';

export default function StarRating({ value = 0, onChange, readOnly = false, size = 24, ariaLabel = 'Rating' }) {
  const [hover, setHover] = useState(0);
  const [clicked, setClicked] = useState(0);
  const stars = [1, 2, 3, 4, 5];

  const setValue = (v) => {
    if (readOnly) return;
    if (onChange) onChange(v);
  };

  const handleKeyDown = (e, s) => {
    if (readOnly) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setValue(s);
      // trigger click animation
      setClicked(s);
      setTimeout(() => setClicked(0), 700);
      return;
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = e.target.nextElementSibling;
      if (next) next.focus();
      return;
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      const prev = e.target.previousElementSibling;
      if (prev) prev.focus();
      return;
    }
  };

  // SVG path for a star (solid)
  const StarSVG = ({ filled }) => (
    <svg className="star-svg" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      <path
        d="M12 .587l3.668 7.431 8.2 1.192-5.934 5.787 1.402 8.168L12 18.896l-7.336 3.856 1.402-8.168L.132 9.21l8.2-1.192z"
        fill={filled ? '#f59e0b' : '#cbd5e1'}
        stroke={filled ? 'rgba(0,0,0,0.06)' : 'transparent'}
        strokeWidth={filled ? 0.6 : 0}
        style={{ transition: 'fill 160ms ease, transform 140ms ease' }}
      />
    </svg>
  );

  return (
    <div className="star-rating" style={{ fontSize: size + 'px' }} role={readOnly ? undefined : 'radiogroup'} aria-label={ariaLabel}>
      {stars.map((s) => {
        const filled = hover ? s <= hover : s <= Math.round(value);
        if (readOnly) {
          return (
            <span key={s} className={"star star-display" + (filled ? ' filled' : '')} role="img" aria-label={s + ' star'}>
              <StarSVG filled={filled} />
            </span>
          );
        }

        return (
          <button
            key={s}
            type="button"
            className={"star star-button" + (filled ? ' filled' : '') + (clicked === s ? ' clicked' : '')}
            onMouseEnter={() => setHover(s)}
            onMouseLeave={() => setHover(0)}
            onClick={() => { setValue(s); setClicked(s); setTimeout(() => setClicked(0), 700); }}
            onKeyDown={(e) => handleKeyDown(e, s)}
            aria-checked={s === Math.round(value)}
            role="radio"
            tabIndex={0}
            title={s + ' star'}
          >
            <StarSVG filled={filled} />
          </button>
        );
      })}
    </div>
  );
}
