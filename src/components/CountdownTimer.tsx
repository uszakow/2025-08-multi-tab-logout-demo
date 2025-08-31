import { useState, useEffect } from 'react';

interface CountdownTimerProps {
  seconds: number;
  onComplete: () => void;
  message: string;
}

export default function CountdownTimer({ seconds, onComplete, message }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState(seconds);

  useEffect(() => {
    if (timeLeft <= 0) {
      onComplete();
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft(timeLeft - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft, onComplete]);

  return (
    <div className="bg-red-500 border-2 border-red-700 text-white px-6 py-6 rounded-lg mb-6 text-center shadow-lg">
      <div className="text-2xl font-bold mb-2">
        ⚠️ SESSION EXPIRED ⚠️
      </div>
      <div className="text-lg">
        {message.replace('...', timeLeft.toString())}
      </div>
    </div>
  );
}
