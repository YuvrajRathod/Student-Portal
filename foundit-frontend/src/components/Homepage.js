import {Link} from 'react-router-dom';
import {useContext} from 'react';
import Itemcontext from '../context APIs/items/Itemcontext';
const services=[
  ['/foundit','book','Book Store','Buy and sell textbooks directly with other students.'],
  ['/search','search','Lost & Found','Report a missing item or help return one you found.'],
  ['/placement','briefcase','Placements','Read interview experiences and share your own.'],
  ['/academic','journal-text','Academics','Find class notes, papers and presentations.']
];
export function Services(){
 return <section className="wrap explore" id="explore">
   <h2>Explore the portal</h2>
   <div className="tiles">{services.map(([path,icon,name,copy])=><Link className="tile" key={path} to={path}>
     <span className="tileIcon"><i className={'bi bi-'+icon}/></span><i className="bi bi-arrow-up-right jump"/>
     <h3>{name}</h3><p>{copy}</p></Link>)}</div>
 </section>
}
export default function Homepage(){
 const {userData}=useContext(Itemcontext);
 return <main><section className="hero">
   <div className="heroArt"/><div className="wrap heroInner">
    <div className="eyebrow"><span/>NIT Tiruchirappalli</div>
    <h1>Campus life,<br/><em>in one place.</em></h1>
    <p>Exchange books, find lost items, share notes and get placement tips from fellow NIT Trichy students.</p>
    <div className="actions">{userData.verified?<a href="#explore" className="primary">Explore services <i className="bi bi-arrow-down"/></a>:<Link className="primary" to="/signup">Get started <i className="bi bi-arrow-right"/></Link>}
      <Link to="/about" className="outline">About the portal</Link></div>
   </div></section><Services/></main>
}
