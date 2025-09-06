'use client';

import { useEffect, useState, useCallback } from 'react';
import { Task } from '@/types/task';
import { WorkflowInfo } from '@/types/workflow';
import { getComfyFlowInfo } from '@/lib/api/workflow';
import { queryTaskHistory } from '@/lib/api/task';
import RecordList from '@/components/record/RecordList';
import { SearchBar } from '@/components/record/SearchBar';
import { useUserStore } from '@/store/userStore';
import { useTranslations } from 'next-intl';
import { Toast } from '@/components/ui/toast';
interface EnhancedTask extends Task {
  flowInfo?: WorkflowInfo;
}

export default function RecordPage() {
  const t = useTranslations();
  const [records, setRecords] = useState<EnhancedTask[]>([]);
  const [flowInfos, setFlowInfos] = useState<WorkflowInfo[]>([]);
  const [selectedRecords, setSelectedRecords] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [firstLoading, setFirstLoading] = useState(true);
  const { user } = useUserStore();

  useEffect(() => {
    const fetchFlowInfos = async () => {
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
    fetchFlowInfos();
  }, [t]);

  const loadRecords = useCallback(async (page: number, keyword?: string) => {
    if (!user) return;

    try {
      const params = {
        bizName: 'COMFYUI',
        userId: user.id,
        pageIndex: page,
        pageSize: 10,
        subBizName: keyword,
      };
      const res = await queryTaskHistory(params);
      if (res.success && res.data) {
        const enhancedTasks = res.data.map(task => ({
          ...task,
          flowInfo: flowInfos.find(flow => flow.meta.id === task.subBizName),
        })) as EnhancedTask[];
        setRecords(enhancedTasks);
        setTotalPages(res.paginator.pages);
        setCurrentPage(page);
      } else {
        console.error(t('toast.getTaskHistoryFailed'));
      }
    } catch (error) {
      console.error(t('toast.getTaskHistoryFailed'));
    }
  }, [user, flowInfos, t]);

  useEffect(() => {
    const loadData = async () => {
      if (flowInfos.length > 0) {
        await loadRecords(currentPage);
        setFirstLoading(false);
      }
    };
    loadData();
  }, [flowInfos, currentPage, loadRecords]);

  const handleSearch = async (keyword: string) => {
    setSelectedRecords([]); // 清空选择
    await loadRecords(1, keyword);
  };

  const handlePageChange = async (page: number) => {
    await loadRecords(page);
  };

  const handleSelectRecord = (taskId: string) => {
    setSelectedRecords(prev => {
      if (prev.includes(taskId)) {
        return prev.filter(id => id !== taskId);
      }
      return [...prev, taskId];
    });
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      setSelectedRecords(records.map(record => record.taskId));
    } else {
      setSelectedRecords([]);
    }
  };

  return (
    <div className="flex flex-col gap-6 px-6 pt-20">
      <div className="flex items-center justify-between">
        <h1 className="text-xl 2xl:text-2xl font-semibold text-white/90">{t('record.title')}</h1>
        <SearchBar onSearch={handleSearch} />
      </div>
      {firstLoading ? (
        <div className="text-center text-white/60">{t('record.loading')}</div>
      ) : records.length > 0 ? (
        <>
          <RecordList
            records={records}
            selectedRecords={selectedRecords}
            onSelectRecord={handleSelectRecord}
            onSelectAll={handleSelectAll}
          />
          {/* 分页控件 */}
          <div className="flex justify-center items-center gap-4 mt-3">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="w-6 h-6 flex items-center justify-center rounded-lg bg-white/[0.05] text-white/90 
                disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/[0.1] transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="w-5 h-5"
              >
                <path
                  fillRule="evenodd"
                  d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
            <div className="flex items-center gap-2">
              <span className="text-sm text-white/60">{currentPage}</span>
              <span className="mx-2 text-white/40">/</span>
              <span className="text-sm text-white/60">{totalPages}</span>
            </div>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="w-6 h-6 flex items-center justify-center rounded-lg bg-white/[0.05] text-white/90 
                disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/[0.1] transition-colors"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="w-5 h-5"
              >
                <path
                  fillRule="evenodd"
                  d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        </>
      ) : (
        <div className="text-center text-white/60">{t('record.noRecords')}</div>
      )}
    </div>
  );
}
