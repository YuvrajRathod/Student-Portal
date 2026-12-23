import {useState,useEffect} from 'react';
import {api} from '../api';
export default function Academic({showAlert}){
  const [rows,setRows]=useState([]),[busy,setBusy]=useState(false);
  useEffect(()=>{api('item/fetchAllNotes','POST').then(d=>setRows(d.notes)).catch(e=>showAlert(e.message,'danger'))},[showAlert]);
  async function save(e){
    e.preventDefault();
    const form=e.currentTarget;
    setBusy(true);
    try{
      const {savedNote}=await api('item/addnotes','POST',new FormData(form));
      setRows(old=>[savedNote,...old]);form.reset();showAlert('Notes uploaded.','success');
    }catch(err){showAlert(err.message,'danger')}finally{setBusy(false)}
  }
  async function download(note){
    try{
      const blob=await api('item/notes/'+note._id,'GET',undefined,true);
      const link=document.createElement('a');
      link.href=URL.createObjectURL(blob);
      link.download=note.notes_name+'.'+note.file_name.split('.').pop();
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    }catch(err){showAlert(err.message,'danger')}
  }
  return <main className="container py-4"><h2><i className="bi bi-journal-text"/>Academic notes</h2>
    <form className="card p-3 mb-4" onSubmit={save}>
      <label>Notes name<input className="form-control" name="notes_name" required/></label>
      <label>Description<textarea className="form-control" name="description"/></label>
      <label>Document or image (under 10 MB)<input className="form-control" type="file" accept=".pdf,.txt,.doc,.docx,.ppt,.pptx,.png,.jpg,.jpeg" name="foo" required/></label>
      <div><button disabled={busy} className="btn btn-primary mt-2">Upload notes</button></div>
    </form><h3>All notes</h3>
    {!rows.length && <p>No notes yet.</p>}
    {rows.map(n=><article className="card p-3 mb-2" key={n._id}><h4>{n.notes_name}</h4>
      <p>{n.description}</p><small>{n.user_name} · {n.date.slice(0,10)}</small>
      <div><button className="btn btn-link" onClick={()=>download(n)}>Download</button></div></article>)}
  </main>
}
