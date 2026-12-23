import {Link} from 'react-router-dom';
import {Brand,pages} from './Navbar';
const social=[['github','https://github.com/YuvrajRathod'],['linkedin','https://www.linkedin.com/in/yuvraj-rathod-380798183/'],['instagram','https://www.instagram.com/yuvraj_rathod26/'],['facebook','https://www.facebook.com/Yuvraj2603/']];
export default function Footer(){
 return <footer><div className="wrap">
  <div className="footGrid"><div><Brand/><p>Built by students, for students<br/>at NIT Tiruchirappalli.</p></div>
    <div><h3>Explore</h3>{pages.slice(1,3).map(([path,name])=><Link key={path} to={path}>{name}</Link>)}</div>
    <div><h3>Resources</h3>{pages.slice(3,5).map(([path,name])=><Link key={path} to={path}>{name}</Link>)}</div>
    <div><h3>Connect</h3><a href="mailto:yuvrajsanjayrathod@gmail.com">yuvrajsanjayrathod@gmail.com</a>
      <div className="social">{social.map(([key,url])=><a key={key} href={url} target="_blank" rel="noreferrer" aria-label={key}><i className={'bi bi-'+key}/></a>)}</div>
    </div>
  </div>
  <div className="credit"><span>© {new Date().getFullYear()} Student Portal</span><span>Made with <i className="bi bi-heart-fill"/> by <a href={social[1][1]}>Yuvraj Rathod</a></span></div>
 </div></footer>
}
