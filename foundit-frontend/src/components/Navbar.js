import {useState,useEffect,useContext} from 'react';
import {NavLink, Link,useLocation,useNavigate} from 'react-router-dom';
import Itemcontext from '../context APIs/items/Itemcontext';
export const pages=[['/','Home'],['/foundit','Book Store'],['/search','Lost & Found'],['/placement','Placements'],['/academic','Academics'],['/about','About']];
export function Brand(){
  return <Link to="/" className="brand"><img src="/mark.svg" alt="" width="40" height="40"/>Student Portal</Link>
}
export default function Navbar({alert,showAlert,admin=false}){
  const {userData,getUser,clearItems}=useContext(Itemcontext);
  const [open,setOpen]=useState(false);
  const {pathname}=useLocation(),navigate=useNavigate();
  const signed=!!localStorage.getItem('auth_token') && userData.verified;
  useEffect(()=>{getUser()},[getUser]);
  useEffect(()=>{setOpen(false);if(window.scrollY)window.scrollTo(0,0)},[pathname]);
  const links=admin?[['/','Home'],['/admin/allItems','Listings'],['/admin/allUsers','Users']]:
    signed && userData.role==='admin'?[...pages,['/admin/allItems','Admin']]:pages;
  function logout(){
    localStorage.removeItem('auth_token');clearItems();navigate('/login');showAlert('You’re signed out.','success');
  }
  return <header className="top" onKeyDown={e=>{if(e.key==='Escape')setOpen(false)}}>
    <div className="wrap topInner">
      <Brand/>
      <button aria-expanded={open} aria-controls="menu" aria-label="Toggle navigation" className="toggle" onClick={()=>setOpen(!open)}><i className={'bi bi-'+(open?'x-lg':'list')}/></button>
      <nav aria-label="Main" id="menu" className={open?'expanded':''} onClick={e=>{if(e.target.closest('a,button'))setOpen(false)}}>
        <div className="navlinks">{links.map(([path,title])=><NavLink end key={path} to={path}>{title}</NavLink>)}</div>
        <div className="account">{signed?<><span title={userData.name} className="avatar">{userData.name.slice(0,1).toUpperCase()}</span><button className="outline" onClick={logout}>Logout</button></>:<><Link to="/login">Login</Link><Link className="primary" to="/signup">Sign up <i className="bi bi-arrow-up-right"/></Link></>}</div>
      </nav>
    </div>
    {alert && <aside role="alert" className={'toast '+alert.message}><i className={'bi bi-'+(alert.message==='success'?'check-circle':'exclamation-circle')}/>{alert.explanation}</aside>}
  </header>
}
