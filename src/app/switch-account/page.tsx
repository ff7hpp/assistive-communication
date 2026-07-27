import type { Metadata } from "next";
import { AccountSwitchPanel } from "@/features/auth/account-switch-panel";

export const metadata: Metadata = {
  title: "تبديل الحساب",
};

export default function SwitchAccountPage() {
  return <AccountSwitchPanel />;
}
