import {host} from '../api';
import React, { useState, useContext } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import Itemcontext from '../context APIs/items/Itemcontext';

import AuthLayout,{Password} from './AuthLayout';

function Login(props) {
  let navigate = useNavigate();
  const context = useContext(Itemcontext);
  const {  getUser } = context;
  
  const [cred, setCred] = useState({ email: "", password: "" });
  const {state}=useLocation();

  const onChange = (e) => {
    setCred({ ...cred, [e.target.name]: e.target.value });
  }

  const handleLogin = (e) => {
    e.preventDefault();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cred.email.trim()))
      return props.showAlert('Enter a valid email address.', 'danger');
    if (cred.password.length < 5)
      return props.showAlert('Password must be at least 5 characters.', 'danger');
    fetch(`${host}/api/auth/loginUser`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email: cred.email.trim(), password: cred.password })
    }).then(res=>res.json()).then((res)=>{
      if (res.success) {
        localStorage.setItem('auth_token', res.auth_token);
        getUser();
        navigate(state?.from || "/", {replace:true});
        props.showAlert("Logged In successfully", "success");
      }
      else { props.showAlert(res.message, "danger"); }
    }).catch(() => props.showAlert("Login unavailable. Please try again.", "danger"));
  }

  return <AuthLayout>
    <form aria-label="Sign in" onSubmit={handleLogin}>
      <label>Email<input type="email" autoComplete="email" name="email" placeholder="you@nitt.edu" onChange={onChange} required/></label>
      <Password onChange={onChange}/>
      <button type="submit" className="primary">Login <i className="bi bi-arrow-right"/></button>
    </form>
  </AuthLayout>
}
export default Login;
