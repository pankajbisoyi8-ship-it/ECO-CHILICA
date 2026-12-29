import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Lock, Mail, Eye, EyeOff, ShieldCheck, ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Container from '../../components/ui/Container';

export const AdminLoginPage = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const toast = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    searchParams.get('expired') ? 'Your session has expired. Please log in again.' : null
  );

  // If already authenticated, redirect to /admin
  React.useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await login(email, password);
      toast.success('Signed in successfully');
      navigate('/admin');
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = (role) => {
    if (role === 'admin') {
      setEmail('admin@chilika.gov.in');
      setPassword('admin123');
    } else {
      setEmail('verifier@chilika.gov.in');
      setPassword('verifier123');
    }
    setError(null);
  };

  return (
    <div className="py-12 sm:py-24 bg-slate-100 min-h-screen flex items-center">
      <Container size="narrow">
        <div className="max-w-md mx-auto bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-10 space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-lagoon-700 text-white flex items-center justify-center mx-auto text-2xl shadow-md">
              🐬
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-lagoon-900 via-lagoon-700 to-teal-600 bg-clip-text text-transparent leading-[1.18]">
              Officer &amp; Verifier Login
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Chilika EcoWatch Administrative & Verification Portal
            </p>
          </div>

          {/* Quick Demo Credentials Autofill */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 text-xs space-y-2">
            <div className="font-semibold text-slate-700 text-[11px] uppercase tracking-wider">
              Quick Demo Fill:
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleDemoFill('admin')}
                className="flex-1 py-1.5 px-2.5 rounded-xl bg-white border border-slate-200 hover:border-lagoon-500 text-slate-800 font-semibold shadow-xs transition"
              >
                Chief Warden (Admin)
              </button>
              <button
                type="button"
                onClick={() => handleDemoFill('verifier')}
                className="flex-1 py-1.5 px-2.5 rounded-xl bg-white border border-slate-200 hover:border-ocean-500 text-slate-800 font-semibold shadow-xs transition"
              >
                Field Verifier
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3.5 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Official Email Address"
              type="email"
              placeholder="officer@chilika.gov.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <div className="relative">
              <Input
                label="Access Password"
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-9 text-slate-400 hover:text-slate-600 transition"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <Button
              type="submit"
              size="lg"
              loading={loading}
              className="w-full bg-lagoon-600 hover:bg-lagoon-700 text-white shadow-md shadow-lagoon-600/20"
            >
              <Lock className="w-4 h-4 mr-2" />
              Sign In to Control Desk
            </Button>
          </form>

          <div className="pt-4 border-t border-slate-100 text-center">
            <Link to="/" className="text-xs text-slate-500 hover:text-lagoon-700 transition">
              ← Return to Public Website
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
};

export default AdminLoginPage;
