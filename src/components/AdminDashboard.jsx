import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function AdminDashboard(){
  const [products,setProducts]=useState([])
  const [form,setForm]=useState({name:'',category:'shirts',comment:'',sizes:'["S","M","L"]',price:10000})
  const [files,setFiles]=useState([])
  const token = localStorage.getItem('shopers_admin_token')
  useEffect(()=>{ fetch(); },[])
  async function fetch(){ try{ const res = await axios.get('http://localhost:5000/api/products'); setProducts(res.data) }catch(err){ console.error(err) } }
  async function create(e){
    e.preventDefault()
    try{
      const fd = new FormData()
      fd.append('name', form.name)
      fd.append('category', form.category)
      fd.append('comment', form.comment)
      fd.append('sizes', form.sizes)
      fd.append('price', form.price)
      for(const f of files) fd.append('images', f)
      await axios.post('http://localhost:5000/api/products', fd, { headers: { Authorization: 'Bearer ' + token } })
      alert('Created'); setFiles([]); setForm({name:'',category:'shirts',comment:'',sizes:'["S","M","L"]',price:10000}); fetch()
    }catch(err){ console.error(err); alert('Create failed') }
  }
  return (
    <div style={{padding:20}}>
      <h2>Admin dashboard</h2>
      <form onSubmit={create} className="admin-form">
        <input className="form-input" placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} />
        <input className="form-input" placeholder="Category" value={form.category} onChange={e=>setForm({...form,category:e.target.value})} />
        <input className="form-input" placeholder="Sizes (JSON)" value={form.sizes} onChange={e=>setForm({...form,sizes:e.target.value})} />
        <input className="form-input" placeholder="Price" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} />
        <textarea className="form-input" placeholder="Comment" value={form.comment} onChange={e=>setForm({...form,comment:e.target.value})}></textarea>
        <input type="file" multiple onChange={e=>setFiles(e.target.files)} />
        <button style={{marginTop:8,background:'#0b6ef6',color:'white',padding:8,borderRadius:6,border:'none'}}>Create product</button>
      </form>
      <h3 style={{marginTop:16}}>Products</h3>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:12}}>
        {products.map(p=> (
          <div key={p.id} className="card">
            <img src={ p.images && p.images[0] ? 'http://localhost:5000'+p.images[0] : '' } alt={p.name} style={{width:'100%',height:120,objectFit:'cover'}} />
            <div style={{fontWeight:700}}>{p.name}</div>
            <div className="small">UGX {p.price}</div>
          </div>
        ))}
      </div>
    </div>
  )
}