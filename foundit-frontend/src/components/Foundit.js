import React,{useContext,useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import Itemcontext from '../context APIs/items/Itemcontext';
import {api,host} from '../api';

const books=['To Buy','To Sell'], lost=['Lost','Found'];
const includes=(value,query)=>(value || '').toLowerCase().includes((query || '').trim().toLowerCase());

export default function Listings({mode='books',showAlert}){
  const {userData}=useContext(Itemcontext);
  const [rows,setRows]=useState(null), [edit,setEdit]=useState(null);
  const [filters,setFilters]=useState({}), [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const admin=mode==='admin', searching=mode==='lost';
  const statuses=admin?[...books,...lost]:searching?lost:books;
  useEffect(()=>{
    let active=true;
    api('item/getAllItems').then(d=>{if(active)setRows(d.allitems)})
      .catch(e=>{if(active)setError(e.message)});
    return ()=>{active=false};
  },[mode]);
  const items=(rows||[]).filter(i=>statuses.includes(i.status));
  const visible=items.filter(i=>includes(i.name,filters.name) && includes(i.place,filters.place) &&
    includes(i.type,filters.type) && (!filters.status || filters.status===i.status) &&
    (!filters.date || i.date?.slice(0,10)===filters.date) && (!filters.mine || i.user===userData?._id));
  async function save(event){
    event.preventDefault();
    if(busy)return;
    const data=new FormData(event.currentTarget);
    if(!data.get('image')?.size)data.delete('image');
    setBusy(true);
    try {
      const d=edit._id ? await api('item/updateItem/'+edit._id+'/'+encodeURIComponent(edit.public_id),'PUT',data)
        : await api('item/uploaditem','POST',data);
      const row=d.item || d.savedItem;
      setRows(old=>[row,...old.filter(x=>x._id!==row._id)]);
      setEdit(null); setFilters({}); showAlert('Listing saved.','success');
    }catch(e){showAlert(e.message,'danger')}finally{setBusy(false)}
  }
  async function remove(i){
    if(!window.confirm('Delete this listing?'))return;
    try{
      await api('item/deleteItem/'+i._id+'/'+encodeURIComponent(i.public_id),'DELETE');
      setRows(old=>old.filter(x=>x._id!==i._id));setEdit(null);
      showAlert('Listing deleted.','success');
    }catch(e){showAlert(e.message,'danger')}
  }
  const filter=k=>({value:filters[k]||'',onChange:e=>setFilters({...filters,[k]:e.target.value})});
  if(error)return <p role="alert">{error}</p>;
  if(!rows)return <p>Loading listings…</p>;
  return <main className="container py-4">
    <div className="d-flex justify-content-between align-items-center mb-3">
      <h2><i className={admin?"bi bi-grid":searching?"bi bi-search":"bi bi-book"}/>{admin?'All listings':searching?'Lost & Found':'Book Store'}</h2>
      {!admin && <button className="btn btn-primary" onClick={()=>setEdit({})}><i className="bi bi-plus-lg"/>{searching?'Report item':'Add book'}</button>}
    </div>
    {edit && <form key={edit._id || 'new'} className="card p-3 mb-4" onSubmit={save}>
      <h4>{edit._id?'Edit listing':'New listing'}</h4>
      <label>Name<input className="form-control" name="name" required minLength={2} defaultValue={edit.name}/></label>
      <label>Status<select className="form-select" name="status" defaultValue={edit.status}>{statuses.map(x=><option key={x}>{x}</option>)}</select></label>
      {searching && ['type','place'].map(k=><label key={k}>{k==='type'?'Type':'Place'}<input className="form-control" name={k} required defaultValue={edit[k]}/></label>)}
      <label>Date<input className="form-control" name="date" type="date" required defaultValue={edit.date?.slice(0,10)||new Date().toISOString().slice(0,10)}/></label>
      <label>Description<textarea className="form-control" name="description" defaultValue={edit.description}/></label>
      <label>Image (PNG or JPEG, up to 2 MB){edit._id?' · optional replacement':''}
        <input className="form-control" type="file" name="image" accept="image/jpeg,image/png" required={!edit._id}/></label>
      <div className="mt-3"><button disabled={busy} className="btn btn-primary">Save listing</button>
      <button type="button" disabled={busy} className="btn btn-light" onClick={()=>setEdit(null)}>Cancel</button></div>
    </form>}
    <div className="row g-2 mb-3 filters">
      {(searching||admin?['name','type','place','date']:['name']).map(k=><label className="col-sm" key={k}>Search {k}
        <input type={k==='date'?'date':'search'} className="form-control" {...filter(k)}/></label>)}
      <label className="col-sm">Filter status<select className="form-select" {...filter('status')}><option value="">All ({items.length})</option>
      {statuses.map(x=><option key={x} value={x}>{x} ({items.filter(i=>i.status===x).length})</option>)}</select></label>
    </div>
    {!admin && <label><input type="checkbox" checked={!!filters.mine} onChange={e=>setFilters({...filters,mine:e.target.checked})}/> My listings only</label>}
    <button className="btn btn-link" onClick={()=>setFilters({})}>Reset filters</button>
    {!visible.length && <p>No matching listings.</p>}
    <div className="row g-3 listings">{visible.map(i=><article className="col-md-4" key={i._id}>
      <div className="card p-3 h-100">
        <img alt={i.name} style={{height:180,objectFit:'contain'}} src={i.image_name.startsWith('/')?host+i.image_name:i.image_name}/>
        <h4 className="mt-2">{i.name}</h4><strong>{i.status}</strong>
        <p>{[i.type,i.place,i.date?.slice(0,10)].filter(Boolean).join(' · ')}</p>
        <p>{i.description}</p><Link to={'/ViewItem/'+i._id+'/'+i.user}>View details</Link>
        <div>{!admin && userData?._id===i.user && <button className="btn btn-link" onClick={()=>{setEdit(i);window.scrollTo(0,0)}}>Edit</button>}
        {(admin || userData?._id===i.user) && <button className="btn btn-link text-danger" onClick={()=>remove(i)}>Delete</button>}</div>
      </div></article>)}</div>
  </main>
}
