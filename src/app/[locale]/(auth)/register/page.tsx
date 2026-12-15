import GuardLayoutWrapper from '@/hocs/GuardLayoutWrapper';
import LayoutPublic from '@/views/layouts/LayoutPublic/LayoutPublic';
import { RegisterPage } from '@/views/pages/(auth)/register';
import { Metadata } from 'next';
import { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Đăng ký ngay - FastE',
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <GuardLayoutWrapper
      guestGuard={true}
      getLayout={(page: ReactNode) => <LayoutPublic>{page}</LayoutPublic>}
    >
      <div className="min-h-[calc(100vh-160px)] bg-muted/30 flex flex-col items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-md md:max-w-4xl">
          <RegisterPage />
        </div>
      </div>
    </GuardLayoutWrapper>
  );
}
