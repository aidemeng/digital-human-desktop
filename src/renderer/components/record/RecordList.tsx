import { useState } from 'react';
import { Task, TaskStatus } from '@/types/task';
import { WorkflowInfo } from '@/types/workflow';
import { formatDate } from '@/lib/utils/date';
import { formatPrice } from '@/lib/utils';
import { useRouter } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';

interface EnhancedTask extends Task {
  flowInfo?: WorkflowInfo;
}

interface RecordListProps {
  records: EnhancedTask[];
  selectedRecords: string[];
  onSelectRecord: (taskId: string) => void;
  onSelectAll: (selected: boolean) => void;
}

type SortField = 'id' | 'flowInfo' | 'total' | 'status' | 'gmtCreate';
type SortOrder = 'asc' | 'desc' | null;

export default function RecordList({
  records,
  selectedRecords,
  onSelectRecord,
  onSelectAll,
}: RecordListProps) {
  const router = useRouter();
  const [sortField, setSortField] = useState<SortField>('id');
  const [sortOrder, setSortOrder] = useState<SortOrder>(null);
  const t = useTranslations();

  // 获取状态标签样式
  const getStatusStyle = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.PROCESSING:
        return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
      case TaskStatus.FAILED:
        return 'bg-red-500/10 text-red-400 border border-red-500/20';
      case TaskStatus.COMPLETED:
        return 'bg-green-500/10 text-green-400 border border-green-500/20';
      default:
        return 'bg-gray-500/10 text-gray-400 border border-gray-500/20';
    }
  };

  // 获取状态文本
  const getStatusText = (status: TaskStatus) => {
    switch (status) {
      case TaskStatus.PROCESSING:
        return t('record.status.processing');
      case TaskStatus.COMPLETED:
        return t('record.status.completed');
      case TaskStatus.FAILED:
        return t('record.status.failed');
      case TaskStatus.WAITING:
        return t('record.status.waiting');
      default:
        return status;
    }
  };

  // 处理排序
  const handleSort = (field: SortField) => {
    console.log('handleSort', field);
  };

  // 排序图标
  const SortIcon = ({ field }: { field: SortField }) => {
    // 默认状态的图标
    const DefaultIcon = () => (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 20 20"
        fill="currentColor"
        className="w-4 h-4 2xl:w-5 2xl:h-5 text-white/40"
      >
        <path
          fillRule="evenodd"
          d="M10 3a.75.75 0 01.55.24l3.25 3.5a.75.75 0 11-1.1 1.02L10 4.852 7.3 7.76a.75.75 0 01-1.1-1.02l3.25-3.5A.75.75 0 0110 3zm-3.76 9.2a.75.75 0 011.06.04l2.7 2.908 2.7-2.908a.75.75 0 111.1 1.02l-3.25 3.5a.75.75 0 01-1.1 0l-3.25-3.5a.75.75 0 01.04-1.06z"
          clipRule="evenodd"
        />
      </svg>
    );

    // 升序状态的图标（上箭头蓝色）
    const AscIcon = () => (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 20 20"
        fill="currentColor"
        className="w-4 h-4 2xl:w-5 2xl:h-5"
      >
        <path
          fillRule="evenodd"
          d="M10 3a.75.75 0 01.55.24l3.25 3.5a.75.75 0 11-1.1 1.02L10 4.852 7.3 7.76a.75.75 0 01-1.1-1.02l3.25-3.5A.75.75 0 0110 3z"
          className="text-blue-400"
          clipRule="evenodd"
        />
        <path
          fillRule="evenodd"
          d="M6.24 12.2a.75.75 0 011.06.04l2.7 2.908 2.7-2.908a.75.75 0 111.1 1.02l-3.25 3.5a.75.75 0 01-1.1 0l-3.25-3.5a.75.75 0 01.04-1.06z"
          className="text-white/40"
          clipRule="evenodd"
        />
      </svg>
    );

    // 降序状态的图标（下箭头蓝色）
    const DescIcon = () => (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 20 20"
        fill="currentColor"
        className="w-4 h-4 2xl:w-5 2xl:h-5"
      >
        <path
          fillRule="evenodd"
          d="M10 3a.75.75 0 01.55.24l3.25 3.5a.75.75 0 11-1.1 1.02L10 4.852 7.3 7.76a.75.75 0 01-1.1-1.02l3.25-3.5A.75.75 0 0110 3z"
          className="text-white/40"
          clipRule="evenodd"
        />
        <path
          fillRule="evenodd"
          d="M6.24 12.2a.75.75 0 011.06.04l2.7 2.908 2.7-2.908a.75.75 0 111.1 1.02l-3.25 3.5a.75.75 0 01-1.1 0l-3.25-3.5a.75.75 0 01.04-1.06z"
          className="text-blue-400"
          clipRule="evenodd"
        />
      </svg>
    );

    if (sortField !== field) {
      return <DefaultIcon />;
    }

    switch (sortOrder) {
      case 'asc':
        return <AscIcon />;
      case 'desc':
        return <DescIcon />;
      default:
        return <DefaultIcon />;
    }
  };

  // 排序数据
  const sortedRecords = [...records].sort((a, b) => {
    if (!sortOrder) return 0;

    const multiplier = sortOrder === 'asc' ? 1 : -1;

    switch (sortField) {
      case 'id':
        return (b.id - a.id) * multiplier;
      case 'flowInfo':
        return (
          ((a.flowInfo?.meta.title || '') > (b.flowInfo?.meta.title || '') ? 1 : -1) * multiplier
        );
      case 'total':
        const aTotal = JSON.parse(a.taskParam || '{}').total || 0;
        const bTotal = JSON.parse(b.taskParam || '{}').total || 0;
        return (aTotal - bTotal) * multiplier;
      case 'status':
        return (b.status - a.status) * multiplier;
      case 'gmtCreate':
        return (new Date(b.gmtCreate).getTime() - new Date(a.gmtCreate).getTime()) * multiplier;
      default:
        return 0;
    }
  });

  // 表头单元格
  const HeaderCell = ({ field, children }: { field: SortField; children: React.ReactNode }) => (
    <div
      className="flex items-center gap-1 2xl:gap-1.5 text-sm 2xl:text-base font-medium text-white/60 cursor-pointer hover:text-white/90 transition-colors"
      // onClick={() => handleSort(field)}
    >
      {children}
      <div>
        <SortIcon field={field} />
      </div>
    </div>
  );

  return (
    <div className="w-full">
      {/* 表头 */}
      <div className="grid grid-cols-[auto,1fr,1fr,1fr,1fr,1fr,auto] gap-4 2xl:gap-6 px-4 py-3 2xl:px-6 2xl:py-4 bg-white/[0.05] rounded-t-xl items-center">
        <div className="flex items-center">
          <input
            type="checkbox"
            className="rounded border-white/20 bg-white/5 text-blue-500 focus:ring-blue-500/30"
            checked={selectedRecords.length === records.length}
            onChange={e => onSelectAll(e.target.checked)}
          />
        </div>
        <HeaderCell field="id">{t('record.id')}</HeaderCell>
        <HeaderCell field="flowInfo">{t('record.flowInfo')}</HeaderCell>
        <HeaderCell field="total">{t('record.total')}</HeaderCell>
        <HeaderCell field="status">{t('record.statusName')}</HeaderCell>
        <HeaderCell field="gmtCreate">{t('record.gmtCreate')}</HeaderCell>
        <div className="w-8 2xl:w-10"></div>
      </div>

      {/* 列表内容 */}
      <div className="space-y-px">
        {sortedRecords.map(record => {
          const taskParams = JSON.parse(record.taskParam || '{}');
          const total = taskParams.total || 0;

          return (
            <div
              key={record.taskId}
              className="grid grid-cols-[auto,1fr,1fr,1fr,1fr,1fr,auto] gap-4 2xl:gap-6 px-4 py-2.5 2xl:px-6 2xl:py-3 bg-white/[0.02] hover:bg-white/[0.04] transition-colors items-center cursor-pointer"
              onClick={() => {
                router.push(`/workflows/${record.flowInfo?.meta.id}`);
              }}
            >
              <div className="flex items-center" onClick={e => e.stopPropagation()}>
                <input
                  type="checkbox"
                  className="rounded border-white/20 bg-white/5 text-blue-500 focus:ring-blue-500/30"
                  checked={selectedRecords.includes(record.taskId)}
                  onChange={() => onSelectRecord(record.taskId)}
                />
              </div>
              <div className="text-sm 2xl:text-base text-white/90">#{record.id}</div>
              <div className="text-sm 2xl:text-base text-white/90 truncate">
                {record.flowInfo?.meta.title || t('record.unknownWorkflow')}
              </div>
              <div className="text-sm 2xl:text-base text-white/90">{formatPrice(total)}</div>
              <div className="flex items-center">
                <span
                  className={`inline-flex items-center px-2 py-1 2xl:px-2.5 2xl:py-1.5 rounded-full text-xs 2xl:text-sm ${getStatusStyle(record.status)}`}
                >
                  {getStatusText(record.status)}
                </span>
              </div>
              <div className="text-sm 2xl:text-base text-white/90">
                {formatDate(record.gmtCreate)}
              </div>
              <button
                className="w-8 h-8 2xl:w-10 2xl:h-10 flex items-center justify-center text-white/40 hover:text-white/60"
                onClick={e => e.stopPropagation()}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="w-5 h-5 2xl:w-6 2xl:h-6"
                >
                  <path d="M3 10a1.5 1.5 0 113 0 1.5 1.5 0 01-3 0zM8.5 10a1.5 1.5 0 113 0 1.5 1.5 0 01-3 0zM15.5 8.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3z" />
                </svg>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
