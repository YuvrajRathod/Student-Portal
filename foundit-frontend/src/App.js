import React, { useState, useContext, useCallback } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, useLocation } from "react-router-dom";

import Homepage from "./components/Homepage";
import About from "./components/About";
import Search from "./components/Search";
import Login from "./components/Login";
import Signup from "./components/Signup";
import User from './User';

import AllItems from "./admin/All_Items";
import AllUsers from "./admin/All_Users";
import Admin from './Admin';

import Itemstates from "./context APIs/items/Itemstates";
import Emailverified from "./components/Emailverified";
import ViewItem from "./components/ViewItem";
import Academic from "./components/Academic";
import Placement from "./components/Placement";
import Foundit from "./components/Foundit";
import Details from './components/Details'
import ExpForm from './components/ExpForm'

import Itemcontext from './context APIs/items/Itemcontext';
function Protected({admin=false}){
  const {pathname}=useLocation();
  const {userData,error}=useContext(Itemcontext);
  if(!localStorage.getItem('auth_token'))return <Navigate to="/login" replace state={{from:pathname}}/>;
  if(error)return <p role="alert">{error}</p>;
  if(!userData.verified)return <p>Loading account…</p>;
  if(admin && userData.role!=='admin')return <Navigate to="/" replace/>;
  return <Outlet/>;
}
function App() {
  const [alert, setAlert] = useState(null);
  const showAlert = useCallback((explanation, message) => {
    setAlert({
      explanation: typeof explanation === 'string' ? explanation :
        (Array.isArray(explanation) && explanation.map(e => e?.msg).filter(Boolean).join(' ')) || 'Please check your input.',
      message: message
    })
    setTimeout(() => {
      setAlert(null);
    }, 5000);
  },[]);
  return (
    <>
      <Itemstates>
        <Router>
          <Routes>
            <Route path="/" element={<User showAlert={showAlert} alert={alert} />} >
            <Route exact path="/" element={<Homepage showAlert={showAlert} />} />
            <Route exact path="about" element={<About />} />

            <Route exact path="login" element={<Login showAlert={showAlert} />} />
            <Route exact path="signup" element={<Signup showAlert={showAlert} />} />
            <Route exact path="/verify/:id/:token" element={<Emailverified showAlert={showAlert}/>} />
            <Route element={<Protected/>}>
              <Route path="search" element={<Search showAlert={showAlert}/>}/>
            <Route exact path="academic" element={<Academic showAlert={showAlert}/>} />

            <Route exact path="ExpForm" element={<ExpForm showAlert={showAlert}/>} />
            <Route exact path="placement" element={<Placement showAlert={showAlert}/>} />
            
            <Route exact path="/foundit" element={<Foundit showAlert={showAlert}/>} />
              <Route exact path="/Details/:_id/:userId" element={<Details/>} />
              <Route exact path="ViewItem/:itemId/:userId" element={<ViewItem/>} />
              </Route>
            </Route>

            <Route path="/admin" element={<Admin showAlert={showAlert} alert={alert} />}>
              <Route element={<Protected admin/>}>
              <Route index element={<Navigate to="allItems" replace/>}/>
              <Route exact path="allItems" element={<AllItems showAlert={showAlert} />} />
              <Route exact path="allUsers" element={<AllUsers showAlert={showAlert} />} />
              </Route>
            </Route>


          </Routes>
        </Router>
      </Itemstates>
    </>
  );
}

export default App;
