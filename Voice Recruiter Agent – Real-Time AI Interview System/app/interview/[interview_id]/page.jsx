"use client";
import React, { useContext, useEffect, useState } from "react";
import InterviewHeader from "../_components/InterviewHeader";
import Image from "next/image";
import { Clock, Info, Loader2Icon, Video } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/app/services/supabaseClient";
import { toast } from "sonner";
import { InterviewDataContext } from "@/context/InterviewDataContext";

function Interview() {
  const { interview_id } = useParams();
  const [interviewData, setInterviewData] = useState(null);
  const [userName, setUserName] = useState("");
  const[userEmail,setUserEmail]=useState();
  const [loading, setLoading] = useState(false);
  const { setInterviewInfo } = useContext(InterviewDataContext);
  const router = useRouter();

  useEffect(() => {
    if (interview_id) {
      GetInterviewDetails();
    }
  }, [interview_id]);

  const GetInterviewDetails = async () => {
    setLoading(true);
    try {
      const { data: Interviews, error } = await supabase
        .from("Interviews")
        .select("jobPosition,jobDescription,duration,type")
        .eq("interview_id", interview_id);

      if (error || Interviews.length === 0) {
        toast.error("Incorrect Interview Link");
        return;
      }

      setInterviewData(Interviews[0]);
    } catch (e) {
      toast.error("Error loading interview");
    } finally {
      setLoading(false);
    }
  };

  const onJoinInterview = async () => {
    setLoading(true);
    const { data: Interviews, error } = await supabase
      .from("Interviews")
      .select("*")
      .eq("interview_id", interview_id);

    if (error || Interviews.length === 0) {
      toast.error("Failed to join interview");
      setLoading(false);
      return;
    }

    setInterviewInfo({
      userName: userName,
      userEmail:userEmail,
      interviewData: Interviews[0], 
    });

    router.push(`/interview/${interview_id}/start`);
    setLoading(false);
  };

  return (
    <div className="px-10 md:px-28 lg-px-48 xl-px-64 mt-16">
      <div className="flex flex-col items-center justify-center border rounded-lg bg-white p-7 lg:px-33 xl-px-52 mb-20">
        <Image src={"/logo.png"} alt="logo" width={200} height={100} className="w-[200px]" />
        <h2 className="mt-3">AI-Powered Interview Platform</h2>

        <Image src={"/interview.png"} alt="interview" width={500} height={500} className="w-[280px] my-6" />

        <h2 className="font-bold text-xl">{interviewData?.jobPosition}</h2>
        <h2 className="flex gap-2 items-center text-gray-500 mt-3">
          <Clock className="h-4 w-4" />
          {interviewData?.duration} Min
        </h2>

        <div className="w-full">
          <h2>Enter your full name</h2>
          <Input
            placeholder="e.g. John Smith"
            value={userName}
            onChange={(event) => setUserName(event.target.value)}
          />
        </div>
        
                <div className="w-full">
          <h2>Enter your Email</h2>
          <Input
            placeholder="e.g.john@gmail.com"
            value={userEmail}
            onChange={(event) => setUserEmail(event.target.value)}
          />
        </div>

        <div className="p-3 bg-blue-100 flex gap-4 rounded-lg mt-5">
          <Info className="text-primary" />
          <div>
            <h2 className="font-bold">Before you begin</h2>
            <ul>
              <li className="text-sm text-primary">Test your camera and microphone</li>
              <li className="text-sm text-primary">Ensure you have stable Internet Connection</li>
              <li className="text-sm text-primary">Find a Quiet place for interview</li>
            </ul>
          </div>
        </div>

        <Button
          className="mt-5 w-full font-bold"
          disabled={loading || !userName}
          onClick={onJoinInterview}
        >
          <Video />
          {loading && <Loader2Icon className="ml-2 animate-spin" />}
          Join Interview
        </Button>
      </div>
    </div>
  );
}

export default Interview;
