import {useState} from 'react';
import {Link} from 'react-router-dom';
export function Password({label='Password',name='password',onChange,signup=false}){
 const [shown,toggle]=useState(false);
 return <div className="pass"><label>{label}<input name={name} type={shown?'text':'password'} autoComplete={signup?'new-password':'current-password'} required minLength={5} maxLength={signup?16:undefined} placeholder={name==='cpassword'?'Repeat password':'Enter your password'} onChange={onChange}/></label>
 <button type="button" aria-label={(shown?'Hide ':'Show ')+label.toLowerCase()} onClick={()=>toggle(!shown)}><i className={'bi bi-eye'+(shown?'-slash':'')}/></button></div>
}
export default function AuthLayout({children,signup=false}){
 return <main className={'auth wrap '+(signup?'register':'')}>
   <div className="campusPanel"><div className="panelText"><div className="eyebrow"><span/>NIT Trichy</div><h2>Your campus<br/><em>community.</em></h2></div></div>
   <div className="authFields"><h1>{signup?'Create your account':'Welcome back'}</h1>
    <p>{signup?'Join the portal with your NIT Trichy email.':'Log in to your Student Portal account.'}</p>
    {children}
    <div className="switch">{signup?'Already have an account?':'New to the portal?'} <Link to={signup?'/login':'/signup'}>{signup?'Login':'Create an account'}</Link></div>
   </div>
 </main>
}
