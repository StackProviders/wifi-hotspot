import RegisterForm from './_components/RegisterForm';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Register - Shakib Electronics',
  keywords: [
    'Next.js',
    'React',
    'JavaScript',
    'Wifi - Shakib Electronics',
    'Wifi Hotspot',
    'Hotspot',
    'Shakib Electronics',
    'Wifi',
    'Mikrotik',
    'Register Page'
  ]
};

type Props = {
  searchParams: Promise<{ redirectUrl?: string }>;
};

const RegisterPage = async ({ searchParams }: Props) => {
  const { redirectUrl } = await searchParams;
  return (
    <>
      <RegisterForm redirectUrl={redirectUrl} />
    </>
  );
};

export default RegisterPage;