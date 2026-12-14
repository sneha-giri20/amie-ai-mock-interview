import { useState, useRef } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import { Card, Avatar, Button } from '../../../components/ui';
import { Camera, Check, AlertCircle, Loader2 } from 'lucide-react';
import { getActiveToken } from '../../../context/AuthContext';

/**
 * Profile header with functional avatar upload and database persistence.
 */
export default function ProfileHeader({ className }) {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const resizeImageToDataUrl = (file, maxDim = 320) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (readerEvent) => {
        const img = new Image();
        img.onload = () => {
          const width = img.width;
          const height = img.height;
          // Crop square from center
          const minDim = Math.min(width, height);
          const startX = (width - minDim) / 2;
          const startY = (height - minDim) / 2;

          const canvas = document.createElement('canvas');
          canvas.width = Math.min(minDim, maxDim);
          canvas.height = Math.min(minDim, maxDim);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(
            img,
            startX, startY, minDim, minDim,
            0, 0, canvas.width, canvas.height
          );
          resolve(canvas.toDataURL('image/jpeg', 0.88));
        };
        img.onerror = () => reject(new Error('Invalid image file'));
        img.src = readerEvent.target.result;
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  };

  const handleAvatarFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFeedback({ type: 'error', message: 'Please select a valid image file (JPG, PNG, WEBP).' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFeedback({ type: 'error', message: 'Image must be under 5MB.' });
      return;
    }

    setIsUploading(true);
    setFeedback(null);

    try {
      const dataUrl = await resizeImageToDataUrl(file);
      const token = getActiveToken();

      const response = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ avatar: dataUrl }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update avatar in database');
      }

      updateUser({
        avatar: data.avatar,
        profileImage: data.profileImage,
      });

      setFeedback({ type: 'success', message: 'Avatar updated and saved to database!' });
      setTimeout(() => setFeedback(null), 3500);
    } catch (err) {
      console.error('Avatar upload error:', err);
      setFeedback({ type: 'error', message: err.message || 'Failed to upload avatar' });
    } finally {
      setIsUploading(false);
      // Reset input value so re-selecting same file triggers change
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <Card className={className}>
      <div className="flex flex-col sm:flex-row items-center gap-6">
        {/* Hidden File Input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleAvatarFile}
          accept="image/*"
          className="hidden"
          disabled={isUploading}
        />

        {/* Avatar with click-to-upload */}
        <div 
          className="relative group cursor-pointer"
          onClick={() => !isUploading && fileInputRef.current?.click()}
          title="Click to change avatar photo"
        >
          <Avatar
            src={user?.avatar || user?.profileImage}
            name={user?.name || 'User'}
            size="xl"
            className="ring-4 ring-surface-800"
          />
          <div className="absolute inset-0 bg-black/60 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-default">
            {isUploading ? (
              <Loader2 size={24} className="text-white animate-spin" />
            ) : (
              <>
                <Camera size={22} className="text-white" />
                <span className="text-[10px] text-white/90 font-medium mt-1">Upload</span>
              </>
            )}
          </div>
        </div>

        {/* User Info */}
        <div className="text-center sm:text-left flex-1">
          <h2 className="text-2xl font-bold text-surface-100">
            {user?.name || 'User'}
          </h2>
          <p className="text-surface-400 text-sm mt-0.5">{user?.email}</p>
          {(user?.jobTitle || user?.company) && (
            <p className="text-xs text-primary-400 font-medium mt-1.5 flex items-center gap-1.5 justify-center sm:justify-start">
              <span>{user.jobTitle || 'Candidate'}</span>
              {user.company && <span>• {user.company}</span>}
            </p>
          )}

          {feedback && (
            <div className={`mt-2 text-xs flex items-center gap-1.5 justify-center sm:justify-start ${
              feedback.type === 'success' ? 'text-emerald-400' : 'text-danger-400'
            }`}>
              {feedback.type === 'success' ? <Check size={14} /> : <AlertCircle size={14} />}
              <span>{feedback.message}</span>
            </div>
          )}
        </div>

        {/* Change Avatar Button */}
        <Button 
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="shrink-0"
        >
          {isUploading ? (
            <span className="flex items-center gap-2">
              <Loader2 size={16} className="animate-spin" /> Uploading...
            </span>
          ) : (
            'Change Avatar'
          )}
        </Button>
      </div>
    </Card>
  );
}
