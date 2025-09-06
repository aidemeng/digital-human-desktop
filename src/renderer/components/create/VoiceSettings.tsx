'use client';

import { useState, useEffect, useRef } from 'react';
import { ChevronDown, Play, Pause, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { generateVoice, cloneVoice, getVoiceList, VoiceInfo } from '@/lib/api/voice';

interface VoiceSettingsProps {
  voiceSpeed: number;
  voiceVolume: number;
  voicePitch: number;
  voiceEmotion: string;
  voiceLanguage: string;
  onSpeedChange: (speed: number) => void;
  onVolumeChange: (volume: number) => void;
  onPitchChange: (pitch: number) => void;
  onEmotionChange: (emotion: string) => void;
  onLanguageChange: (language: string) => void;
  script: string;
  projectId?: number | null;  // 新增项目ID
  onAudioGenerated?: (audio: string, projectId: number) => void;
}

// 情绪选项
const emotionOptions = [
  { value: 'neutral', label: '自然' },
  { value: 'calm', label: '中性' },
  { value: 'happy', label: '高兴' },
  { value: 'sad', label: '悲伤' },
  { value: 'angry', label: '愤怒' },
  { value: 'fearful', label: '害怕' },
  { value: 'disgusted', label: '厌恶' },
  { value: 'surprised', label: '惊讶' },
];

// 语言选项
const languageOptions = [
  { value: 'auto', label: '自动检测' },
  { value: 'Chinese', label: '中文' },
  { value: 'Chinese,Yue', label: '粤语' },
  { value: 'English', label: '英语' },
  { value: 'Japanese', label: '日语' },
  { value: 'Korean', label: '韩语' },
  { value: 'Spanish', label: '西班牙语' },
  { value: 'French', label: '法语' },
  { value: 'German', label: '德语' },
  { value: 'Russian', label: '俄语' },
  { value: 'Arabic', label: '阿拉伯语' },
  { value: 'Portuguese', label: '葡萄牙语' },
  { value: 'Italian', label: '意大利语' },
  { value: 'Turkish', label: '土耳其语' },
  { value: 'Dutch', label: '荷兰语' },
  { value: 'Ukrainian', label: '乌克兰语' },
  { value: 'Vietnamese', label: '越南语' },
  { value: 'Indonesian', label: '印尼语' },
  { value: 'Thai', label: '泰语' },
  { value: 'Polish', label: '波兰语' },
  { value: 'Romanian', label: '罗马尼亚语' },
  { value: 'Greek', label: '希腊语' },
  { value: 'Czech', label: '捷克语' },
  { value: 'Finnish', label: '芬兰语' },
  { value: 'Hindi', label: '印地语' },
  { value: 'Bulgarian', label: '保加利亚语' },
  { value: 'Danish', label: '丹麦语' },
  { value: 'Hebrew', label: '希伯来语' },
  { value: 'Malay', label: '马来语' },
  { value: 'Persian', label: '波斯语' },
  { value: 'Slovak', label: '斯洛伐克语' },
  { value: 'Swedish', label: '瑞典语' },
  { value: 'Croatian', label: '克罗地亚语' },
  { value: 'Filipino', label: '菲律宾语' },
  { value: 'Hungarian', label: '匈牙利语' },
  { value: 'Norwegian', label: '挪威语' },
  { value: 'Slovenian', label: '斯洛文尼亚语' },
  { value: 'Catalan', label: '加泰罗尼亚语' },
  { value: 'Nynorsk', label: '新挪威语' },
  { value: 'Tamil', label: '泰米尔语' },
  { value: 'Afrikaans', label: '南非荷兰语' },
];



export function VoiceSettings({
  voiceSpeed,
  voiceVolume,
  voicePitch,
  voiceEmotion,
  voiceLanguage,
  onSpeedChange,
  onVolumeChange,
  onPitchChange,
  onEmotionChange,
  onLanguageChange,
  script,
  projectId,
  onAudioGenerated
}: VoiceSettingsProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isVoiceListOpen, setIsVoiceListOpen] = useState(false);
  const [availableVoices, setAvailableVoices] = useState<VoiceInfo[]>([]);
  const [isLoadingVoices, setIsLoadingVoices] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [currentPreviewVoice, setCurrentPreviewVoice] = useState<string | null>(null);
  const [selectedVoice, setSelectedVoice] = useState<{
    id: string;
    type: 'system' | 'personal';
  }>({
    id: 'male-qn-qingse',
    type: 'system'
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  // 当音频数据变化时，重置播放状态
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setIsPlaying(false);
  }, [audioUrl]);

  // 组件卸载时清理音频
  useEffect(() => {
    return () => {
      // 清理主音频
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      // 清理试听音频
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        previewAudioRef.current = null;
      }
    };
  }, []);

  // 获取当前选中的音色信息
  const getSelectedVoiceInfo = () => {
    // 从API获取的音色列表中查找
    const apiVoice = availableVoices.find(voice => voice.voice_id === selectedVoice.id);
    if (apiVoice) {
      return {
        id: apiVoice.voice_id,
        name: apiVoice.name,
        bgColor: 'bg-blue-500',
        textColor: 'text-white',
        avatar: apiVoice.name.charAt(0),
        description: apiVoice.description
      };
    }

    // 如果音色列表还没加载完成，使用第一个音色作为默认显示
    if (availableVoices.length > 0) {
      const firstVoice = availableVoices[0];
      return {
        id: firstVoice.voice_id,
        name: firstVoice.name,
        bgColor: 'bg-blue-500',
        textColor: 'text-white',
        avatar: firstVoice.name.charAt(0),
        description: firstVoice.description
      };
    }

    // 音色列表为空时的占位显示
    return {
      id: '',
      name: '加载中...',
      bgColor: 'bg-gray-500',
      textColor: 'text-white',
      avatar: '...',
      description: ''
    };
  };

  const selectedVoiceInfo = getSelectedVoiceInfo();

  // 加载音色列表
  useEffect(() => {
    const loadVoices = async () => {
      setIsLoadingVoices(true);
      try {
        const voices = await getVoiceList();
        setAvailableVoices(voices);
      } catch (error) {
        console.error('加载音色列表失败:', error);
      } finally {
        setIsLoadingVoices(false);
      }
    };

    loadVoices();
  }, []);

  // 停止当前试听音频
  const stopCurrentPreview = () => {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current.currentTime = 0;
      previewAudioRef.current = null;
    }
    setCurrentPreviewVoice(null);
  };

  // 处理音色试听
  const handleVoicePreview = async (voiceId: string) => {
    try {
      // 如果正在播放相同的音色，则停止播放
      if (currentPreviewVoice === voiceId) {
        stopCurrentPreview();
        return;
      }

      // 停止当前正在播放的试听音频
      stopCurrentPreview();

      // 设置新的试听音色
      setCurrentPreviewVoice(voiceId);

      // 先查找音色是否有预生成的试听音频
      const voice = availableVoices.find(v => v.voice_id === voiceId);
      if (voice && voice.preview_url) {
        // 直接播放预生成的试听音频
        previewAudioRef.current = new Audio(voice.preview_url);

        // 设置播放结束事件
        previewAudioRef.current.onended = () => {
          setCurrentPreviewVoice(null);
        };

        previewAudioRef.current.onerror = () => {
          console.error('试听音频播放失败');
          setCurrentPreviewVoice(null);
        };

        await previewAudioRef.current.play();
      } else {
        // 如果没有预生成试听，则实时生成
        // 查找当前音色信息
        const currentVoice = availableVoices.find(voice => voice.voice_id === voiceId);

        let audioData;

        if (currentVoice && !currentVoice.is_system) {
          // 个人音色，使用克隆接口
          audioData = await cloneVoice({
            text: "你好，这是音色试听。",
            voice_id: voiceId
          });
        } else {
          // 系统音色，使用生成接口
          audioData = await generateVoice({
            text: "你好，这是音色试听。",
            model: 'speech-2.5-turbo-preview',
            voice: voiceId,
            speed: voiceSpeed,
            vol: voiceVolume,
            pitch: voicePitch,
            emotion: voiceEmotion,
            language: voiceLanguage
          });
        }

        // 播放生成的音频
        previewAudioRef.current = new Audio(audioData.audio_url);

        // 设置播放结束事件
        previewAudioRef.current.onended = () => {
          setCurrentPreviewVoice(null);
        };

        previewAudioRef.current.onerror = () => {
          console.error('试听音频播放失败');
          setCurrentPreviewVoice(null);
        };

        await previewAudioRef.current.play();
      }
    } catch (error) {
      console.error('音色试听失败:', error);
      setCurrentPreviewVoice(null);
    }
  };

  // 生成音频
  const handleGenerateAudio = async () => {
    // 如果没有项目ID且没有文案，则不能生成
    if (!projectId && !script.trim()) return;

    setIsGenerating(true);
    try {
      let response;

      if (selectedVoice.type === 'personal') {
        // 个人音色，使用克隆接口
        const cloneRequestData: any = {
          text: script,
          voice_id: selectedVoice.id
        };

        if (projectId) {
          cloneRequestData.project_id = projectId;
        }

        response = await cloneVoice(cloneRequestData);
      } else {
        // 系统音色，使用生成接口
        const generateRequestData: any = {
          text: script,
          model: 'speech-2.5-turbo-preview',
          voice: selectedVoice.id,
          speed: voiceSpeed,
          vol: voiceVolume,
          pitch: voicePitch,
          emotion: voiceEmotion,
          language: voiceLanguage
        };

        if (projectId) {
          generateRequestData.project_id = projectId;
        }

        response = await generateVoice(generateRequestData);
      }

      // 后端现在直接返回OSS URL
      setAudioUrl(response.audio_url);

      // 如果有回调函数，将音频数据传递给父组件
      if (onAudioGenerated) {
        onAudioGenerated(response.audio_url, response.project_id);
      }
    } catch (error) {
      console.error('音频生成失败:', error);
      // 可以在这里显示错误提示
    } finally {
      setIsGenerating(false);
    }
  };

  // 试听音频（播放/暂停）
  const handlePlayPause = async () => {
    if (!audioUrl) return;

    if (isPlaying) {
      // 暂停播放
      if (audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
      }
    } else {
      // 开始播放
      try {
        // 如果没有音频对象或者已经结束，创建新的
        if (!audioRef.current || audioRef.current.ended) {
          // 直接使用OSS URL
          audioRef.current = new Audio(audioUrl);

          // 设置事件监听器
          audioRef.current.onended = () => setIsPlaying(false);
          audioRef.current.onerror = () => {
            console.error('音频播放失败');
            setIsPlaying(false);
          };
        }

        setIsPlaying(true);
        await audioRef.current.play();
      } catch (error) {
        console.error('音频播放失败:', error);
        setIsPlaying(false);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* 配音语言 */}
      <div className="space-y-2">
        <Label className="block text-sm font-medium text-white/90 mb-3">
          配音语言
        </Label>
        <Select value={voiceLanguage} onValueChange={onLanguageChange}>
          <SelectTrigger className="h-9 bg-white/5 border-white/20 text-white/90 hover:bg-white/10 focus:ring-blue-400/50 focus:border-blue-400">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {languageOptions.map((language) => (
              <SelectItem key={language.value} value={language.value}>
                {language.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* 选中的音色卡片 */}
      <div className="space-y-2">
        <Label className="block text-sm font-medium text-white/90 mb-3">
          音色选择
        </Label>
        <Sheet open={isVoiceListOpen} onOpenChange={setIsVoiceListOpen}>
          <SheetTrigger asChild>
            <div className="w-full px-3 py-4 rounded-lg border border-white/20 hover:border-white/30 bg-white/5 hover:bg-white/10 transition-all">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2.5 flex-1 min-w-0">
                  <div className={`w-10 h-10 rounded-full ${selectedVoiceInfo.bgColor} ${selectedVoiceInfo.textColor} flex items-center justify-center text-xs font-medium flex-shrink-0`}>
                    {selectedVoiceInfo.avatar}
                  </div>
                  <div className="text-left flex-1 min-w-0 flex flex-col justify-center">
                    <div className="text-sm font-medium text-white/90 truncate">
                      {selectedVoiceInfo.name}
                    </div>
                    {selectedVoiceInfo.description && (
                      <div className="text-xs text-gray-400 mt-1 truncate">
                        {selectedVoiceInfo.description.length > 30 ? selectedVoiceInfo.description.substring(0, 30) + '...' : selectedVoiceInfo.description}
                      </div>
                    )}
                  </div>
                </div>
                <ChevronDown className="h-4 w-4 text-gray-400" />
              </div>
            </div>
          </SheetTrigger>
          <SheetContent side="right" className="w-[30%] bg-gray-900/95 backdrop-blur-md border-white/10 sm:max-w-[400px]">
            <SheetHeader>
              <SheetTitle className="text-white/90">选择音色</SheetTitle>
            </SheetHeader>
            <div className="mt-6 space-y-2 max-h-[85vh] overflow-y-auto">
              {isLoadingVoices ? (
                <div className="flex items-center justify-center py-8">
                  <div className="text-white/60">加载音色列表中...</div>
                </div>
              ) : (
                <>
                  {/* 渲染API获取的音色列表 */}
                  {availableVoices.length > 0 && availableVoices.map((voice) => {
                    const voiceId = voice.voice_id;
                    const isSelected = selectedVoice.id === voiceId;

                    return (
                      <button
                        key={voiceId}
                        onClick={() => {
                          setSelectedVoice({
                            id: voiceId,
                            type: voice.is_system ? 'system' : 'personal'
                          });
                          setIsVoiceListOpen(false);
                        }}
                        className={`w-full h-20 p-2.5 rounded-lg border transition-all hover:bg-white/5 ${
                          isSelected
                            ? 'border-blue-400 bg-blue-400/10 ring-1 ring-blue-400/30'
                            : 'border-white/20 hover:border-white/30'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2.5">
                            <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs font-medium">
                              {voice.name.charAt(0)}
                            </div>
                            <div className="text-left flex-1">
                              <div className={`text-sm font-medium ${
                                isSelected ? 'text-blue-300' : 'text-white/90'
                              }`}>
                                {voice.name}
                              </div>
                              {voice.description && (
                                <div className={`text-xs mt-1 ${
                                  isSelected ? 'text-blue-300/80' : 'text-gray-500'
                                }`}>
                                  {voice.description.length > 50 ? voice.description.substring(0, 50) + '...' : voice.description}
                                </div>
                              )}
                            </div>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleVoicePreview(voiceId);
                            }}
                            className={`p-2 rounded-full transition-colors ${
                              currentPreviewVoice === voiceId
                                ? 'bg-blue-500/20 hover:bg-blue-500/30'
                                : 'hover:bg-white/10'
                            }`}
                            disabled={false}
                          >
                            {currentPreviewVoice === voiceId ? (
                              <Pause className="h-4 w-4 text-blue-400" />
                            ) : (
                              <Play className="h-4 w-4 text-gray-400 hover:text-white/90" />
                            )}
                          </button>
                        </div>
                      </button>
                    );
                  })}

                  {/* 如果API音色列表为空，显示提示信息 */}
                  {availableVoices.length === 0 && (
                    <div className="flex items-center justify-center py-8">
                      <div className="text-white/60">暂无可用音色</div>
                    </div>
                  )}
                </>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* 输出情绪 */}
      <div className="space-y-2">
        <Label className="block text-sm font-medium text-white/90 mb-3">
          输出情绪
        </Label>
        <Select value={voiceEmotion} onValueChange={onEmotionChange}>
          <SelectTrigger className="h-9 bg-white/5 border-white/20 text-white/90 hover:bg-white/10 focus:ring-blue-400/50 focus:border-blue-400">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {emotionOptions.map((emotion) => (
              <SelectItem key={emotion.value} value={emotion.value}>
                {emotion.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* 语速调节 */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium text-white/90">语速调节</Label>
          <span className="text-sm text-blue-300">{voiceSpeed.toFixed(1)}x</span>
        </div>
        <div className="px-1">
          <Slider
            value={[voiceSpeed]}
            onValueChange={(value) => onSpeedChange(value[0])}
            max={2.0}
            min={0.5}
            step={0.1}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-2">
            <span>0.5x</span>
            <span>2.0x</span>
          </div>
        </div>
      </div>

      {/* 声调调节 */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium text-white/90">声调调节</Label>
          <span className="text-sm text-blue-300">{voicePitch > 0 ? '+' : ''}{voicePitch}</span>
        </div>
        <div className="px-1">
          <Slider
            value={[voicePitch]}
            onValueChange={(value) => onPitchChange(value[0])}
            max={12}
            min={-12}
            step={1}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-2">
            <span>低</span>
            <span>原音</span>
            <span>高</span>
          </div>
        </div>
      </div>

      {/* 音量调节 */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-medium text-white/90">音量调节</Label>
          <span className="text-sm text-blue-300">{voiceVolume.toFixed(1)}</span>
        </div>
        <div className="px-1">
          <Slider
            value={[voiceVolume]}
            onValueChange={(value) => onVolumeChange(value[0])}
            max={10}
            min={0.1}
            step={0.1}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-2">
            <span>0.1</span>
            <span>10</span>
          </div>
        </div>
      </div>

      {/* 音频操作按钮 */}
      <div className="flex gap-3">
        {/* 生成音频按钮 */}
        <Button
          onClick={handleGenerateAudio}
          disabled={!script.trim() || isGenerating}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white/90 border-0 disabled:bg-gray-600 disabled:cursor-not-allowed"
        >
          <Volume2 className="h-4 w-4 mr-2" />
          {isGenerating ? '生成中...' : '生成音频'}
        </Button>

        {/* 试听按钮 */}
        <Button
          onClick={handlePlayPause}
          disabled={!audioUrl}
          className="flex-1 bg-green-600 hover:bg-green-700 text-white/90 border-0 disabled:bg-gray-600 disabled:cursor-not-allowed"
        >
          {isPlaying ? (
            <>
              <Pause className="h-4 w-4 mr-2" />
              暂停
            </>
          ) : (
            <>
              <Play className="h-4 w-4 mr-2" />
              试听
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
