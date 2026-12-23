import {useState,useEffect} from 'react';
import {Link} from 'react-router-dom';
import {api} from '../api';
import PlacementItem from './PlacementItem';
export default function Placement({showAlert}){
  const [rows,setRows]=useState([]),[query,setQuery]=useState('');
  useEffect(()=>{api('item/fetchPlacements','POST').then(d=>setRows(d.allitems)).catch(e=>showAlert(e.message,'danger'))},[showAlert]);
  const filtered=rows.filter(i=>i.company_name.toLowerCase().includes(query.trim().toLowerCase()));
  return <main className="container py-4">
    <h2><i className="bi bi-briefcase"/>Placement experiences</h2>
    <Link className="btn btn-primary my-3" to="/ExpForm">Add experience</Link>
    <label className="d-block">Search by company<input type="search" className="form-control" value={query} onChange={e=>setQuery(e.target.value)}/></label>
    {!filtered.length?<p>No matching experiences.</p>:<div className="table-responsive"><table className="table">
      <thead><tr>{['Student','Company','Date','Profile','Intern/FTE','Rounds','Selected','Experience'].map(k=><th key={k}>{k}</th>)}</tr></thead>
      {filtered.map(i=><PlacementItem key={i._id} item={{...i,date:i.date.slice(0,10)}}/>)}
    </table></div>}
  </main>
}
