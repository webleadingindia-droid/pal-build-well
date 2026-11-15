import AreaHub, { hubMeta } from '@/components/AreaHub';
export const metadata = hubMeta('Delhi');
export default function Page() { return <AreaHub city="Delhi" />; }
