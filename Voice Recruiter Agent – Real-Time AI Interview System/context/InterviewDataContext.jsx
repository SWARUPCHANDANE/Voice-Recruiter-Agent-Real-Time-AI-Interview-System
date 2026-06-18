"use client";
import { createContext, useState } from "react";

// Create the context
export const InterviewDataContext = createContext({
  interviewInfo: null,
  setInterviewInfo: () => {},
});

// Create the provider component
export const InterviewDataProvider = ({ children }) => {
  const [interviewInfo, setInterviewInfoState] = useState(null);

  const setInterviewInfo = (updater) => {
    setInterviewInfoState((prev) => {
      if (typeof updater === "function") {
        return updater(prev);
      }
      return { ...prev, ...updater };
    });
  };

  return (
    <InterviewDataContext.Provider value={{ interviewInfo, setInterviewInfo }}>
      {children}
    </InterviewDataContext.Provider>
  );
};
