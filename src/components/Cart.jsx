import React, { useContext, useState } from 'react'
import { CartContext } from '../context/CartContext'
import axios from 'axios'

export default function CartPanel(){
  const { cart, increment, decrement, removeItem, clearCart, deliveryFeePerItem } = useContext(CartContext)
  const [open, setOpen] = useState(false)
  const [name,setName]=useState(''); const [phone,setPhone]=useState(''); const [area,setArea]=useState('Kampala Central'); const [other,setOther]=useState('')

  const feeTotal = cart.reduce((s,i)=> s + deliveryFeePerItem * i.quantity, 0)
  const total = cart.reduce((s,i)=> s + i.price * i.quantity, 0) + feeTotal

  async function buy(){
    if(!name||!phone) return alert('Enter name and phone')
    const payload = { customerName:name, phone, area, otherInfo:other, items:cart }
    try{
      const res = await axios.post('http://localhost:5000/api/orders', payload)
      alert(res.data.message + '\nOrder ID: ' + res.data.id)
      clearCart(); setOpen(false)
    }catch(err){ console.error(err); alert('Order failed') }
  }

  return (
    <div>
      <button className="cart-btn" onClick={()=>setOpen(o=>!o)}>Cart ({cart.length})</button>
      {open && (
        <div className="cart-panel">
          <h3>Your Cart</h3>
          <div style={{maxHeight:220,overflow:'auto'}}>
            {cart.map((it,idx)=>(
              <div key={idx} style={{display:'flex',gap:8,marginTop:8,alignItems:'center'}}>
                <img src={ it.images && it.images[0] ? ('http://localhost:5000'+it.images[0]) : '' } style={{width:56,height:56,objectFit:'cover'}}/>
                <div style={{flex:1}}>
                  <div style={{fontWeight:700}}>{it.name}</div>
                  <div className="small">Size: {it.size}</div>
                  <div className="small">UGX {it.price}</div>
                  <div style={{marginTop:6}}>
                    <button onClick={()=>decrement(it.id)}>-</button>
                    <span style={{margin:'0 8px'}}>{it.quantity}</span>
                    <button onClick={()=>increment(it.id)}>+</button>
                    <button style={{marginLeft:8,background:'crimson',color:'white'}} onClick={()=>removeItem(it.id)}>Remove</button>
                  </div>
                  <div className="small">Delivery: UGX {deliveryFeePerItem * it.quantity}</div>
                </div>
              </div>
            ))}
          </div>
          <div style={{marginTop:8}}>
            <input className="form-input" placeholder="Full name" value={name} onChange={e=>setName(e.target.value)} />
            <input className="form-input" placeholder="Phone" value={phone} onChange={e=>setPhone(e.target.value)} />
            <select className="form-input" value={area} onChange={e=>setArea(e.target.value)}>
              <option>Kampala Central</option>
              <option>Makindye</option>
              <option>Nakawa</option>
              <option>Kawempe</option>
              <option>Rubaga</option>
            </select>
            <input className="form-input" placeholder="Other delivery info" value={other} onChange={e=>setOther(e.target.value)} />
            <div style={{marginTop:8,fontWeight:700}}>Delivery total: UGX {feeTotal}</div>
            <div style={{fontWeight:800}}>Total: UGX {total}</div>
            <button onClick={buy} style={{marginTop:8,background:'#16a34a',color:'white',padding:8,borderRadius:6,border:'none',cursor:'pointer'}}>Buy now</button>
            <p className="small">You will be contacted for verification.</p>
          </div>
        </div>
      )}
    </div>
  )
}