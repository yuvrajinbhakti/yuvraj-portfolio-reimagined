import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import EditorPane from './EditorPane';
import GlassCard from './GlassCard';
import PairWire from './PairWire';
import usePairDemo from '../hooks/usePairDemo';
import { arrives, secondsUntil } from '../utils/heroClock';

// The panel comes in with the words beside it. It starts moving once they
// have landed: two things asking to be read at once is neither being read.
const ARRIVES = 350;
const STARTS = 2600;

const statusOf = ({ cut, settled, you, them }) => {
  if (cut) return you.text === them.text ? 'Wire cut. Now type in both.' : 'Wire cut: two different texts';
  return settled ? 'Same text on both sides' : 'Edits on the way';
};

/*
 * The first thing on the page that is work rather than words about it: two
 * people editing one line, through the library in the ot-core case study.
 *
 * It was nine screens down, behind a button, as a proof in numbers
 * (ConvergenceProof, which is still where the claim is tested). This is the
 * same claim as something to look at: two boxes, edits crossing between them,
 * and both ending on the same text.
 *
 * Cutting the wire is the part that matters. One visitor has one keyboard and
 * cannot type in two places at once; with the wire cut they can write two
 * different things and watch them become one.
 */
const LiveMerge = ({ elapsed = 0 }) => {
  const { stage, session, view, ready, playing, play, takeOver, toggleWire } = usePairDemo(secondsUntil(STARTS, elapsed));

  const pane = (who, name, describes) => (
    <EditorPane
      who={who}
      name={name}
      describes={describes}
      side={view[who]}
      locked={!ready}
      showOwnCaret={playing}
      onTouch={takeOver}
      onWrite={(text, anchor, head) => session.current.write(who, text, anchor, head)}
      onSelect={(anchor, head) => session.current?.select(who, anchor, head)}
      onHold={() => session.current?.hold(who)}
      onRelease={() => session.current?.release(who)}
    />
  );

  return (
    <section ref={stage} aria-label="Live demo of ot-core" className="hero-in pair" style={arrives(ARRIVES, 700)}>
      <GlassCard tiltEffect={false} className="lit-panel p-4 sm:p-5">
        <h2 className="text-lg font-semibold text-white">Two people, one document</h2>
        <p className="mt-0.5 text-sm text-white/70 text-pretty">
          My npm library, ot-core, merging their edits as they land. Type in either side.
        </p>

        <div className="pair-grid mt-4">
          {pane('you', 'You', 'your copy of the line')}
          <PairWire packets={view.packets} cut={view.cut} />
          {pane('them', 'Them', 'their copy of the line')}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          {/* Read out once it is the reader's own doing, not while the script
              is running through it. */}
          <p
            aria-live={playing ? 'off' : 'polite'}
            data-state={view.cut ? 'cut' : view.settled ? 'same' : 'moving'}
            className="pair-status flex items-center gap-2 text-sm font-medium"
          >
            <span className="pair-status__light" aria-hidden="true" />
            {statusOf(view)}
          </p>
          <div className="flex gap-2">
            <button type="button" disabled={!ready} onClick={toggleWire} className="pair-button min-w-[7.5rem]">
              {view.cut ? 'Reconnect' : 'Cut the wire'}
            </button>
            <button type="button" disabled={!ready} onClick={playing ? takeOver : play} className="pair-button min-w-[4.75rem]">
              {playing ? 'Stop' : 'Replay'}
            </button>
          </div>
        </div>

        <p className="mt-4 border-t border-white/10 pt-3 text-xs text-white/65">
          The half-second delay is simulated. The merging is not.{' '}
          <Link
            to="/work/ot-core"
            className="text-white/85 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white hover:decoration-blue-400"
          >
            How it works
          </Link>
        </p>
      </GlassCard>
    </section>
  );
};

LiveMerge.propTypes = {
  // Milliseconds the prerendered hero was on screen before this one.
  elapsed: PropTypes.number,
};

export default LiveMerge;
