import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errorText } from '../api';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'candidate', companyName: '' });
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      const user = await register(form);
      navigate(user.role === 'recruiter' ? '/dashboard' : '/');
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <form className="panel narrow" onSubmit={submit}>
      <h1>Create your account</h1>
      <div className="seg">
        {['candidate', 'recruiter'].map((r) => (
          <button type="button" key={r} className={form.role === r ? 'on' : ''} onClick={() => setForm({ ...form, role: r })}>
            {r === 'candidate' ? "I'm looking for a job" : "I'm hiring"}
          </button>
        ))}
      </div>
      <label>Full name<input required value={form.name} onChange={set('name')} /></label>
      {form.role === 'recruiter' && (
        <label>Company name<input required value={form.companyName} onChange={set('companyName')} /></label>
      )}
      <label>Email<input type="email" required value={form.email} onChange={set('email')} /></label>
      <label>Password (6+ characters)<input type="password" minLength="6" required value={form.password} onChange={set('password')} /></label>
      {error && <p className="error">{error}</p>}
      <button className="btn">Create account</button>
      <p className="muted">Already registered? <Link to="/login">Sign in</Link></p>
    </form>
  );
}
