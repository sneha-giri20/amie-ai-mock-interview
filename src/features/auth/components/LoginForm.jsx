import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Mail, Lock, AlertCircle } from 'lucide-react';
import { Button, Input, Checkbox } from '../../../components/ui';
import { useAuth } from '../../../hooks/useAuth';

/**
 * Login form component with functional Remember Me and pre-filled email.
 */
export default function LoginForm() {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();
  const [formError, setFormError] = useState('');

  // Retrieve remembered email and preference from persistent storage
  const savedEmail = typeof window !== 'undefined' ? localStorage.getItem('amie_remembered_email') || '' : '';
  const wasRemembered = typeof window !== 'undefined' ? localStorage.getItem('amie_remember') !== 'false' : true;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: savedEmail,
      password: '',
      remember: wasRemembered,
    }
  });

  const onSubmit = async (data) => {
    try {
      setFormError('');
      await login({
        email: data.email,
        password: data.password,
        remember: data.remember !== false,
      });

      const params = new URLSearchParams(window.location.search);
      const redirect = params.get('redirect') || '/dashboard';
      navigate(redirect);
    } catch (err) {
      setFormError(err.message || 'Invalid email or password');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {formError && (
        <div className="flex items-center gap-2.5 p-3 rounded-xl bg-danger-500/10 border border-danger-500/20 text-xs text-danger-300 animate-fade-in">
          <AlertCircle size={16} className="text-danger-400 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <Input
        label="Email"
        type="email"
        icon={<Mail size={16} />}
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register('email', {
          required: 'Email is required',
          pattern: {
            value: /^\S+@\S+$/i,
            message: 'Invalid email address',
          },
        })}
      />

      <Input
        label="Password"
        type="password"
        icon={<Lock size={16} />}
        placeholder="••••••••"
        error={errors.password?.message}
        {...register('password', {
          required: 'Password is required',
          minLength: {
            value: 6,
            message: 'Must be at least 6 characters',
          },
        })}
      />

      <div className="flex items-center">
        <Checkbox label="Remember me" id="remember" {...register('remember')} />
      </div>

      <Button
        type="submit"
        variant="accent"
        size="lg"
        fullWidth
        loading={isLoading}
      >
        Sign In
      </Button>

      <p className="text-center text-sm text-surface-400">
        Don't have an account?{' '}
        <Link to="/register" className="text-primary-400 hover:text-primary-300 font-medium transition-default">
          Sign Up
        </Link>
      </p>
    </form>
  );
}
