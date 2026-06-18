"use client";

import { useContext, useEffect, useRef, useState, useCallback } from "react";
import { InterviewDataContext } from "@/context/InterviewDataContext";
import Vapi from "@vapi-ai/web";
import Image from "next/image";
import { Loader2Icon, Mic, Phone, Timer } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import { supabase } from "@/app/services/supabaseClient";
import { useParams, useRouter } from "next/navigation";
import TimerComponent from "./_components/TimerComponent";

export default function StartInterview() {
  const { interviewInfo, setInterviewInfo } = useContext(InterviewDataContext);
  const vapi = useRef(null);
  const timerRef = useRef(null);
  const interviewStartedRef = useRef(false);
  const feedbackGeneratedRef = useRef(false);
  const [isAssistantSpeaking, setIsAssistantSpeaking] = useState(false);
  const [hasCallStarted, setHasCallStarted] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [loading, setLoading] = useState(false);
  const { interview_id } = useParams();
  const router = useRouter();

  const tick = useCallback(() => {
    setSeconds((s) => s + 1);
  }, []);

  const GenerateFeedback = useCallback(async () => {
    if (feedbackGeneratedRef.current) return;
    feedbackGeneratedRef.current = true;
    setLoading(true);

    const conv = interviewInfo?.conversation;
    if (!conv?.length) return;

    try {
      const result = await axios.post("/api/ai-feedback", { conversation: conv });
      const parsed = result.data;

      const { error } = await supabase.from("interview-feedback").insert([
        {
          userName: interviewInfo.userName,
          userEmail: interviewInfo.userEmail,
          interview_id,
          feedback: parsed,
          recommended: false,
        },
      ]);
      if (error) throw error;

      toast.success("Feedback saved!");
    } catch (err) {
      console.error("Feedback Error:", err);
      toast.error("Feedback generation failed");
    }

    setTimeout(() => {
      router.push(`/interview/${interview_id}/completed`);
      setLoading(false);
    }, 1500);
  }, [interviewInfo, interview_id, router]);

  useEffect(() => {
    const init = async () => {
      if (!interviewInfo?.interviewData?.questionList || interviewStartedRef.current) return;
      interviewStartedRef.current = true;

      const key = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;
      if (!key) return toast.error("Missing VAPI key");

      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch {
        return toast.error("Mic access denied");
      }

      vapi.current = new Vapi(key);

      let questionList = [];
      try {
        const raw = interviewInfo.interviewData.questionList;
        questionList = typeof raw === "string" ? JSON.parse(raw) : raw;
      } catch {
        return toast.error("Invalid question list");
      }

      const questionsText = questionList.map((q) => q?.question).filter(Boolean).join("\n- ");

      const assistantOptions = {
        name: "AI Recruiter",
        firstMessage: `Hi ${interviewInfo?.userName || "there"}, how are you? Ready for your interview on ${interviewInfo?.interviewData?.jobPosition || "this role"}?`,
        transcriber: {
          provider: "deepgram",
          model: "nova-3",
          language: "en-US",
        },
        voice: {
          provider: "playht",
          voiceId: "jennifer",
        },
        model: {
          provider: "openai",
          model: "gpt-4",
          messages: [
            {
              role: "system",
              content: `You are an AI voice assistant conducting interviews. Ask these questions one by one:\n- ${questionsText}\nBe friendly and engaging. Give hints if needed. End with a summary and positive note.`,
            },
          ],
        },
      };

      const handleCallEnd = () => {
        if (timerRef.current) clearInterval(timerRef.current);
        setHasCallStarted(false);
        setIsAssistantSpeaking(false);
        GenerateFeedback();
        toast.info("Interview ended");
      };

      vapi.current.removeAllListeners();
      vapi.current.on("call-start", () => {
        setHasCallStarted(true);
        setSeconds(0);
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = setInterval(tick, 1000);
        toast.success("Interview started");
      });

      vapi.current.on("call-end", handleCallEnd);
      vapi.current.on("disconnect", handleCallEnd);
      vapi.current.on("speech-start", () => setIsAssistantSpeaking(true));
      vapi.current.on("speech-end", () => setIsAssistantSpeaking(false));

      vapi.current.on("message", (msg) => {
        const newMsg = msg?.role && msg?.content
          ? { role: msg.role, content: msg.content }
          : msg?.transcript
          ? { role: "user", content: msg.transcript }
          : null;

        if (newMsg) {
          setInterviewInfo((prev) => ({
            ...prev,
            conversation: [...(prev.conversation || []), newMsg],
          }));
        }
      });

      vapi.current.on("error", (err) => {
        console.error("Vapi Error:", err);
        toast.error("Call error occurred");
        handleCallEnd();
      });

      await new Promise((res) => setTimeout(res, 1000));

      try {
        await vapi.current.start(assistantOptions);
      } catch (err) {
        console.error("Start Error:", err);
        toast.error("Interview start failed");
      }
    };

    init();

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      vapi.current?.removeAllListeners();
      try {
        if (vapi.current?.isCallActive) {
          vapi.current.stop();
        }
      } catch (e) {
        console.error("Cleanup Error:", e);
      }
    };
  }, [interviewInfo, GenerateFeedback, tick]);

  const stopInterview = async () => {
    try {
      if (vapi.current?.isCallActive || vapi.current?.stop) {
        await vapi.current.stop();
        if (timerRef.current) clearInterval(timerRef.current);
        setHasCallStarted(false);
        setIsAssistantSpeaking(false);
        GenerateFeedback();
        toast.info("Call ended manually");
      }
    } catch (err) {
      console.error("Stop Error:", err);
    }
  };

  if (!interviewInfo?.interviewData?.questionList) {
    return <div className="p-20 text-center text-gray-500">Loading interview...</div>;
  }

  const userInitial = interviewInfo?.userName?.[0]?.toUpperCase() || "?";

  return (
    <div className="p-20 lg:px-48 xl:px-56">
      <h2 className="font-bold text-xl flex justify-between">
        AI Interview Session
        <span className="flex gap-2 items-center">
          <Timer />
          <TimerComponent start={true} />
        </span>
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-7 mt-5">
        <div className="bg-white h-[400px] rounded-lg border flex flex-col gap-3 items-center justify-center">
          <div className="relative">
            {hasCallStarted && isAssistantSpeaking && (
              <span className="absolute inset-0 rounded-full bg-blue-500 opacity-75 animate-ping" />
            )}
            <Image src="/ai.png" alt="AI" width={100} height={100} className="w-[60px] h-[60px] rounded-full" />
          </div>
          <h2>AI Recruiter</h2>
        </div>

        <div className="bg-white h-[400px] rounded-lg border flex flex-col gap-3 items-center justify-center">
          <div className="relative">
            {hasCallStarted && !isAssistantSpeaking && (
              <span className="absolute inset-0 rounded-full bg-green-500 opacity-75 animate-ping" />
            )}
            <h2 className="text-2xl bg-primary text-white p-3 rounded-full px-5">{userInitial}</h2>
          </div>
          <h2>{interviewInfo.userName}</h2>
        </div>
      </div>

      <div className="flex items-center gap-5 justify-center mt-7">
        <Mic className="h-12 w-12 p-3 bg-gray-500 text-white rounded-full cursor-pointer" />
        {!loading ? (
          <Phone
            className="h-12 w-12 p-3 bg-red-500 text-white rounded-full cursor-pointer"
            onClick={stopInterview}
          />
        ) : (
          <Loader2Icon className="animate-spin h-10 w-10 text-gray-600" />
        )}
      </div>

      <h2 className="text-sm text-gray-400 text-center mt-5">Interview in Progress</h2>
    </div>
  );
}
