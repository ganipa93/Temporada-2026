import type { Metadata } from 'next';
import { TournamentPage } from '@/components/TournamentPage';

export const metadata: Metadata = {
    title: 'B Metropolitana 2027: fixture y simulador',
    description: 'Fixture, tabla, Reducido y simulador de la Primera B Metropolitana 2027.',
};

export default function Page() {
    return <TournamentPage tournament="apertura" />;
}
