import {useEffect,useState} from 'react';
import {useParams,Link} from 'react-router-dom';
import {api,host} from '../api';

export default function ViewItem({placement=false}){
  const params=useParams(), id=params.itemId || params._id;
  const [data,setData]=useState(null),[error,setError]=useState('');
  useEffect(()=>{
    let active=true;
    async function load(){
      const {item}=await api('item/'+(placement?'fetchPItem':'getAItem')+'/'+id);
      if(!item)throw Error('Entry not found.');
      const {uploader}=await api('auth/getUserById/'+(item.userId||item.user),'POST');
      if(active)setData({item,uploader});
    }
    load().catch(e=>{if(active)setError(e.message)});
    return ()=>{active=false}
  },[id,placement]);
  if(error)return <p role="alert">{error}</p>;
  if(!data)return <p>Loading…</p>;
  const {item:i,uploader:u}=data;
  return <main className="container py-4">
    <Link to={placement?'/placement':['Lost','Found'].includes(i.status)?'/search':'/foundit'}>Back to list</Link>
    <h2>{i.company_name||i.name}</h2><p>{i.date.slice(0,10)}</p>
    {placement?<><h4>{i.profile} · {i.intern_or_fte}</h4><p>{i.No_rounds} rounds · {i.No_students} selected</p>
      <p style={{whiteSpace:'pre-wrap'}}>{i.round_exp}</p></>:<>
      <img style={{maxWidth:'100%',maxHeight:320}} src={i.image_name.startsWith('/')?host+i.image_name:i.image_name} alt={i.name}/>
      <p>{[i.status,i.place,i.type].filter(Boolean).join(' · ')}</p><p>{i.description}</p></>}
    {u && <section className="card p-3"><h4>{u.name}</h4><p>{u.department} · {u.email} · {u.mobile_no}</p></section>}
  </main>
}
