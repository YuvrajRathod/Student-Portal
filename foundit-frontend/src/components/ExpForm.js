import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {api} from '../api';
const fields={company_name:'Company name',profile:'Job profile',date:'Visit date',No_students:'Students selected',No_rounds:'Interview rounds',intern_or_fte:'Internship or full-time'};
export default function ExpForm({showAlert}){
  const navigate=useNavigate(),[busy,setBusy]=useState(false);
  async function save(e){
    e.preventDefault();setBusy(true);
    try{
      await api('item/addplacementexp','POST',Object.fromEntries(new FormData(e.currentTarget)));
      navigate('/placement');showAlert('Experience saved.','success');
    }catch(err){showAlert(err.message,'danger')}finally{setBusy(false)}
  }
  return <main className="container py-4"><h2><i className="bi bi-pencil"/>Add placement experience</h2><form className="card p-3" onSubmit={save}>
    {Object.entries(fields).map(([name,label])=><label key={name}>{label}<input className="form-control" name={name} required
      type={name==='date'?'date':name.startsWith('No_')?'number':'text'} min={name==='No_rounds'?1:name==='No_students'?0:undefined}/></label>)}
    <label>Interview experience<textarea className="form-control" name="round_exp" rows="5" required/></label>
    <div><button disabled={busy} className="btn btn-primary mt-3">Save experience</button></div>
  </form></main>
}
