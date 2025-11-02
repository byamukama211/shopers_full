import React, { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

export default function AdminLogin(){
  const [u,setU]=useState('admin'), [p,setP]=useState('admin123')
  const nav = useNavigate()
  async function login(e){
    e.preventDefault()
    try{
      const res = await axios.post('http://localhost:5000/api/auth/login', { username:u, password:p })
      localStorage.setItem('shopers_admin_token', res.data.token)
      nav('/admin/dashboard')
    }catch(err){ alert('Login failed') }
  }
  return (
    <div style={{padding:20}}>
      <div className="admin-form">
        <h3>Admin login</h3>
        <form onSubmit={login}>
          <input className="form-input" value={u} onChange={e=>setU(e.target.value)} />
          <input className="form-input" type="password" value={p} onChange={e=>setP(e.target.value)} />
          <button style={{marginTop:8,background:'#0b6ef6',color:'white',padding:8,borderRadius:6,border:'none'}}>Login</button>
        </form>
      </div>
    </div>
  )
}