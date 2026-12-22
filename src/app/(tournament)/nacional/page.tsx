import type { Metadata } from 'next';
import { TournamentPage } from '@/components/TournamentPage';

export const metadata: Metadata = {
    title: 'Primera Nacional 2027: fixture y simulador',
    description: 'Fixture, tablas de las dos zonas, Reducido y simulador de la Primera Nacional 2027.',
};

export default function Page() {
    return <TournamentPage tournament="apertura" />;
}
