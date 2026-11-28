import { renderToString } from 'react-dom/server';
import App from './App.jsx';
export const render = (page, root) => renderToString(<App page={page} root={root} />);
export { default as data } from './data.json';
