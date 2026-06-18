"use client";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import FormContainer from "./_components/FormContainer";
import QuestionList from "./_components/QuestionList";
import { toast } from "sonner";
import InterviewLink from "./_components/InterviewLink";
import { useUser } from "@/app/provider";

function CreateInterview() {
  const router = useRouter();
  const {user}=useUser();
  const [step, setStep] = useState(1);

  // ✅ Properly initialized form state
  const [formdata, setFormData] = useState({
    jobPosition: "",
    jobDescription: "",
    duration: "",
    type: [],
  });

  const [interviewId, setInterviewId] = useState();

  const onHandleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const onGoToNext = () => {
    if(user?.credits<=0)
    {
      toast('Please add Credits')
      return;
    }
    const { jobPosition, jobDescription, duration, type } = formdata;

    if (
      !jobPosition.trim() ||
      !jobDescription.trim() ||
      !duration ||
      type.length === 0
    ) {
      toast("Please enter all details!");
      return;
    }

    setStep(step + 1);
  };

  const onCreateLink = (interview_id) => {
    setInterviewId(interview_id);
    setStep(step + 1);
  };

  return (
    <div className="mt-10 px-10 md:px-24 lg:px-44 xl:px-56">
      <div className="flex gap-5 items-center">
        <ArrowLeft onClick={() => router.back()} className="cursor-pointer" />
        <h2 className="font-bold text-2xl">Create New Interview</h2>
      </div>

      <Progress value={step * 33.33} className="my-5" />

      {step === 1 ? (
        <FormContainer
          onHandleInputChange={onHandleInputChange}
          GoToNext={onGoToNext}
          formdata={formdata}
        />
      ) : step === 2 ? (
        <QuestionList formdata={formdata} onCreateLink={onCreateLink} />
      ) : step === 3 ? (
        <InterviewLink interview_id={interviewId} formdata={formdata} />
      ) : null}
    </div>
  );
}

export default CreateInterview;
