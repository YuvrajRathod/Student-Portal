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

  return (
      <div className="vh-100 d-flex justify-content-center text-center align-items-center text-dark bg-light ">
          {flag ? <main className="px-3">
            <h1>{message}</h1>
            <p className="lead">Now You can Login</p>
            <p className="lead">
              <button className="btn btn-lg btn-secondary fw-bold border-white bg-dark" onClick={()=>{navigate("/login")}}>Login</button>
            </p>
          </main>:
          <main className="px-3">
          <h1>Verification failed</h1>
          <p className="lead">{message}</p>
          
        </main>}
      </div>
  )
}

export default Emailverified