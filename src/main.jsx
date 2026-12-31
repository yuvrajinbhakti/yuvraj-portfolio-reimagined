import { startTransition } from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));

// As a transition, so React renders the page in slices and yields between
// them. A plain render() builds the whole tree, every section of the home page,
// in one uninterruptible task: 200 to 370 ms on a throttled phone, during which
// the browser can do nothing else. What is on screen meanwhile is the spinner
// or, on the home page, the prerendered hero: neither is React's, so there is
// nothing for the transition to hold back and the first paint is no later.
startTransition(() => root.render(<App />));
