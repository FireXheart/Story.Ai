import { Header } from '@/components/story-doctor/Header';
import { StoryDoctorClient } from '@/components/story-doctor/StoryDoctorClient';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <StoryDoctorClient />
      </main>
    </div>
  );
}
