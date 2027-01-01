import { useId, useLayoutEffect, useRef } from 'react';
import PropTypes from 'prop-types';

/*
 * One person's copy of the line: a textarea that shows who wrote what.
 *
 * A textarea's text is all one colour, so there are two layers of the same
 * type. Underneath, the words in their authors' colours with the carets
 * standing among them; on top, a real textarea whose own text is clear. It is
 * the one that is focused, selected and read out. The two are set alike in
 * .pair-text, down to the kerning, so that every letter is over its twin.
 *
 * The textarea is not a controlled one. React would put the caret at the end
 * each time the other person's edit arrived, which in an editor two people
 * share is most of the time. Where the caret belongs is ot-core's answer, in
 * `side.selection`.
 */
const EditorPane = ({ who, name, describes, side, locked, showOwnCaret, onTouch, onWrite, onSelect, onHold, onRelease }) => {
  const id = useId();
  const field = useRef(null);

  useLayoutEffect(() => {
    const box = field.current;
    if (box.value === side.text) return;
    box.value = side.text;
    if (side.selection && document.activeElement === box) {
      const { anchor, head } = side.selection;
      box.setSelectionRange(Math.min(anchor, head), Math.max(anchor, head), anchor > head ? 'backward' : 'forward');
    }
  }, [side]);

  // Which end of a selection moves is only told by its direction.
  const report = (box, tell) => {
    const backward = box.selectionDirection === 'backward';
    tell(backward ? box.selectionEnd : box.selectionStart, backward ? box.selectionStart : box.selectionEnd);
  };

  return (
    <div data-author={who} className="pair-pane">
      <label htmlFor={id} className="flex items-center gap-2 px-3.5 pt-3 text-sm font-semibold text-white">
        <span className="pair-ink h-2 w-2 rounded-full bg-current" aria-hidden="true" />
        {name}
        <span className="sr-only">: {describes}</span>
      </label>
      <div className="pair-page">
        <div className="pair-text" aria-hidden="true">
          {side.pieces.map((piece, index) =>
            piece.caret ? (
              (piece.caret !== who || showOwnCaret) && (
                // Keyed by where it stands, so that moving it raises its flag again.
                <span
                  key={`${piece.caret} after ${side.pieces[index - 1]?.text}`}
                  data-author={piece.caret}
                  data-flag={piece.caret === who ? undefined : piece.caret === 'you' ? 'You' : 'Them'}
                  className="pair-caret pair-ink"
                />
              )
            ) : (
              <span key={index} data-author={piece.author ?? undefined} className={piece.author ? 'pair-ink' : undefined}>
                {piece.text}
              </span>
            ),
          )}
          {/* A last line that is empty has no height unless something is on it. */}
          {'\u200b'}
        </div>
        <textarea
          ref={field}
          id={id}
          defaultValue={side.text}
          readOnly={locked}
          spellCheck={false}
          autoComplete="off"
          maxLength={400}
          className="pair-text pair-text--input"
          onPointerDown={onTouch}
          onFocus={onTouch}
          onChange={({ target }) => report(target, (anchor, head) => onWrite(target.value, anchor, head))}
          onSelect={({ target }) => report(target, onSelect)}
          onCompositionStart={onHold}
          onCompositionEnd={onRelease}
        />
      </div>
    </div>
  );
};

EditorPane.propTypes = {
  who: PropTypes.oneOf(['you', 'them']).isRequired,
  name: PropTypes.string.isRequired,
  // What the box holds, for a screen reader: the rest of its label.
  describes: PropTypes.string.isRequired,
  side: PropTypes.shape({
    text: PropTypes.string.isRequired,
    pieces: PropTypes.array.isRequired,
    selection: PropTypes.shape({ anchor: PropTypes.number, head: PropTypes.number }),
  }).isRequired,
  locked: PropTypes.bool,
  // While a script is typing there is no focus, and so no caret of the browser's.
  showOwnCaret: PropTypes.bool,
  onTouch: PropTypes.func.isRequired,
  onWrite: PropTypes.func.isRequired,
  onSelect: PropTypes.func.isRequired,
  onHold: PropTypes.func.isRequired,
  onRelease: PropTypes.func.isRequired,
};

export default EditorPane;
