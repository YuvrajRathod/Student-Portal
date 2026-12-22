import {useState,useCallback} from 'react';
import Itemcontext from './Itemcontext';
import {api} from '../../api';
export default function Itemstates({children}){
  const [userData,setUser]=useState({});
  const [error,setError]=useState('');
  const getUser=useCallback(async()=>{
    const token=localStorage.getItem('auth_token');
    if(!token)return;
    try{
      const data=await api('auth/getuser','POST');
      if(token===localStorage.getItem('auth_token')){setUser(data.user_data);setError('')}
      return data;
    }catch{setError('Could not load your account. Refresh to retry.')}
  },[]);
  const clearItems=()=>{setUser({});setError('')};
  return <Itemcontext.Provider value={{userData,getUser,clearItems,error}}>{children}</Itemcontext.Provider>
}
