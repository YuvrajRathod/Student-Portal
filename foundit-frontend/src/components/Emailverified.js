import {host} from '../api';
import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom';

function Emailverified() {
  
  const [flag, setFlag] = useState(null);
  const [message, setMessage] = useState("");
  const { id, token } = useParams();
  const navigate=useNavigate();

  useEffect(() => {
    // Defer the one-time request until after StrictMode's initial cleanup.
    let active = true;
    setFlag(null);
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`${host}/api/auth/verify/` +
          encodeURIComponent(id) + '/' + encodeURIComponent(token));
        const json = await response.json();
        if (active) {
          setFlag(json.success === true);
          setMessage(json.message);
        }
      } catch {
        if (active) {
          setFlag(false);
          setMessage('Verification unavailable. Please try again.');
        }
      }
    }, 0);
    return () => { active = false; clearTimeout(timer); };
  }, [id, token]);

  if (flag === null) return <p role="status">Verifying email…</p>;

  return <main className="container verify"><div className="card">
    <i className={flag?'bi bi-check-circle':'bi bi-exclamation-circle'}/>
    <h2>{flag?'Email verified':'Verification failed'}</h2>
    <p>{message}</p>
    <button className="primary" onClick={()=>navigate(flag?'/login':'/signup')}>{flag?'Login':'Back to signup'}</button>
  </div></main>
}
export default Emailverified;
