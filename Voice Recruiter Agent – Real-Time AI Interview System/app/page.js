'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import Image from 'next/image';

export default function HomePage() {
  const router = useRouter();

  const handleLoginClick = () => {
    router.push('/auth');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-blue-50 flex flex-col items-center px-6 py-12">
      <header className="w-full max-w-6xl flex justify-between items-center py-4">
        <div className="flex items-center space-x-2">
          <Image src="/logo.png" alt="AIcruiter Logo" width={300} height={300} />
        </div>
        <Button onClick={handleLoginClick} className="bg-blue-600 text-white hover:bg-blue-700">
          Login / Signup
        </Button>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row items-center justify-between max-w-6xl w-full mt-12 gap-10">
        <div className="max-w-xl">
          <h2 className="text-4xl font-bold text-gray-900 leading-tight mb-4">
            AI-Powered <span className="text-blue-600">Interview Assistant</span> for Modern Recruiters
          </h2>
          <p className="text-gray-700 text-lg mb-6">
            Let our AI voice agent conduct candidate interviews while you focus on finding the perfect match.
            Save time, reduce bias, and improve your hiring process.
          </p>
          <div className="flex gap-4">
            <Button onClick={handleLoginClick} className="bg-blue-600 text-white hover:bg-blue-700">
              Create Interview
            </Button>
            <Button variant="outline">Watch Demo</Button>
          </div>
        </div>

        <div className="rounded-xl overflow-hidden shadow-lg">
          <Image
            src="/login.jpg" // Replace with your image path or use next/image from public folder
            alt="Dashboard Preview"
            width={600}
            height={400}
            className="rounded-lg"
          />
        </div>
      </main>
    </div>
  );
}
