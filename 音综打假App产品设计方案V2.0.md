# 🎤「音综打假」App 产品设计方案 V2.0

---

## 一、产品定位

### 1.1 核心定位
**「音综打假」是一款面向音乐综艺观众的专业音频分析工具，通过AI技术对歌手现场演唱进行多维度技术分析，揭示"真假唱"、技术瑕疵、后期修音程度等关键信息。**

### 1.2 目标用户
| 用户类型 | 特征 | 需求 |
|---------|------|------|
| 乐评爱好者 | 关注音综、喜欢讨论歌手表现 | 获取客观数据支撑观点 |
| 音乐专业学生 | 学习声乐、需要案例分析 | 技术分析参考 |
| 普通观众 | 对假唱话题感兴趣 | 简单直观的真假判断 |
| 内容创作者 | UP主、博主、营销号 | 制作分析视频/图文素材 |

### 1.3 产品Slogan
> **"数据不说谎，唱功看得见"**

---

## 二、技术架构设计

### 2.1 整体架构

```
┌─────────────────────────────────────────────────────────────┐
│                      客户端层 (Client)                       │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │  iOS App │  │AndroidApp│  │  Web H5  │  │ 小程序   │    │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘    │
└───────┼─────────────┼─────────────┼─────────────┼──────────┘
        │             │             │             │
        └─────────────┴──────┬──────┴─────────────┘
                             │
┌────────────────────────────┼────────────────────────────────┐
│                      API网关层 (Gateway)                    │
│              ┌─────────────┴─────────────┐                  │
│              │    负载均衡 + 限流 + 鉴权   │                  │
│              └───────────────────────────┘                  │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────┼────────────────────────────────┐
│                   微服务层 (Microservices)                  │
├────────────────────────────┼────────────────────────────────┤
│  ┌──────────────┐         │         ┌──────────────┐       │
│  │  音频处理服务 │◄────────┴────────►│  分析引擎服务 │       │
│  └──────────────┘                   └──────────────┘       │
│  ┌──────────────┐                   ┌──────────────┐       │
│  │  用户服务    │◄─────────────────►│  报告生成服务 │       │
│  └──────────────┘                   └──────────────┘       │
│  ┌──────────────┐                   ┌──────────────┐       │
│  │  内容服务    │◄─────────────────►│  对比排行服务 │       │
│  └──────────────┘                   └──────────────┘       │
└─────────────────────────────────────────────────────────────┘
                             │
┌────────────────────────────┼────────────────────────────────┐
│                   AI/ML层 (AI Engine)                       │
├────────────────────────────┼────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐│┌──────────┐  ┌──────────┐     │
│  │ 音高检测 │  │ 节奏分析 │││ 声纹识别 │  │ 瑕疵检测 │     │
│  │ 模型(PYIN)│  │ 模型(Beat)│││ 模型(ECAPA)│  │ 模型(CNN)│     │
│  └──────────┘  └──────────┘│└──────────┘  └──────────┘     │
│  ┌──────────┐  ┌──────────┐│┌──────────┐                   │
│  │ 气息分析 │  │ 音域分析 │││ 假唱检测 │                   │
│  │ 模型(RMS)│  │ 算法(F0) │││ 模型(Sim)│                   │
│  └──────────┘  └──────────┘│└──────────┘                   │
└────────────────────────────┴────────────────────────────────┘
                             │
┌────────────────────────────┼────────────────────────────────┐
│                   数据存储层 (Storage)                      │
├────────────────────────────┼────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐│┌──────────┐  ┌──────────┐     │
│  │PostgreSQL│  │  Redis   │││ 对象存储 │  │ 时序数据库 │    │
│  │ 用户/元数据│  │ 缓存/队列│││ (音频文件)│  │ (分析数据) │    │
│  └──────────┘  └──────────┘│└──────────┘  └──────────┘     │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 核心技术栈

| 层级 | 技术选型 | 说明 |
|------|---------|------|
| **移动端** | Flutter / React Native | 跨平台开发，一套代码双端运行 |
| **后端** | Python (FastAPI) + Go | Python负责AI推理，Go负责高并发API |
| **AI/ML** | PyTorch + Librosa + Essentia | 音频处理与深度学习框架 |
| **数据库** | PostgreSQL + Redis + MinIO | 关系型+缓存+对象存储 |
| **消息队列** | RabbitMQ / Kafka | 异步任务处理 |
| **部署** | Docker + K8s + AWS/阿里云 | 容器化云原生部署 |

### 2.3 核心算法模块

```python
# 音频分析管道流程
class AudioAnalysisPipeline:
    
    def __init__(self):
        self.pitch_detector = PYINPitchDetector()      # 音高检测
        self.beat_tracker = BeatTrackingAnalyzer()     # 节奏跟踪
        self.timbre_analyzer = TimbreAnalyzer()        # 音色分析
        self.breath_detector = BreathDetectionModel()  # 气息检测
        self.flaw_detector = VocalFlawDetector()       # 瑕疵检测
        self.lip_sync_detector = LipSyncAnalyzer()     # 假唱检测
    
    def analyze(self, audio_path):
        # 1. 预处理
        audio = self.preprocess(audio_path)
        
        # 2. 并行分析
        with ThreadPoolExecutor() as executor:
            pitch_future = executor.submit(self.pitch_detector.analyze, audio)
            beat_future = executor.submit(self.beat_tracker.analyze, audio)
            timbre_future = executor.submit(self.timbre_analyzer.analyze, audio)
            breath_future = executor.submit(self.breath_detector.analyze, audio)
            flaw_future = executor.submit(self.flaw_detector.analyze, audio)
        
        # 3. 综合分析
        results = {
            'pitch': pitch_future.result(),
            'beat': beat_future.result(),
            'timbre': timbre_future.result(),
            'breath': breath_future.result(),
            'flaws': flaw_future.result()
        }
        
        # 4. 生成报告
        return self.generate_report(results)
```

---

## 三、核心功能模块设计

### 3.1 功能优先级矩阵

| 功能模块 | 技术成熟度 | 用户价值 | 实现优先级 | 阶段 |
|---------|-----------|---------|-----------|------|
| 音准分析 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | P0 | MVP |
| 节奏稳定性 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | P0 | MVP |
| 瑕疵检测 | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | P0 | MVP |
| 音域分析 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | P1 | 阶段二 |
| 气息稳定性 | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | P1 | 阶段二 |
| 预录人声检测 | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | P1 | 阶段二 |
| 修音程度检测 | ⭐⭐⭐ | ⭐⭐⭐⭐ | P2 | 阶段三 |
| 动态表现分析 | ⭐⭐⭐⭐ | ⭐⭐⭐ | P2 | 阶段三 |
| 同场对比 | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | P1 | 阶段二 |
| 历史趋势 | ⭐⭐⭐ | ⭐⭐⭐ | P2 | 阶段三 |

### 3.2 核心功能详细设计

#### 3.2.1 🎯 音准分析模块

**功能描述**
检测演唱中的走调情况，精确到音分误差。

**技术指标**
- 检测精度：±5音分
- 时间分辨率：10ms
- 支持音域：C2 - C7 (约65Hz - 2093Hz)

**算法实现**
```python
class PitchAnalyzer:
    """
    音高分析器 - 基于PYIN算法改进
    """
    
    def analyze(self, audio, sr=44100):
        # 使用PYIN进行音高跟踪
        f0, voiced_flag, voiced_probs = librosa.pyin(
            audio, 
            fmin=librosa.note_to_hz('C2'),
            fmax=librosa.note_to_hz('C7'),
            sr=sr
        )
        
        # 计算与标准音高的偏差
        deviations = []
        for i, freq in enumerate(f0):
            if freq is not None and voiced_flag[i]:
                # 转换为MIDI音符编号
                midi_note = librosa.hz_to_midi(freq)
                # 计算与最近半音的偏差（音分）
                nearest_semitone = round(midi_note)
                deviation_cents = (midi_note - nearest_semitone) * 100
                deviations.append({
                    'time': i * 512 / sr,  # 时间戳
                    'frequency': freq,
                    'midi': midi_note,
                    'deviation_cents': deviation_cents,
                    'is_in_tune': abs(deviation_cents) <= 10  # ±10音分内算准
                })
        
        return {
            'pitch_curve': f0.tolist(),
            'deviations': deviations,
            'accuracy_rate': sum(1 for d in deviations if d['is_in_tune']) / len(deviations),
            'max_deviation': max(abs(d['deviation_cents']) for d in deviations),
            'avg_deviation': sum(abs(d['deviation_cents']) for d in deviations) / len(deviations)
        }
```

**输出示例**
```json
{
  "pitch_analysis": {
    "accuracy_rate": 0.87,
    "max_deviation": 47,
    "avg_deviation": 12.3,
    "out_of_tune_count": 18,
    "pitch_curve": [...],
    "deviation_timeline": [
      {"time": 12.5, "deviation": -23, "severity": "moderate"},
      {"time": 45.2, "deviation": 47, "severity": "severe"}
    ]
  }
}
```

**UI展示**
- 音高曲线图（绿色=准，黄色=轻微走调，红色=明显走调）
- 关键走调时间点标记
- 统计卡片：准确率、最大偏差、走调次数

---

#### 3.2.2 ⏱️ 节奏稳定性模块

**功能描述**
检测演唱中的抢拍、拖拍问题，分析节奏稳定性。

**技术指标**
- 节拍检测精度：±20ms
- BPM检测范围：60-200
- 支持拍号：4/4, 3/4, 6/8

**算法实现**
```python
class RhythmAnalyzer:
    """
    节奏分析器
    """
    
    def analyze(self, audio, sr=44100):
        # 1. 提取 onset（音符起始点）
        onset_env = librosa.onset.onset_strength(y=audio, sr=sr)
        onset_frames = librosa.onset.onset_detect(
            onset_envelope=onset_env, 
            sr=sr,
            wait=3,  # 最小间隔
            pre_avg=3,
            post_avg=3,
            pre_max=3,
            post_max=3
        )
        onset_times = librosa.frames_to_time(onset_frames, sr=sr)
        
        # 2. 估计BPM和节拍位置
        tempo, beat_frames = librosa.beat.beat_track(
            onset_envelope=onset_env,
            sr=sr
        )
        beat_times = librosa.frames_to_time(beat_frames, sr=sr)
        
        # 3. 计算演唱 onset 与标准节拍的偏差
        timing_deviations = []
        for onset_time in onset_times:
            # 找到最近的节拍点
            nearest_beat = min(beat_times, key=lambda x: abs(x - onset_time))
            deviation_ms = (onset_time - nearest_beat) * 1000
            
            timing_deviations.append({
                'time': onset_time,
                'deviation_ms': deviation_ms,
                'type': 'rush' if deviation_ms < -50 else 'drag' if deviation_ms > 50 else 'on_time'
            })
        
        # 4. 统计
        rush_count = sum(1 for d in timing_deviations if d['type'] == 'rush')
        drag_count = sum(1 for d in timing_deviations if d['type'] == 'drag')
        
        return {
            'bpm': float(tempo),
            'beat_times': beat_times.tolist(),
            'onset_times': onset_times.tolist(),
            'timing_deviations': timing_deviations,
            'rush_count': rush_count,
            'drag_count': drag_count,
            'stability_score': 1 - (rush_count + drag_count) / len(timing_deviations)
        }
```

**输出示例**
```json
{
  "rhythm_analysis": {
    "bpm": 128,
    "stability_score": 0.92,
    "rush_count": 3,
    "drag_count": 2,
    "deviations": [
      {"time": 15.3, "deviation_ms": -120, "type": "rush"},
      {"time": 42.1, "deviation_ms": 85, "type": "drag"}
    ]
  }
}
```

---

#### 3.2.3 🎵 音域分析模块

**功能描述**
分析演唱中实际使用的音域范围，识别舒适区和吃力区。

**算法实现**
```python
class VocalRangeAnalyzer:
    """
    音域分析器
    """
    
    def analyze(self, pitch_data):
        # 提取所有有效音高
        valid_pitches = [p for p in pitch_data if p is not None and p > 0]
        
        if not valid_pitches:
            return None
        
        # 转换为MIDI音符
        midi_notes = [librosa.hz_to_midi(p) for p in valid_pitches]
        
        # 统计分布
        min_note = min(midi_notes)
        max_note = max(midi_notes)
        avg_note = sum(midi_notes) / len(midi_notes)
        
        # 识别高音吃力区（持续高音且颤音不稳）
        high_notes = [n for n in midi_notes if n > avg_note + 7]  # 比平均高5度以上
        low_notes = [n for n in midi_notes if n < avg_note - 7]   # 比平均低5度以下
        
        # 计算各音区占比
        note_range = max_note - min_note
        
        return {
            'lowest_note': librosa.midi_to_note(min_note),
            'highest_note': librosa.midi_to_note(max_note),
            'range_semitones': int(note_range),
            'comfort_zone': {
                'low': librosa.midi_to_note(avg_note - 5),
                'high': librosa.midi_to_note(avg_note + 5)
            },
            'high_note_ratio': len(high_notes) / len(midi_notes),
            'low_note_ratio': len(low_notes) / len(midi_notes),
            'note_distribution': self._calculate_distribution(midi_notes)
        }
```

**打假价值输出**
> 「全程降调演唱，原唱高音区全部躲开」
> 「最高音仅到F4，原唱为A4，降了3个半音」

---

#### 3.2.4 🔍 瑕疵检测模块

**功能描述**
自动识别演唱中的破音、气息断裂、喷麦、齿音过重等技术瑕疵。

**检测类型**
| 瑕疵类型 | 检测方法 | 特征 |
|---------|---------|------|
| 破音 | 音高突变检测 | 音高瞬间归零或跳变 |
| 气息断裂 | 音量突变检测 | 句尾音量骤降 |
| 喷麦 | 低频能量突增 | 100-200Hz能量 spike |
| 齿音过重 | 高频能量检测 | 6-8kHz持续高能量 |
| 喉音过重 | 频谱特征分析 | 2-4kHz泛音缺失 |

**算法实现**
```python
class VocalFlawDetector:
    """
    演唱瑕疵检测器
    """
    
    def __init__(self):
        self.flaw_types = {
    'crack': '破音',
    'breath_break': '气息断裂',
    'plosive': '喷麦',
    'sibilance': '齿音过重',
    'throaty': '喉音过重'
        }
    
    def detect_crack(self, pitch_data, audio):
        """检测破音"""
        cracks = []
        for i in range(1, len(pitch_data) - 1):
            if pitch_data[i] is None:
                continue
            # 检测音高突变（破音特征）
            if pitch_data[i-1] is not None and pitch_data[i+1] is not None:
                diff_prev = abs(pitch_data[i] - pitch_data[i-1])
                diff_next = abs(pitch_data[i+1] - pitch_data[i])
                if diff_prev > 100 and diff_next > 100:  # 音高跳变超过100Hz
                    cracks.append({
                        'time': i * 0.01,  # 假设hop_length对应10ms
                        'type': 'crack',
                        'confidence': min(diff_prev, diff_next) / 200
                    })
        return cracks
    
    def detect_breath_break(self, audio, sr=44100):
        """检测气息断裂"""
        # 计算音量包络
        rms = librosa.feature.rms(y=audio)[0]
        
        breaks = []
        for i in range(1, len(rms) - 1):
            # 检测音量骤降（句尾气息不足）
            if rms[i-1] > 0.1 and rms[i] < 0.02 and rms[i+1] < 0.02:
                breaks.append({
                    'time': i * 512 / sr,
                    'type': 'breath_break',
                    'volume_drop': rms[i-1] - rms[i]
                })
        return breaks
    
    def detect_plosive(self, audio, sr=44100):
        """检测喷麦"""
        # 分析低频能量
        stft = np.abs(librosa.stft(audio))
        freqs = librosa.fft_frequencies(sr=sr)
        
        # 提取100-200Hz频段
        low_freq_mask = (freqs >= 100) & (freqs <= 200)
        low_freq_energy = np.mean(stft[low_freq_mask], axis=0)
        
        plosives = []
        threshold = np.mean(low_freq_energy) + 2 * np.std(low_freq_energy)
        
        for i, energy in enumerate(low_freq_energy):
            if energy > threshold:
                plosives.append({
                    'time': i * 512 / sr,
                    'type': 'plosive',
                    'energy': float(energy)
                })
        return plosives
    
    def analyze(self, audio, pitch_data, sr=44100):
        """综合分析所有瑕疵"""
        all_flaws = []
        
        all_flaws.extend(self.detect_crack(pitch_data, audio))
        all_flaws.extend(self.detect_breath_break(audio, sr))
        all_flaws.extend(self.detect_plosive(audio, sr))
        # ... 其他检测
        
        # 按时间排序
        all_flaws.sort(key=lambda x: x['time'])
        
        return {
            'flaws': all_flaws,
            'total_count': len(all_flaws),
            'by_type': self._group_by_type(all_flaws),
            'severity_score': self._calculate_severity(all_flaws)
        }
```

**UI展示**
- 时间轴标记瑕疵位置
- 分类统计图表
- 严重程度评分

---

#### 3.2.5 💨 气息稳定性模块

**功能描述**
分析演唱中的气息支撑能力，检测句尾音量衰减、颤音质量等。

**算法实现**
```python
class BreathStabilityAnalyzer:
    """
    气息稳定性分析器
    """
    
    def analyze(self, audio, pitch_data, sr=44100):
        # 1. 计算音量包络
        rms = librosa.feature.rms(y=audio)[0]
        rms_db = librosa.amplitude_to_db(rms, ref=np.max)
        
        # 2. 检测句尾（基于音高和音量的停顿）
        phrase_boundaries = self._detect_phrase_boundaries(pitch_data, rms)
        
        # 3. 分析每个乐句的气息衰减
        phrase_analysis = []
        for start, end in phrase_boundaries:
            phrase_rms = rms[start:end]
            
            # 计算句首和句尾音量比
            start_vol = np.mean(phrase_rms[:len(phrase_rms)//4])
            end_vol = np.mean(phrase_rms[-len(phrase_rms)//4:])
            decay_ratio = (start_vol - end_vol) / start_vol if start_vol > 0 else 0
            
            # 检测颤音（vibrato）
            phrase_pitch = pitch_data[start:end]
            vibrato_quality = self._analyze_vibrato(phrase_pitch)
            
            phrase_analysis.append({
                'start_time': start * 512 / sr,
                'end_time': end * 512 / sr,
                'volume_decay': float(decay_ratio),
                'vibrato_quality': vibrato_quality,
                'breath_score': 1 - decay_ratio  # 衰减越小分数越高
            })
        
        # 4. 统计
        avg_decay = np.mean([p['volume_decay'] for p in phrase_analysis])
        
        return {
            'phrases': phrase_analysis,
            'average_decay': float(avg_decay),
            'breath_stability_score': 1 - avg_decay,
            'volume_envelope': rms_db.tolist()
        }
    
    def _analyze_vibrato(self, pitch_segment):
        """分析颤音质量"""
        # 移除None值
        valid_pitch = [p for p in pitch_segment if p is not None]
        if len(valid_pitch) < 10:
            return {'has_vibrato': False}
        
        # 转换为音分
        midi_notes = [librosa.hz_to_midi(p) for p in valid_pitch]
        
        # 计算音高变化的标准差（颤音幅度）
        pitch_std = np.std(midi_notes)
        
        # 简单的周期检测（FFT）
        if len(midi_notes) > 50:
            fft = np.fft.fft(midi_notes - np.mean(midi_notes))
            freqs = np.fft.fftfreq(len(midi_notes))
            # 颤音频率通常在 4-8 Hz
            vibrato_freq_range = (freqs > 4/len(midi_notes)) & (freqs < 8/len(midi_notes))
            vibrato_strength = np.max(np.abs(fft[vibrato_freq_range])) if np.any(vibrato_freq_range) else 0
        else:
            vibrato_strength = 0
        
        return {
            'has_vibrato': pitch_std > 0.1,  # 音分变化大于0.1认为有颤音
            'vibrato_extent': float(pitch_std * 100),  # 音分
            'vibrato_strength': float(vibrato_strength)
        }
```

**打假价值输出**
> 「气息支撑不足，句尾平均衰减23%」
> 「第3句尾音几乎消失，疑似气息不够」

---

#### 3.2.6 🎭 预录人声检测模块（核心差异化功能）

**功能描述**
检测假唱、还音、垫音等预录人声使用情况，这是产品的核心差异化功能。

**检测维度**
1. **与录音室版本声纹相似度** - 对比MV/录音室版本
2. **人声"过于完美"程度** - 检测音高过于稳定（疑似预录）
3. **呼吸声/换气声的自然程度** - 预录通常缺少真实换气声
4. **唇音同步检测** - 音视频同步分析

**算法实现**
```python
class PrerecordedVoiceDetector:
    """
    预录人声检测器 - 核心打假功能
    """
    
    def __init__(self):
        # 加载预训练的声纹识别模型
        self.speaker_encoder = ECAPA_TDNN()
        self.speaker_encoder.load_state_dict(torch.load('ecapa_tdnn.pth'))
        self.speaker_encoder.eval()
    
    def extract_embedding(self, audio, sr=16000):
        """提取声纹嵌入向量"""
        # 重采样到16kHz
        if sr != 16000:
            audio = librosa.resample(audio, orig_sr=sr, target_sr=16000)
        
        # 提取声纹特征
        with torch.no_grad():
            embedding = self.speaker_encoder.encode_batch(
                torch.tensor(audio).unsqueeze(0)
            )
        return embedding.squeeze().numpy()
    
    def compare_with_studio_version(self, live_audio, studio_audio):
        """
        对比现场版与录音室版本
        """
        # 提取声纹
        live_emb = self.extract_embedding(live_audio)
        studio_emb = self.extract_embedding(studio_audio)
        
        # 计算余弦相似度
        similarity = cosine_similarity([live_emb], [studio_emb])[0][0]
        
        # 分段对比（检测部分假唱）
        segment_similarities = []
        segment_duration = 5  # 5秒一段
        for i in range(0, len(live_audio), segment_duration * 16000):
            live_seg = live_audio[i:i + segment_duration * 16000]
            studio_seg = studio_audio[i:i + segment_duration * 16000]
            
            if len(live_seg) > 16000 and len(studio_seg) > 16000:
                live_seg_emb = self.extract_embedding(live_seg)
                studio_seg_emb = self.extract_embedding(studio_seg)
                seg_sim = cosine_similarity([live_seg_emb], [studio_seg_emb])[0][0]
                segment_similarities.append({
                    'time': i / 16000,
                    'similarity': float(seg_sim)
                })
        
        return {
            'overall_similarity': float(similarity),
            'is_suspicious': similarity > 0.85,  # 相似度超过85%可疑
            'segment_analysis': segment_similarities,
            'suspicious_segments': [s for s in segment_similarities if s['similarity'] > 0.90]
        }
    
    def detect_overly_perfect_pitch(self, pitch_data):
        """
        检测音高过于完美（可能是预录）
        真人演唱会有微小波动，预录音频通常过于稳定
        """
        valid_pitches = [p for p in pitch_data if p is not None]
        if len(valid_pitches) < 100:
            return None
        
        # 转换为音分
        midi_notes = [librosa.hz_to_midi(p) for p in valid_pitches]
        
        # 计算音高稳定性
        # 真人演唱：标准差通常在 15-50 音分
        # 预录音频：标准差通常 < 10 音分
        pitch_std = np.std(midi_notes)
        
        # 检测音高是否过于"整齐"（总是落在标准音高上）
        deviations = [(m - round(m)) * 100 for m in midi_notes]  # 音分偏差
        perfect_hits = sum(1 for d in deviations if abs(d) < 5)  # 偏差<5音分
        perfect_ratio = perfect_hits / len(deviations)
        
        return {
            'pitch_stability_std': float(pitch_std * 100),  # 音分
            'perfect_pitch_ratio': float(perfect_ratio),
            'is_suspicious': pitch_std < 0.15 and perfect_ratio > 0.95,
            'naturalness_score': min(1.0, pitch_std / 0.3)  # 越高越自然
        }
    
    def detect_breath_patterns(self, audio, sr=44100):
        """
        检测呼吸声模式
        预录音频通常缺少真实的换气声，或换气声过于规律
        """
        # 提取低频能量（呼吸声主要在低频）
        stft = np.abs(librosa.stft(audio))
        freqs = librosa.fft_frequencies(sr=sr)
        
        # 呼吸声频段：100-800Hz
        breath_mask = (freqs >= 100) & (freqs <= 800)
        breath_energy = np.mean(stft[breath_mask], axis=0)
        
        # 检测呼吸声事件
        breath_threshold = np.mean(breath_energy) + 0.5 * np.std(breath_energy)
        breath_events = breath_energy > breath_threshold
        
        # 分析呼吸间隔的规律性
        breath_times = np.where(breath_events)[0] * 512 / sr
        if len(breath_times) > 1:
            intervals = np.diff(breath_times)
            interval_std = np.std(intervals)
            interval_mean = np.mean(intervals)
            regularity = interval_std / interval_mean if interval_mean > 0 else 0
        else:
            regularity = 0
        
        return {
            'breath_count': len(breath_times),
            'breath_times': breath_times.tolist(),
            'avg_interval': float(interval_mean) if len(breath_times) > 1 else 0,
            'interval_regularity': float(regularity),
            'is_suspicious': regularity < 0.1 and len(breath_times) > 3  # 过于规律可疑
        }
    
    def analyze(self, live_audio, studio_audio=None, pitch_data=None, sr=44100):
        """
        综合预录检测分析
        """
        results = {
            'timestamp': datetime.now().isoformat(),
            'verdict': 'UNKNOWN',
            'confidence': 0.0,
            'details': {}
        }
        
        # 1. 与录音室版本对比（如果有）
        if studio_audio is not None:
            studio_comparison = self.compare_with_studio_version(live_audio, studio_audio)
            results['details']['studio_comparison'] = studio_comparison
        
        # 2. 检测过于完美的音高
        if pitch_data is not None:
            pitch_analysis = self.detect_overly_perfect_pitch(pitch_data)
            results['details']['pitch_perfection'] = pitch_analysis
        
        # 3. 检测呼吸声模式
        breath_analysis = self.detect_breath_patterns(live_audio, sr)
        results['details']['breath_analysis'] = breath_analysis
        
        # 4. 综合判断
        suspicion_score = 0
        evidence = []
        
        if studio_audio and studio_comparison.get('is_suspicious'):
            suspicion_score += 40
            evidence.append(f"与录音室版本相似度{studio_comparison['overall_similarity']:.1%}")
        
        if pitch_analysis and pitch_analysis.get('is_suspicious'):
            suspicion_score += 30
            evidence.append("音高过于完美，疑似预录")
        
        if breath_analysis.get('is_suspicious'):
            suspicion_score += 20
            evidence.append("呼吸声过于规律")
        
        # 判定结果
        if suspicion_score >= 60:
            results['verdict'] = 'PRERECORDED'
            results['confidence'] = suspicion_score / 100
        elif suspicion_score >= 30:
            results['verdict'] = 'SUSPICIOUS'
            results['confidence'] = suspicion_score / 100
        else:
            results['verdict'] = 'LIVE'
            results['confidence'] = 1 - (suspicion_score / 100)
        
        results['evidence'] = evidence
        results['suspicion_score'] = suspicion_score
        
        return results
```

**输出示例**
```json
{
  "prerecorded_analysis": {
    "verdict": "SUSPICIOUS",
    "confidence": 0.75,
    "suspicion_score": 75,
    "evidence": [
      "与录音室版本相似度92.3%",
      "音高过于完美，疑似预录"
    ],
    "details": {
      "studio_comparison": {
        "overall_similarity": 0.923,
        "suspicious_segments": [
          {"time": 0, "similarity": 0.95},
          {"time": 45, "similarity": 0.94}
        ]
      },
      "pitch_perfection": {
        "pitch_stability_std": 8.5,
        "perfect_pitch_ratio": 0.97,
        "is_suspicious": true
      }
    }
  }
}
```

**打假价值输出**
> 🔴 **疑似假唱** 置信度75%
> - 与MV版声纹相似度92.3%
> - 音高过于完美，标准差仅8.5音分
> - 全程无明显换气声

---

#### 3.2.7 🔧 修音程度检测模块

**功能描述**
分析音频是否被后期过度修正，检测音高过于完美不自然的情况。

**检测原理**
- 修音后的音频音高曲线过于"整齐"
- 缺乏自然的微分音高波动
- 音高转换过于突兀

**算法实现**
```python
class AutoTuneDetector:
    """
    修音程度检测器
    """
    
    def detect_autotune(self, pitch_data):
        """
        检测修音痕迹
        """
        valid_pitches = [(i, p) for i, p in enumerate(pitch_data) if p is not None]
        
        if len(valid_pitches) < 50:
            return None
        
        # 1. 检测音高"阶梯"现象（修音特征）
        step_count = 0
        for i in range(1, len(valid_pitches)):
            idx_curr, pitch_curr = valid_pitches[i]
            idx_prev, pitch_prev = valid_pitches[i-1]
            
            # 转换为音分
            midi_curr = librosa.hz_to_midi(pitch_curr)
            midi_prev = librosa.hz_to_midi(pitch_prev)
            
            # 检测是否精确落在半音上
            deviation_curr = abs((midi_curr - round(midi_curr)) * 100)
            deviation_prev = abs((midi_prev - round(midi_prev)) * 100)
            
            # 如果前后都精确落在半音上，可能是修音
            if deviation_curr < 3 and deviation_prev < 3:
                step_count += 1
        
        step_ratio = step_count / len(valid_pitches)
        
        # 2. 检测音高变化的"机械感"
        pitch_changes = []
        for i in range(1, len(valid_pitches)):
            idx_curr, pitch_curr = valid_pitches[i]
            idx_prev, pitch_prev = valid_pitches[i-1]
            change = abs(librosa.hz_to_midi(pitch_curr) - librosa.hz_to_midi(pitch_prev))
            pitch_changes.append(change)
        
        # 修音后的音高变化通常更规律
        change_std = np.std(pitch_changes)
        
        # 3. 检测音高曲线的平滑度
        # 真人演唱有自然的波动，修音后过于平滑
        smoothness_score = self._calculate_smoothness(pitch_data)
        
        # 综合评分
        autotune_indicators = {
            'step_ratio': float(step_ratio),
            'change_std': float(change_std),
            'smoothness_score': float(smoothness_score)
        }
        
        # 修音程度评分 (0-100)
        autotune_score = 0
        if step_ratio > 0.8:
            autotune_score += 30
        if change_std < 0.5:
            autotune_score += 30
        if smoothness_score > 0.9:
            autotune_score += 40
        
        return {
            'autotune_score': min(100, autotune_score),
            'indicators': autotune_indicators,
            'severity': 'high' if autotune_score > 70 else 'medium' if autotune_score > 40 else 'low'
        }
    
    def _calculate_smoothness(self, pitch_data):
        """计算音高曲线平滑度"""
        valid_pitches = [p for p in pitch_data if p is not None]
        if len(valid_pitches) < 3:
            return 0
        
        # 计算二阶导数（曲率）
        midi_notes = [librosa.hz_to_midi(p) for p in valid_pitches]
        second_derivatives = []
        
        for i in range(1, len(midi_notes) - 1):
            second_deriv = abs(midi_notes[i+1] - 2*midi_notes[i] + midi_notes[i-1])
            second_derivatives.append(second_deriv)
        
        # 平均曲率越小越平滑
        avg_curvature = np.mean(second_derivatives) if second_derivatives else 0
        
        # 转换为平滑度分数 (0-1)
        smoothness = 1 / (1 + avg_curvature)
        return smoothness
```

**打假价值输出**
> 「修音程度：重度（85/100）」
> 「音高曲线过于整齐，疑似Auto-Tune重度使用」
> 「建议对比现场版与录音室版差异」

---

### 3.3 特色功能模块

#### 3.3.1 📊 同场对比功能

**功能描述**
对同一场晚会/音综的多个歌手进行横向对比排名。

**对比维度**
- 音准准确率
- 节奏稳定性
- 气息支撑
- 瑕疵数量
- 疑似假唱风险

**输出形式**
- 综合排名榜单
- 单项指标对比雷达图
- 详细数据对比表格

#### 3.3.2 📈 历史趋势追踪

**功能描述**
追踪同一歌手不同时间的唱功变化。

**追踪指标**
- 音准准确率趋势
- 音域范围变化
- 气息稳定性趋势
- 瑕疵频率变化

**输出形式**
- 时间轴趋势图
- 进步/退步评估报告
- 关键节点标注（如：某次演出后明显退步）

---

## 四、UI/UX 界面设计

### 4.1 整体设计风格

**设计原则**
- **科技感**：深色主题，数据可视化为主
- **专业性**：信息密度适中，数据准确清晰
- **传播性**：支持一键生成分享图/视频

**色彩方案**
```
主色调：#6C5DD3（科技紫）
辅助色：#00D4AA（成功绿）
警告色：#FF6B6B（警示红）
背景色：#0F0F1A（深空黑）
卡片色：#1A1A2E（暗夜蓝）
文字色：#FFFFFF（纯白）/ #A0A0B0（灰白）
```

### 4.2 核心页面设计

#### 4.2.1 首页 - 分析入口

```
┌─────────────────────────────────────────┐
│  🎤 音综打假                    ⚙️  👤  │
├─────────────────────────────────────────┤
│                                         │
│     ┌─────────────────────────────┐    │
│     │                             │    │
│     │    📹 上传视频/音频          │    │
│     │                             │    │
│     │   支持MP4/MP3/WAV/M4A       │    │
│     │      最大500MB              │    │
│     │                             │    │
│     └─────────────────────────────┘    │
│                                         │
│     ┌─────────────────────────────┐    │
│     │    🔗 粘贴视频链接           │    │
│     │   支持B站/抖音/YouTube      │    │
│     └─────────────────────────────┘    │
│                                         │
│  ─────── 热门分析 ───────               │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐   │
│  │ 歌手A   │ │ 歌手B   │ │ 歌手C   │   │
│  │ 分析    │ │ 分析    │ │ 分析    │   │
│  └─────────┘ └─────────┘ └─────────┘   │
│                                         │
└─────────────────────────────────────────┘
```

#### 4.2.2 分析结果页 - 一图流报告

```
┌─────────────────────────────────────────┐
│  ← 返回                    🔄 重新分析  │
├─────────────────────────────────────────┤
│                                         │
│  ┌─────────────────────────────────┐   │
│  │  🎤 歌手：XXX                   │   │
│  │  🎵 歌曲：《XXX》               │   │
│  │  📅 演出：XXXX晚会              │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │                                 │   │
│  │      综合评分：78/100           │   │
│  │      ┌───────────────┐          │   │
│  │      │    仪表盘     │          │   │
│  │      └───────────────┘          │   │
│  │                                 │   │
│  │   🟢 音准 85  🟡 气息 72       │   │
│  │   🟢 节奏 88  🔴 瑕疵 65       │   │
│  │                                 │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ⚠️ 疑似预录人声 - 置信度75%            │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │  📊 音高曲线图                   │   │
│  │  ═══════════════════════        │   │
│  │  🟢🟢🔴🟢🟢🟡🟢🟢🟢🔴🟢🟢      │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │  🔍 关键发现                     │   │
│  │  • 第2:15处明显破音             │   │
│  │  • 全程降调演唱                 │   │
│  │  • 与MV版相似度92%              │   │
│  └─────────────────────────────────┘   │
│                                         │
│  [📤 分享报告]  [💾 保存图片]  [🎬 导出视频]│
│                                         │
└─────────────────────────────────────────┘
```

#### 4.2.3 详细分析页 - 数据可视化

```
┌─────────────────────────────────────────┐
│  ← 返回              音准分析 | 节奏 | 气息 │
├─────────────────────────────────────────┤
│                                         │
│  音准分析                               │
│  ═══════════════════════════════════   │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │                                 │   │
│  │      音高曲线图                 │   │
│  │    （可交互，可缩放）            │   │
│  │                                 │   │
│  │  ───────────────────────────    │   │
│  │  🟢 准  🟡 轻微走调  🔴 明显走调 │   │
│  │                                 │   │
│  └─────────────────────────────────┘   │
│                                         │
│  统计指标                               │
│  ┌──────────┬──────────┬──────────┐    │
│  │ 准确率   │ 最大偏差 │ 走调次数 │    │
│  │   87%    │   47音分 │    18    │    │
│  └──────────┴──────────┴──────────┘    │
│                                         │
│  走调时间点                             │
│  ┌─────────────────────────────────┐   │
│  │ ⏱️ 0:32  -23音分  中等          │   │
│  │ ⏱️ 1:45  +47音分  严重 ⚠️       │   │
│  │ ⏱️ 2:30  -15音分  轻微          │   │
│  └─────────────────────────────────┘   │
│                                         │
└─────────────────────────────────────────┘
```

#### 4.2.4 排行榜页

```
┌─────────────────────────────────────────┐
│  🏆 同场对比排名              📅 筛选   │
├─────────────────────────────────────────┤
│                                         │
│  [综合排名] [音准] [节奏] [气息] [瑕疵] │
│                                         │
│  1. 🥇 歌手A        92分  🟢           │
│     ├─ 音准:95 节奏:90 气息:93 瑕疵:90  │
│     └─ 状态: 真唱 ✓                     │
│                                         │
│  2. 🥈 歌手B        88分  🟢           │
│     ├─ 音准:90 节奏:88 气息:85 瑕疵:88  │
│     └─ 状态: 真唱 ✓                     │
│                                         │
│  3. 🥉 歌手C        76分  🟡           │
│     ├─ 音准:82 节奏:80 气息:70 瑕疵:72  │
│     └─ 状态: 疑似垫音 ⚠️                │
│                                         │
│  4.    歌手D        65分  🔴           │
│     ├─ 音准:70 节奏:65 气息:60 瑕疵:65  │
│     └─ 状态: 疑似假唱 🚨                │
│                                         │
│  [📊 查看详细对比]  [📤 分享榜单]       │
│                                         │
└─────────────────────────────────────────┘
```

### 4.3 分享卡片设计

**一图流报告卡**（适合微博/小红书）
```
┌─────────────────────────────┐
│  🎤 音综打假 · 技术分析报告  │
├─────────────────────────────┤
│                             │
│   歌手：XXX                 │
│   歌曲：《XXX》             │
│   来源：XXXX晚会            │
│                             │
│   ┌─────────────────────┐   │
│   │                     │   │
│   │    综合评分         │   │
│   │      78分           │   │
│   │    ┌───────┐        │   │
│   │    │ 仪表  │        │   │
│   │    │ 盘图  │        │   │
│   │    └───────┘        │   │
│   │                     │   │
│   └─────────────────────┘   │
│                             │
│   音准 ████████░░ 85       │
│   节奏 ████████░░ 88       │
│   气息 ███████░░░ 72       │
│   瑕疵 ██████░░░░ 65       │
│                             │
│   ⚠️ 疑似预录人声 75%       │
│                             │
│   ─────────────────────     │
│   扫码查看完整分析          │
│   [二维码]                  │
│                             │
└─────────────────────────────┘
```

---

## 五、技术实现路线图

### 5.1 开发阶段规划

#### 阶段一：MVP（2-3个月）
**目标**：验证核心功能可行性，获取早期用户反馈

**核心功能**
- [x] 音准实时分析
- [x] 节奏稳定性分析
- [x] 基础瑕疵检测（破音/明显走调）
- [x] 简单评分报告生成
- [x] 基础UI界面

**技术栈**
- 移动端：Flutter（快速跨平台）
- 后端：Python FastAPI
- AI：Librosa + 基础机器学习模型
- 部署：单服务器部署

**里程碑**
- [ ] 完成核心算法开发
- [ ] 完成基础App开发
- [ ] 内部测试版本发布
- [ ] 收集100+用户反馈

---

#### 阶段二：产品力（3-4个月）
**目标**：形成差异化竞争力，提升用户体验

**新增功能**
- [ ] 预录人声检测（假唱/还音/垫音）
- [ ] 音域分析
- [ ] 气息稳定性分析
- [ ] 歌手排行榜/同场对比
- [ ] 一图流报告分享
- [ ] 视频链接解析（B站/抖音）

**技术升级**
- 引入深度学习模型（ECAPA-TDNN声纹识别）
- 优化算法性能，支持实时分析
- 建立歌手数据库
- 微服务架构改造

**里程碑**
- [ ] 核心差异化功能上线
- [ ] 用户量达到1万
- [ ] 社交媒体传播破圈
- [ ] 建立核心用户社群

---

#### 阶段三：深度专业版（4-6个月）
**目标**：满足专业用户需求，建立技术壁垒

**新增功能**
- [ ] 修音程度检测
- [ ] 历史趋势追踪
- [ ] 动态表现分析
- [ ] 专业级详细报告
- [ ] 批量分析功能
- [ ] API接口开放

**技术升级**
- 自研专用AI模型
- 建立大规模音频数据库
- 云端GPU集群支持
- 企业级安全与合规

**里程碑**
- [ ] 专业版订阅上线
- [ ] 与音乐院校/机构合作
- [ ] 用户量达到10万
- [ ] 实现盈亏平衡

---

### 5.2 技术风险与应对

| 风险点 | 影响 | 应对措施 |
|-------|------|---------|
| 预录检测准确率不足 | 高 | 持续收集数据优化模型；明确标注"仅供参考" |
| 音频版权风险 | 高 | 仅提供分析工具，不存储原音频；引导用户自行上传 |
| 计算资源成本高 | 中 | 优化算法效率；引入边缘计算；分级收费策略 |
| 被恶意攻击/刷榜 | 中 | 建立反作弊机制；人工审核可疑结果 |
| 艺人/经纪公司抵制 | 中 | 强调"技术分析"定位；避免主观评价；建立申诉机制 |

---

## 六、商业模式建议

### 6.1 收入模式

| 模式 | 说明 | 预期占比 |
|------|------|---------|
| **免费版** | 基础分析功能，带水印分享 | 获客工具 |
| **会员订阅** | 无限制分析、高级功能、无水印 | 60% |
| **单次付费** | 单条深度分析报告 | 20% |
| **企业API** | 向音乐平台/媒体提供接口 | 15% |
| **数据服务** | 行业报告、艺人评估 | 5% |

### 6.2 定价策略

**个人版**
- 免费版：每日3次基础分析，带水印
- 月度会员：¥18/月，无限次分析，高级功能
- 年度会员：¥168/年（7.8折），额外赠送3个月

**专业版**
- 月度会员：¥68/月，批量分析、API调用、优先处理
- 年度会员：¥588/年，专属客服、定制功能

**企业版**
- 按调用量计费：¥0.5-2/次
- 包年服务：¥50,000起

---

## 七、运营策略建议

### 7.1 冷启动策略

1. **种子用户招募**
   - 音乐专业学生/教师
   - 乐评博主/UP主
   - 音综重度观众

2. **内容营销**
   - 发布"XX晚会歌手真实唱功排名"
   - 制作"如何识别假唱"科普内容
   - 与音乐区UP主合作

3. **社群运营**
   - 建立"音综打假"微信群/Discord
   - 定期举办"一起分析"直播活动
   - 用户投稿优质分析奖励

### 7.2 增长策略

1. **病毒传播**
   - 优化分享卡片设计
   - "一图流报告"适合社交媒体传播
   - 引入"挑战"机制（如：测测你的唱功）

2. **SEO/ASO**
   - 优化应用商店关键词
   - 建立官网和博客内容

3. **跨界合作**
   - 与音乐教育平台合作
   - 与娱乐媒体合作提供数据支持

---

## 八、附录

### 8.1 核心算法库参考

| 功能 | 推荐库 | 说明 |
|------|-------|------|
| 音频处理 | Librosa | Python音频分析标准库 |
| 音高检测 | CREPE / PYIN | 深度学习/传统算法 |
| 声纹识别 | SpeechBrain / WeSpeaker | 预训练模型 |
| 节拍跟踪 | Madmom / Librosa | 实时/离线分析 |
| 深度学习 | PyTorch / TensorFlow | 模型训练与推理 |
| 音频可视化 | Matplotlib / Plotly | 数据可视化 |

### 8.2 数据集需求

| 数据类型 | 用途 | 来源 |
|---------|------|------|
| 现场演唱音频 | 训练/测试 | 公开演出/用户上传 |
| 录音室版本 | 对比分析 | 音乐平台API |
| 标注数据 | 模型训练 | 人工标注/众包 |
| 歌手信息 | 知识库 | 公开资料整理 |

### 8.3 技术性能指标

| 指标 | 目标值 | 说明 |
|------|-------|------|
| 音准检测精度 | ±5音分 | 行业标准 |
| 分析响应时间 | <30秒 | 3分钟音频 |
| 并发处理能力 | 100 QPS | 初期目标 |
| 预录检测准确率 | >80% | 持续优化 |
| 系统可用性 | 99.9% | SLA承诺 |

---

**文档版本**: V2.0  
**最后更新**: 2025年5月30日  
**作者**: AI产品设计师  
**状态**: 已完成，待评审

---

*本方案基于用户提供的功能清单进行系统化设计，涵盖产品定位、技术架构、功能模块、UI设计、开发路线等完整内容，可直接用于产品开发启动。*
