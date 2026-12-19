// Profile, Security, and Account Settings
import { useEffect, useRef, useState } from 'react';
import { Mail, Phone, MapPin } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader } from '../components/common/Card';
import ProfileCard from '../components/common/ProfileCard';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import Modal from '../components/common/Modal';
import SubmitButton from '../components/common/SubmitButton';
import { PageHeader } from '../components/common/PageHeader';
import wait from '../utils/wait';

// Signed-in user profile, photo, and account settings.
export function Settings() {
  const { user, setUser, logout } = useAuth();
  const [profile, setProfile] = useState({
    name: user?.name || '',
    jobTitle: user?.jobTitle || '',
    bio: user?.bio || '',
    phone: user?.phone || '',
    location: user?.location || '',
  });
  const [message, setMessage] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileSaveState, setProfileSaveState] = useState('idle');
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [confirmAccountDelete, setConfirmAccountDelete] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const nameInput = useRef(null);
  const imageInput = useRef(null);

  // Selected profile photo preview lifecycle.
  useEffect(() => {
    if (!imageFile) {
      setImagePreview('');
      return undefined;
    }
    const preview = URL.createObjectURL(imageFile);
    setImagePreview(preview);
    return () => URL.revokeObjectURL(preview);
  }, [imageFile]);

  // Profile photo upload request.
  async function saveProfileImage(file) {
    const body = new FormData();
    body.append('profileImage', file);
    const { data } = await api.post('/auth/profile/image', body, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    if (!data.user?.profileImage) {
      throw new Error('The profile photo was not saved. Please try uploading it again.');
    }
    return data.user;
  }

  // Profile photo selection reset.
  function clearImageSelection() {
    setImageFile(null);
    if (imageInput.current) imageInput.current.value = '';
  }

  // Profile details and selected photo save flow.
  async function save(event) {
    event.preventDefault();
    if (profileSaveState === 'saving' || profileSaveState === 'success') return;
    setProfileSaveState('saving');
    setMessage('');
    setProfileError('');
    let photoSaved = false;
    try {
      if (imageFile) {
        setUser(await saveProfileImage(imageFile));
        clearImageSelection();
        photoSaved = true;
      }
      const { data } = await api.put('/auth/profile', profile);
      setUser(data.user);
      setProfile(data.user);
      setMessage('Profile updated successfully.');
      setProfileSaveState('success');
      await wait(1400);
      setProfileSaveState('idle');
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || err.message || 'Unable to save profile changes.';
      setProfileError(
        photoSaved
          ? `Profile photo was saved, but other profile details could not be saved: ${errorMessage}`
          : errorMessage,
      );
      setProfileSaveState('idle');
    }
  }

  // Standalone profile photo upload flow.
  async function uploadImage() {
    if (!imageFile || uploading || profileSaveState === 'saving') return;
    setUploading(true);
    setProfileError('');
    try {
      setUser(await saveProfileImage(imageFile));
      clearImageSelection();
      setMessage('Profile photo saved and updated.');
    } catch (err) {
      setProfileError(
        err.response?.data?.message || err.message || 'Unable to upload profile photo.',
      );
    } finally {
      setUploading(false);
    }
  }

  // Account deletion request.
  async function deleteAccount() {
    await api.delete('/auth/account');
    logout();
  }
  return (
    <div>
      {/* Settings Page Header */}
      <PageHeader title="Settings" subtitle="Manage your profile and account." />
      {/* Profile Card and Contact Overview */}
      <div className="settings-grid">
        <ProfileCard
          name={profile.name || user?.name}
          email={user?.email}
          jobTitle={profile.jobTitle}
          bio={profile.bio}
          phone={profile.phone}
          location={profile.location}
          profileImage={user?.profileImage}
          previewImage={imagePreview}
          onEdit={() => setProfileModalOpen(true)}
        />
        <Card className="profile-summary-card">
          <CardHeader title="Profile overview" subtitle="Your contact and professional details." />
          <div className="profile-summary-name">{profile.name || user?.name}</div>
          <div className="profile-summary-role">
            {profile.jobTitle || 'Add your professional title'}
          </div>
          <p>{profile.bio || 'Add a short introduction to tell people a little about you.'}</p>
          <div className="profile-summary-details">
            <span>
              <Mail size={15} />
              {user?.email || 'Email not available'}
            </span>
            <span>
              <Phone size={15} />
              {profile.phone || 'Add a mobile number'}
            </span>
            <span>
              <MapPin size={15} />
              {profile.location || 'Add your location'}
            </span>
          </div>
          <button
            className="secondary-button"
            type="button"
            onClick={() => setProfileModalOpen(true)}
          >
            Edit profile
          </button>
        </Card>
      </div>
      {/* Profile Edit Dialog and Photo Upload */}
      <Modal
        open={profileModalOpen}
        title="Edit your profile"
        onClose={() => setProfileModalOpen(false)}
      >
        <form className="profile-edit-form" onSubmit={save}>
          <p className="profile-modal-description">
            Update the details shown on your profile card.
          </p>
          <div className="profile-upload-row">
            <label className="profile-upload-input">
              Profile photo
              <input
                ref={imageInput}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(event) => setImageFile(event.target.files?.[0] || null)}
              />
            </label>
            <button
              className="secondary-button"
              type="button"
              disabled={!imageFile || uploading || profileSaveState === 'saving'}
              onClick={uploadImage}
            >
              {uploading ? 'Uploading…' : 'Upload photo'}
            </button>
            <small>JPEG, PNG, or WebP · up to 5 MB</small>
          </div>
          <div className="form-grid">
            <label>
              Full name
              <input
                ref={nameInput}
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                required
              />
            </label>
            <label>
              Developer role
              <input
                placeholder="Full Stack Developer"
                value={profile.jobTitle}
                onChange={(e) => setProfile({ ...profile, jobTitle: e.target.value })}
                maxLength={80}
              />
            </label>
            <label className="form-span">
              Short description
              <textarea
                placeholder="A short introduction about your experience and interests"
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                maxLength={180}
              />
            </label>
            <label>
              Email
              <input value={user?.email || ''} disabled />
            </label>
            <label>
              Mobile number
              <input
                type="tel"
                placeholder="+91 98765 43210"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                maxLength={30}
              />
            </label>
            <label>
              Location
              <input
                placeholder="Hyderabad"
                value={profile.location}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                maxLength={100}
              />
            </label>
          </div>
          {profileError && <div className="error">{profileError}</div>}
          {message && <div className="success">{message}</div>}
          <div className="modal-actions">
            <button
              type="button"
              className="ghost"
              onClick={() => setProfileModalOpen(false)}
              disabled={profileSaveState === 'saving'}
            >
              Cancel
            </button>
            <SubmitButton
              state={profileSaveState}
              successLabel="Saved"
              className="devtrack-submit-button--compact"
            >
              Save profile
            </SubmitButton>
          </div>
        </form>
      </Modal>
      {/* Account Deletion Danger Zone */}
      <Card className="danger-card">
        <CardHeader
          title="Danger zone"
          subtitle="Permanently delete your account and associated records."
        />
        <button className="danger-button" onClick={() => setConfirmAccountDelete(true)}>
          Delete account
        </button>
      </Card>
      {/* Account Deletion Confirmation */}
      <ConfirmationDialog
        open={confirmAccountDelete}
        title="Delete your account?"
        description="This permanently deletes your account and all DevTrack data. You cannot undo this action."
        confirmLabel="Delete account"
        onCancel={() => setConfirmAccountDelete(false)}
        onConfirm={deleteAccount}
      />
    </div>
  );
}
