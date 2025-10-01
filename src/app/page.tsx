'use client';

import { useState, useEffect, FormEvent } from 'react';

const API_URL = 'https://<TU-MOCKAPI-URL>.mockapi.io/usuarios'; 

interface Usuario {
  id: string;
  nombre: string;
  correo: string;
  rol: 'admin' | 'cliente';
}

type UsuarioFormData = Pick<Usuario, 'nombre' | 'correo' | 'rol'>;

export default function HomePage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [formData, setFormData] = useState<UsuarioFormData>({
    nombre: '',
    correo: '',
    rol: 'cliente',
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const getUsuarios = async () => {
      const response = await fetch(API_URL);
      const data = await response.json();
      setUsuarios(data);
    };
    getUsuarios();
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const isEditing = editingId !== null;
    const method = isEditing ? 'PUT' : 'POST';
    const url = isEditing ? `${API_URL}/${editingId}` : API_URL;

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    const savedUsuario = await response.json();

    if (isEditing) {
      setUsuarios(usuarios.map(u => (u.id === editingId ? savedUsuario : u)));
    } else {
      setUsuarios([...usuarios, savedUsuario]);
    }

    setEditingId(null);
    setFormData({ nombre: '', correo: '', rol: 'cliente' });
    setSearchTerm('');
  };

  const handleDelete = async (id: string) => {
    await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    setUsuarios(usuarios.filter(u => u.id !== id));
  };

  const handleEdit = (usuario: Usuario) => {
    setEditingId(usuario.id);
    setFormData({ nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol });
  };

  const handleCreateFromSearch = () => {
    setEditingId(null);
    setFormData({ nombre: searchTerm, correo: '', rol: 'cliente' });
  };

  const filteredUsuarios = usuarios.filter(usuario =>
    usuario.nombre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ fontFamily: 'sans-serif', padding: '20px', maxWidth: '800px', margin: 'auto' }}>
      <h1>Gestión de Usuarios</h1>

      {/* Formulario */}
      <form onSubmit={handleSave} style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        <input
          type="text"
          placeholder="Nombre"
          value={formData.nombre}
          onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
          required
          style={{ padding: '8px', flexGrow: 1, border: '1px solid #ccc', borderRadius: '5px' }}
        />
        <input
          type="email"
          placeholder="Correo"
          value={formData.correo}
          onChange={(e) => setFormData({ ...formData, correo: e.target.value })}
          required
          style={{ padding: '8px', flexGrow: 1, border: '1px solid #ccc', borderRadius: '5px' }}
        />
        <select
          value={formData.rol}
          onChange={(e) => setFormData({ ...formData, rol: e.target.value as Usuario['rol'] })}
          style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '5px' }}
        >
          <option value="cliente">Cliente</option>
          <option value="admin">Admin</option>
        </select>
        <button type="submit" style={{ padding: '8px 12px', cursor: 'pointer' }}>
          {editingId ? 'Actualizar' : 'Crear'}
        </button>
      </form>

      <hr style={{ margin: '20px 0' }} />

      {/* Buscador */}
      <h2>Usuarios Registrados ({filteredUsuarios.length})</h2>
      <input
        type="text"
        placeholder="🔍 Buscar por nombre..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{
          width: '100%',
          padding: '10px',
          marginBottom: '20px',
          border: '1px solid #ccc',
          borderRadius: '5px',
        }}
      />

      {/* Crear si no existe */}
      {searchTerm && filteredUsuarios.length === 0 && (
        <div
          style={{
            textAlign: 'center',
            padding: '20px',
            background: '#f9f9f9',
            borderRadius: '5px',
          }}
        >
          <p>No se encontró ningún usuario llamado "<strong>{searchTerm}</strong>".</p>
          <button onClick={handleCreateFromSearch} style={{ marginTop: '10px' }}>
            + Crear este usuario
          </button>
        </div>
      )}

      {/* Lista */}
      <div style={{ display: 'grid', gap: '10px' }}>
        {filteredUsuarios.map((usuario) => (
          <div
            key={usuario.id}
            style={{
              border: '1px solid #ccc',
              padding: '10px',
              borderRadius: '5px',
            }}
          >
            <p>
              <strong>Nombre:</strong> {usuario.nombre}
            </p>
            <p>
              <strong>Correo:</strong> {usuario.correo}
            </p>
            <p>
              <strong>Rol:</strong>{' '}
              <span
                style={{
                  color: usuario.rol === 'admin' ? 'purple' : 'blue',
                  fontWeight: 'bold',
                }}
              >
                {usuario.rol}
              </span>
            </p>
            <div style={{ marginTop: '10px' }}>
              <button onClick={() => handleEdit(usuario)} style={{ marginRight: '10px' }}>
                Editar
              </button>
              <button onClick={() => handleDelete(usuario.id)}>Borrar</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
