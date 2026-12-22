import { render, screen, fireEvent, act } from '@testing-library/react';
import App from './App';
beforeEach(()=>{localStorage.clear();global.fetch=jest.fn()});
afterEach(()=>{delete global.fetch});
const openPage=path=>{window.history.replaceState({},'',path);render(<App/>)};
test.each(['/foundit','/placement','/ExpForm','/academic','/search','/admin/allUsers','/admin/allItems'])('guest redirected from %s',path=>{
  openPage(path);
  expect(window.location.pathname).toBe('/login');
  expect(screen.getByRole('button',{name:'Login'})).toBeInTheDocument();
  expect(fetch).not.toHaveBeenCalled();
});
test('bad email and short password stay on the form',()=>{
  openPage('/login');
  const email=screen.getByRole('textbox',{name:/Email/});
  const form=screen.getByRole('form',{name:'Sign in'});
  fireEvent.change(email,{target:{value:'invalid'}});
  fireEvent.submit(form);
  expect(screen.getByRole('alert')).toHaveTextContent(/valid email/i);
  fireEvent.change(email,{target:{value:'student@nitt.edu'}});
  fireEvent.submit(form);
  expect(screen.getByRole('alert')).toHaveTextContent(/at least 5/i);
  expect(fetch).not.toHaveBeenCalled();
});
test('empty placements allow a first entry',async()=>{
  localStorage.setItem('auth_token','test');
  fetch.mockImplementation(async url=>({ok:true,json:async()=>url.endsWith('getuser')?
    {success:true,user_data:{verified:true,role:'client',name:'Demo'}}:{success:true,allitems:[]}}));
  await act(async()=>{openPage('/placement')});
  expect(await screen.findByRole('link',{name:'Add experience'})).toHaveAttribute('href','/ExpForm');
});
