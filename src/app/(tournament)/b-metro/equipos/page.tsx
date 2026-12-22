import type { Metadata } from 'next';
import { TeamsPage } from '@/components/TeamsPage';

export const metadata: Metadata = {
    title: 'Equipos de la B Metropolitana 2027',
    description: 'Planteles y técnicos de los 23 equipos de la B Metropolitana.',
};

export default function Page() {
    return <TeamsPage />;
}
