import {useState} from 'react'
const base=(import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV?'http://127.0.0.1:8000/api':'/api')).replace(/\/+$/,'')
const schemas={
 categorias:[['nombre','Nombre','text'],['descripcion','Descripción','text']],
 herramientas:[['codigo','Código','text'],['nombre','Nombre','text'],['estado','Estado','estado'],['categoria','Categoría','categorias']],
 contratistas:[['nombre','Nombre','text'],['rut','RUT','text']],
 prestamos:[['herramienta','Herramienta','herramientas'],['contratista','Contratista','contratistas'],['fecha_entrega','Entrega','date'],['fecha_limite','Límite','date'],['fecha_devolucion','Devolución','date']]
}
const labels={categorias:'Categorías',herramientas:'Herramientas',contratistas:'Contratistas',prestamos:'Préstamos'}
const inputStyle='w-full rounded-lg border border-slate-300 px-3 py-2'
const buttonStyle='rounded-lg bg-slate-900 text-white px-4 py-2 disabled:opacity-50'
const emptyForm=(resource)=>Object.fromEntries(schemas[resource].map(([k])=>[k,k==='estado'?'disponible':'']))
export default function App(){
 const [token,setToken]=useState('')
 const [username,setUsername]=useState('')
 const [password,setPassword]=useState('')
 const [resource,setResource]=useState('herramientas')
 const [rows,setRows]=useState([])
 const [options,setOptions]=useState({})
 const [form,setForm]=useState(emptyForm('herramientas'))
 const [editing,setEditing]=useState(null)
 const [error,setError]=useState('')
 const [notice,setNotice]=useState('')
 const [busy,setBusy]=useState(false)
 async function api(path,method='GET',body,auth=token){
   const response=await fetch(base+'/'+path,{method,headers:{Accept:'application/json',...(body!==undefined?{'Content-Type':'application/json'}:{}),...(auth?{Authorization:'Bearer '+auth}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})})
   if(response.status===204)return null
   const data=await response.json().catch(()=>({detail:'Respuesta no válida del servidor'}))
   if(!response.ok)throw new Error(response.status+' '+(typeof data.detail==='string'?data.detail:JSON.stringify(data)))
   return data
 }
 async function perform(fn){setBusy(true);setError('');setNotice('');try{await fn()}catch(e){setError(e.message)}finally{setBusy(false)}}
 async function load(name,auth=token){
   const data=await api(name+'/','GET',undefined,auth)
   setRows(data)
   const related=[...new Set(schemas[name].map(f=>f[2]).filter(t=>t in schemas))]
   const pairs=await Promise.all(related.map(async t=>[t,await api(t+'/','GET',undefined,auth).catch(()=>[])]))
   setOptions(Object.fromEntries(pairs))
 }
 function select(name){setResource(name);setEditing(null);setForm(emptyForm(name));setRows([]);setOptions({});perform(()=>load(name))}
 function reset(){setEditing(null);setForm(emptyForm(resource))}
 function logout(){setToken('');setUsername('');setPassword('');setRows([]);setOptions({});reset();setError('');setNotice('')}
 async function login(e){e.preventDefault();await perform(async()=>{const data=await api('token/','POST',{username,password},'');setToken(data.access);setPassword('');await load(resource,data.access)})}
 async function save(e){e.preventDefault();await perform(async()=>{
   const payload={...form}
   for(const [key,,type] of schemas[resource]){
     if(type in schemas)payload[key]=payload[key]===''?null:Number(payload[key])
     if(key==='fecha_devolucion'&&payload[key]==='')payload[key]=null
   }
   await api(resource+'/'+(editing!==null?editing+'/':''),editing!==null?'PATCH':'POST',payload)
   reset();setNotice('Registro guardado en la base de datos.');await load(resource)
 })}
 function edit(row){setEditing(row.id);setForm(Object.fromEntries(schemas[resource].map(([k])=>[k,row[k]??''])));setError('');setNotice('')}
 function remove(row){if(!window.confirm('¿Eliminar este registro?'))return;perform(async()=>{await api(resource+'/'+row.id+'/','DELETE');reset();setNotice('Registro eliminado.');await load(resource)})}
 function display(row,key,type){const value=row[key];if(value===null||value==='')return '—';if(type in schemas){const found=(options[type]||[]).find(x=>x.id===value);return found?found.nombre||found.codigo:value}return value}
 return <div className="min-h-screen"><header className="bg-slate-950 text-white p-6"><div className="max-w-6xl mx-auto flex justify-between items-center"><div><p className="text-amber-400 uppercase tracking-widest text-xs">Gestión de activos</p><h1 className="text-3xl font-bold">BuildCorp</h1></div>{token&&<button disabled={busy} onClick={logout} className="border rounded px-3 py-2">Cerrar sesión</button>}</div></header>
 <main className="max-w-6xl mx-auto p-5">
 {error&&<p role="alert" className="bg-red-100 text-red-900 rounded p-3 mb-4 break-words">{error}</p>}
 {notice&&<p role="status" className="bg-emerald-100 text-emerald-900 rounded p-3 mb-4">{notice}</p>}
 {!token?<form onSubmit={login} className="bg-white rounded-xl p-6 shadow-sm max-w-md mx-auto mt-8 space-y-4"><h2 className="text-xl font-bold">Iniciar sesión</h2><label className="block">Usuario<input required autoComplete="username" className={inputStyle} value={username} onChange={e=>setUsername(e.target.value)}/></label><label className="block">Contraseña<input required type="password" autoComplete="current-password" className={inputStyle} value={password} onChange={e=>setPassword(e.target.value)}/></label><button disabled={busy} className={buttonStyle}>{busy?'Conectando…':'Ingresar'}</button></form>:<>
 <nav className="flex flex-wrap gap-2 mb-5">{Object.keys(schemas).map(name=><button disabled={busy} key={name} onClick={()=>select(name)} className={'rounded-lg px-4 py-2 '+(name===resource?'bg-amber-400 font-semibold':'bg-white border')}>{labels[name]}</button>)}</nav>
 <section className="bg-white rounded-xl p-5 mb-5 border"><h2 className="text-xl font-bold mb-4">{editing!==null?'Editar':'Registrar'} · {labels[resource]}</h2>
 <form onSubmit={save} className="grid sm:grid-cols-2 gap-4">{schemas[resource].map(([key,label,type])=><label key={key}>{label}{type==='estado'?<select className={inputStyle} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}><option value="disponible">Disponible</option><option value="en_uso">En uso</option><option value="baja">Dado de baja</option></select>:type in schemas?<select required={key!=='categoria'} className={inputStyle} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}><option value="">Seleccionar</option>{(options[type]||[]).map(o=><option key={o.id} value={o.id}>{o.nombre||o.codigo}</option>)}</select>:<input type={type} required={!['descripcion','fecha_devolucion'].includes(key)} className={inputStyle} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}/>}</label>)}
 <div className="flex gap-2"><button disabled={busy} className={buttonStyle}>Guardar</button><button type="button" disabled={busy} onClick={reset} className="border rounded px-4 py-2">Cancelar</button></div></form></section>
 <section className="bg-white rounded-xl border overflow-x-auto"><div className="p-5 flex justify-between"><h2 className="font-bold text-xl">{labels[resource]} ({rows.length})</h2><button disabled={busy} onClick={()=>perform(()=>load(resource))} className="border rounded px-3 py-2">Actualizar</button></div><table className="w-full text-left text-sm"><thead className="bg-slate-100"><tr>{schemas[resource].map(([key,label])=><th scope="col" key={key} className="p-3">{label}</th>)}<th scope="col" className="p-3">Acciones</th></tr></thead><tbody>{rows.map(row=><tr key={row.id} className="border-t">{schemas[resource].map(([key,,type])=><td key={key} className="p-3">{display(row,key,type)}</td>)}<td className="p-3 whitespace-nowrap"><button disabled={busy} onClick={()=>edit(row)} className="mr-3 underline">Editar</button><button disabled={busy} onClick={()=>remove(row)} className="text-red-700 underline">Eliminar</button></td></tr>)}{!rows.length&&<tr><td className="p-6 text-center" colSpan={schemas[resource].length+1}>{busy?'Cargando…':'Sin registros'}</td></tr>}</tbody></table></section></>}
 </main></div>
}
