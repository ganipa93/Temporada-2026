import type { Metadata } from 'next';
import { TeamsPage } from '@/components/TeamsPage';

export const metadata: Metadata = {
    title: 'Equipos de la Primera Nacional 2027',
    description: 'Planteles y técnicos de los 36 equipos de la Primera Nacional.',
};

export default function Page() {
    return <TeamsPage />;
}
