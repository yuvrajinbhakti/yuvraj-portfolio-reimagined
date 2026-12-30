import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { TextPlugin } from 'gsap/TextPlugin';
import { SplitText } from 'gsap/SplitText';
import { useReducedMotion } from 'framer-motion';
import PropTypes from 'prop-types';

// Register plugins
gsap.registerPlugin(TextPlugin, SplitText);

const AnimatedText = ({
  text,
  delay = 0,
  duration = 0.5,
  type = 'fade',
  className = '',
  staggerDelay = 0.03,
  onComplete = () => { },
  as: Tag = 'div',
  ...rest
}) => {
  const textRef = useRef(null);
  // Declare glitchInterval in component scope
  const glitchIntervalRef = useRef(null);
  const splitRef = useRef(null);
  // Latest onComplete without making it an effect dependency.
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const reduce = useReducedMotion();

  /*
   * Nothing animates until this element's own font face has actually arrived.
   *
   * SplitText measures the box of every word to position it, so splitting
   * while Work Sans is still the fallback measures the wrong boxes — GSAP says
   * so out loud ("SplitText called before fonts loaded"), and the swap then
   * re-lays-out the split spans in view. The headline is the first text on the
   * page, so that reflow is the first thing a visitor sees.
   *
   * `document.fonts.status` is not the test, and checking it was the first
   * attempt at this. It reports 'loaded' whenever nothing is *pending*, and a
   * face the page has not asked for yet is not pending — so with three Work
   * Sans weights declared and one fetched, it still says 'loaded' while the
   * weight this headline renders in has never been requested. `fonts.ready`
   * has the same hole: it settles for the batch in flight, and a weight needed
   * a moment later starts a new one.
   *
   * So ask for the face by name. getComputedStyle gives the weight and family
   * this element will actually paint in, `fonts.load` makes that specific face
   * pending, and `fonts.ready` then means what it says.
   *
   * Until it resolves the text renders plainly, which is the state it animates
   * *to* — so a font that never arrives leaves the page readable rather than
   * blank.
   */
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    const element = textRef.current;
    if (!element || typeof document === 'undefined' || !document.fonts) {
      setFontsReady(true);
      return;
    }

    let cancelled = false;
    const { fontWeight, fontFamily } = getComputedStyle(element);

    document.fonts
      .load(`${fontWeight} 1em ${fontFamily}`)
      // A face that fails to load is not a reason to leave the text hidden;
      // fall through to ready and animate against the fallback.
      .catch(() => {})
      .then(() => document.fonts.ready)
      .then(() => {
        if (!cancelled) setFontsReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const element = textRef.current;
    if (!element) return;
    if (!fontsReady) return;

    // Character-by-character reveals and the glitch effect are pure motion.
    // Render the text plainly and fire onComplete so any dependent state still
    // advances.
    if (reduce) {
      gsap.set(element, { clearProps: 'all', opacity: 1, x: 0, y: 0 });
      onCompleteRef.current();
      return;
    }

    let tl = gsap.timeline({
      delay,
      onComplete: () => onCompleteRef.current()
    });

    switch (type) {
      case 'fade':
        tl.from(element, {
          opacity: 0,
          y: 20,
          duration,
          ease: 'power2.out'
        });
        break;

      case 'reveal': {
        // First hide the text container
        gsap.set(element, { overflow: 'hidden' });

        // Create a wrapper for the text
        const wrapper = document.createElement('div');
        wrapper.innerHTML = element.innerHTML;
        element.innerHTML = '';
        element.appendChild(wrapper);

        // Create the animation
        tl.from(wrapper, {
          y: '100%',
          duration,
          ease: 'power4.out'
        });
        break;
      }

      case 'typewriter': {
        const originalText = element.textContent;
        gsap.set(element, { text: '' });
        tl.to(element, {
          duration: duration * 2,
          text: originalText,
          ease: 'none'
        });
        break;
      }

      case 'character': {
        /*
         * Every space used to become a span holding \u00A0. A non-breaking
         * space forbids a line break by definition, so with all of them
         * non-breaking the heading had no break opportunity anywhere: it laid
         * out as one unbreakable line of a fixed width and the wrapper's
         * overflow-hidden cut off whatever didn't fit. The h1 measured 396px
         * on every viewport, so "I'm Yuvraj Singh Nain" lost 6px at 390,
         * 36px at 360 and 76px at 320 \u2014 the name, clipped on most phones.
         *
         * Spaces are plain text nodes now, which is where the browser is
         * allowed to break. Only the visible characters get a span, which
         * costs nothing: a space has no glyph to animate.
         */
        const chars = [];
        const frag = document.createDocumentFragment();

        for (const char of Array.from(element.textContent)) {
          if (char === ' ') {
            frag.appendChild(document.createTextNode(' '));
            continue;
          }
          const span = document.createElement('span');
          span.textContent = char;
          frag.appendChild(span);
          chars.push(span);
        }

        element.textContent = '';
        element.appendChild(frag);

        // Animate each character
        tl.from(chars, {
          opacity: 0,
          y: 20,
          rotationX: 90,
          stagger: staggerDelay,
          duration: duration / 2,
          ease: 'back.out(1.7)'
        });
        break;
      }

      case 'gradient':
        // Animate background position for gradient text
        gsap.set(element, {
          backgroundImage: 'linear-gradient(90deg, #4169e1, #8a2be2, #4169e1)',
          backgroundSize: '200% 100%',
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          color: 'transparent',
          backgroundPosition: '0% 0%'
        });

        tl.to(element, {
          backgroundPosition: '100% 0%',
          duration: duration * 4,
          ease: 'none',
          repeat: -1,
          yoyo: true
        });
        break;

      case 'glitch': {
        // First make a copy of the original text
        const originalGlitchText = element.textContent;
        const glitchChars = "!<>-_\\/[]{}—=+*^?#@%$&~".split('');

        let iteration = 0;

        // Create the glitch animation
        tl.set(element, { opacity: 1 })
          .call(() => {
            glitchIntervalRef.current = setInterval(() => {
              element.textContent = originalGlitchText
                .split('')
                .map((char, index) => {
                  if (index < iteration) {
                    return originalGlitchText[index];
                  }
                  return glitchChars[Math.floor(Math.random() * glitchChars.length)];
                })
                .join('');

              if (iteration >= originalGlitchText.length) {
                clearInterval(glitchIntervalRef.current);
                element.textContent = originalGlitchText;
              }
              iteration += 1 / 3;
            }, 30);
          });
        break;
      }

      case 'split-words': {
        // Held in a ref so cleanup can revert the split. Without that, a
        // re-run splits an element that is already split — the new words nest
        // inside the old ones, the outer set keeps the opacity: 0 written
        // below and is never animated, and the line renders blank forever.
        //
        // aria: "none" because SplitText's default is to put an aria-label on
        // the element and hide the words from assistive technology, and these
        // are plain divs: a label on an element with no role is not allowed,
        // and what a screen reader does with one varies. The words are
        // ordinary text, so they can simply be read.
        splitRef.current = new SplitText(element, { type: "words", aria: "none" });
        const words = splitRef.current.words;

        // Set initial state
        gsap.set(words, { opacity: 0, y: 20 });

        // Animate each word
        tl.to(words, {
          opacity: 1,
          y: 0,
          stagger: staggerDelay * 3,
          duration: duration,
          ease: "power2.out"
        });
        // The split exists for the entrance. Once it has played, the line goes
        // back to being one run of text rather than a box per word.
        tl.call(() => {
          splitRef.current?.revert();
          splitRef.current = null;
        });
        break;
      }

      default:
        tl.from(element, {
          opacity: 0,
          y: 20,
          duration,
          ease: 'power2.out'
        });
    }

    return () => {
      tl.kill();
      // Put the markup back the way it was, and clear anything the timeline
      // left half-applied — a killed timeline leaves its targets wherever they
      // happened to be, which for a delayed animation is opacity: 0.
      if (splitRef.current) {
        splitRef.current.revert();
        splitRef.current = null;
      }
      gsap.set(element, { clearProps: 'opacity,transform' });
      if (glitchIntervalRef.current) {
        clearInterval(glitchIntervalRef.current);
        glitchIntervalRef.current = null;
      }
    };
    // onComplete is deliberately not a dependency. It defaults to an inline
    // arrow, so it has a new identity on every render of the parent — including
    // it re-ran this whole effect mid-animation, which is what broke the split
    // above. The ref keeps the latest callback without retriggering.
  }, [text, delay, duration, type, staggerDelay, reduce, fontsReady]);

  return (
    <Tag ref={textRef} {...rest} className={`bg-transparent ${className}`}>
      {text}
    </Tag>
  );
};

AnimatedText.propTypes = {
  text: PropTypes.string.isRequired,
  delay: PropTypes.number,
  duration: PropTypes.number,
  type: PropTypes.string,
  className: PropTypes.string,
  staggerDelay: PropTypes.number,
  onComplete: PropTypes.func,
  as: PropTypes.elementType,
};

const TextEffect = () => {
  return (
    <div className="text-effect-container relative z-30 bg-transparent">
      {/* <div className="mb-4 overflow-hidden bg-transparent px-2 sm:px-4"> */}
      <div className="mb-4 overflow-hidden px-2 sm:px-4 pb-4">
        {/* The page's h1 — Home previously had no level-1 heading, so its
            document outline started at h2. */}
        <AnimatedText
          as="h1"
          text="I'm Yuvraj Singh Nain"
          type="character"
          // The sky keeps its moon out from behind the hero's type, and this
          // is how it finds the type. See frameHero in AnimatedBackground.
          data-sky-clear="text"
          // `tracking-wide` and `leading-[1.3]` were both wrong for the largest
          // type on the site — wide tracking and loose leading are corrections
          // for small text, and applying them at 60px is what makes display
          // type read as untreated. The size scale now carries its own optical
          // tracking and line height, so this just gets out of the way.
          // 36px at the smallest width, not 24. The h1 is the one line the
          // page exists to say, and at 24px on a phone it was smaller than
          // several section headings further down — and than the subtitle's
          // own line-height would suggest. Three steps, not six: nothing
          // between 640 and 768 or above 1024 needed its own size.
          className="text-4xl sm:text-5xl md:text-6xl font-bold text-white"
          delay={0.2}
          staggerDelay={0.03}
        />
      </div>

      <div className="overflow-hidden bg-transparent px-2 sm:px-4">
        <AnimatedText
          text="Frontend Engineer at Razorpay"
          type="split-words"
          data-sky-clear="text"
          className="text-base sm:text-lg md:text-xl lg:text-2xl text-blue-300 mb-4 leading-relaxed"
          delay={0.8}
          duration={0.5}
          staggerDelay={0.03}
        />
      </div>

      {/* In the document from the first render. It used to be mounted by a
          half-second timer, which did nothing for the animation — the delay
          below already holds it back — and cost a layout shift: the hero is
          centred, so a line arriving late pushed the headline up and the
          buttons down by half its height while they were fading in. It also
          meant nothing could know where the hero's type would end up until it
          had moved, and the sky behind it now needs to (see frameHero in
          AnimatedBackground).

          The three lines overlap rather than queue. Each used to wait for the
          one before it to finish, which put the last word of this sentence on
          screen 5.4 seconds after the fonts arrived — and this sentence is the
          one that says what the job is. It lands at about 2.5 now: the name is
          down inside a second, and the other two are already on their way. */}
      <div className="mt-6 overflow-hidden bg-transparent px-2 sm:px-4">
        {/* The dashboards were only ever half of it. The same line, carried
            one clause further, is the whole job: the reporting UI and the
            Airflow and Spark work that fills it. Said here rather than in
            the subtitle above, which stays the literal job title. */}
        <AnimatedText
          text="I build the screens businesses use to understand their money — and the pipelines behind them."
          type="split-words"
          data-sky-clear="text"
          className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-300 leading-relaxed"
          delay={1.2}
          duration={0.6}
          staggerDelay={0.015}
        />
      </div>

      {/* Twenty blue dots used to drift here on an infinite float loop. With
          the starfield canvas already running behind the hero, they were a
          second particle system layered on the first — noise competing with
          noise, and nothing to do with the message. */}

    </div>
  );
};

export default TextEffect; 