'use client';

import { useEffect, useState } from 'react';
import WorkflowCard from '@/components/workflow/WorkflowCard';
import { getComfyFlowInfo } from '@/lib/api/workflow';
import { WorkflowInfo } from '@/types/workflow';
import { useTranslations } from 'next-intl';
import { Toast } from '@/components/ui/toast';

export default function WorkflowsPage() {
  const t = useTranslations();
  const [flowInfos, setFlowInfos] = useState<WorkflowInfo[]>([]);

  useEffect(() => {
    const fetchFlowInfo = async () => {
      try {
        const res = await getComfyFlowInfo('COMFYUI');
        if (res.success && res.data) {
          setFlowInfos(res.data);
        } else {
          Toast.error(res.message || t('toast.getComfyFlowInfoFailed'));
        }
      } catch (err) {
        Toast.error(t('toast.getComfyFlowInfoFailed'));
      }
    };
    fetchFlowInfo();
  }, [t]);

  if (!flowInfos?.length) {
    return null;
  }

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="max-w-8xl mx-auto px-8 md:px-16 lg:px-24 xl:px-28 2xl:px-32">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 lg:gap-6">
          {flowInfos.map((flowInfo: WorkflowInfo) => (
            <WorkflowCard key={flowInfo.meta.id} template={flowInfo.meta} />
          ))}
        </div>
      </div>
    </div>
  );
}
