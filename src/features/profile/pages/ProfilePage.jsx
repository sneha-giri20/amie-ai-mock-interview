import PageHeader from '../../../components/shared/PageHeader';
import ProfileHeader from '../components/ProfileHeader';
import ProfileResumeCard from '../components/ProfileResumeCard';
import ProfileForm from '../components/ProfileForm';

/**
 * Profile settings page.
 */
export default function ProfilePage() {
  return (
    <div className="space-y-6 animate-fade-in max-w-3xl mx-auto pb-12">
      <PageHeader
        title="Profile Settings"
        subtitle="Manage your personal information, interview resume, and account preferences"
      />
      <ProfileHeader />
      <ProfileResumeCard />
      <ProfileForm />
    </div>
  );
}
