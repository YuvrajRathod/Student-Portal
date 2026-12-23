import {host} from '../api';
import React, { useState } from 'react'
import AuthLayout,{Password} from './AuthLayout';
function Signup(props) {
  const [credentials, setCredentials] = useState({ name: "", email: "", password: "", cpassword: "", mobile_no: "", department: ""});
  const [user_image, setUser_image] = useState();
  const [imglmtexc, setImglmtexc] = useState(false);
  const [gen, setGen] = useState('')

  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState('');
  const onChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  }
  const { email, name, password, mobile_no, department } = credentials;

  const handleSignup = async (e) => {
    e.preventDefault();
    if (sending) return;
    setNotice('');
    const reject = message => props.showAlert(message, 'danger');
    if (!/^[^@\s]+@nitt\.edu$/i.test(email.trim())) return reject('Use your @nitt.edu email.');
    if (password.length < 5) return reject('Password must be at least 5 characters.');
    if (password !== credentials.cpassword) return reject('Passwords do not match.');
    if (!/^\d{10}$/.test(mobile_no)) return reject('Enter a 10-digit mobile number.');
    if (!user_image || !['image/jpeg','image/png'].includes(user_image.type))
      return reject('Select a JPEG or PNG image.');
    if (user_image.size > 2097152) return reject('Image size exceeded.');
    const data = new FormData();
    Object.entries({ name, email: email.trim().toLowerCase(), password,
      cpassword: credentials.cpassword, mobile_no, department, gender: gen, user_image })
      .forEach(([key, value]) => data.append(key, value));
    setSending(true);
    try {
      const response = await fetch(`${host}/api/auth/createuser`, {
        method: 'POST', body: data
      });
      const json = await response.json();
      if (!json.success) return reject(json.message);
      setNotice(json.message);
    } catch {
      reject('Signup unavailable. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return <AuthLayout signup>
    <form onSubmit={handleSignup}>
      <label>Name<input name="name" autoComplete="name" placeholder="Full name" minLength={2} onChange={onChange} required/></label>
      <label>NITT email<input name="email" type="email" autoComplete="email" placeholder="you@nitt.edu" onChange={onChange} required/></label>
      <label>Mobile number<input name="mobile_no" inputMode="numeric" autoComplete="tel" minLength={10} maxLength={10} placeholder="10 digits" onChange={onChange} required/></label>
      <label>Department<input name="department" placeholder="Your department" minLength={2} onChange={onChange} required/></label>
      <Password signup onChange={onChange}/>
      <Password signup label="Confirm password" name="cpassword" onChange={onChange}/>
      <label>Gender<select required value={gen} onChange={e=>setGen(e.target.value)}><option value="">Select gender</option><option>Male</option><option>Female</option><option>Other</option></select></label>
      <label>Photo · up to 2 MB<input name="user_image" type="file" required accept="image/jpeg,image/png" onChange={e=>{const file=e.target.files[0];setUser_image(file);setImglmtexc(file?.size>2097152)}}/></label>
      {imglmtexc && <p role="alert">Choose a smaller photo.</p>}
      {notice && <p role="status">{notice}</p>}
      <button type="submit" className="primary" disabled={sending}>{sending?'Creating account…':'Sign up'} <i className="bi bi-arrow-right"/></button>
    </form>
  </AuthLayout>
}
export default Signup;
