'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';

interface ChatRecord {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: Date;
  messageCount: number;
}

interface ChatHistoryProps {
  activeChat?: string;
  onChatSelect: (chatId: string) => void;
  onNewChat: () => void;
}

export default function ChatHistory({ activeChat, onChatSelect, onNewChat }: ChatHistoryProps) {
  const t = useTranslations();
  
  // 模拟聊天记录数据
  const [chatRecords] = useState<ChatRecord[]>([
    {
      id: '1',
      title: '图像生成助手',
      lastMessage: '帮我生成一张风景画',
      timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30分钟前
      messageCount: 8
    },
    {
      id: '2', 
      title: '代码助手',
      lastMessage: '如何优化React组件性能？',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2小时前
      messageCount: 15
    },
    {
      id: '3',
      title: '写作助手',
      lastMessage: '帮我写一份项目计划书',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1天前
      messageCount: 12
    },
    {
      id: '4',
      title: 'AI搜索',
      lastMessage: '如何降低CAC？',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1天前
      messageCount: 5
    },
    {
      id: '5',
      title: '数据分析',
      lastMessage: '如何提高LTV？',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1天前
      messageCount: 3
    }
  ]);

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (hours < 24) {
      return 'Today';
    } else if (days === 1) {
      return 'Yesterday';
    } else {
      return `${days} days ago`;
    }
  };

  // 按时间分组聊天记录
  const groupedChats = chatRecords.reduce((groups, chat) => {
    const timeGroup = formatTime(chat.timestamp);
    if (!groups[timeGroup]) {
      groups[timeGroup] = [];
    }
    groups[timeGroup].push(chat);
    return groups;
  }, {} as Record<string, ChatRecord[]>);

  return (
    <div className="h-full flex flex-col">
      {/* 头部 */}
      <div className="flex-shrink-0 p-6 border-b border-white/[0.08]">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold text-white/90">聊天记录</h2>
          <button
            onClick={onNewChat}
            className="p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 text-white/60"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>
      </div>

      {/* 聊天记录列表 */}
      <div className="flex-1 overflow-y-auto px-4">
        {Object.entries(groupedChats).map(([timeGroup, chats]) => (
          <div key={timeGroup} className="mb-6">
            {/* 时间分组标题 */}
            <div className="mb-3 px-2">
              <h3 className="text-sm font-medium text-white/60">{timeGroup}</h3>
            </div>
            
            {/* 该时间组的聊天记录 */}
            <div className="space-y-2">
              {chats.map((record) => (
                <div
                  key={record.id}
                  onClick={() => onChatSelect(record.id)}
                  className={`p-4 rounded-xl cursor-pointer transition-all duration-200 hover:bg-white/[0.05] group ${
                    activeChat === record.id ? 'bg-white/[0.08] border border-white/[0.15]' : 'border border-transparent hover:border-white/[0.08]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {/* 头像/图标 */}
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-4 h-4 text-purple-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-sm font-medium text-white/90 truncate">
                          {record.title}
                        </h4>
                        {activeChat === record.id && (
                          <div className="w-2 h-2 bg-purple-500 rounded-full flex-shrink-0"></div>
                        )}
                      </div>
                      
                      <p className="text-xs text-white/50 line-clamp-2 mb-2">
                        {record.lastMessage}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-white/30">
                          {record.messageCount} 条消息
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* 底部操作 */}
      <div className="flex-shrink-0 p-6 border-t border-white/[0.08]">
        <button className="w-full p-3 text-xs text-white/50 hover:text-white/70 hover:bg-white/[0.03] rounded-xl transition-colors">
          清空聊天记录
        </button>
      </div>
    </div>
  );
} 