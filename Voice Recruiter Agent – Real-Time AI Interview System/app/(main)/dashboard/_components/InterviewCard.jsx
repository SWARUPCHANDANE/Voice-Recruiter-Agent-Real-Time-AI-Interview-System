import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Copy, Send } from "lucide-react";
import NextLink from "next/link";
import moment from "moment";
import { toast } from "sonner";
import Link from "next/link";

function InterviewCard({ interview,viewDetail=false }) {
  const [showOptions, setShowOptions] = useState(false);
  const baseUrl = process.env.NEXT_PUBLIC_HOST_URL || "http://localhost:3000";
  const url = `${baseUrl}/${interview?.interview_id}`;

  const copyLink = () => {
    navigator.clipboard.writeText(url);
    toast("Link copied!");
  };

  const copyDraft = () => {
    const emailText = `To: accounts@varun.com\nSubject: AiCruiter Interview Link\n\nInterview Link: ${url}`;
    navigator.clipboard.writeText(emailText);
    toast("Interview Link copied");
    setShowOptions(false);
  };

  const openGmail = () => {
    const subject = encodeURIComponent("AiCruiter Interview Link");
    const body = encodeURIComponent(`Interview Link: ${url}`);
    window.open(
      `https://mail.google.com/mail/?view=cm&fs=1&to=accounts@varun.com&su=${subject}&body=${body}`,
      "_blank"
    );
    setShowOptions(false);
  };

  const openOutlook = () => {
    const subject = encodeURIComponent("AiCruiter Interview Link");
    const body = encodeURIComponent(`Interview Link: ${url}`);
    window.open(
      `https://outlook.office.com/mail/deeplink/compose?to=accounts@varun.com&subject=${subject}&body=${body}`,
      "_blank"
    );
    setShowOptions(false);
  };

  const openYahoo = () => {
    const subject = encodeURIComponent("AiCruiter Interview Link");
    const body = encodeURIComponent(`Interview Link: ${url}`);
    window.open(
      `https://compose.mail.yahoo.com/?to=accounts@varun.com&subject=${subject}&body=${body}`,
      "_blank"
    );
    setShowOptions(false);
  };

  return (
    <div className="p-5 bg-white rounded-lg border relative">
      <div className="flex items-center justify-between">
        <div className="h-[40px] w-[40px] bg-primary rounded-full" />
        <h2 className="text-sm">{moment(interview?.created_at).format("DD MMM YYYY")}</h2>
      </div>

      <h2 className="mt-3 font-bold text-lg capitalize">{interview?.jobPosition}</h2>
      <h2 className="mt-1 text-sm text-gray-600 flex justify-between">{interview?.duration} Min
        <span className="text-green-700">{interview['interview-feedback']?.length} Candidates</span>
      </h2>

      {!viewDetail? <div className="flex items-center justify-between w-full mt-5 space-x-2">
        <Button variant="outline" className="flex-1" onClick={copyLink}>
          <Copy className="mr-2 h-4 w-4" />
          Copy Link
        </Button>
        <Button className="flex-1" onClick={() => setShowOptions(!showOptions)}>
          <Send className="mr-2 h-4 w-4" />
          Send
        </Button>
      </div>
      :
      <Link href={'/scheduled-interview/'+interview?.interview_id+"/details"}>
      <Button className="mt-5 w-full" variant="outline">View Detail <ArrowRight/></Button>
      </Link>
      }

      {showOptions && (
        <div className="absolute right-4 top-full mt-2 bg-white border shadow-lg rounded-md z-50 p-4 w-64">
          <p className="text-sm font-semibold mb-3">Choose a mail option:</p>
          <div className="flex flex-col gap-2">
            <Button variant="outline" onClick={openGmail}> Gmail</Button>
            <Button variant="outline" onClick={openOutlook}> Outlook</Button>
            <Button variant="outline" onClick={openYahoo}> Yahoo</Button>
            <Button variant="secondary" onClick={copyDraft}> Copy Draft</Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default InterviewCard;
