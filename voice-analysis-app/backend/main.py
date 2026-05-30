"""
音综打假 - 音频分析API
基于FastAPI的音频分析服务
"""

import os
import io
import tempfile
import numpy as np
import librosa
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.encoders import jsonable_encoder
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import logging
from datetime import datetime

# 配置日志
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def numpy_to_python(obj):
    """递归转换numpy类型为Python原生类型，确保JSON序列化正常"""
    if isinstance(obj, (np.integer,)):
        return int(obj)
    elif isinstance(obj, (np.floating,)):
        return float(obj)
    elif isinstance(obj, (np.bool_,)):
        return bool(obj)
    elif isinstance(obj, np.ndarray):
        return obj.tolist()
    elif isinstance(obj, dict):
        return {k: numpy_to_python(v) for k, v in obj.items()}
    elif isinstance(obj, (list, tuple)):
        return [numpy_to_python(i) for i in obj]
    return obj

app = FastAPI(
    title="音综打假 API",
    description="音频分析服务 - 检测音准、节奏、瑕疵、假唱等",
    version="1.0.0"
)

# 配置CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 生产环境应限制具体域名
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 数据模型
class PitchAnalysisResult(BaseModel):
    accuracy_rate: float
    max_deviation: float
    avg_deviation: float
    out_of_tune_count: int
    pitch_curve: List[Optional[float]]
    deviation_timeline: List[Dict[str, Any]]

class RhythmAnalysisResult(BaseModel):
    bpm: float
    stability_score: float
    rush_count: int
    drag_count: int
    deviations: List[Dict[str, Any]]

class VocalRangeResult(BaseModel):
    lowest_note: str
    highest_note: str
    range_semitones: int
    comfort_zone: Dict[str, str]
    high_note_ratio: float
    low_note_ratio: float

class VocalFlaw(BaseModel):
    time: float
    type: str
    confidence: Optional[float] = None
    volume_drop: Optional[float] = None
    energy: Optional[float] = None

class FlawAnalysisResult(BaseModel):
    flaws: List[VocalFlaw]
    total_count: int
    by_type: Dict[str, int]
    severity_score: float

class BreathAnalysisResult(BaseModel):
    phrases: List[Dict[str, Any]]
    average_decay: float
    breath_stability_score: float
    volume_envelope: List[float]

class PrerecordedAnalysisResult(BaseModel):
    verdict: str
    confidence: float
    suspicion_score: int
    evidence: List[str]
    details: Dict[str, Any]

class AnalysisReport(BaseModel):
    id: str
    timestamp: str
    filename: str
    duration: float
    sample_rate: int
    overall_score: float
    pitch_analysis: PitchAnalysisResult
    rhythm_analysis: RhythmAnalysisResult
    vocal_range: VocalRangeResult
    flaw_analysis: FlawAnalysisResult
    breath_analysis: BreathAnalysisResult
    prerecorded_analysis: PrerecordedAnalysisResult

# ============ 音频分析核心类 ============

class PitchAnalyzer:
    """音高分析器"""
    
    def analyze(self, audio: np.ndarray, sr: int = 44100) -> Dict:
        logger.info("开始音高分析...")
        
        # 使用PYIN进行音高跟踪
        f0, voiced_flag, voiced_probs = librosa.pyin(
            audio,
            fmin=librosa.note_to_hz('C2'),
            fmax=librosa.note_to_hz('C7'),
            sr=sr
        )
        
        deviations = []
        valid_pitches = []
        
        for i, freq in enumerate(f0):
            if freq is not None and voiced_flag[i]:
                valid_pitches.append(freq)
                midi_note = librosa.hz_to_midi(freq)
                nearest_semitone = round(midi_note)
                deviation_cents = (midi_note - nearest_semitone) * 100
                
                deviations.append({
                    'time': round(i * 512 / sr, 2),
                    'frequency': round(freq, 2),
                    'midi': round(midi_note, 2),
                    'deviation_cents': round(deviation_cents, 1),
                    'is_in_tune': abs(deviation_cents) <= 10
                })
        
        if not deviations:
            return {
                'accuracy_rate': 0.0,
                'max_deviation': 0.0,
                'avg_deviation': 0.0,
                'out_of_tune_count': 0,
                'pitch_curve': [None if f is None else round(f, 2) for f in f0],
                'deviation_timeline': []
            }
        
        accuracy_rate = sum(1 for d in deviations if d['is_in_tune']) / len(deviations)
        max_deviation = max(abs(d['deviation_cents']) for d in deviations)
        avg_deviation = sum(abs(d['deviation_cents']) for d in deviations) / len(deviations)
        out_of_tune_count = sum(1 for d in deviations if not d['is_in_tune'])
        
        # 只保留偏差较大的点用于展示
        significant_deviations = [d for d in deviations if abs(d['deviation_cents']) > 15]
        
        return {
            'accuracy_rate': round(accuracy_rate, 2),
            'max_deviation': round(max_deviation, 1),
            'avg_deviation': round(avg_deviation, 1),
            'out_of_tune_count': out_of_tune_count,
            'pitch_curve': [None if f is None else round(f, 2) for f in f0],
            'deviation_timeline': significant_deviations[:20]  # 限制数量
        }

class RhythmAnalyzer:
    """节奏分析器"""
    
    def analyze(self, audio: np.ndarray, sr: int = 44100) -> Dict:
        logger.info("开始节奏分析...")
        
        # 提取onset
        onset_env = librosa.onset.onset_strength(y=audio, sr=sr)
        onset_frames = librosa.onset.onset_detect(
            onset_envelope=onset_env,
            sr=sr,
            wait=3,
            pre_avg=3,
            post_avg=3,
            pre_max=3,
            post_max=3
        )
        onset_times = librosa.frames_to_time(onset_frames, sr=sr)
        
        # 估计BPM和节拍
        tempo, beat_frames = librosa.beat.beat_track(onset_envelope=onset_env, sr=sr)
        beat_times = librosa.frames_to_time(beat_frames, sr=sr)
        
        # 计算节奏偏差
        timing_deviations = []
        for onset_time in onset_times[:50]:  # 限制分析数量
            if len(beat_times) > 0:
                nearest_beat = min(beat_times, key=lambda x: abs(x - onset_time))
                deviation_ms = (onset_time - nearest_beat) * 1000
                
                deviation_type = 'on_time'
                if deviation_ms < -50:
                    deviation_type = 'rush'
                elif deviation_ms > 50:
                    deviation_type = 'drag'
                
                if abs(deviation_ms) > 30:  # 只记录明显偏差
                    timing_deviations.append({
                        'time': round(onset_time, 2),
                        'deviation_ms': round(deviation_ms, 1),
                        'type': deviation_type
                    })
        
        rush_count = sum(1 for d in timing_deviations if d['type'] == 'rush')
        drag_count = sum(1 for d in timing_deviations if d['type'] == 'drag')
        total_onsets = len(onset_times)
        
        stability_score = 1.0 if total_onsets == 0 else 1 - (rush_count + drag_count) / max(total_onsets, 1)
        
        return {
            'bpm': round(float(tempo), 1),
            'stability_score': round(stability_score, 2),
            'rush_count': rush_count,
            'drag_count': drag_count,
            'deviations': timing_deviations[:10]
        }

class VocalRangeAnalyzer:
    """音域分析器"""
    
    def analyze(self, pitch_data: List[Optional[float]]) -> Dict:
        logger.info("开始音域分析...")
        
        valid_pitches = [p for p in pitch_data if p is not None and p > 0]
        
        if len(valid_pitches) < 10:
            return {
                'lowest_note': 'Unknown',
                'highest_note': 'Unknown',
                'range_semitones': 0,
                'comfort_zone': {'low': 'Unknown', 'high': 'Unknown'},
                'high_note_ratio': 0.0,
                'low_note_ratio': 0.0
            }
        
        midi_notes = [librosa.hz_to_midi(p) for p in valid_pitches]
        
        min_note = min(midi_notes)
        max_note = max(midi_notes)
        avg_note = sum(midi_notes) / len(midi_notes)
        
        # 识别高音/低音区
        high_notes = [n for n in midi_notes if n > avg_note + 7]
        low_notes = [n for n in midi_notes if n < avg_note - 7]
        
        note_range = max_note - min_note
        
        return {
            'lowest_note': librosa.midi_to_note(min_note, octave=True),
            'highest_note': librosa.midi_to_note(max_note, octave=True),
            'range_semitones': int(note_range),
            'comfort_zone': {
                'low': librosa.midi_to_note(avg_note - 5, octave=True),
                'high': librosa.midi_to_note(avg_note + 5, octave=True)
            },
            'high_note_ratio': round(len(high_notes) / len(midi_notes), 2),
            'low_note_ratio': round(len(low_notes) / len(midi_notes), 2)
        }

class VocalFlawDetector:
    """演唱瑕疵检测器"""
    
    FLAW_TYPES = {
        'crack': '破音',
        'breath_break': '气息断裂',
        'plosive': '喷麦'
    }
    
    def detect_crack(self, pitch_data: List[Optional[float]], audio: np.ndarray, sr: int) -> List[Dict]:
        """检测破音"""
        cracks = []
        for i in range(1, len(pitch_data) - 1):
            if pitch_data[i] is None or pitch_data[i-1] is None or pitch_data[i+1] is None:
                continue
            
            diff_prev = abs(pitch_data[i] - pitch_data[i-1])
            diff_next = abs(pitch_data[i+1] - pitch_data[i])
            
            # 音高突变超过100Hz认为是破音
            if diff_prev > 100 and diff_next > 100:
                cracks.append({
                    'time': round(i * 512 / sr, 2),
                    'type': 'crack',
                    'confidence': round(min(diff_prev, diff_next) / 200, 2)
                })
        
        return cracks[:10]  # 限制数量
    
    def detect_breath_break(self, audio: np.ndarray, sr: int) -> List[Dict]:
        """检测气息断裂"""
        rms = librosa.feature.rms(y=audio)[0]
        
        breaks = []
        for i in range(1, len(rms) - 1):
            if rms[i-1] > 0.05 and rms[i] < 0.01 and rms[i+1] < 0.01:
                breaks.append({
                    'time': round(i * 512 / sr, 2),
                    'type': 'breath_break',
                    'volume_drop': round(float(rms[i-1] - rms[i]), 3)
                })
        
        return breaks[:10]
    
    def analyze(self, audio: np.ndarray, pitch_data: List[Optional[float]], sr: int = 44100) -> Dict:
        logger.info("开始瑕疵检测...")
        
        all_flaws = []
        all_flaws.extend(self.detect_crack(pitch_data, audio, sr))
        all_flaws.extend(self.detect_breath_break(audio, sr))
        
        # 按时间排序
        all_flaws.sort(key=lambda x: x['time'])
        
        # 按类型分组统计
        by_type = {}
        for flaw in all_flaws:
            flaw_type = flaw['type']
            by_type[flaw_type] = by_type.get(flaw_type, 0) + 1
        
        # 计算严重程度分数 (0-100)
        severity_score = min(100, len(all_flaws) * 5)
        
        return {
            'flaws': all_flaws,
            'total_count': len(all_flaws),
            'by_type': by_type,
            'severity_score': round(severity_score, 1)
        }

class BreathStabilityAnalyzer:
    """气息稳定性分析器"""
    
    def analyze(self, audio: np.ndarray, pitch_data: List[Optional[float]], sr: int = 44100) -> Dict:
        logger.info("开始气息分析...")
        
        # 计算音量包络
        rms = librosa.feature.rms(y=audio)[0]
        
        # 检测乐句边界（简化版：基于音量停顿）
        phrase_boundaries = []
        silence_threshold = 0.02
        in_phrase = False
        phrase_start = 0
        
        for i, vol in enumerate(rms):
            if not in_phrase and vol > silence_threshold:
                in_phrase = True
                phrase_start = i
            elif in_phrase and vol < silence_threshold:
                in_phrase = False
                if i - phrase_start > 20:  # 至少持续一段时间
                    phrase_boundaries.append((phrase_start, i))
        
        # 分析每个乐句
        phrase_analysis = []
        for start, end in phrase_boundaries[:10]:  # 限制数量
            phrase_rms = rms[start:end]
            if len(phrase_rms) < 4:
                continue
            
            start_vol = np.mean(phrase_rms[:len(phrase_rms)//4])
            end_vol = np.mean(phrase_rms[-len(phrase_rms)//4:])
            decay_ratio = (start_vol - end_vol) / start_vol if start_vol > 0 else 0
            
            phrase_analysis.append({
                'start_time': round(start * 512 / sr, 2),
                'end_time': round(end * 512 / sr, 2),
                'volume_decay': round(float(decay_ratio), 2),
                'breath_score': round(1 - decay_ratio, 2)
            })
        
        avg_decay = np.mean([p['volume_decay'] for p in phrase_analysis]) if phrase_analysis else 0
        
        return {
            'phrases': phrase_analysis,
            'average_decay': round(float(avg_decay), 2),
            'breath_stability_score': round(1 - avg_decay, 2),
            'volume_envelope': [round(float(v), 3) for v in rms[:200]]  # 限制数据量
        }

class PrerecordedVoiceDetector:
    """预录人声检测器"""
    
    def detect_overly_perfect_pitch(self, pitch_data: List[Optional[float]]) -> Dict:
        """检测音高过于完美"""
        valid_pitches = [p for p in pitch_data if p is not None]
        
        if len(valid_pitches) < 100:
            return {'is_suspicious': False, 'naturalness_score': 0.5}
        
        midi_notes = [librosa.hz_to_midi(p) for p in valid_pitches]
        pitch_std = np.std(midi_notes)
        
        # 检测是否精确落在半音上
        deviations = [(m - round(m)) * 100 for m in midi_notes]
        perfect_hits = sum(1 for d in deviations if abs(d) < 5)
        perfect_ratio = perfect_hits / len(deviations)
        
        is_suspicious = pitch_std < 0.15 and perfect_ratio > 0.95
        naturalness_score = min(1.0, pitch_std / 0.3)
        
        return {
            'pitch_stability_std': round(float(pitch_std * 100), 1),
            'perfect_pitch_ratio': round(perfect_ratio, 2),
            'is_suspicious': is_suspicious,
            'naturalness_score': round(naturalness_score, 2)
        }
    
    def analyze(self, audio: np.ndarray, pitch_data: List[Optional[float]], sr: int = 44100) -> Dict:
        logger.info("开始预录人声检测...")
        
        pitch_analysis = self.detect_overly_perfect_pitch(pitch_data)
        
        # 综合判断
        suspicion_score = 0
        evidence = []
        
        if pitch_analysis.get('is_suspicious'):
            suspicion_score += 40
            evidence.append("音高过于完美，疑似预录")
        
        if pitch_analysis.get('naturalness_score', 1) < 0.5:
            suspicion_score += 20
            evidence.append("演唱缺乏自然波动")
        
        # 判定结果
        if suspicion_score >= 50:
            verdict = 'PRERECORDED'
            confidence = suspicion_score / 100
        elif suspicion_score >= 25:
            verdict = 'SUSPICIOUS'
            confidence = suspicion_score / 100
        else:
            verdict = 'LIVE'
            confidence = 1 - (suspicion_score / 100)
        
        return {
            'verdict': verdict,
            'confidence': round(confidence, 2),
            'suspicion_score': suspicion_score,
            'evidence': evidence,
            'details': {
                'pitch_perfection': pitch_analysis
            }
        }

class AudioAnalysisPipeline:
    """音频分析管道"""
    
    def __init__(self):
        self.pitch_analyzer = PitchAnalyzer()
        self.rhythm_analyzer = RhythmAnalyzer()
        self.range_analyzer = VocalRangeAnalyzer()
        self.flaw_detector = VocalFlawDetector()
        self.breath_analyzer = BreathStabilityAnalyzer()
        self.prerecorded_detector = PrerecordedVoiceDetector()
    
    def analyze(self, audio_path: str) -> Dict:
        """执行完整分析"""
        logger.info(f"开始分析音频: {audio_path}")
        
        # 加载音频
        audio, sr = librosa.load(audio_path, sr=None, mono=True)
        duration = len(audio) / sr
        
        logger.info(f"音频信息: {duration:.2f}s, {sr}Hz")
        
        # 执行各项分析
        pitch_result = self.pitch_analyzer.analyze(audio, sr)
        rhythm_result = self.rhythm_analyzer.analyze(audio, sr)
        range_result = self.range_analyzer.analyze(pitch_result['pitch_curve'])
        flaw_result = self.flaw_detector.analyze(audio, pitch_result['pitch_curve'], sr)
        breath_result = self.breath_analyzer.analyze(audio, pitch_result['pitch_curve'], sr)
        prerecorded_result = self.prerecorded_detector.analyze(audio, pitch_result['pitch_curve'], sr)
        
        # 计算综合评分
        overall_score = self._calculate_overall_score(
            pitch_result, rhythm_result, flaw_result, breath_result, prerecorded_result
        )
        
        # 生成报告ID
        report_id = f"VA{datetime.now().strftime('%Y%m%d%H%M%S')}"
        
        return {
            'id': report_id,
            'timestamp': datetime.now().isoformat(),
            'filename': os.path.basename(audio_path),
            'duration': round(duration, 2),
            'sample_rate': sr,
            'overall_score': round(overall_score, 1),
            'pitch_analysis': pitch_result,
            'rhythm_analysis': rhythm_result,
            'vocal_range': range_result,
            'flaw_analysis': flaw_result,
            'breath_analysis': breath_result,
            'prerecorded_analysis': prerecorded_result
        }
    
    def _calculate_overall_score(self, pitch, rhythm, flaw, breath, prerecorded) -> float:
        """计算综合评分"""
        # 各项权重
        weights = {
            'pitch': 0.25,
            'rhythm': 0.20,
            'flaw': 0.20,
            'breath': 0.20,
            'naturalness': 0.15
        }
        
        # 各项得分 (0-100)
        pitch_score = pitch['accuracy_rate'] * 100
        rhythm_score = rhythm['stability_score'] * 100
        flaw_score = max(0, 100 - flaw['severity_score'])
        breath_score = breath['breath_stability_score'] * 100
        naturalness_score = prerecorded['details']['pitch_perfection'].get('naturalness_score', 0.5) * 100
        
        # 如果疑似假唱，大幅降低分数
        if prerecorded['verdict'] == 'PRERECORDED':
            naturalness_score = 20
        elif prerecorded['verdict'] == 'SUSPICIOUS':
            naturalness_score = 50
        
        overall = (
            pitch_score * weights['pitch'] +
            rhythm_score * weights['rhythm'] +
            flaw_score * weights['flaw'] +
            breath_score * weights['breath'] +
            naturalness_score * weights['naturalness']
        )
        
        return overall

# 初始化分析管道
analysis_pipeline = AudioAnalysisPipeline()

# ============ API端点 ============

@app.get("/")
async def root():
    return {
        "message": "音综打假 API 服务运行中",
        "version": "1.0.0",
        "docs": "/docs"
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

@app.post("/analyze", response_model=AnalysisReport)
async def analyze_audio(file: UploadFile = File(...)):
    """
    上传音频文件进行分析
    
    - **file**: 音频文件 (MP3, WAV, M4A, FLAC)
    - 返回完整的分析报告
    """
    # 验证文件类型
    allowed_extensions = {'.mp3', '.wav', '.m4a', '.flac', '.ogg'}
    file_ext = os.path.splitext(file.filename.lower())[1]
    
    if file_ext not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail=f"不支持的文件格式: {file_ext}. 支持的格式: {', '.join(allowed_extensions)}"
        )
    
    # 保存上传的文件
    with tempfile.NamedTemporaryFile(delete=False, suffix=file_ext) as tmp_file:
        content = await file.read()
        tmp_file.write(content)
        tmp_path = tmp_file.name
    
    try:
        # 执行分析
        result = analysis_pipeline.analyze(tmp_path)
        # 转换numpy类型为Python原生类型
        result = numpy_to_python(result)
        return result
    
    except Exception as e:
        logger.error(f"分析过程出错: {str(e)}")
        raise HTTPException(status_code=500, detail=f"分析失败: {str(e)}")
    
    finally:
        # 清理临时文件
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)

@app.post("/analyze/pitch")
async def analyze_pitch_only(file: UploadFile = File(...)):
    """仅进行音准分析（快速）"""
    file_ext = os.path.splitext(file.filename.lower())[1]
    
    with tempfile.NamedTemporaryFile(delete=False, suffix=file_ext) as tmp_file:
        content = await file.read()
        tmp_file.write(content)
        tmp_path = tmp_file.name
    
    try:
        audio, sr = librosa.load(tmp_path, sr=None, mono=True)
        analyzer = PitchAnalyzer()
        result = analyzer.analyze(audio, sr)
        result = numpy_to_python(result)
        return result
    
    finally:
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
