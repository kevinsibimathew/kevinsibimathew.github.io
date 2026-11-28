import { hydrateRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import './rb-overrides.css';

const root = document.getElementById('root');
hydrateRoot(root, <App page={root.dataset.page} root={root.dataset.root || ''} />);
