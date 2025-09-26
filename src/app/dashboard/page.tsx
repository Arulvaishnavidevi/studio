'use client';

import BmiJourneyPage from '@/components/bmi-journey-page';
import { withProtected } from '@/hooks/use-auth';

function DashboardPage() {
    return <BmiJourneyPage />;
}

export default withProtected(DashboardPage);
