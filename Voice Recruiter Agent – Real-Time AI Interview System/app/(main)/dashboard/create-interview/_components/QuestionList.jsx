"use client";
import { Button } from "@/components/ui/button";
import axios from "axios";
import { Loader2 } from "lucide-react";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import QuestionListContainer from "./QuestionListContainer";
import { supabase } from "@/app/services/supabaseClient";
import { useUser } from "@/app/provider";
import { v4 as uuidv4 } from "uuid";

function QuestionList({ formdata, onCreateLink }) {
  const [loading, setLoading] = useState(true);
  const [questionList, setQuestionList] = useState([]);
  const [saveLoading, setSaveLoading] = useState(false);
  const { user } = useUser();

  useEffect(() => {
    if (formdata) {
      GenerateQuestionList();
    }
  }, [formdata]);

  const onFinish = async () => {
    if (questionList.length === 0) {
      toast.error("No questions to save.");
      return;
    }

    setSaveLoading(true);
    const interview_id = uuidv4();

    const { error } = await supabase.from("Interviews").insert([
      {
        ...formdata,
        questionList: JSON.stringify(questionList),
        userEmail: user?.email,
        interview_id,
      },
    ]);
    // Update User Credits     

    setSaveLoading(false);

    if (error) {
      toast.error("Failed to save interview");
      console.error(" Supabase insert error:", error);
    } else {
      toast.success("Interview Created!");
      onCreateLink(interview_id);
    }
  };

  const GenerateQuestionList = async () => {
  setLoading(true);

  try {
    const result = await axios.post("/api/ai-model", formdata);
    const content = result.data?.content || "";

    const cleaned = content
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (jsonErr) {
      console.error(" JSON parse error. Raw content:", cleaned);
      toast.error("Error parsing AI response. Try again.");
      return;
    }

    const rawQuestions = parsed?.interviewQuestions || [];

    if (!Array.isArray(rawQuestions) || rawQuestions.length === 0) {
      toast.error("No questions found in AI response.");
      return;
    }

    const formattedQuestions = rawQuestions.map((q) => ({
      question: q.question || "",
      type: q.type || "Technical",
    }));

    console.log(" Final AI Questions:", formattedQuestions); 
    setQuestionList(formattedQuestions);
  } catch (e) {
    console.error(" API request or parsing failed:", e);
    toast.error("Server Error. Please try again.");
  } finally {
    setLoading(false);
  }
};

  return (
    <div>
      {loading && (
        <div className="p-5 bg-blue-50 rounded-xl border border-primary flex gap-5 items-center">
          <Loader2 className="animate-spin" />
          <div>
            <h2 className="font-medium">Generating Interview Questions...</h2>
            <p className="text-primary text-sm">
              Our AI is crafting personalized questions based on your job details.
            </p>
          </div>
        </div>
      )}

      {!loading && questionList.length === 0 && (
        <div className="p-5 text-gray-500 text-center">
           No interview questions generated.
        </div>
      )}

      {!loading && questionList.length > 0 && (
        <>
          <QuestionListContainer questionList={questionList} />
          <div className="flex justify-end mt-10">
            <Button onClick={onFinish} disabled={saveLoading}>
              {saveLoading && <Loader2 className="animate-spin mr-2" />}
              Create Interview Link & Finish
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

export default QuestionList;
