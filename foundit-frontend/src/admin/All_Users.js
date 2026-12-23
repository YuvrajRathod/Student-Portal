import {useEffect,useState} from 'react';
import {api} from '../api';
export default function Users({showAlert}){
  const [rows,setRows]=useState([]), [query,setQuery]=useState(''), [filter,setFilter]=useState('All');
  const [busy,setBusy]=useState(false);
  useEffect(()=>{api('auth/getAllUsers').then(d=>setRows(d.users)).catch(e=>showAlert(e.message,'danger'))},[showAlert]);
  async function toggle(u){
    if(!window.confirm((u.isBlocked?'Unblock ':'Block ')+u.name+'?'))return;
    setBusy(true);
    try{
      const result=await api('auth/blockAUser/'+u._id,'POST');
      setRows(old=>old.map(x=>x._id===u._id?{...x,isBlocked:result.newStatus.isBlocked}:x));
    }catch(e){showAlert(e.message,'danger')}finally{setBusy(false)}
  }
  const tests={All:()=>true,Blocked:u=>u.isBlocked,Active:u=>!u.isBlocked,Verified:u=>u.verified,Unverified:u=>!u.verified};
  return <main className="container py-4"><h2><i className="bi bi-people"/>Users ({rows.length})</h2>
    <label>Search users<input className="form-control" type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label>
    <label>Account status<select className="form-select" value={filter} onChange={e=>setFilter(e.target.value)}>{Object.keys(tests).map(k=><option key={k} value={k}>{k} ({rows.filter(tests[k]).length})</option>)}</select></label>
    <div className="table-responsive"><table className="table"><thead><tr>{['Name','Email','Department','Phone','Gender','Role','Verified','Action'].map(k=><th key={k}>{k}</th>)}</tr></thead>
    <tbody>{rows.filter(tests[filter]).filter(u=>(u.name+' '+u.email).toLowerCase().includes(query.trim().toLowerCase())).map(u=><tr key={u._id}>
      <td>{u.name}</td><td>{u.email}</td><td>{u.department}</td><td>{u.mobile_no}</td><td>{u.gender}</td><td>{u.role}</td><td>{u.verified?'Yes':'No'}</td>
      <td>{u.role==='client' && <button disabled={busy} className="btn btn-outline-primary" onClick={()=>toggle(u)}>{u.isBlocked?'Unblock':'Block'}</button>}</td>
    </tr>)}</tbody></table></div></main>
}
