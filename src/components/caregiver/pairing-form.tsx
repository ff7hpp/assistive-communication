"use client";

import { useState } from "react";
import { CodeInput } from "@/components/shared/code-input";
import { Button } from "@/components/ui/button";

export function PairingForm() {
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");

  return (
    <div className="grid gap-7">
      <CodeInput onComplete={setCode} />
      <Button
        fullWidth
        disabled={code.length !== 6}
        onClick={() =>
          setMessage("ميزة الربط غير متاحة حالياً. ستتوفر في مرحلة لاحقة.")
        }
      >
        ربط المستخدم
      </Button>
      {message ? (
        <p role="status" className="rounded-xl bg-primary-fixed p-4 font-bold text-primary">
          {message}
        </p>
      ) : null}
    </div>
  );
}
