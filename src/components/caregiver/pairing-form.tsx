"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CodeInput } from "@/components/shared/code-input";
import { Button } from "@/components/ui/button";

export function PairingForm() {
  const router = useRouter();
  const [code, setCode] = useState("");

  return (
    <div className="grid gap-7">
      <CodeInput onComplete={setCode} />
      <Button
        fullWidth
        disabled={code.length !== 6}
        onClick={() => router.push("/caregiver/pair?state=success")}
      >
        ربط المستخدم
      </Button>
    </div>
  );
}
