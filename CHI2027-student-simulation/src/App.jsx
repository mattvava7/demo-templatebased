import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  archetypes,
  questions,
  defaultBoundary,
  getInitialBoundaries,
  getQuestionReviewLabel,
  getTrajectory,
  getArchetypesFor,
  getBand,
  getSharedChartTrajectory,
  getMessyChartBand,
  getMessyChartJitter,
  getMessyChartTrajectory,
  getSimulations,
  getMembers,
} from './data.js';

const VIEWS = { LEFT: 'left', MIDDLE: 'middle', RIGHT: 'right' };

// ---- random trajectory helpers (used globally) ----

function generateRandomTrajectory(numAttempts, maxTests) {
  const traj = [];
  let passed = Math.floor(Math.random() * Math.ceil(maxTests * 0.3));
  for (let i = 1; i <= numAttempts; i++) {
    traj.push({ attempt: i, passed });
    if (i < numAttempts) {
      const remaining = maxTests - passed;
      const maxInc = Math.max(1, Math.ceil(remaining / (numAttempts - i + 0.5)));
      passed = Math.min(maxTests, passed + Math.floor(Math.random() * (maxInc + 1)));
    }
  }
  return traj;
}

function generateAllSims(cardsByQuestion) {
  const sims = {};
  for (const [qid, cards] of Object.entries(cardsByQuestion)) {
    const q = questions.find((x) => x.id === qid);
    if (!q) continue;
    const active = cards.filter((c) => c.active);
    if (!active.length) continue;
    sims[qid] = {};
    for (const card of active) {
      const numAttempts = 3 + Math.floor(Math.random() * 5);
      sims[qid][card.id] = generateRandomTrajectory(numAttempts, q.testCases);
    }
  }
  return sims;
}

export default function App() {
  const [view, setView] = useState(VIEWS.MIDDLE);
  const [selectedArchetype, setSelectedArchetype] = useState(null);
  const [activeQuestion, setActiveQuestion] = useState('q1');

  // Lifted from RightView so MiddleView can read archetype cards for each question
  const [cardsByQuestion, setCardsByQuestion] = useState({});
  // Simulated trajectories keyed by qid → archetypeId → [{attempt, passed}]
  const [simsByQuestion, setSimsByQuestion] = useState({});
  const [isSimulating, setIsSimulating] = useState(false);

  const goRight = () => setView(VIEWS.RIGHT);

  const goMiddle = () => setView(VIEWS.MIDDLE);

  const goMiddleWithSim = (latestCards) => {
    setView(VIEWS.MIDDLE);
    setIsSimulating(true);
    setTimeout(() => {
      setSimsByQuestion(generateAllSims(latestCards));
      setIsSimulating(false);
    }, 2000);
  };

  const goLeftWithArchetype = (id) => {
    setSelectedArchetype(id);
    setView(VIEWS.LEFT);
  };

  if (view === VIEWS.LEFT) {
    return (
      <div className="app canvas-app">
        <LeftView
          selectedArchetypeId={selectedArchetype}
          initialQuestion={activeQuestion}
          onBack={goMiddle}
        />
      </div>
    );
  }

  if (view === VIEWS.MIDDLE) {
    return (
      <div className="app canvas-app app-with-sidebar">
        <QuestionNavSidebar
          activeQuestion={activeQuestion}
          onSelectQuestion={(qid) => {
            setActiveQuestion(qid);
          }}
        />
        <MiddleView
          activeQuestion={activeQuestion}
          setActiveQuestion={setActiveQuestion}
          onLineClick={goLeftWithArchetype}
          onEditConfig={goRight}
          cardsByQuestion={cardsByQuestion}
          simsByQuestion={simsByQuestion}
          isSimulating={isSimulating}
        />
      </div>
    );
  }

  return (
    <div className="app canvas-app app-with-sidebar">
      <QuestionNavSidebar
        activeQuestion={activeQuestion}
        onSelectQuestion={setActiveQuestion}
      />
      <main className="stage cluster-stage">
        <div key={view} className="fade-in">
          {view === VIEWS.RIGHT && (
            <RightView
              activeQuestion={activeQuestion}
              onBack={goMiddleWithSim}
              cardsByQuestion={cardsByQuestion}
              setCardsByQuestion={setCardsByQuestion}
            />
          )}
        </div>
      </main>
    </div>
  );
}

/* ---------------- shared question navigation sidebar ---------------- */

function QuestionNavSidebar({ activeQuestion, onSelectQuestion }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [standardOpen, setStandardOpen] = useState(true);
  const [messyOpen, setMessyOpen] = useState(true);
  const activeItemRef = useRef(null);

  const standardQuestions = useMemo(
    () => questions.filter((q) => !q.messyTrajectories),
    []
  );
  const messyQuestions = useMemo(
    () => questions.filter((q) => q.messyTrajectories),
    []
  );

  useEffect(() => {
    if (sidebarOpen) {
      activeItemRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [activeQuestion, sidebarOpen]);

  const renderSection = (label, items, open, setOpen) => (
    <div className="question-nav-section">
      <button
        type="button"
        className="question-nav-section-toggle"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span>{label}</span>
        <span className="question-nav-section-count">{items.length}</span>
        <span className="question-nav-chevron">{open ? '▾' : '▸'}</span>
      </button>
      {open && (
        <ul className="question-nav-list">
          {items.map((q) => {
            const review = getQuestionReviewLabel(q.id);
            return (
            <li key={q.id}>
              <button
                ref={activeQuestion === q.id ? activeItemRef : null}
                type="button"
                className={`question-nav-item${activeQuestion === q.id ? ' active' : ''}${review ? ` has-review ${review.kind}` : ''}`}
                onClick={() => onSelectQuestion(q.id)}
              >
                <span className="question-nav-row">
                  <span className="question-nav-id">{q.id.toUpperCase()}</span>
                  <span className="question-nav-title">{q.title}</span>
                </span>
                {review && (
                  <span
                    className={`question-nav-review ${review.kind}`}
                    title={review.hint}
                  >
                    {review.text}
                  </span>
                )}
              </button>
            </li>
          );})}
        </ul>
      )}
    </div>
  );

  return (
    <aside className={`question-nav${sidebarOpen ? ' open' : ' collapsed'}`}>
      <button
        type="button"
        className="question-nav-rail-toggle"
        onClick={() => setSidebarOpen((v) => !v)}
        title={sidebarOpen ? 'Collapse question menu' : 'Expand question menu'}
        aria-label={sidebarOpen ? 'Collapse question menu' : 'Expand question menu'}
      >
        {sidebarOpen ? '‹' : '›'}
      </button>
      {sidebarOpen ? (
        <>
          <div className="question-nav-header">
            <h2>Questions</h2>
            <span className="question-nav-total">{questions.length}</span>
          </div>
          <div className="question-nav-scroll">
            {renderSection('Standard', standardQuestions, standardOpen, setStandardOpen)}
            {messyQuestions.length > 0 &&
              renderSection('Messy', messyQuestions, messyOpen, setMessyOpen)}
          </div>
        </>
      ) : (
        <div className="question-nav-collapsed-label">Q</div>
      )}
    </aside>
  );
}

/* ---------------- MIDDLE: archetype trajectories (canvas of question cards) ---------------- */

const CARD_W = 860;
const CARD_H = 540;
const CARD_GAP = 80;
// Cards are laid out in this many columns, wrapping to new rows below.
const GRID_COLS = 4;
// The view-all window always shows a 3x3 chunk of the grid.
const WINDOW_COLS = 3;
const WINDOW_ROWS = 3;
const ZOOM_MIN = 0.18;
const ZOOM_MAX = 2.2;
// Fraction of viewport the focused card should fill — higher = more zoom, neighbours
// pushed further off-screen.
const FOCUS_FILL = 0.7;

function MiddleView({ activeQuestion, setActiveQuestion, onLineClick, onEditConfig, cardsByQuestion, simsByQuestion, isSimulating }) {
  const [hoverArchetype, setHoverArchetype] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  // Top-left cell of the visible 3x3 window inside the larger grid.
  const [windowOffset, setWindowOffset] = useState({ col: 0, row: 0 });
  const dragRef = useRef(null);
  const surfaceRef = useRef(null);
  const animRef = useRef(null);

  // Cards always sit at fixed grid positions — search dims non-matches, never repositions.
  const searchActive = searchQuery.trim().length > 0;
  const allCardPositions = useMemo(() => {
    return questions.map((q, i) => {
      const col = i % GRID_COLS;
      const row = Math.floor(i / GRID_COLS);
      return {
        qid: q.id,
        col,
        row,
        x: col * (CARD_W + CARD_GAP),
        y: row * (CARD_H + CARD_GAP),
      };
    });
  }, []);

  // Set of matching qids when search is active; null = all visible
  const matchingQids = useMemo(() => {
    if (!searchActive) return null;
    const matched = questions.filter((q) => questionMatchesSearch(q, searchQuery));
    return new Set(matched.map((q) => q.id));
  }, [searchActive, searchQuery]);

  const matchCount = matchingQids ? matchingQids.size : questions.length;
  const cardPositions = allCardPositions;

  const totalRows = Math.ceil(questions.length / GRID_COLS);
  const maxWindowCol = Math.max(0, GRID_COLS - WINDOW_COLS);
  const maxWindowRow = Math.max(0, totalRows - WINDOW_ROWS);

  // Smoothly animate pan + scale to a target
  const animatePanZoom = (targetPan, targetScale, dur = 380) => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    const startPan = { ...pan };
    const startScale = scale;
    const t0 = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      const e = easeInOutCubic(t);
      setPan({
        x: startPan.x + (targetPan.x - startPan.x) * e,
        y: startPan.y + (targetPan.y - startPan.y) * e,
      });
      setScale(startScale + (targetScale - startScale) * e);
      if (t < 1) animRef.current = requestAnimationFrame(tick);
      else animRef.current = null;
    };
    animRef.current = requestAnimationFrame(tick);
  };

  // Scale that makes the focused card fill FOCUS_FILL of the viewport (the
  // smaller axis wins, so the whole card always fits). Adjacent cards get
  // pushed mostly off-screen, leaving only a thin sliver as a navigation hint.
  const focusScaleFor = () => {
    const rect = surfaceRef.current?.getBoundingClientRect();
    if (!rect) return 1;
    return clamp(
      Math.min((rect.width * FOCUS_FILL) / CARD_W, (rect.height * FOCUS_FILL) / CARD_H),
      ZOOM_MIN,
      ZOOM_MAX
    );
  };

  const panForFocus = (qid, s) => {
    const card = cardPositions.find((c) => c.qid === qid);
    if (!card || !surfaceRef.current) return null;
    const rect = surfaceRef.current.getBoundingClientRect();
    return {
      x: rect.width / 2 - (card.x + CARD_W / 2) * s,
      y: rect.height / 2 - (card.y + CARD_H / 2) * s,
    };
  };

  const focusCard = (qid) => {
    setActiveQuestion(qid);
    const s = focusScaleFor();
    const target = panForFocus(qid, s);
    if (target) animatePanZoom(target, s);
  };

  // Fit the visible 3x3 window (at the given top-left grid offset) inside the viewport
  const fitWindow = (col, row) => {
    if (!surfaceRef.current) return;
    const rect = surfaceRef.current.getBoundingClientRect();
    const visibleW = WINDOW_COLS * CARD_W + (WINDOW_COLS - 1) * CARD_GAP;
    const visibleH = WINDOW_ROWS * CARD_H + (WINDOW_ROWS - 1) * CARD_GAP;
    const targetScale = clamp(
      Math.min((rect.width - 80) / visibleW, (rect.height - 80) / visibleH),
      ZOOM_MIN,
      1
    );
    const worldX = col * (CARD_W + CARD_GAP);
    const worldY = row * (CARD_H + CARD_GAP);
    animatePanZoom(
      {
        x: (rect.width - visibleW * targetScale) / 2 - worldX * targetScale,
        y: (rect.height - visibleH * targetScale) / 2 - worldY * targetScale,
      },
      targetScale
    );
  };

  const fitAll = () => {
    setSearchQuery('');
    setWindowOffset({ col: 0, row: 0 });
    fitWindow(0, 0);
  };

  const fitFiltered = () => {
    if (!surfaceRef.current || visibleCardPositions.length === 0) return;
    const rect = surfaceRef.current.getBoundingClientRect();
    const count = visibleCardPositions.length;
    const cols = Math.min(GRID_COLS, count);
    const rows = Math.ceil(count / GRID_COLS);
    const visibleW = cols * CARD_W + (cols - 1) * CARD_GAP;
    const visibleH = rows * CARD_H + (rows - 1) * CARD_GAP;
    const targetScale = clamp(
      Math.min((rect.width - 80) / visibleW, (rect.height - 80) / visibleH),
      ZOOM_MIN,
      1
    );
    animatePanZoom(
      {
        x: (rect.width - visibleW * targetScale) / 2,
        y: (rect.height - visibleH * targetScale) / 2,
      },
      targetScale
    );
  };

  const shiftWindow = (dCol, dRow) => {
    const newCol = clamp(windowOffset.col + dCol, 0, maxWindowCol);
    const newRow = clamp(windowOffset.row + dRow, 0, maxWindowRow);
    if (newCol === windowOffset.col && newRow === windowOffset.row) return;
    setWindowOffset({ col: newCol, row: newRow });
    fitWindow(newCol, newRow);
  };

  // Pan via drag
  useEffect(() => {
    const onMove = (e) => {
      if (!dragRef.current) return;
      if (animRef.current) { cancelAnimationFrame(animRef.current); animRef.current = null; }
      setPan({
        x: dragRef.current.ox + e.clientX - dragRef.current.px,
        y: dragRef.current.oy + e.clientY - dragRef.current.py,
      });
    };
    const onUp = () => { dragRef.current = null; setIsDragging(false); };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  const onSurfaceDown = (e) => {
    if (e.target.closest('button, input, label, .chart-card.active, .question-search')) return;
    dragRef.current = { px: e.clientX, py: e.clientY, ox: pan.x, oy: pan.y };
    setIsDragging(true);
  };

  // Initial centering on active question
  useEffect(() => {
    const s = focusScaleFor();
    const target = panForFocus(activeQuestion, s);
    if (target) { setPan(target); setScale(s); }
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When exactly one question matches, zoom into it
  useEffect(() => {
    if (!searchActive || !matchingQids || matchingQids.size !== 1) return;
    const qid = [...matchingQids][0];
    setActiveQuestion(qid);
    const s = focusScaleFor();
    const target = panForFocus(qid, s);
    if (target) animatePanZoom(target, s);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery]);

  const inFocusMode = scale > 0.6;
  const activeQ = questions.find((q) => q.id === activeQuestion);
  const skipQuestionFocusRef = useRef(true);
  const pendingFocusRef = useRef(null);

  // Jump to sidebar-selected question when activeQuestion changes.
  useEffect(() => {
    if (skipQuestionFocusRef.current) {
      skipQuestionFocusRef.current = false;
      return;
    }
    if (!surfaceRef.current) return;
    const visible = cardPositions.find((c) => c.qid === activeQuestion);
    if (!visible && searchActive) {
      pendingFocusRef.current = activeQuestion;
      setSearchQuery('');
      return;
    }
    if (!visible) return;
    focusCard(activeQuestion);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeQuestion, cardPositions, searchActive]);

  useEffect(() => {
    if (!pendingFocusRef.current || searchQuery.trim()) return;
    const qid = pendingFocusRef.current;
    if (!cardPositions.find((c) => c.qid === qid)) return;
    pendingFocusRef.current = null;
    focusCard(qid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, cardPositions]);

  return (
    <div className="main-pane trajectory-pane">
      {/* Header bar */}
      <div className="question-bar">
        <div className="q-chip-group" style={{ marginLeft: 'auto' }}>
          {!inFocusMode && !searchActive && (
            <div className="window-arrows" aria-label="Shift visible window">
              <button
                className="window-arrow"
                onClick={() => shiftWindow(0, -1)}
                disabled={windowOffset.row === 0}
                title="Previous row of questions"
              >^</button>
              <button
                className="window-arrow"
                onClick={() => shiftWindow(-1, 0)}
                disabled={windowOffset.col === 0}
                title="Previous column of questions"
              >&lt;</button>
              <button
                className="window-arrow"
                onClick={() => shiftWindow(1, 0)}
                disabled={windowOffset.col >= maxWindowCol}
                title="Next column of questions"
              >&gt;</button>
              <button
                className="window-arrow"
                onClick={() => shiftWindow(0, 1)}
                disabled={windowOffset.row >= maxWindowRow}
                title="Next row of questions"
              >v</button>
            </div>
          )}
          <input
            type="search"
            className="question-search"
            placeholder="Search q1, Two Sum…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label="Search questions by id or title"
          />
          {searchActive && (
            <span className="search-count">
              {matchCount} match{matchCount === 1 ? '' : 'es'}
            </span>
          )}
          <button className="q-chip" onClick={fitAll} title="Reset to top-left 3×3 window">View all</button>
          <button className="q-chip" onClick={() => focusCard(activeQuestion)} title="Re-center current question">Focus</button>
          <button
            type="button"
            className={`edit-clusters-btn${activeQ?.messyTrajectories ? ' messy-target' : ''}`}
            onClick={onEditConfig}
            title={`Edit student archetypes for ${activeQ?.title ?? activeQuestion}`}
          >
            <span className="edit-clusters-kicker">Edit archetypes for</span>
            <span className="edit-clusters-target">
              <span className="edit-clusters-id">{activeQuestion.toUpperCase()}</span>
              <span className="edit-clusters-title">{activeQ?.title ?? activeQuestion}</span>
            </span>
            <span className="edit-clusters-arrow" aria-hidden>→</span>
          </button>
        </div>
      </div>

      {/* Canvas surface */}
      <div
        ref={surfaceRef}
        className={`canvas-surface${isDragging ? ' dragging' : ''}`}
        onPointerDown={onSurfaceDown}
      >
        {isSimulating && (
          <div className="simulation-overlay">
            <div className="sim-spinner" />
            <p className="sim-label">Running simulation…</p>
          </div>
        )}
        <div className="zoom-hint">drag to pan · use arrows in the top bar to shift window</div>
        <div
          className="canvas-inner"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
            transformOrigin: '0 0',
            position: 'relative',
          }}
        >
          {cardPositions.map(({ qid, x, y }) => {
            const qCards = cardsByQuestion[qid];
            const qSims = simsByQuestion[qid];
            const customArchetypes = qCards && qSims
              ? qCards.filter((c) => c.active)
              : undefined;
            const customTrajs = qSims || undefined;
            const isDimmed = matchingQids !== null && !matchingQids.has(qid);
            return (
              <TrajectoryChartCard
                key={qid}
                qid={qid}
                x={x}
                y={y}
                isActive={activeQuestion === qid}
                inFocusMode={inFocusMode}
                hoverArchetype={hoverArchetype}
                setHoverArchetype={setHoverArchetype}
                onLineClick={(archId) => { setActiveQuestion(qid); onLineClick(archId); }}
                onFocus={() => focusCard(qid)}
                customArchetypes={customArchetypes}
                customTrajs={customTrajs}
                searchDimmed={isDimmed}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* One question's trajectory chart, rendered as a card in world space */
function TrajectoryChartCard({
  qid, x, y, isActive, inFocusMode, hoverArchetype, setHoverArchetype, onLineClick, onFocus,
  customArchetypes, customTrajs, searchDimmed,
}) {
  const q = questions.find((qq) => qq.id === qid);
  const review = getQuestionReviewLabel(qid);
  // Messy chart mode is disabled when custom archetypes are active
  const isMessyChart = q.messyTrajectories && !customArchetypes;
  const archs = useMemo(() => {
    if (customArchetypes) return customArchetypes;
    return getArchetypesFor(qid);
  }, [qid, customArchetypes]);

  const getEffectiveTraj = (a) => {
    if (customTrajs?.[a.id]) return customTrajs[a.id];
    if (isMessyChart) return getMessyChartTrajectory(qid, a.id);
    return getTrajectory(a, qid);
  };

  const maxAttempts = useMemo(() => {
    if (customTrajs) {
      const lens = Object.values(customTrajs).map((t) => t.length);
      return Math.max(...lens, 1);
    }
    if (isMessyChart) {
      const shared = getSharedChartTrajectory(qid);
      return Math.max(shared?.length ?? 1, 1);
    }
    return Math.max(...archs.map((a) => getSimulations(a, qid).length), 1);
  }, [qid, archs, isMessyChart, customTrajs]);
  const maxPass = q.testCases;
  const renderArchs = useMemo(() => {
    if (!isMessyChart || !hoverArchetype) return archs;
    return [
      ...archs.filter((a) => a.id !== hoverArchetype),
      ...archs.filter((a) => a.id === hoverArchetype),
    ];
  }, [archs, hoverArchetype, isMessyChart]);

  // Look up an archetype from the effective set (supports custom ids)
  const findArch = (id) => archs.find((a) => a.id === id) || getArchetype(id);

  const W = 820, H = 430;
  const padL = 64, padR = 28, padT = 24, padB = 46;
  const innerW = W - padL - padR, innerH = H - padT - padB;

  const xOf = (a) => padL + ((a - 1) / Math.max(1, maxAttempts - 1)) * innerW;
  const yDelta = (d) => padT + innerH / 2 - (d / maxPass) * (innerH / 2);

  const getDeltas = (traj) =>
    traj.map((t, i) => ({ attempt: t.attempt, val: i === 0 ? t.passed : t.passed - traj[i - 1].passed }));

  const deltaTicks = [-maxPass, -Math.ceil(maxPass / 2), 0, Math.ceil(maxPass / 2), maxPass];
  const chartSvgRef = useRef(null);

  const getArchetypeLinePts = (a) => {
    const trajectory = getEffectiveTraj(a);
    if (!trajectory?.length) return [];
    return getDeltas(trajectory).map((pt) => {
      const jx = isMessyChart ? getMessyChartJitter(qid, a.id, pt.attempt, 'x') : 0;
      const jy = isMessyChart ? getMessyChartJitter(qid, a.id, pt.attempt, 'y') : 0;
      return [xOf(pt.attempt) + jx, yDelta(pt.val) + jy];
    });
  };

  const pickMessyArchetypeAt = (e) => {
    const svg = chartSvgRef.current;
    if (!svg) return null;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const loc = pt.matrixTransform(ctm.inverse());
    return nearestMessyArchetype(archs, [loc.x, loc.y], getArchetypeLinePts);
  };

  const onMessyChartMove = (e) => {
    if (!isActive) return;
    setHoverArchetype(pickMessyArchetypeAt(e));
  };

  const onMessyChartLeave = () => {
    if (isActive) setHoverArchetype(null);
  };

  const onMessyChartClick = (e) => {
    if (!isActive) return;
    const picked = pickMessyArchetypeAt(e);
    if (picked) {
      e.stopPropagation();
      onLineClick(picked);
    }
  };

  const onCardClick = (e) => {
    // If we clicked on a chart line, let that handler run; otherwise focus.
    if (e.target.closest('.traj')) return;
    if (!isActive) { e.stopPropagation(); onFocus(); }
  };

  return (
    <div
      className={`chart-card chart-card-pos${isActive ? ' active' : inFocusMode ? ' inactive' : ''}`}
      style={{
        position: 'absolute', left: x, top: y, width: CARD_W, height: CARD_H,
        opacity: searchDimmed ? 0.12 : 1,
        transition: 'opacity 200ms ease',
        pointerEvents: searchDimmed ? 'none' : undefined,
      }}
      onClick={onCardClick}
    >
      <div className="chart-card-title">
        <span className="chart-card-q">{q.id.toUpperCase()}</span>
        {q.title}
        {review && (
          <span className={`chart-review-badge ${review.kind}`} title={review.hint}>
            {review.text}
          </span>
        )}
      </div>

      {isMessyChart && (
        <div className="messy-archetype-bar compact" onClick={(e) => e.stopPropagation()}>
          {archs.map((a) => {
            const isHovered = hoverArchetype === a.id;
            const isDimmed = hoverArchetype && !isHovered;
            return (
              <button
                key={a.id}
                type="button"
                className={`messy-arche-chip${isHovered ? ' hovered' : ''}${isDimmed ? ' dimmed' : ''}`}
                disabled={!isActive}
                title={a.name}
                onMouseEnter={() => isActive && setHoverArchetype(a.id)}
                onMouseLeave={() => isActive && setHoverArchetype(null)}
                onClick={() => isActive && onLineClick(a.id)}
              >
                <span className="dot" style={{ background: a.color }} />
                <span className="messy-arche-name">{a.name}</span>
                <span className="messy-arche-id">{a.id}</span>
              </button>
            );
          })}
        </div>
      )}

      <svg
        ref={chartSvgRef}
        className="chart"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        style={{ display: 'block', width: '100%', height: 'auto' }}
        onMouseMove={isMessyChart ? onMessyChartMove : undefined}
        onMouseLeave={isMessyChart ? onMessyChartLeave : undefined}
        onClick={isMessyChart ? onMessyChartClick : undefined}
      >
        {/* Grid */}
        {deltaTicks.map((d) => (
          <g key={`yd${d}`}>
            <line x1={padL} y1={yDelta(d)} x2={padL + innerW} y2={yDelta(d)} className="grid" />
            <text x={padL - 8} y={yDelta(d) + 4} className="tick" textAnchor="end">
              {d > 0 ? `+${d}` : d}
            </text>
          </g>
        ))}
        <line x1={padL} y1={yDelta(0)} x2={padL + innerW} y2={yDelta(0)} className="axis" />
        <line x1={padL} y1={padT} x2={padL} y2={padT + innerH} className="axis" />

        {Array.from({ length: maxAttempts }, (_, i) => i + 1).map((a) => (
          <text key={`x${a}`} x={xOf(a)} y={padT + innerH + 18} className="tick" textAnchor="middle">{a}</text>
        ))}
        <text x={padL + innerW / 2} y={H - 8} className="axis-label" textAnchor="middle">Attempt #</text>
        <text x={-(padT + innerH / 2)} y={16} transform="rotate(-90)" className="axis-label" textAnchor="middle">
          Δ tests passed
        </text>

        {/* IQR band, in delta space — smoothed top and bottom edges */}
        {!customTrajs && renderArchs.map((a) => {
          const trajectory = getEffectiveTraj(a);
          const band = isMessyChart ? getMessyChartBand(qid, a.id) : getBand(a, qid);
          if (!band || !trajectory?.length) return null;
          const isHovered = hoverArchetype === a.id;
          const isDimmed = hoverArchetype && !isHovered;
          const pts = band.map((b, i) => ({
            attempt: b.attempt,
            q1: b.q1 - (i === 0 ? 0 : trajectory[i - 1].passed),
            q3: b.q3 - (i === 0 ? 0 : trajectory[i - 1].passed),
          }));
          const q3Pts = pts.map((b) => {
            const jx = isMessyChart ? getMessyChartJitter(qid, a.id, b.attempt, 'x') : 0;
            const jy = isMessyChart ? getMessyChartJitter(qid, a.id, b.attempt, 'y') : 0;
            return [xOf(b.attempt) + jx, yDelta(b.q3) + jy];
          });
          const q1Pts = [...pts].reverse().map((b) => {
            const jx = isMessyChart ? getMessyChartJitter(qid, a.id, b.attempt, 'x') * 0.6 : 0;
            const jy = isMessyChart ? getMessyChartJitter(qid, a.id, b.attempt, 'y') * 0.6 : 0;
            return [xOf(b.attempt) + jx, yDelta(b.q1) + jy];
          });
          const bandD = [
            smoothPathD(q3Pts),
            `L ${q1Pts[0][0].toFixed(2)},${q1Pts[0][1].toFixed(2)}`,
            smoothSegmentsD(q1Pts),
            'Z',
          ].join(' ');
          return (
            <path key={`band-${a.id}`} d={bandD} fill={a.color}
              fillOpacity={isMessyChart
                ? (isDimmed ? 0.015 : isHovered ? 0.28 : 0.06)
                : (isDimmed ? 0.04 : 0.18)}
              stroke="none"
              style={{ pointerEvents: 'none', transition: 'fill-opacity 180ms ease' }} />
          );
        })}

        {/* Median trajectory lines (delta) — smoothed Catmull-Rom curves */}
        {renderArchs.map((a) => {
          const trajectory = getEffectiveTraj(a);
          if (!trajectory?.length) return null;
          const isHovered = hoverArchetype === a.id;
          const isDimmed = hoverArchetype && !isHovered;
          const pts = getDeltas(trajectory);
          const linePts = getArchetypeLinePts(a);
          const linePath = smoothPathD(linePts);
          return (
            <g key={a.id} className="traj"
              onMouseEnter={() => !isMessyChart && isActive && setHoverArchetype(a.id)}
              onMouseLeave={() => !isMessyChart && isActive && setHoverArchetype(null)}
              onClick={(e) => {
                if (!isActive || isMessyChart) return;
                e.stopPropagation();
                onLineClick(a.id);
              }}
              style={{ cursor: isActive ? 'pointer' : 'default', pointerEvents: isMessyChart ? 'none' : 'auto' }}
            >
              {!isMessyChart && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={14}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pointerEvents="stroke"
                />
              )}
              <path d={linePath} fill="none" stroke={a.color}
                strokeWidth={isHovered ? 3.8 : isMessyChart ? 1.35 : 2.2}
                strokeLinecap="round" strokeLinejoin="round"
                pointerEvents={isMessyChart ? 'none' : 'stroke'}
                opacity={isMessyChart
                  ? (isDimmed ? 0.08 : isHovered ? 1 : 0.32)
                  : (isDimmed ? 0.22 : 0.95)}
                style={{ transition: 'opacity 180ms ease, stroke-width 180ms ease' }} />
              {pts.map((pt) => {
                const jx = isMessyChart ? getMessyChartJitter(qid, a.id, pt.attempt, 'x') : 0;
                const jy = isMessyChart ? getMessyChartJitter(qid, a.id, pt.attempt, 'y') : 0;
                return (
                <circle key={`${a.id}-${pt.attempt}`}
                  cx={xOf(pt.attempt) + jx} cy={yDelta(pt.val) + jy}
                  r={isHovered ? 5.5 : isMessyChart ? 2.2 : 4.5}
                  fill="#fff" stroke={a.color} strokeWidth={isMessyChart ? 1.4 : 2.2}
                  opacity={isMessyChart
                    ? (isDimmed ? 0.06 : isHovered ? 1 : 0.28)
                    : (isDimmed ? 0.25 : 1)}
                  style={{
                    transition: 'r 160ms ease, opacity 160ms ease',
                    pointerEvents: isMessyChart ? 'none' : 'auto',
                  }} />
              );})}
            </g>
          );
        })}
      </svg>

      {/* Hover info strip */}
      <div className={`chart-hover-strip${hoverArchetype && isActive ? ' show' : ''}`}
        style={hoverArchetype && isActive ? { borderLeftColor: findArch(hoverArchetype)?.color } : undefined}
      >
        {hoverArchetype && isActive ? (
          <>
            <span className="dot" style={{ background: findArch(hoverArchetype)?.color }} />
            <strong>{findArch(hoverArchetype)?.name}</strong>
            {!customArchetypes && <span className="hover-blurb">{findArch(hoverArchetype)?.blurb}</span>}
            <span className="hover-hint">click line to inspect →</span>
          </>
        ) : !isActive ? (
          <span className="hover-hint" style={{ marginLeft: 0 }}>click card to focus this question</span>
        ) : isMessyChart ? (
          <span className="hover-hint" style={{ marginLeft: 0 }}>hover a line or chip to highlight an archetype</span>
        ) : null}
      </div>
    </div>
  );
}

function getArchetype(id) {
  return archetypes.find((a) => a.id === id);
}

/* ---------------- RIGHT: student archetype editor ---------------- */

const ARCHETYPE_COLORS = [
  '#6db380', '#7ab0d4', '#d49b6d', '#c47ab0',
  '#7ac4c4', '#d4c46d', '#a07ad4', '#d47a7a',
  '#7ad4a0', '#d4a07a',
];

function makeInitialCards(archs) {
  return archs.map((a) => ({
    id: a.id,
    name: a.name,
    description: '',
    active: true,
    color: a.color,
  }));
}

function RightView({ activeQuestion, onBack, cardsByQuestion, setCardsByQuestion }) {
  const [questionFlash, setQuestionFlash] = useState(false);

  // Ensure current question has cards initialized when entering the editor
  useEffect(() => {
    setCardsByQuestion((prev) => {
      if (prev[activeQuestion]) return prev;
      const archs = getArchetypesFor(activeQuestion);
      return { ...prev, [activeQuestion]: makeInitialCards(archs) };
    });
    setQuestionFlash(true);
    const t = window.setTimeout(() => setQuestionFlash(false), 720);
    return () => window.clearTimeout(t);
  }, [activeQuestion, setCardsByQuestion]);

  const cards = cardsByQuestion[activeQuestion] || [];

  const updateCards = (updater) => {
    setCardsByQuestion((prev) => ({
      ...prev,
      [activeQuestion]: updater(prev[activeQuestion] || []),
    }));
  };

  const addCard = () => {
    const usedColors = cards.map((c) => c.color);
    const nextColor =
      ARCHETYPE_COLORS.find((c) => !usedColors.includes(c)) ||
      ARCHETYPE_COLORS[cards.length % ARCHETYPE_COLORS.length];
    updateCards((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        name: 'New Archetype',
        description: '',
        active: true,
        color: nextColor,
      },
    ]);
  };

  const deleteCard = (id) => {
    updateCards((prev) => prev.filter((c) => c.id !== id));
  };

  const updateCard = (id, field, value) => {
    updateCards((prev) => prev.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  };

  // Pass the latest cards snapshot to onBack so App can simulate with it
  const handleBack = () => {
    onBack(cardsByQuestion);
  };

  const activeCount = cards.filter((c) => c.active).length;
  const questionTitle = questions.find((q) => q.id === activeQuestion)?.title;

  return (
    <section className="view archetype-editor-view">
      <div className="view-header">
        <div>
          <div className="eyebrow">
            {activeQuestion.toUpperCase()} · {questionTitle} · {activeCount} active archetype{activeCount !== 1 ? 's' : ''}
          </div>
          <h2>Student Archetypes</h2>
        </div>
        <div className="controls">
          <button className="btn ghost" onClick={handleBack}>← Back</button>
          <button className="btn accent-btn" onClick={addCard}>+ Add Archetype</button>
        </div>
      </div>

      <div className={`archetype-cards-grid${questionFlash ? ' question-flash' : ''}`} key={activeQuestion}>
        {cards.map((card) => (
          <div
            key={card.id}
            className={`archetype-card${card.active ? '' : ' inactive'}`}
            style={{ '--card-color': card.color }}
          >
            <div className="archetype-card-header">
              <span className="archetype-card-dot" style={{ background: card.color }} />
              <input
                className="archetype-card-name-input"
                value={card.name}
                onChange={(e) => updateCard(card.id, 'name', e.target.value)}
                placeholder="Archetype name"
                aria-label="Archetype name"
              />
              <div className="archetype-card-actions">
                <button
                  type="button"
                  role="switch"
                  aria-checked={card.active}
                  className={`switch sm${card.active ? ' on' : ''}`}
                  onClick={() => updateCard(card.id, 'active', !card.active)}
                  title={card.active ? 'Deactivate archetype' : 'Activate archetype'}
                >
                  <span className="switch-knob" />
                </button>
                <button
                  type="button"
                  className="archetype-card-delete"
                  onClick={() => deleteCard(card.id)}
                  title="Delete archetype"
                  aria-label="Delete archetype"
                >
                  ×
                </button>
              </div>
            </div>
            <textarea
              className="archetype-card-desc"
              value={card.description}
              onChange={(e) => updateCard(card.id, 'description', e.target.value)}
              placeholder="Describe this student archetype in natural language — their typical approach, common mistakes, problem-solving style…"
              rows={5}
            />
            {!card.active && (
              <div className="archetype-card-inactive-badge">Inactive</div>
            )}
          </div>
        ))}

        {cards.length === 0 && (
          <div className="archetype-cards-empty">
            <p>No archetypes yet.</p>
            <button className="btn accent-btn" onClick={addCard}>+ Add Archetype</button>
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------------- LEFT: archetype comparison canvas ---------------- */

const MARK_COLORS = ['#fef08a', '#bbf7d0', '#fca5a5', '#bae6fd'];

function LeftView({ selectedArchetypeId, initialQuestion, onBack }) {
  const [activeIds, setActiveIds] = useState(() => new Set([selectedArchetypeId]));
  const [selectedQIds, setSelectedQIds] = useState([initialQuestion || 'q1']);

  const toggleArchetype = (id) => {
    if (id === selectedArchetypeId) return;
    setActiveIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleQuestion = (qid) => {
    setSelectedQIds((prev) => {
      if (prev.includes(qid)) {
        if (prev.length === 1) return prev;
        return prev.filter((id) => id !== qid);
      }
      if (prev.length >= 2) return [prev[1], qid];
      return [...prev, qid];
    });
  };

  return (
    <>
      <div className="question-bar">
        <button className="canvas-back-btn" onClick={onBack}>← Trajectories</button>
        <div className="q-chip-group">
          {questions.map((q) => {
            const selIdx = selectedQIds.indexOf(q.id);
            const isSel = selIdx !== -1;
            return (
              <button
                key={q.id}
                className={`q-chip${isSel ? ' selected' : ''}`}
                onClick={() => toggleQuestion(q.id)}
              >
                {isSel && selectedQIds.length === 2 && (
                  <span className="q-chip-badge">{selIdx + 1}</span>
                )}
                {q.title}
              </button>
            );
          })}
        </div>
      </div>

      <div className="compare-panel">
        <div className="compare-panel-header">Compare archetypes</div>
        {(() => {
          // Union of archetype IDs available across all currently-selected questions
          const availableIds = new Set();
          for (const qid of selectedQIds) {
            for (const a of getArchetypesFor(qid)) availableIds.add(a.id);
          }
          // Always keep the main archetype visible even if the current question doesn't include it
          availableIds.add(selectedArchetypeId);
          return archetypes
            .filter((a) => availableIds.has(a.id))
            .map((arch) => {
              const isMain = arch.id === selectedArchetypeId;
              const isActive = activeIds.has(arch.id);
              return (
                <div key={arch.id} className={`compare-item${isActive ? ' active' : ''}`}>
                  <span className="dot" style={{ background: arch.color }} />
                  <span className="compare-item-name">{arch.name}</span>
                  {isMain ? (
                    <span className="compare-main-badge">main</span>
                  ) : (
                    <button
                      className={`compare-toggle${isActive ? ' remove' : ' add'}`}
                      onClick={() => toggleArchetype(arch.id)}
                      title={isActive ? 'Remove from comparison' : 'Add to comparison'}
                    >
                      {isActive ? '×' : '+'}
                    </button>
                  )}
                </div>
              );
            });
        })()}
      </div>

      <div className="canvas-panes">
        {selectedQIds.map((qid, paneIdx) => (
          <React.Fragment key={qid}>
            {paneIdx > 0 && <div className="pane-divider" />}
            <CanvasPane
              qid={qid}
              selectedArchetypeId={selectedArchetypeId}
              activeIds={activeIds}
            />
          </React.Fragment>
        ))}
      </div>
    </>
  );
}

function CanvasPane({ qid, selectedArchetypeId, activeIds }) {
  const [comments, setComments] = useState({});
  const [highlights, setHighlights] = useState({});
  const [commentActive, setCommentActive] = useState(null);
  const [commentDraft, setCommentDraft] = useState('');
  const [pan, setPan] = useState({ x: 40, y: 60 });
  const [isDragging, setIsDragging] = useState(false);
  const [postits, setPostits] = useState([]);
  const dragRef = useRef(null);
  const surfaceRef = useRef(null);

  const q = questions.find((x) => x.id === qid);
  // Only archetypes that (a) belong to this question and (b) the user has activated for comparison.
  const questionArchetypes = useMemo(() => getArchetypesFor(qid), [qid]);
  const activeArchetypes = questionArchetypes.filter((a) => activeIds.has(a.id));
  const maxAttempts = useMemo(
    () => Math.max(...activeArchetypes.map((a) => getSimulations(a, qid).length), 1),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeIds, qid]
  );

  useEffect(() => {
    const onMove = (e) => {
      if (!dragRef.current) return;
      setPan({
        x: dragRef.current.ox + e.clientX - dragRef.current.px,
        y: dragRef.current.oy + e.clientY - dragRef.current.py,
      });
    };
    const onUp = () => { dragRef.current = null; setIsDragging(false); };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  const onSurfaceDown = (e) => {
    if (e.target.closest('button, input, textarea, .postit')) return;
    dragRef.current = { px: e.clientX, py: e.clientY, ox: pan.x, oy: pan.y };
    setIsDragging(true);
  };

  const onDblClick = (e) => {
    if (e.target.closest('button, input, textarea, .attempt-card, .postit')) return;
    const rect = surfaceRef.current.getBoundingClientRect();
    const wx = e.clientX - rect.left - pan.x;
    const wy = e.clientY - rect.top - pan.y;
    setPostits((ps) => [...ps, { id: Date.now(), x: wx, y: wy, text: '' }]);
  };

  const cycleHighlight = (archId, aIdx, lIdx) => {
    const key = `${archId}-${aIdx}-${lIdx}`;
    setHighlights((h) => {
      const cur = h[key];
      if (!cur) return { ...h, [key]: MARK_COLORS[0] };
      const next = MARK_COLORS[MARK_COLORS.indexOf(cur) + 1];
      if (!next) { const n = { ...h }; delete n[key]; return n; }
      return { ...h, [key]: next };
    });
  };

  const startComment = (archId, aIdx, lIdx) => {
    if (archId === null) { setCommentActive(null); setCommentDraft(''); return; }
    setCommentActive({ archId, aIdx, lIdx });
    setCommentDraft(comments[`${archId}-${aIdx}-${lIdx}`] || '');
  };

  const saveComment = (archId, aIdx, lIdx) => {
    const key = `${archId}-${aIdx}-${lIdx}`;
    setComments((c) => {
      if (!commentDraft.trim()) { const n = { ...c }; delete n[key]; return n; }
      return { ...c, [key]: commentDraft.trim() };
    });
    setCommentActive(null);
    setCommentDraft('');
  };

  const deleteComment = (archId, aIdx, lIdx) => {
    const key = `${archId}-${aIdx}-${lIdx}`;
    setComments((c) => { const n = { ...c }; delete n[key]; return n; });
  };

  return (
    <div
      ref={surfaceRef}
      className={`canvas-surface${isDragging ? ' dragging' : ''}`}
      onPointerDown={onSurfaceDown}
      onDoubleClick={onDblClick}
    >
      {q && <div className="pane-label">{q.title}</div>}
      <div className="zoom-hint">double-click to add note</div>
      <div
        className="canvas-inner"
        style={{ transform: `translate(${pan.x}px, ${pan.y}px)` }}
      >
        {/* Post-it notes */}
        {postits.map((pi) => (
          <Postit
            key={pi.id}
            postit={pi}
            scale={1}
            onChange={(text) => setPostits((ps) => ps.map((p) => p.id === pi.id ? { ...p, text } : p))}
            onDelete={() => setPostits((ps) => ps.filter((p) => p.id !== pi.id))}
            onDrag={(dx, dy) => setPostits((ps) => ps.map((p) => p.id === pi.id ? { ...p, x: p.x + dx, y: p.y + dy } : p))}
          />
        ))}

        <div
          className="canvas-grid"
          style={{ gridTemplateColumns: `148px repeat(${maxAttempts}, 300px)` }}
        >
          {activeArchetypes.map((arch, rowIdx) => {
            const sims = getSimulations(arch, qid);
            return (
              <React.Fragment key={arch.id}>
                <div
                  className={`archetype-lane-label${arch.id === selectedArchetypeId ? ' selected' : ''}`}
                  style={{ gridRow: rowIdx + 1, gridColumn: 1, borderLeftColor: arch.color }}
                  title={arch.blurb}
                >
                  <span className="dot" style={{ background: arch.color }} />
                  <span className="lane-name" style={{ color: arch.color }}>{arch.name}</span>
                  <span className="lane-attempts">{sims.length} attempts</span>
                  <span className="lane-blurb">{arch.blurb}</span>
                </div>
                {sims.map((sub, aIdx) => (
                  <div key={aIdx} style={{ gridRow: rowIdx + 1, gridColumn: aIdx + 2 }}>
                    <AttemptCard
                      archId={arch.id}
                      idx={aIdx}
                      sub={sub}
                      color={arch.color}
                      totalTests={q.testCases}
                      comments={comments}
                      highlights={highlights}
                      commentActive={commentActive}
                      commentDraft={commentDraft}
                      onCycleHighlight={cycleHighlight}
                      onStartComment={startComment}
                      onCommentDraftChange={setCommentDraft}
                      onSaveComment={saveComment}
                      onDeleteComment={deleteComment}
                    />
                  </div>
                ))}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Postit({ postit, scale, onChange, onDelete, onDrag }) {
  const ref = useRef(null);
  const pointerRef = useRef(null);

  const onPointerDown = (e) => {
    if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'BUTTON') return;
    e.stopPropagation();
    pointerRef.current = { px: e.clientX, py: e.clientY };
    const onMove = (ev) => {
      if (!pointerRef.current) return;
      onDrag(ev.clientX - pointerRef.current.px, ev.clientY - pointerRef.current.py);
      pointerRef.current = { px: ev.clientX, py: ev.clientY };
    };
    const onUp = () => { pointerRef.current = null; window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <div
      ref={ref}
      className="postit"
      style={{ left: postit.x, top: postit.y, fontSize: `${13 / scale}px` }}
      onPointerDown={onPointerDown}
    >
      <button className="postit-del" onClick={onDelete}>×</button>
      <textarea
        className="postit-text"
        value={postit.text}
        placeholder="Add a note…"
        onChange={(e) => onChange(e.target.value)}
        rows={3}
      />
    </div>
  );
}

function AttemptCard({
  archId, idx, sub, color, totalTests, comments, highlights,
  commentActive, commentDraft,
  onCycleHighlight, onStartComment, onCommentDraftChange, onSaveComment, onDeleteComment,
}) {
  const pct = Math.min(1, sub.passed / totalTests);
  const [codeOpen, setCodeOpen] = useState(true);
  return (
    <div className="attempt-card">
      <div className="card-accent" style={{ background: color }} />
      <div className="card-header">
        <span className="card-attempt-label">#{sub.attempt}</span>
        <span className="card-score" style={{ color }}>{sub.passed}/{totalTests}</span>
        <button className="code-toggle-btn" onClick={() => setCodeOpen((v) => !v)} title={codeOpen ? 'Collapse code' : 'Expand code'}>
          {codeOpen ? '▾' : '▸'}
        </button>
      </div>
      <div className="card-bar">
        <div className="bar-track">
          <div className="bar-fill" style={{ width: `${pct * 100}%`, background: color }} />
        </div>
      </div>
      {sub.note && <div className="card-note-readonly">{sub.note}</div>}
      {codeOpen && (
        <CodeCanvas
          code={sub.code}
          archId={archId}
          attemptIdx={idx}
          highlights={highlights}
          comments={comments}
          commentActive={commentActive}
          commentDraft={commentDraft}
          onCycleHighlight={onCycleHighlight}
          onStartComment={onStartComment}
          onCommentDraftChange={onCommentDraftChange}
          onSaveComment={onSaveComment}
          onDeleteComment={onDeleteComment}
        />
      )}
    </div>
  );
}

function CodeCanvas({
  code, archId, attemptIdx, highlights, comments,
  commentActive, commentDraft,
  onCycleHighlight, onStartComment, onCommentDraftChange, onSaveComment, onDeleteComment,
}) {
  const lines = code ? code.split('\n') : [''];
  return (
    <div className="code-canvas">
      {lines.map((line, lineIdx) => {
        const key = `${archId}-${attemptIdx}-${lineIdx}`;
        const hlColor = highlights[key];
        const comment = comments[key];
        const isCommentActive =
          commentActive?.archId === archId &&
          commentActive?.aIdx === attemptIdx &&
          commentActive?.lIdx === lineIdx;
        return (
          <div key={lineIdx}>
            <div
              className={`code-line${hlColor ? ' hl' : ''}`}
              style={hlColor ? { background: hlColor } : undefined}
            >
              <button
                className={`hl-btn${hlColor ? ' active' : ''}`}
                onClick={() => onCycleHighlight(archId, attemptIdx, lineIdx)}
                title={hlColor ? 'Cycle color' : 'Highlight line'}
              >
                <span className="hl-swatch" style={hlColor ? { background: hlColor, boxShadow: '0 0 0 1.5px rgba(0,0,0,0.18)' } : undefined} />
              </button>
              <span className="line-num">{lineIdx + 1}</span>
              <span className="line-code">{line}</span>
              <button
                className={`comment-btn${comment ? ' has-comment' : ''}`}
                onClick={() => onStartComment(archId, attemptIdx, lineIdx)}
                title={comment ? 'Edit comment' : 'Add comment'}
              >{comment ? '💬' : '+'}</button>
            </div>
            {comment && !isCommentActive && (
              <div className="line-comment">
                <span className="comment-text">{comment}</span>
                <button className="comment-delete" onClick={() => onDeleteComment(archId, attemptIdx, lineIdx)}>×</button>
              </div>
            )}
            {isCommentActive && (
              <div className="comment-input-row">
                <input
                  autoFocus
                  value={commentDraft}
                  onChange={(e) => onCommentDraftChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') onSaveComment(archId, attemptIdx, lineIdx);
                    if (e.key === 'Escape') onStartComment(null, null, null);
                  }}
                  placeholder="Add a comment…"
                  className="comment-input"
                />
                <button className="btn sm" onClick={() => onSaveComment(archId, attemptIdx, lineIdx)}>Save</button>
                <button className="btn ghost sm" onClick={() => onStartComment(null, null, null)}>✕</button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- diff summary ---------------- */

// Line-level diffstat via LCS: a "modified" line counts as +1 / -1, same as git.
function lineDiffStat(prevCode, code) {
  const a = (prevCode || '').split('\n');
  const b = (code || '').split('\n');
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] =
        a[i] === b[j]
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const common = dp[0][0];
  return { added: n - common, removed: m - common };
}

function DiffConnector({ prevCode, code }) {
  const { added, removed } = lineDiffStat(prevCode, code);

  if (added + removed === 0) {
    return (
      <div className="diffstat diffstat-none" title="No lines changed">
        no change
      </div>
    );
  }

  const cap = 14;
  const segAdd = Math.min(added, cap);
  const segDel = Math.min(removed, Math.max(0, cap - segAdd));

  return (
    <div
      className="diffstat"
      title={`${added} line${added === 1 ? '' : 's'} added, ${removed} line${
        removed === 1 ? '' : 's'
      } removed`}
    >
      <span className="diffstat-add">+{added}</span>
      <span className="diffstat-del">−{removed}</span>
      <span className="diffbar">
        {Array.from({ length: segAdd }, (_, i) => (
          <span key={`a${i}`} className="diffbar-seg add" />
        ))}
        {Array.from({ length: segDel }, (_, i) => (
          <span key={`d${i}`} className="diffbar-seg del" />
        ))}
      </span>
    </div>
  );
}

/* ---------------- helpers ---------------- */

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function questionMatchesSearch(q, query) {
  const term = query.trim().toLowerCase();
  if (!term) return true;
  return q.id.toLowerCase().includes(term) || q.title.toLowerCase().includes(term);
}

function distPointToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (dx === 0 && dy === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function minDistToPolyline(point, polyline) {
  if (polyline.length < 2) return Infinity;
  let min = Infinity;
  for (let i = 1; i < polyline.length; i++) {
    const [x1, y1] = polyline[i - 1];
    const [x2, y2] = polyline[i];
    min = Math.min(min, distPointToSegment(point[0], point[1], x1, y1, x2, y2));
  }
  return min;
}

function nearestMessyArchetype(archs, point, getLinePts) {
  let bestId = null;
  let bestDist = Infinity;
  for (const a of archs) {
    const linePts = getLinePts(a);
    if (linePts.length < 2) continue;
    const d = minDistToPolyline(point, linePts);
    if (d < bestDist) {
      bestDist = d;
      bestId = a.id;
    }
  }
  return bestDist <= 18 ? bestId : null;
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// Catmull-Rom-to-cubic-Bezier — smooth curve through the given points.
// `tension` ~ 1.0 is standard Catmull-Rom; lower = looser, higher = tighter.
function smoothPathD(points, tension = 1) {
  const n = points.length;
  const f = (v) => v.toFixed(2);
  if (n === 0) return '';
  if (n === 1) return `M ${f(points[0][0])},${f(points[0][1])}`;
  if (n === 2) return `M ${f(points[0][0])},${f(points[0][1])} L ${f(points[1][0])},${f(points[1][1])}`;
  const out = [`M ${f(points[0][0])},${f(points[0][1])}`];
  for (let i = 0; i < n - 1; i++) {
    const p0 = i > 0 ? points[i - 1] : points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = i + 2 < n ? points[i + 2] : points[i + 1];
    const cp1x = p1[0] + ((p2[0] - p0[0]) * tension) / 6;
    const cp1y = p1[1] + ((p2[1] - p0[1]) * tension) / 6;
    const cp2x = p2[0] - ((p3[0] - p1[0]) * tension) / 6;
    const cp2y = p2[1] - ((p3[1] - p1[1]) * tension) / 6;
    out.push(`C ${f(cp1x)},${f(cp1y)} ${f(cp2x)},${f(cp2y)} ${f(p2[0])},${f(p2[1])}`);
  }
  return out.join(' ');
}

// Same Catmull-Rom segments, but without the initial M so callers can append.
function smoothSegmentsD(points, tension = 1) {
  const n = points.length;
  const f = (v) => v.toFixed(2);
  if (n < 2) return '';
  if (n === 2) return `L ${f(points[1][0])},${f(points[1][1])}`;
  const out = [];
  for (let i = 0; i < n - 1; i++) {
    const p0 = i > 0 ? points[i - 1] : points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = i + 2 < n ? points[i + 2] : points[i + 1];
    const cp1x = p1[0] + ((p2[0] - p0[0]) * tension) / 6;
    const cp1y = p1[1] + ((p2[1] - p0[1]) * tension) / 6;
    const cp2x = p2[0] - ((p3[0] - p1[0]) * tension) / 6;
    const cp2y = p2[1] - ((p3[1] - p1[1]) * tension) / 6;
    out.push(`C ${f(cp1x)},${f(cp1y)} ${f(cp2x)},${f(cp2y)} ${f(p2[0])},${f(p2[1])}`);
  }
  return out.join(' ');
}

function lerpPolygon(from, to, t) {
  const n = Math.min(from.length, to.length);
  const out = new Array(n);
  for (let i = 0; i < n; i++) {
    out[i] = [
      from[i][0] + (to[i][0] - from[i][0]) * t,
      from[i][1] + (to[i][1] - from[i][1]) * t,
    ];
  }
  return out;
}

function pointInPolygon(point, polygon) {
  const [x, y] = point;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function convexHull(pts) {
  if (pts.length < 3) return pts.slice();
  const sorted = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (O, A, B) =>
    (A[0] - O[0]) * (B[1] - O[1]) - (A[1] - O[1]) * (B[0] - O[0]);
  const lower = [];
  for (const p of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
      lower.pop();
    }
    lower.push(p);
  }
  const upper = [];
  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
      upper.pop();
    }
    upper.push(p);
  }
  upper.pop();
  lower.pop();
  return lower.concat(upper);
}

function padHull(hull, pad = 0.08) {
  const cx = hull.reduce((s, p) => s + p[0], 0) / hull.length;
  const cy = hull.reduce((s, p) => s + p[1], 0) / hull.length;
  return hull.map(([x, y]) => {
    const dxv = x - cx;
    const dyv = y - cy;
    const len = Math.hypot(dxv, dyv) || 1;
    return [x + (dxv / len) * pad, y + (dyv / len) * pad];
  });
}

function resamplePolygon(pts, n) {
  if (pts.length === 0) return [];
  const segs = [];
  let total = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    segs.push({ a, b, len, start: total });
    total += len;
  }
  if (total === 0) return pts.slice(0, n);
  const step = total / n;
  const out = [];
  let segIdx = 0;
  for (let k = 0; k < n; k++) {
    const target = k * step;
    while (segIdx < segs.length - 1 && segs[segIdx].start + segs[segIdx].len < target) {
      segIdx++;
    }
    const seg = segs[segIdx];
    const t = seg.len === 0 ? 0 : (target - seg.start) / seg.len;
    out.push([
      seg.a[0] + (seg.b[0] - seg.a[0]) * t,
      seg.a[1] + (seg.b[1] - seg.a[1]) * t,
    ]);
  }
  return out;
}
