import { Suspense } from "react";

import AuthForm from "@/components/auth/AuthForm";
import Loading from "@/app/loading";

export const metadata = {
  title: "Daftar",
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<Loading />}>
      <AuthForm mode="register" />
    </Suspense>
  );
}