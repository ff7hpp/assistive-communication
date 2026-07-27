"use client";

import { useRef, useState } from "react";

interface CodeInputProps {
  onChange?: (code: string) => void;
  onComplete?: (code: string) => void;
}

export function CodeInput({ onChange, onComplete }: CodeInputProps) {
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  function updateDigit(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = digit;
    setDigits(next);
    onChange?.(next.join(""));

    if (digit && index < 5) inputs.current[index + 1]?.focus();
    if (digit && index === 5 && next.every(Boolean)) onComplete?.(next.join(""));
  }

  return (
    <div
      className="flex justify-center gap-2"
      dir="ltr"
      aria-label="رمز الربط المكون من ستة أرقام"
    >
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(node) => {
            inputs.current[index] = node;
          }}
          className="digit-input"
          value={digit}
          onChange={(event) => updateDigit(index, event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Backspace" && !digits[index] && index > 0) {
              inputs.current[index - 1]?.focus();
            }
          }}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={1}
          aria-label={`الرقم ${index + 1}`}
        />
      ))}
    </div>
  );
}
