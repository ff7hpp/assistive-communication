import { MaterialIcon } from "@/components/ui/material-icon";
import type { PatientRequestDefinition } from "@/types";

export type PatientRequestState =
  | "idle"
  | "sending"
  | "success"
  | "failure"
  | "offline";

interface RequestStatusOverlayProps {
  state: Exclude<PatientRequestState, "idle">;
  request: PatientRequestDefinition;
  onRetry: () => void;
  onBack: () => void;
}

const stateCopy = {
  sending: {
    icon: "send",
    title: "جارٍ إرسال الطلب...",
    description: "سيصل طلبك إلى مقدم الرعاية خلال لحظات.",
  },
  success: {
    icon: "check_circle",
    title: "تم إرسال طلبك",
    description: "استلم مقدم الرعاية طلبك.",
  },
  failure: {
    icon: "wifi_off",
    title: "لم يتم إرسال الطلب",
    description: "تحقق من اتصال الإنترنت وحاول مرة أخرى.",
  },
  offline: {
    icon: "cloud_off",
    title: "لا يوجد اتصال بالإنترنت",
    description:
      "تم حفظ الطلب وسيتم إرساله عند عودة الاتصال. لم يستلم مقدم الرعاية الطلب بعد.",
  },
} as const;

export function RequestStatusOverlay({
  state,
  request,
  onRetry,
  onBack,
}: RequestStatusOverlayProps) {
  const copy = stateCopy[state];
  const sending = state === "sending";
  const success = state === "success";
  const failure = state === "failure";

  return (
    <main
      className={`flex min-h-svh items-center justify-center p-4 text-center md:p-10 ${
        sending ? "bg-primary-fixed" : "bg-background"
      }`}
      role="status"
      aria-live="assertive"
    >
      <section
        className={`flex w-full max-w-3xl flex-col items-center gap-7 rounded-[40px] p-8 md:p-14 ${
          sending ? "" : "soft-card"
        }`}
      >
        <span
          className={`grid size-32 place-items-center rounded-full md:size-40 ${
            sending
              ? "bg-primary/15 text-primary"
              : success
                ? "bg-success-container text-success"
                : failure
                  ? "bg-error-container text-error"
                  : "bg-surface-highest text-muted"
          }`}
        >
          <MaterialIcon
            name={sending ? request.icon : copy.icon}
            className="text-7xl md:text-8xl"
          />
        </span>
        <div>
          <h1
            className={`text-3xl font-bold md:text-5xl ${
              failure ? "text-error" : "text-foreground"
            }`}
          >
            {sending ? request.message : copy.title}
          </h1>
          {!sending ? (
            <p className="mx-auto mt-3 max-w-2xl text-lg leading-8 text-muted md:text-2xl">
              {copy.description}
            </p>
          ) : null}
        </div>
        {state === "offline" ? (
          <span className="inline-flex items-center gap-2 rounded-full bg-surface-highest px-5 py-2 font-bold text-muted">
            <MaterialIcon name="cloud_off" />
            محفوظ دون اتصال
          </span>
        ) : null}
        {success ? (
          <div className="flex items-center gap-3 rounded-3xl border border-primary/30 bg-primary-fixed/50 px-6 py-4">
            <MaterialIcon
              name={request.icon}
              className="text-4xl text-primary"
            />
            <strong className="text-xl md:text-2xl">{request.message}</strong>
          </div>
        ) : null}
        {sending ? (
          <span className="flex items-center gap-2 rounded-full bg-white/45 px-5 py-3 font-bold text-primary">
            <MaterialIcon name="progress_activity" className="animate-spin" />
            {copy.title}
          </span>
        ) : (
          <div className="flex w-full max-w-xl flex-col gap-3 sm:flex-row">
            {success ? (
              <div className="grid flex-1 gap-4">
                <button
                  className="min-h-16 rounded-3xl bg-primary px-8 text-xl font-bold text-on-primary shadow-lg"
                  onClick={onBack}
                >
                  العودة الآن
                </button>
                <p className="flex items-center justify-center gap-2 text-muted">
                  <MaterialIcon name="progress_activity" />
                  سنعود إلى الشاشة الرئيسية تلقائياً خلال ٥ ثوانٍ
                </p>
              </div>
            ) : (
              <>
                <button
                  className="min-h-16 flex-1 rounded-3xl bg-primary px-8 text-xl font-bold text-on-primary shadow-lg"
                  onClick={onRetry}
                >
                  <MaterialIcon name="refresh" className="ml-2 align-middle" />
                  إعادة المحاولة
                </button>
                <button
                  className="min-h-16 flex-1 rounded-3xl bg-surface-container px-8 text-xl font-bold text-foreground"
                  onClick={onBack}
                >
                  العودة
                </button>
              </>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
