import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../../hooks/useAuth';
import { Card, Input, Button } from '../../../components/ui';
import { getActiveToken } from '../../../context/AuthContext';
import { Check, AlertCircle, Loader2 } from 'lucide-react';

/**
 * Profile details form with real-time MongoDB database persistence.
 */
export default function ProfileForm({ className }) {
  const { user, updateUser } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      jobTitle: user?.jobTitle || '',
      company: user?.company || '',
    },
  });

  // Re-sync form fields whenever user profile data is updated/fetched
  useEffect(() => {
    if (user) {
      reset({
        name: user.name || '',
        email: user.email || '',
        jobTitle: user.jobTitle || '',
        company: user.company || '',
      });
    }
  }, [user, reset]);

  const onSubmit = async (data) => {
    setIsSaving(true);
    setStatusMessage(null);

    try {
      const token = getActiveToken();
      const response = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: data.name,
          jobTitle: data.jobTitle,
          company: data.company,
        }),
      });

      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.message || 'Failed to update profile');
      }

      // Update global context & persistent storage
      updateUser({
        name: resData.name,
        jobTitle: resData.jobTitle,
        company: resData.company,
      });

      setStatusMessage({ type: 'success', text: 'Profile changes saved and updated in database!' });
      setTimeout(() => setStatusMessage(null), 3500);
    } catch (err) {
      console.error('Error saving profile:', err);
      setStatusMessage({ type: 'error', text: err.message || 'Failed to save changes' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className={className}>
      <h3 className="text-lg font-semibold text-surface-100 mb-6">
        Personal Information
      </h3>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Full Name"
            error={errors.name?.message}
            {...register('name', { required: 'Name is required' })}
          />
          <Input
            label="Email"
            type="email"
            disabled
            className="opacity-50 cursor-not-allowed"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input 
            label="Current Job Title" 
            placeholder="e.g. Frontend Developer, Student"
            {...register('jobTitle')} 
          />
          <Input 
            label="Company / University" 
            placeholder="e.g. Acme Inc., Tech University"
            {...register('company')} 
          />
        </div>

        {statusMessage && (
          <div className={`p-3 rounded-xl text-xs flex items-center gap-2 border ${
            statusMessage.type === 'success' 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
              : 'bg-danger-500/10 border-danger-500/30 text-danger-400'
          }`}>
            {statusMessage.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
            <span>{statusMessage.text}</span>
          </div>
        )}

        <div className="pt-4 flex justify-end">
          <Button type="submit" variant="primary" disabled={isSaving}>
            {isSaving ? (
              <span className="flex items-center gap-2">
                <Loader2 size={16} className="animate-spin" /> Saving...
              </span>
            ) : (
              'Save Changes'
            )}
          </Button>
        </div>
      </form>
    </Card>
  );
}
