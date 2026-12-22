import type { Metadata } from 'next';
import { TeamsPage } from '@/components/TeamsPage';

export const metadata: Metadata = {
    title: 'Equipos de la Liga Profesional 2027',
    description: 'Planteles y cuerpos técnicos de los 30 equipos de Primera.',
};

export default function Page() {
    return <TeamsPage />;
}
