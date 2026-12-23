import { Suspense } from "react";

import AuthForm from "@/components/auth/AuthForm";
import Loading from "@/app/loading";

export const metadata = {
  title: "Masuk",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<Loading />}>
      <AuthForm mode="login" />
    </Suspense>
  );
}