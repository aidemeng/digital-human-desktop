'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { ContentGenerationPanel } from '@/components/create/ContentGenerationPanel';
import { ScriptEditor } from '@/components/create/ScriptEditor';
import { VoiceSettings } from '@/components/create/VoiceSettings';
import { Button } from '@/components/ui/button';
import { Toast } from '@/components/ui/toast';

export default function CreatePage() {
  const router = useRouter();
  const [script, setScript] = useState('');
  const [title, setTitle] = useState('');
  const [voiceSpeed, setVoiceSpeed] = useState(1.0);
  const [voiceVolume, setVoiceVolume] = useState(1.0);
  const [voicePitch, setVoicePitch] = useState(0);
  const [voiceEmotion, setVoiceEmotion] = useState('neutral');
  const [voiceLanguage, setVoiceLanguage] = useState('auto');
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  // 项目状态
  const [currentProjectId, setCurrentProjectId] = useState<number | null>(null);

  const handleScriptGenerated = (generatedScript: string, projectId?: number) => {
    setScript(generatedScript);
    if (projectId) {
      setCurrentProjectId(projectId);
    }
  };

  const handleAudioGenerated = (audio: string, projectId: number) => {
    setAudioUrl(audio);
    if (!currentProjectId) {
      setCurrentProjectId(projectId);
    }
  };

  const handleNext = async () => {
    if (!audioUrl) {
      Toast.error('请先生成音频');
      return;
    }

    // 现在直接返回OSS URL，无需上传
    const params = new URLSearchParams({
      project_id: currentProjectId?.toString() || '',
      audio_url: encodeURIComponent(audioUrl)
    });

    // 跳转到视频生成页面
    router.push(`/video?${params.toString()}`);
  };

  return (
    <div className="min-h-screen pt-14">
      <div className="h-[calc(100vh-7.5rem)] flex border-t border-t-white/10">
        {/* 第一栏：文案生成 */}
        <div className="w-[25%] p-6 pt-7 overflow-y-auto">
          <ContentGenerationPanel onScriptGenerated={handleScriptGenerated} />
        </div>

        {/* 分割线 */}
        <div className="w-px bg-white/10 self-stretch"></div>

        {/* 第二栏：文案编辑 */}
        <div className="flex-1 p-6 pt-8 overflow-y-auto">
          <ScriptEditor
            title={title}
            script={script}
            onTitleChange={setTitle}
            onScriptChange={setScript}
          />
        </div>

        {/* 分割线 */}
        <div className="w-px bg-white/10 self-stretch"></div>

        {/* 第三栏：配音设置 */}
        <div className="w-[25%] p-6 pt-8 overflow-y-auto">
          <VoiceSettings
            script={script}
            projectId={currentProjectId}
            voiceSpeed={voiceSpeed}
            voiceVolume={voiceVolume}
            voicePitch={voicePitch}
            voiceEmotion={voiceEmotion}
            voiceLanguage={voiceLanguage}
            onSpeedChange={setVoiceSpeed}
            onVolumeChange={setVoiceVolume}
            onPitchChange={setVoicePitch}
            onEmotionChange={setVoiceEmotion}
            onLanguageChange={setVoiceLanguage}
            onAudioGenerated={handleAudioGenerated}
          />
        </div>
      </div>
      <div className="fixed bottom-0 left-0 right-0 border-t border-white/10 px-6 py-3">
        <div className="flex justify-end">
          <Button
            onClick={handleNext}
            className="bg-blue-600 hover:bg-blue-700 text-white/90 px-8 py-2.5 rounded-lg font-medium"
            disabled={!script.trim() || !audioUrl}
          >
            下一步：视频生成与剪辑
          </Button>
        </div>
      </div>
    </div>
  );
}
