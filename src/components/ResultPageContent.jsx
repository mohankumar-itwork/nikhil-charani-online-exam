"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle, Info, Trophy, XCircle } from "lucide-react";

export default function ResultPageContent() {
  const [result, setResult] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const studentData = JSON.parse(localStorage.getItem("StudentData"));

    if (!studentData?.email) {
      router.replace("/registration");
      return;
    }

    const fetchResult = async () => {
      try {
        const res = await fetch("/api/result");
        const data = await res.json();

        if (!data.success) return;

        const allResults = Object.values(data.data || {}).flatMap(college =>
          Object.values(college)
        );

        const studentResult = allResults
          .filter(r => r.studentEmail === studentData.email)
          .sort(
            (a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)
          )[0];

        setResult(studentResult);
      } catch (error) {
        console.error(error);
      }
    };

    fetchResult();
  }, [router]);

  if (!result) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-blue-900"></div>
        <span className="ml-4 text-gray-600 font-medium">Loading your result...</span>
      </div>
    );
  }

  const handleBack = () => {
    // keeping student data might be useful if they want to re-login, but adhering to previous logic
    localStorage.removeItem("StudentData");
    router.replace("/registration");
  };

  const percentage = Math.round((result.correctAnswers / result.totalQuestions) * 100);

  return (
    <div className="bg-gray-50 min-h-screen flex flex-col">
      <Header />

      <div className="flex-1 flex justify-center items-center p-6">
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl overflow-hidden">

          {/* Header Section */}
          <div className="bg-blue-900 p-8 text-center text-white relative">
            <div className="absolute top-4 left-4 text-blue-200">
              <Info size={24} />
            </div>
            <Trophy size={64} className="mx-auto mb-4 text-yellow-400" />
            <h1 className="text-3xl font-bold mb-2">Assessment Completed!</h1>
            <p className="opacity-90">Here is your performance summary</p>
          </div>

          {/* Body Section */}
          <div className="p-8">

            {/* Student Info */}
            <div className="bg-gray-50 rounded-lg p-6 mb-8 border border-gray-100">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wide font-semibold">Student Name</label>
                  <p className="font-bold text-gray-800 text-lg">{result.studentName}</p>
                </div>
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wide font-semibold">College ID</label>
                  <p className="font-medium text-gray-700">{result.collegeId}</p>
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs text-gray-400 uppercase tracking-wide font-semibold">College</label>
                  <p className="font-medium text-gray-700">{result.collegeName}</p>
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs text-gray-400 uppercase tracking-wide font-semibold">Email</label>
                  <p className="font-medium text-gray-700">{result.studentEmail}</p>
                </div>
              </div>
            </div>

            {/* Score Stats */}
            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-gray-600 font-medium">Total Questions</span>
                <span className="text-gray-900 font-bold">{result.totalQuestions}</span>
              </div>
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-gray-600 font-medium flex items-center gap-2">
                  <CheckCircle size={18} className="text-green-600" /> Correct Answers
                </span>
                <span className="text-green-700 font-bold">{result.correctAnswers}</span>
              </div>
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-gray-600 font-medium flex items-center gap-2">
                  <XCircle size={18} className="text-red-500" /> Wrong Answers
                </span>
                <span className="text-red-600 font-bold">
                  {result.totalQuestions - result.correctAnswers}
                </span>
              </div>
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-gray-600 font-medium flex items-center gap-2">
                  <Trophy size={18} className="text-yellow-600" /> Percentage
                </span>
                <span className="text-blue-900 font-bold text-lg">
                  {percentage}%
                </span>
              </div>
            </div>

            {/* Footer Action */}
            <button
              onClick={handleBack}
              className="w-full bg-gray-900 text-white font-bold py-4 rounded-xl hover:bg-gray-800 transition flex items-center justify-center gap-2 shadow-lg"
            >
              <ArrowLeft size={20} /> Back to Home
            </button>

          </div>
        </div>
      </div>
    </div>
  );
}
