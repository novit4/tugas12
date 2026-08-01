import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosInstance';
import { useAuth } from '../context/AuthContext';

const emptyForm = {
  judul: '',
  penulis: '',
  penerbit: '',
  tahunTerbit: '',
  genre: '',
  jumlahStok: 0,
  tersedia: true,
};

function BookList() {
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const loadBooks = async (q = '') => {
    try {
      setLoading(true);
      const res = await api.get('/api/v1/books', { params: q ? { search: q } : {} });
      setBooks(res.data);
    } catch (err) {
      setError('Gagal memuat data buku');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    const payload = {
      ...form,
      tahunTerbit: form.tahunTerbit ? Number(form.tahunTerbit) : undefined,
      jumlahStok: Number(form.jumlahStok),
    };
    try {
      if (editingId) {
        await api.put(`/api/v1/books/${editingId}`, payload);
      } else {
        await api.post('/api/v1/books', payload);
      }
      resetForm();
      loadBooks(search);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan data buku');
    }
  };

  const handleEdit = (book) => {
    setForm({
      judul: book.judul,
      penulis: book.penulis,
      penerbit: book.penerbit || '',
      tahunTerbit: book.tahunTerbit || '',
      genre: book.genre || '',
      jumlahStok: book.jumlahStok,
      tersedia: book.tersedia,
    });
    setEditingId(book.id);
  };

  const handleDelete = async (id) => {
    if (!confirm('Hapus buku ini dari koleksi?')) return;
    try {
      await api.delete(`/api/v1/books/${id}`);
      loadBooks(search);
    } catch (err) {
      setError('Gagal menghapus buku');
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadBooks(search);
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <h1 style={{ margin: 0 }}>📚 Koleksi Buku Perpustakaan</h1>
        <div style={styles.headerRight}>
          <span>Anggota: <strong>{user?.name}</strong></span>
          <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      </header>

      {error && <div style={styles.error}>⚠️ {error}</div>}

      <form onSubmit={handleSubmit} style={styles.form}>
        <input name="judul" placeholder="Judul buku" value={form.judul} onChange={handleChange} style={styles.input} required />
        <input name="penulis" placeholder="Penulis" value={form.penulis} onChange={handleChange} style={styles.input} required />
        <input name="penerbit" placeholder="Penerbit" value={form.penerbit} onChange={handleChange} style={styles.input} />
        <input name="tahunTerbit" type="number" placeholder="Tahun terbit" value={form.tahunTerbit} onChange={handleChange} style={styles.input} />
        <input name="genre" placeholder="Genre" value={form.genre} onChange={handleChange} style={styles.input} />
        <input name="jumlahStok" type="number" placeholder="Jumlah stok" value={form.jumlahStok} onChange={handleChange} style={styles.input} />
        <label style={styles.checkboxLabel}>
          <input type="checkbox" name="tersedia" checked={form.tersedia} onChange={handleChange} />
          Tersedia dipinjam
        </label>
        <button type="submit" style={styles.primaryBtn}>{editingId ? 'Update' : 'Tambah'} Buku</button>
        {editingId && <button type="button" onClick={resetForm} style={styles.secondaryBtn}>Batal</button>}
      </form>

      <form onSubmit={handleSearch} style={styles.searchForm}>
        <input placeholder="Cari judul atau penulis..." value={search} onChange={(e) => setSearch(e.target.value)} style={styles.input} />
        <button type="submit" style={styles.secondaryBtn}>Cari</button>
      </form>

      {loading ? (
        <p>Memuat...</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Judul</th>
              <th style={styles.th}>Penulis</th>
              <th style={styles.th}>Penerbit</th>
              <th style={styles.th}>Tahun</th>
              <th style={styles.th}>Genre</th>
              <th style={styles.th}>Stok</th>
              <th style={styles.th}>Tersedia</th>
              <th style={styles.th}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {books.map((b) => (
              <tr key={b.id}>
                <td style={styles.td}>{b.judul}</td>
                <td style={styles.td}>{b.penulis}</td>
                <td style={styles.td}>{b.penerbit || '-'}</td>
                <td style={styles.td}>{b.tahunTerbit || '-'}</td>
                <td style={styles.td}>{b.genre || '-'}</td>
                <td style={styles.td}>{b.jumlahStok}</td>
                <td style={styles.td}>{b.tersedia ? '✅' : '❌'}</td>
                <td style={styles.td}>
                  <button onClick={() => handleEdit(b)} style={styles.editBtn}>Edit</button>
                  <button onClick={() => handleDelete(b.id)} style={styles.deleteBtn}>Hapus</button>
                </td>
              </tr>
            ))}
            {books.length === 0 && (
              <tr><td colSpan={8} style={{ ...styles.td, textAlign: 'center' }}>Belum ada buku dalam koleksi</td></tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}

const styles = {
  page: { maxWidth: 1000, margin: '0 auto', padding: '24px', fontFamily: 'sans-serif' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  headerRight: { display: 'flex', alignItems: 'center', gap: 12 },
  logoutBtn: { padding: '8px 16px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer' },
  error: { backgroundColor: '#f8d7da', color: '#dc3545', padding: 12, borderRadius: 6, marginBottom: 16 },
  form: { display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 16, alignItems: 'center' },
  searchForm: { display: 'flex', gap: 10, marginBottom: 16 },
  input: { padding: '8px 10px', border: '1px solid #ccc', borderRadius: 6, fontSize: 14, flex: '1 1 140px' },
  checkboxLabel: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 },
  primaryBtn: { padding: '9px 16px', backgroundColor: '#6f42c1', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer' },
  secondaryBtn: { padding: '9px 16px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer' },
  editBtn: { padding: '6px 12px', backgroundColor: '#ffc107', border: 'none', borderRadius: 4, marginRight: 6, cursor: 'pointer' },
  deleteBtn: { padding: '6px 12px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', borderBottom: '2px solid #ddd', padding: 10, backgroundColor: '#f8f4fc' },
  td: { borderBottom: '1px solid #eee', padding: 10 },
};

export default BookList;
