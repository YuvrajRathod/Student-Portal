import {host} from '../api';
import React, { useState } from 'react'
import { Link } from 'react-router-dom';

import TextField from '@mui/material/TextField';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';

function Signup(props) {
  const [credentials, setCredentials] = useState({ name: "", email: "", password: "", cpassword: "", mobile_no: "", department: ""});
  const [user_image, setUser_image] = useState();
  const [imglmtexc, setImglmtexc] = useState(false);
  const [gen, setGen] = useState('')

  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState('');
  const fontsize=21
  const fontS = { style: { fontSize: fontsize } };
  const minl={minLength:2};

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

  return (
    <div className='d-flex flex-column justify-content-center align-items-center m-3 my-5'>
      <div className='col-lg-4 col-md-9 col-12'>
        {/* <img className="img-fluid mx-auto d-block my-3 input-group-lg" src="https://themes.getbootstrap.com/wp-content/themes/bootstrap-marketplace/assets/images/elements/bootstrap-logo.svg" alt="" /> */}
        <h2 className='text-center mb-4'>Register to Student Portal</h2>
        <form onSubmit={handleSignup} method="POST">
          <div className="my-3 input-group-lg">
            <TextField required fullWidth id="name" label="Name" variant="standard" onChange={onChange} name="name" InputProps={fontS}
              InputLabelProps={fontS} inputProps={minl}/>
          </div>
          <div className="my-3 input-group-lg">
            <TextField required type="email" fullWidth id="email" label="NITT email (@nitt.edu)" variant="standard"  onChange={onChange} name="email" InputProps={fontS}
              InputLabelProps={fontS} inputProps={minl}/>
          </div>
          <div className="my-3 input-group-lg">
            <TextField required fullWidth id="mobile_no" label="Mobile Number" variant="standard" onChange={onChange} name="mobile_no" InputProps={fontS}
              InputLabelProps={fontS} inputProps={{minLength:10, maxLength:10}}/>
          </div>
          <div className="my-3 input-group-lg">
            <TextField required fullWidth id="department" label="Department" variant="standard" onChange={onChange} name="department" InputProps={fontS}
              InputLabelProps={fontS} inputProps={minl}/>
          </div>
          <div className="my-3 input-group-lg">
            <TextField required type="password" fullWidth id="password" label="Password" variant="standard" onChange={onChange} name="password" InputProps={fontS}
              InputLabelProps={fontS} inputProps={{minLength:5, maxLength:16}}/>
          </div>
          <div className="my-3 input-group-lg">
            <TextField required type="password" fullWidth id="cpassword" label="Confirm Password" variant="standard" onChange={onChange} name="cpassword" InputProps={fontS} InputLabelProps={fontS} inputProps={{minLength:5, maxLength:16}}/>
          </div>

          <div className="my-3 input-group-lg">
            <FormControl fullWidth variant='standard' required>
              <InputLabel id="demo-simple-select-helper-label"  sx={{ fontSize: fontsize }}>Gender</InputLabel>
              <Select
                labelId="demo-simple-select-helper-label"
                id="demo-simple-select-helper"
                value={gen} sx={{ fontSize: fontsize }}
                label="Gender"
                onChange={(e) => { setGen(e.target.value) }}
              >
                <MenuItem value="" sx={{ fontSize: fontsize }}>
                  <em>None</em>
                </MenuItem>
                <MenuItem value="Male" sx={{ fontSize: fontsize }}>Male</MenuItem>
                <MenuItem value="Female" sx={{ fontSize: fontsize }}>Female</MenuItem>
                <MenuItem value="Other" sx={{ fontSize: fontsize }}>Other</MenuItem>
              </Select>
            </FormControl>
          </div>

          <div className="mt-3 input-group-lg p-0">
            {/* {imglmtexc && <label htmlFor="user_image" className="form-label text-danger"> Image size exceeded!!</label>} */}
            <TextField required focused label="Your image" type="file" fullWidth id="user_image" variant="standard" name="user_image" InputProps={fontS}
              InputLabelProps={fontS} onChange={event => {
                const image = event.target.files[0];
                if (image && image.size > 2 * 1024 * 1024) setImglmtexc(true);
                else setImglmtexc(false);
                setUser_image(image);
              }}/>
            <div className='d-flex flex-row justify-content-between'>
              <div className="form-text p-0 m-0">max image size is 2MB</div>
              {imglmtexc && <label htmlFor="user_image" className="p-0 m-0 text-danger form-text"> Image size exceeded!!</label>}
            </div>
          </div>

          <div className='d-grid mt-5'>
            {notice && <p role="status">{notice}</p>}
            <button disabled={sending} type="submit" className="btn btn-primary btn-lg">Sign up</button>
          </div>
          <div className='m-0 mt-4 fs-6 text-center'>
            <p className='text-muted d-inline'>Already have an Account? </p> <Link className="" to="/login">Signin</Link>
          </div>

        </form>
      </div>
    </div>
  )
}

export default Signup