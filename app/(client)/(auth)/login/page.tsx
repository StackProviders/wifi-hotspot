import LoginForm from './_components/LoginForm';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Login - Shakib Electronics',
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
    'Login Page'
  ]
};

type Props = {
  searchParams: Promise<{ redirectUrl?: string }>;
};

const LoginPage = async ({ searchParams }: Props) => {
  const { redirectUrl } = await searchParams;
  return (
    <div>
      <LoginForm redirectUrl={redirectUrl} />
    </div>
  );
};

export default LoginPage;