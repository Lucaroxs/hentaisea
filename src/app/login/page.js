import AuthForm from '@/components/AuthForm/AuthForm';

export const metadata = {
  title: 'Giriş Yap — HentaiSea',
};

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
