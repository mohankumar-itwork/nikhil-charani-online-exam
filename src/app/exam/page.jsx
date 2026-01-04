"use client";
import { ExamProvider, useExam } from "@/context/ExamContext";
import Header from "@/components/Header";
import SectionTabs from "@/components/SectionTabs";
import Timer from "@/components/Timer";
import ExamPanel from "@/components/ExamPannel";
import QuestionPalette from "@/components/QuestionsPalette";
import SubmitExamButton from "@/components/SubmitExamButton";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import FullScreenComponent from "@/components/FullScreenComponent";
import ExamLayout from "./layout";

function ExamContent() {
  const { answers, questions } = useExam();
  const router = useRouter();

  const handleAutoSubmit = async () => {
    const StudentData = JSON.parse(localStorage.getItem("StudentData")) || {};
    const studentName = StudentData.name || "Unknown";
    const studentEmail = StudentData.email || "Unknown";
    const collegeId = StudentData.collegeId || "Unknown";
    const collegeName = StudentData.collegeName || "Unknown";

    let totalQuestions = 0;
    let correctAnswers = 0;

    Object.keys(answers).forEach((section) => {
      // Warning: This logic assumes 'questions' contains all questions or relevant ones. 
      // Replicating existing logic from SubmitExamButton which might be flawed but requested.
      const sectionQs = questions;
      const sectionAns = answers[section];

      sectionQs.forEach((q, idx) => {
        totalQuestions++;
        if (sectionAns[idx] === q.Answer) { correctAnswers++; }
      });
    });

    const percentage = totalQuestions > 0 ? ((correctAnswers / totalQuestions) * 100).toFixed(2) : 0;

    const resultData = {
      studentName,
      studentEmail,
      collegeId,
      collegeName,
      totalQuestions,
      correctAnswers,
      percentage,
      submittedAt: new Date().toISOString(),
    };

    try {
      const res = await fetch('/api/result', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resultData),
      });

      const data = await res.json();
      if (data.success) {
        localStorage.removeItem("exam-time");
        router.push("/result");
      }
    } catch (error) {
      console.error("Auto-submit failed", error);
    }
  };

  return (
    <div className="bg-gray-100 min-h-screen">
      <Header />
      <div className=" flex gap-4 p-6 ">
        <SectionTabs />
        <Timer />
      </div>

      <div className="flex gap-4 p-6">
        <ExamPanel />
        <QuestionPalette />
      </div>
      <FullScreenComponent onViolation={handleAutoSubmit} />
      {/* <SubmitExamButton /> */}
    </div>
  );
}

export default function ExamPage() {
  const router = useRouter();
  const [StudentData, setStudentData] = useState(null);

  useEffect(() => {
    const data = localStorage.getItem("StudentData");
    if (data) {
      setStudentData(JSON.parse(data));
    }
    else {
      router.push('/registration');
    }
  }, []);

  return (
    <ExamLayout>
      <ExamProvider>
        <ExamContent />
      </ExamProvider>
    </ExamLayout>
  );
}
