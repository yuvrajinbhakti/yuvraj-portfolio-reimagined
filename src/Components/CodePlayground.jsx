import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
// Examples live in their own module — a 1,500-line object of template
// literals is content, not component logic.
import { EXAMPLES, BLANK_PROJECT } from '../constants/playgroundExamples';
import useMediaQuery from '../hooks/useMediaQuery';

// The one example that opens by default. Named rather than repeated, because
// it is referenced twice below and the second reference is easy to miss.
const DEFAULT_EXAMPLE = 'operational-transform';

// The two things a phone can show, one at a time. See `view` below.
const PANES = [
  { value: 'preview', label: 'Preview' },
  { value: 'code', label: 'Code' },
];

const CodePlayground = () => {
  const [activeTab, setActiveTab] = useState('html');
  // Opens on the Operational Transform demo rather than a Hello World. It is
  // the most interesting thing in here and there is no reason to make anyone
  // click to find it.
  const [code, setCode] = useState(EXAMPLES[DEFAULT_EXAMPLE].code);

  // ?example=<key> loads that example instead, which is how the command palette
  // opens one directly. Only ever on a change of the parameter itself, so an
  // unrelated re-render cannot throw away edits someone has made — and picking
  // the same example twice is deliberately a no-op rather than a silent reset.
  const [searchParams] = useSearchParams();
  const requestedExample = searchParams.get('example');
  useEffect(() => {
    if (!requestedExample) return;
    const example = EXAMPLES[requestedExample];
    if (example) setCode(example.code);
  }, [requestedExample]);

  const [isRunning, setIsRunning] = useState(false);
  const [theme, setTheme] = useState('dark');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [layout, setLayout] = useState('horizontal');
  /*
   * A phone gets one pane at a time, and the result first.
   *
   * Side by side on a 390px screen is a 150px editor beside a 150px preview:
   * neither the code nor the thing it builds could be read, and the three
   * layout buttons only offered other ways to divide the same width. The
   * point of this card is that the demo runs, so that is what opens; the code
   * is one tap away for whoever wants it.
   */
  const isNarrow = useMediaQuery('(max-width: 767px)');
  const [pane, setPane] = useState('preview');
  const view = isNarrow ? (pane === 'preview' ? 'output-only' : 'editor-only') : layout;
  const [editorWidth, setEditorWidth] = useState(50);
  const [playgroundHeight, setPlaygroundHeight] = useState(500);
  const iframeRef = useRef(null);
  const lastDocument = useRef('');
  const resizerRef = useRef(null);
  const isResizing = useRef(false);

  // Professional example configuration

  // `divider` is the line drawn inside the frame: where the two panes meet.
  // The third had an empty string for an icon and rendered as a blank button.
  const LAYOUT_OPTIONS = [
    { value: 'horizontal', divider: 'M12 5v14', label: 'Side by Side' },
    { value: 'vertical', divider: 'M4 12h16', label: 'Top & Bottom' },
    { value: 'output-only', divider: null, label: 'Preview Only' }
  ];

  const TABS = [
    { id: 'html', name: 'HTML', icon: '', color: 'text-orange-400' },
    { id: 'css', name: 'CSS', icon: '', color: 'text-blue-400' },
    { id: 'js', name: 'JavaScript', icon: '', color: 'text-yellow-400' }
  ];

  // Professional event handlers
  const handleExampleLoad = useCallback((exampleKey) => {
    const example = EXAMPLES[exampleKey];
    if (example) {
      setCode(example.code);
    }
  }, []);

  const handleFreshStart = useCallback(() => {
    setCode(BLANK_PROJECT);
  }, []);

  // Resizer functionality
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isResizing.current) return;
      
      const container = resizerRef.current?.parentElement;
      if (!container) return;
      
      const containerRect = container.getBoundingClientRect();
      const newWidth = ((e.clientX - containerRect.left) / containerRect.width) * 100;
      
      if (newWidth >= 20 && newWidth <= 80) {
        setEditorWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      isResizing.current = false;
      document.body.style.cursor = 'default';
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  // Run code in iframe
  const runCode = useCallback(() => {
    setIsRunning(true);
    
    const htmlCode = code.html;
    const cssCode = `<style>${code.css}</style>`;
    const jsCode = `<script>${code.js}</script>`;
    
    const fullCode = `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Code Playground Output</title>
          ${cssCode}
        </head>
        <body>
          ${htmlCode}
          ${jsCode}
        </body>
      </html>
    `;
    
    lastDocument.current = fullCode;
    if (iframeRef.current) iframeRef.current.srcdoc = fullCode;
    
    setTimeout(() => setIsRunning(false), 1000);
  }, [code]);

  // Auto-run on code change
  useEffect(() => {
    const timer = setTimeout(runCode, 500);
    return () => clearTimeout(timer);
  }, [code, runCode]);

  // Handle fullscreen
  const toggleFullscreen = useCallback(() => setIsFullscreen((on) => !on), []);

  // One shortcut, and only for keys pressed inside the playground. Anything
  // on Ctrl/Cmd with a letter is the browser's or the editor's own (paste,
  // find, print), and a listener on the document would take those from the
  // whole page. The layouts and fullscreen have buttons; running is the one
  // thing done often enough, mid-typing, to want a key.
  const handleKeys = (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      runCode();
    }
  };

  // The page behind the fullscreen layer is covered but still in the Tab
  // order, so Tab off either end comes back round.
  const keepTabInside = (event) => {
    if (event.key !== 'Tab') return;
    const stops = [...event.currentTarget.querySelectorAll('button, textarea, input, select, a[href]')].filter(
      (stop) => !stop.disabled && stop.getClientRects().length > 0,
    );
    const edge = event.shiftKey ? stops[0] : stops[stops.length - 1];
    if (document.activeElement !== edge) return;
    event.preventDefault();
    (event.shiftKey ? stops[stops.length - 1] : stops[0])?.focus();
  };

  // Fullscreen is a layer over the page (see the portal below), so it is left
  // the way one is: Escape, from wherever the focus happens to be, and the
  // page underneath held still meanwhile.
  const fullscreenToggle = useRef(null);
  const wasFullscreen = useRef(false);
  useEffect(() => {
    // The portal mounts a new copy of everything: the button that was just
    // pressed, which would leave the focus on the body, and the preview
    // frame, which would come back blank until the next edit.
    if (wasFullscreen.current !== isFullscreen) {
      fullscreenToggle.current?.focus();
      if (iframeRef.current) iframeRef.current.srcdoc = lastDocument.current;
    }
    wasFullscreen.current = isFullscreen;
    if (!isFullscreen) return undefined;

    // Not an Escape that something above has already answered: the command
    // palette opens over this, and one key should close one layer.
    const onEscape = (event) => {
      if (event.key === 'Escape' && !event.defaultPrevented) toggleFullscreen();
    };
    const { body } = document;
    const previousOverflow = body.style.overflow;
    body.style.overflow = 'hidden';
    document.addEventListener('keydown', onEscape);
    return () => {
      body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onEscape);
    };
  }, [isFullscreen, toggleFullscreen]);

  const frame = (
    <>
      <style>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #60a5fa;
          cursor: pointer;
          border: 2px solid rgba(2, 6, 23, 0.9);
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        
        .slider::-webkit-slider-thumb:hover {
          background: #93c5fd;
          transform: scale(1.1);
        }
        
        .slider::-moz-range-thumb {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #60a5fa;
          cursor: pointer;
          border: 2px solid rgba(2, 6, 23, 0.9);
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }

        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onKeyDown={handleKeys}
        className="flex flex-col bg-[#0b1020] rounded-xl border border-white/10 shadow-2xl overflow-hidden"
        // The slider that sets the height is hidden on a phone, so there it is
        // a share of the screen instead of a number nobody can change.
        style={{
          height: isFullscreen
            ? '100%'
            : isNarrow
              ? 'min(640px, 78vh)'
              : `${playgroundHeight}px`,
        }}
      >
        {/* Professional Header */}
        <div className="shrink-0 bg-[#0b1020] border-b border-white/10">
          {/* Compact Top Bar */}
          {/* flex-wrap, and the height slider only from sm up. On a 375px phone
              the run button, three layout toggles, theme, fullscreen and the
              slider came to 450px on one unwrapping line, so the last controls
              sat past the right edge where nothing could reach them. */}
          <div className="px-3 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-y-2">
            {/* <div className="flex items-center gap-3"> */}
              {/* <div className="flex items-center gap-2"> */}
                {/* <div>
                  <h1 className="text-white font-semibold text-base">Code Playground</h1>
                  <p className="text-white/50 text-xs">Live coding environment</p>
                </div> */}
              {/* </div> */}
            {/* </div> */}
            
            <div className="flex flex-wrap items-center gap-2">
              {/* Compact Run Button */}
              <button
                onClick={runCode}
                disabled={isRunning}
                className="bg-blue-600 hover:bg-blue-500 disabled:bg-white/10 text-white px-3 py-1.5 min-h-[44px] min-w-[44px] md:min-h-0 md:min-w-[70px] rounded-md text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2 shadow-lg"
                title="Run Code (Ctrl+Enter)"
              >
                {isRunning ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-3 h-3 border-2 border-white border-t-transparent rounded-full"
                  />
                ) : (
                  <span className="text-sm">▶</span>
                )}
                {/* The word is for a pointer; a thumb gets the triangle and
                    the room it frees for the pane switch beside it. */}
                <span className="text-sm max-md:sr-only">{isRunning ? 'Running' : 'Run'}</span>
              </button>

              {/* Compact Layout Controls */}
              {isNarrow ? (
                <div className="flex items-center gap-1 bg-white/5 rounded-md p-0.5" role="group" aria-label="Pane">
                  {PANES.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setPane(option.value)}
                      aria-pressed={pane === option.value}
                      className={`min-h-[44px] px-3 text-sm font-medium rounded transition-all duration-200 ${
                        pane === option.value
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'text-white/60 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-1 bg-white/5 rounded-md p-0.5">
                  {LAYOUT_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setLayout(option.value)}
                      className={`min-w-[36px] min-h-[36px] inline-flex items-center justify-center p-1.5 text-xs rounded transition-all duration-200 ${
                        layout === option.value
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'text-white/50 hover:text-white hover:bg-white/10'
                      }`}
                      title={option.label}
                      aria-label={option.label}
                      aria-pressed={layout === option.value}
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                        <rect x="4" y="5" width="16" height="14" rx="2" />
                        {option.divider && <path d={option.divider} />}
                      </svg>
                    </button>
                  ))}
                </div>
              )}

              {/* Compact Settings */}
              <div className="flex items-center gap-1">
                {/* The theme is the editor's, so it is offered where the
                    editor is: not on a phone that is showing the preview. */}
                {!(isNarrow && view === 'output-only') && (
                  <button
                    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                    className="min-w-[44px] min-h-[44px] md:min-w-[36px] md:min-h-[36px] inline-flex items-center justify-center p-1.5 text-white/50 hover:text-white hover:bg-white/10 rounded-md transition-all duration-200"
                    title="Toggle editor theme"
                    aria-label={theme === 'dark' ? 'Switch editor to light theme' : 'Switch editor to dark theme'}
                  >
                    {theme === 'dark' ? (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                        <circle cx="12" cy="12" r="4" />
                        <path strokeLinecap="round" d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" />
                      </svg>
                    )}
                  </button>
                )}

                <button
                  ref={fullscreenToggle}
                  onClick={toggleFullscreen}
                  className="min-w-[44px] min-h-[44px] md:min-w-[36px] md:min-h-[36px] inline-flex items-center justify-center p-1.5 text-white/50 hover:text-white hover:bg-white/10 rounded-md transition-all duration-200"
                  title={isFullscreen ? 'Exit fullscreen (Esc)' : 'Fullscreen'}
                  aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                >
                  {isFullscreen ? '⤓' : '⤢'}
                </button>
              </div>

              {/* Compact Height Control */}
              {!isFullscreen && (
                <div className="hidden sm:flex items-center gap-2 ml-2">
                  <span className="text-white/50 text-xs">H:</span>
                  <input
                    type="range"
                    aria-label="Playground height"
                    min="400"
                    max="800"
                    value={playgroundHeight}
                    onChange={(e) => setPlaygroundHeight(parseInt(e.target.value))}
                    className="w-16 h-6 py-2.5 bg-clip-content bg-white/10 rounded-lg appearance-none cursor-pointer slider"
                  />
                  <span className="text-white/50 text-xs font-mono w-8">{Math.round(playgroundHeight/100)*100}</span>
                </div>
              )}
            </div>
          </div>

          {/* Compact Scrollable Examples Bar */}
          <div className="px-4 sm:px-6 py-1.5 bg-white/[0.03] border-t border-white/10">
            <div className="flex items-center gap-3">
              <span className="text-white/60 text-sm font-medium shrink-0">Try it:</span>   
              
              {/* Horizontally Scrollable Examples */}
              <div className="flex-1 overflow-x-auto scrollbar-hide">
                <div className="flex items-center gap-2 pb-0.5">
                  {Object.entries(EXAMPLES).map(([key, example]) => (
                    <button
                      key={key}
                      onClick={() => handleExampleLoad(key)}
                      className="group flex items-center gap-2 min-h-[44px] md:min-h-[36px] px-3 py-1 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white rounded-md transition-all duration-200 text-sm whitespace-nowrap shrink-0"
                      title={example.description}
                    >
                      {/* The emoji that used to sit here was removed a while
                          back but left an `icon: ''` field and an empty span
                          behind it. Both are gone now the metadata lives in
                          playgroundCatalog.js. */}
                      <span className="font-medium">{example.name}</span>
                    </button>
                  ))}
                  
                  <div className="w-px h-3 bg-white/20 mx-1 shrink-0"></div>
                  
                  <button
                    onClick={handleFreshStart}
                    className="flex items-center gap-2 min-h-[44px] md:min-h-[36px] px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-md transition-all duration-200 text-sm font-medium whitespace-nowrap shrink-0"
                    title="Start with clean template"
                  >
                    <span>New Project</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        {/* flex-1, not a height worked out from the bars around it. That
            was `calc(100% - 4rem)` against a header that is 97px on a laptop
            and taller once its buttons are thumb-sized, so the footer and the
            bottom of the preview were pushed out through the frame's
            overflow. */}
        <div
          className={`flex flex-1 min-h-0 ${
            view === 'vertical' ? 'flex-col' : 'flex-row'
          }`}
        >
          {/* Code Editor */}
          {view !== 'output-only' && (
            <div 
              className={`flex flex-col ${view === 'vertical' ? 'w-full' : ''} bg-white/[0.03]`}
              style={{ 
                width: view === 'horizontal' ? `${editorWidth}%` : '100%',
                height: view === 'vertical' ? '50%' : '100%'
              }}
            >
              {/* Enhanced Tabs */}
              <div className="flex bg-white/5 border-b border-white/10 overflow-x-auto">
                {TABS.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    aria-pressed={activeTab === tab.id}
                    className={`px-4 py-2.5 min-h-[44px] text-sm font-medium transition-all duration-200 flex items-center gap-2 border-b-2 whitespace-nowrap shrink-0 ${
                      activeTab === tab.id
                        ? `bg-white/10 text-white border-blue-500 ${tab.color}`
                        : 'text-white/50 hover:text-white hover:bg-white/5 border-transparent'
                    }`}
                  >
                    <span>{tab.icon}</span>
                    <span>{tab.name}</span>
                    {activeTab === tab.id && (
                      <motion.div
                        layoutId="activeTab"
                        className="w-2 h-2 bg-blue-500 rounded-full"
                      />
                    )}
                  </button>
                ))}
              </div>

              {/* Enhanced Code Input */}
              <div className="flex-1 relative">
                <textarea
                  value={code[activeTab]}
                  onChange={(e) => setCode(prev => ({ ...prev, [activeTab]: e.target.value }))}
                  className={`w-full h-full p-4 pl-16 font-mono text-sm resize-none outline-none leading-relaxed ${
                    theme === 'dark' 
                      ? 'bg-[#0b1020] text-white/90' 
                      : 'bg-white text-gray-800'
                  }`}
                  aria-label={`${activeTab.toUpperCase()} source`}
                  placeholder={`Enter your ${activeTab.toUpperCase()} code here...\n\nTip: Use Ctrl+Enter to run your code`}
                  spellCheck="false"
                />
                
                {/* Professional Line Numbers */}
                <div className="absolute top-0 left-0 w-14 h-full bg-white/5 border-r border-white/10 flex flex-col text-xs text-white/50 pt-4 overflow-hidden select-none">
                  {code[activeTab].split('\n').map((_, index) => (
                    <div key={index} className="h-5 flex items-center justify-end pr-3 leading-relaxed font-mono">
                      {index + 1}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Professional Resizer */}
          {view === 'horizontal' && (
            <div
              ref={resizerRef}
              className="cursor-col-resize hover:bg-blue-500/20 transition-all duration-200 flex items-center justify-center group relative"
              style={{ width: '6px' }}
              onMouseDown={() => {
                isResizing.current = true;
                document.body.style.cursor = 'col-resize';
              }}
            >
              <div className="w-1 h-20 bg-white/20 group-hover:bg-blue-500 transition-all duration-200 rounded-full"></div>
              <div className="absolute inset-0 -mx-2"></div>
            </div>
          )}

          {/* Enhanced Output */}
          {/* Hidden rather than unmounted when the phone is showing code.
              The frame is written through a ref, so a frame that is not in
              the document misses the run and comes back blank. */}
          <div 
            className={`${view === 'editor-only' ? 'hidden' : 'flex'} flex-col border-l border-white/10 ${view === 'output-only' ? 'w-full' : ''} bg-[#0b1020]`}
            style={{ 
              width: view === 'horizontal' ? `${100 - editorWidth}%` : '100%',
              height: view === 'vertical' ? '50%' : '100%'
            }}
          >
            <div className="shrink-0 bg-white/5 px-4 py-3 text-white text-sm font-medium flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-2">
                <span>Live Preview</span>
                {isRunning && (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full"
                  />
                )}
              </div>
              
              {view === 'output-only' && !isNarrow && (
                <button
                  onClick={() => setLayout('horizontal')}
                  className="text-sm text-white/70 hover:text-white bg-white/10 hover:bg-white/15 px-3 py-1 rounded transition-all duration-200"
                >
                  Show Editor
                </button>
              )}
            </div>
            
            {/* allow-scripts only. Paired with allow-same-origin — which this
                carried until now — the frame runs with this page's origin, and
                script inside it can reach out and strip the sandbox attribute
                off its own iframe element, which leaves no sandbox at all. The
                browser warns about exactly this combination on every run.

                Nothing here needed it: the parent only ever writes srcdoc and
                never reads back through contentWindow, and none of the examples
                touch storage, cookies or the network. So the frame gets an
                opaque origin and the isolation is real. */}
            <iframe
              ref={iframeRef}
              className="w-full flex-1 min-h-0 bg-white"
              title="Code Playground Output"
              sandbox="allow-scripts"
            />
          </div>
        </div>

        {/* Professional Footer */}
        <div className="shrink-0 bg-[#0b1020] px-4 sm:px-6 py-2 text-xs text-white/50 flex items-center justify-between border-t border-white/10">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
              <span>Ready</span>
            </div>
            <span>Auto-runs on change</span>
          </div>
          {/* Keyboard hints only where there is a keyboard with a Ctrl key on
              it. On a phone they overflowed the footer and described keys the
              visitor does not have. */}
          <div className="hidden sm:flex items-center gap-4">
            <div className="flex items-center gap-2 text-white/60">
              <kbd className="px-1.5 py-0.5 bg-white/5 rounded text-xs">Ctrl+Enter</kbd>
              <span>Run</span>
            </div>
            {isFullscreen && (
              <div className="flex items-center gap-2 text-white/60">
                <kbd className="px-1.5 py-0.5 bg-white/5 rounded text-xs">Esc</kbd>
                <span>Exit fullscreen</span>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </>
  );

  // On the body, over everything. Left where it was, `position: fixed` put it
  // under the navbar, whose layer it could not get above from inside the
  // page: the button that leaves fullscreen was behind the header, and nothing
  // could press it.
  return isFullscreen
    ? createPortal(
        <div role="dialog" aria-modal="true" aria-label="Playground, fullscreen" onKeyDown={keepTabInside} className="fixed inset-0 z-[90] bg-slate-950/95 p-3 text-white sm:p-4">
          {frame}
        </div>,
        document.body,
      )
    : frame;
};

export default CodePlayground; 