"use client";

import React, { useEffect } from "react";

export const enterFullScreen = async () => {
  const el = document.documentElement;
  try {
    if (el.requestFullscreen) {
      await el.requestFullscreen();
    } else if (el.webkitRequestFullscreen) {
      await el.webkitRequestFullscreen();
    } else if (el.msRequestFullscreen) {
      await el.msRequestFullscreen();
    }
  } catch (err) {
    console.error("Error attempting to enable full-screen mode:", err);
  }
};

const FullScreenComponent = ({ onViolation }) => {
  // Use a ref to track count to avoid closure staleness in event listeners if dependencies aren't perfect
  // or just use state, but event listeners need care.
  // Actually, useRef is safer for event listeners attached once.
  const violationCount = React.useRef(0);
  const [showBlocker, setShowBlocker] = React.useState(false);

  useEffect(() => {
    const handleFullScreenChange = () => {
      const isFullScreen = document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement;

      if (!isFullScreen) {
        setShowBlocker(true); // Show blocker immediately
        violationCount.current += 1;
        const count = violationCount.current;
        const remaining = 3 - count;

        if (count >= 3) {
          alert("⚠️ Violation Limit Reached! The exam will now auto-submit.");
          if (onViolation) onViolation();
        } else {
          // Optional: Alert is less necessary if we have the blocker, but good for immediate feedback
          // alert(`⚠️ Warning: You are not allowed to exit full screen! Violation ${count}/3.`);
        }
      } else {
        setShowBlocker(false);
      }
    };

    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };

    document.addEventListener("fullscreenchange", handleFullScreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullScreenChange);
    document.addEventListener("mozfullscreenchange", handleFullScreenChange);
    document.addEventListener("MSFullscreenChange", handleFullScreenChange);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullScreenChange);
      document.removeEventListener("webkitfullscreenchange", handleFullScreenChange);
      document.removeEventListener("mozfullscreenchange", handleFullScreenChange);
      document.removeEventListener("MSFullscreenChange", handleFullScreenChange);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [onViolation]);

  const handleReturnToExam = () => {
    enterFullScreen().then(() => {
      setShowBlocker(false); // Hide blocker IF successful (event listener will also handle this but this feels snappier)
    });
  };

  if (!showBlocker) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-95 flex flex-col items-center justify-center text-white p-4 text-center">
      <div className="bg-white text-black p-8 rounded-xl shadow-2xl max-w-md w-full">
        <h2 className="text-2xl font-bold text-red-600 mb-4">⚠️ Exam Interrupted</h2>
        <p className="mb-6 font-medium text-gray-700">
          You have exited full-screen mode. This is recorded as a violation.
          <br />
          <span className="block mt-2 font-bold text-red-500">
            Violation {violationCount.current}/3
          </span>
        </p>
        <p className="mb-6 text-sm text-gray-500">
          You must return to full-screen mode to continue the exam.
        </p>
        <button
          onClick={handleReturnToExam}
          className="w-full bg-blue-900 text-white font-bold py-3 rounded-lg hover:bg-blue-800 transition"
        >
          RETURN TO EXAM
        </button>
      </div>
    </div>
  );
};

export default FullScreenComponent;
