import { useState } from 'react'

const API_BASE = (import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? 'http://127.0.0.1:8000/api' : '/api')).replace(/\/+$/, '')
const estados = { disponible: 'Disponible', en_uso: 'En uso', baja: 'Dado de baja' }
const colores = { disponible: 'bg-emerald-100 text-emerald-900', en_uso: 'bg-amber-100 text-amber-900', baja: 'bg-slate-200 text-slate-700' }

export default function App() {
  const [herramientas, setHerramientas] = useState([])
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [cargado, setCargado] = useState(false)
  const [busqueda, setBusqueda] = useState('')

  async function cargaHerramientas() {
    setCargando(true)
    setError('')
    try {
      const respuesta = await fetch(API_BASE + '/herramientas/', { headers: { Accept: 'application/json' } })
      if (!respuesta.ok) throw new Error('HTTP ' + respuesta.status)
      const datos = await respuesta.json()
      if (!Array.isArray(datos)) throw new Error('Formato de respuesta inesperado')
      setHerramientas(datos)
      setCargado(true)
    } catch (e) {
      setError('No se pudo cargar el inventario. ' + e.message)
    } finally {
      setCargando(false)
    }
  }

  const consulta = busqueda.trim().toLowerCase()
  const filtradas = herramientas.filter(dato => [dato.codigo, dato.nombre, dato.estado].some(valor => String(valor).toLowerCase().includes(consulta)))

  return (
    <div className="min-h-screen">
      <header className="bg-slate-950 text-white">
        <div className="mx-auto max-w-6xl px-5 py-7 flex items-center justify-between gap-4">
          <div><p className="text-xs font-semibold uppercase tracking-widest text-amber-400">Gestión de activos</p><h1 className="text-3xl font-bold">BuildCorp</h1><p className="mt-1 text-sm text-slate-300">Sistema de gestión de herramientas</p></div>
          <span className="rounded-full border border-slate-700 px-3 py-1 text-xs">Inventario</span>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8">
        <section className="grid gap-4 sm:grid-cols-3" aria-label="Resumen del inventario">
          {[['Total registrado', herramientas.length], ['Disponibles', herramientas.filter(h => h.estado === 'disponible').length], ['En uso', herramientas.filter(h => h.estado === 'en_uso').length]].map(([nombre, valor]) => <article key={nombre} className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-600">{nombre}</p><p className="mt-2 text-3xl font-bold">{cargado ? valor : '—'}</p></article>)}
        </section>
        <section className="mt-7 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 p-5">
            <div><h2 className="text-xl font-semibold">Herramientas</h2><p className="text-sm text-slate-500">Catálogo de solo lectura</p></div>
            <button type="button" onClick={cargaHerramientas} disabled={cargando} className="rounded-lg bg-amber-400 px-4 py-2.5 font-semibold text-slate-950 hover:bg-amber-300 disabled:opacity-60">{cargando ? 'Cargando…' : 'Cargar herramientas'}</button>
          </div>
          <div className="p-5"><label htmlFor="busqueda" className="mb-1 block text-sm font-medium">Buscar herramientas</label><input id="busqueda" value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Código, nombre o estado" className="w-full rounded-lg border border-slate-300 px-3 py-2 sm:max-w-sm"/></div>
          {error && <p role="alert" className="mx-5 mb-4 rounded-lg bg-red-50 p-3 text-red-800">{error}</p>}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-700"><tr><th scope="col" className="px-5 py-3">Código</th><th scope="col" className="px-5 py-3">Nombre</th><th scope="col" className="px-5 py-3">Estado</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {filtradas.map(dato => <tr key={dato.codigo} className="hover:bg-slate-50"><td className="px-5 py-4 font-mono">{dato.codigo}</td><td className="px-5 py-4 font-medium">{dato.nombre}</td><td className="px-5 py-4"><span className={'inline-block rounded-full px-2.5 py-1 text-xs font-semibold ' + (colores[dato.estado] || 'bg-slate-100')}>{estados[dato.estado] || dato.estado}</span></td></tr>)}
                {filtradas.length === 0 && <tr><td colSpan={3} className="px-5 py-8 text-center text-slate-500">{cargando ? 'Consultando la API…' : !cargado ? 'Presiona Cargar herramientas para consultar el inventario.' : 'No hay herramientas que coincidan.'}</td></tr>}
              </tbody>
            </table>
          </div>
          <footer className="border-t border-slate-200 px-5 py-3 text-sm text-slate-600" aria-live="polite">{cargado ? filtradas.length + ' de ' + herramientas.length + ' registros' : 'Sin datos cargados'}</footer>
        </section>
      </main>
    </div>
  )
}
