import { renderToString } from 'react-dom/server';
import App from './App.jsx';
export const render = page => renderToString(<App page={page} />);
export { default as data } from './data.json';
