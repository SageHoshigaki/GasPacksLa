import React from 'react';
import ReactDOM from 'react-dom/client';
import { ClerkProvider } from '@clerk/clerk-react';
import HausApp from './haus/HausApp.jsx';
import './haus/haus.css';

const key = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const configured = Boolean(key?.startsWith('pk_'));
const app = <HausApp authConfigured={configured} />;
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {configured ? <ClerkProvider publishableKey={key} localization={{ signIn: { start: { title: 'Retailer sign in', subtitle: 'Welcome back to Pack Haus.' } }, signUp: { start: { title: 'Create your retailer account', subtitle: 'Get connected with Pack Haus.' } } }} signInUrl="/retailers/sign-in" signUpUrl="/retailers/sign-up" signInFallbackRedirectUrl="/retailers/account" signUpFallbackRedirectUrl="/retailers/account">{app}</ClerkProvider> : app}
  </React.StrictMode>,
);
