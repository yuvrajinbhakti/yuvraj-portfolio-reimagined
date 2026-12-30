const FIELDS = 'input, textarea, select, [role="textbox"]';

/**
 * Whether a key event came from somewhere the reader is typing.
 *
 * Every single-key shortcut on the site asks this first, or it eats the
 * character out of the contact form and the playground's editor. Ancestors
 * count: an editor's caret is often a node inside the thing that is editable.
 */
export const isTypingTarget = (element) =>
  Boolean(element?.isContentEditable || element?.closest?.(FIELDS));
