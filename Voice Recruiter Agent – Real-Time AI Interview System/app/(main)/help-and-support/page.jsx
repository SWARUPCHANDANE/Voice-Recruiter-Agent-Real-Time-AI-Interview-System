'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Mail, Linkedin } from 'lucide-react';

export default function HelpAndSupportPage() {
  const openGmailCompose = () => {
    const mailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=varunboga2005@gmail.com`;
    window.open(mailUrl, '_blank');
  };

  return (
    <div className="p-8 space-y-8">
      <h1 className="text-2xl font-bold">Help and Support</h1>

      {/* About Us Section */}
      <Card>
        <CardHeader>
          <CardTitle className="font-bold text-2xl">About Us</CardTitle>
        </CardHeader>
        <CardContent className="text-md text-gray-900 space-y-4">
          <p>
            Welcome to <strong>AI Interview Scheduler</strong> – your personal AI-driven platform designed 
            to help students, job seekers, and professionals practice real-world interview scenarios.
          </p>
          <p className="text-gray-700">
            Whether you're preparing for your first job or switching careers, our voice-based mock 
            interviews powered by AI give you the edge you need.
          </p>
          <p>
            We believe that preparation builds confidence. That’s why we offer tailored interview 
            questions, instant feedback, and realistic practice sessions with voice interaction.
          </p>
          <p className="text-gray-800 font-semibold">
            Built for learners, by learners.
          </p>
        </CardContent>
      </Card>

      {/* Contact Us Section */}
      <Card>
        <CardHeader>
          <CardTitle className="font-bold text-lg">Contact Us</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-md text-gray-900">
            Facing an issue or have feedback? We'd love to hear from you.
          </p>
          <Button variant="outline" onClick={openGmailCompose} className="flex items-center gap-2">
            <Mail className="w-4 h-4" />
            Gmail
          </Button>
        </CardContent>
      </Card>

      {/* Social Media Section */}
      <Card>
        <CardHeader>
          <CardTitle className="font-bold text-lg">Connect With Us</CardTitle>
        </CardHeader>
        <CardContent>
          <Button
            variant="ghost"
            className="flex items-center space-x-2 text-blue-600 hover:text-blue-800"
            asChild
          >
            <a
              href="https://www.linkedin.com/in/varun-boga-56863328b?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Linkedin className="w-4 h-4" />
              <span>LinkedIn</span>
            </a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
