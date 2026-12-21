import { useParams } from 'react-router-dom';
import { LiveTutorClassroom } from '../components/tutor/LiveTutorClassroom';

export function LiveTutorPage() {
  const { skill } = useParams<{ skill?: string }>();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <LiveTutorClassroom variant="page" initialSkillSlug={skill} />
    </div>
  );
}
