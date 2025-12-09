import { redirect } from 'next/navigation';

export default function HomePage() {
  // 👇 Redirige inmediatamente al login
  redirect('/login');
}
