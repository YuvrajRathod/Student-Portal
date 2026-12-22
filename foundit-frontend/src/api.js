export const host = process.env.REACT_APP_API_URL || 'http://localhost:8000';
export async function api(path, method='GET', body, download=false) {
  const headers={auth_token:localStorage.getItem('auth_token') || ''};
  if(body && !(body instanceof FormData)){
    headers['Content-Type']='application/json';
    body=JSON.stringify(body);
  }
  const response=await fetch(host+'/api/'+path,{method,headers,body});
  if(response.status===401){
    localStorage.removeItem('auth_token');
    window.location.replace('/login');
    throw Error('Sign in again.');
  }
  if(download && response.ok) return response.blob();
  if(response.status===413) throw Error('File exceeds the 10 MB limit.');
  const data=await response.json();
  if(!response.ok || !data.success) throw Error(data.message || 'Request failed.');
  return data;
}
