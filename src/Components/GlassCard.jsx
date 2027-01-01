import { useRef, useCallback, useEffect } from 'react';
import { useReducedMotion } from 'framer-motion';
import PropTypes from 'prop-types';

/**
 * Glass card with pointer tilt and glare.
 *
 * Tilt and glare are written to CSS custom properties on the node inside a
 * rAF, rather than held in React state. The previous version called setState
 * on every mousemove, which re-rendered the whole card subtree once per frame
 * while the pointer was over it.
 *
 * The lift/shadow/border live in `.glass-card` (index.css) so reduced-motion
 * can switch them off declaratively.
 */
const GlassCard = ({
  children,
  className = '',
  glareEffect = true,
  tiltEffect = true,
  maxTilt = 4,
  glareOpacity = 0.15,
  style = {},
}) => {
  const cardRef = useRef(null);
  const frameRef = useRef(0);
  const pointer = useRef(null);
  const reduce = useReducedMotion();

  // No pointer effects when the visitor asked for less motion.
  const interactive = (tiltEffect || glareEffect) && !reduce;

  const write = useCallback((vars) => {
    const card = cardRef.current;
    if (!card) return;
    cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      Object.entries(vars).forEach(([k, v]) => card.style.setProperty(k, v));
    });
  }, []);

  const aim = useCallback(() => {
    const card = cardRef.current;
    if (!card || !pointer.current) return;
    const rect = card.getBoundingClientRect();
    // 0..1 across the card
    const px = (pointer.current.x - rect.left) / rect.width;
    const py = (pointer.current.y - rect.top) / rect.height;
    write({
      '--tilt-x': tiltEffect ? `${(0.5 - py) * 2 * maxTilt}deg` : '0deg',
      '--tilt-y': tiltEffect ? `${(px - 0.5) * 2 * maxTilt}deg` : '0deg',
      '--glare-x': `${px * 100}%`,
      '--glare-y': `${py * 100}%`,
    });
  }, [tiltEffect, maxTilt, write]);

  const handleMouseMove = useCallback(
    (e) => {
      if (!interactive) return;
      // Scrolling moves the card under a still pointer and sends no mousemove,
      // so for as long as the pointer is here the scroll aims the light too.
      if (!pointer.current) window.addEventListener('scroll', aim, { passive: true });
      pointer.current = { x: e.clientX, y: e.clientY };
      aim();
    },
    [interactive, aim]
  );

  // The card levels out; the light fades where it was. Sent back to the middle
  // it was seen crossing the card on the way out.
  const handleMouseLeave = useCallback(() => {
    pointer.current = null;
    window.removeEventListener('scroll', aim);
    write({ '--tilt-x': '0deg', '--tilt-y': '0deg' });
  }, [aim, write]);

  useEffect(
    () => () => {
      pointer.current = null;
      window.removeEventListener('scroll', aim);
    },
    [aim]
  );
  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  return (
    <div
      ref={cardRef}
      className={`glass-card ${interactive ? 'glass-card--interactive' : ''} ${className}`}
      style={{ '--glare-opacity': glareOpacity, ...style }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {glareEffect && !reduce && <div className="glass-card__glare" aria-hidden="true" />}

      {/* Named, so index.css can make this wrapper a flex passthrough when the
          card itself is a flex column. Without that, `flex-1` on a child does
          nothing — it is separated from the flex container by this div — which
          is why the three service cards' dividers and proof points sat at three
          different heights instead of aligning across the row. */}
      <div className="glass-card__content relative z-20">{children}</div>

      <div className="glass-card__edge" aria-hidden="true" />
    </div>
  );
};

GlassCard.propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
  glareEffect: PropTypes.bool,
  tiltEffect: PropTypes.bool,
  maxTilt: PropTypes.number,
  glareOpacity: PropTypes.number,
  style: PropTypes.object,
};

export default GlassCard;
