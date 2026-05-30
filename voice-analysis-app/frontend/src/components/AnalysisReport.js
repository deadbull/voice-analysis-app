import React from 'react';
import styled from 'styled-components';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

const ReportContainer = styled.div`
  background: rgba(26, 26, 46, 0.8);
  border: 1px solid rgba(108, 93, 211, 0.2);
  border-radius: 20px;
  padding: 2rem;
  margin-top: 2rem;
  text-align: left;
`;

const ReportHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid rgba(108, 93, 211, 0.2);
`;

const ReportTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  color: #FFFFFF;
  margin-bottom: 0.5rem;
`;

const ReportMeta = styled.div`
  color: #A0A0B0;
  font-size: 0.875rem;
`;

const OverallScore = styled.div`
  text-align: center;
  padding: 1.5rem 2rem;
  background: linear-gradient(135deg, rgba(108, 93, 211, 0.2) 0%, rgba(0, 212, 170, 0.2) 100%);
  border-radius: 16px;
  border: 1px solid rgba(108, 93, 211, 0.3);
`;

const ScoreValue = styled.div`
  font-size: 3rem;
  font-weight: 800;
  background: linear-gradient(135deg, #6C5DD3 0%, #00D4AA 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const ScoreLabel = styled.div`
  font-size: 0.875rem;
  color: #A0A0B0;
  margin-top: 0.25rem;
`;

const Section = styled.div`
  margin-bottom: 2rem;
`;

const SectionTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 600;
  color: #FFFFFF;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

const StatCard = styled.div`
  background: rgba(108, 93, 211, 0.1);
  border: 1px solid rgba(108, 93, 211, 0.2);
  border-radius: 12px;
  padding: 1rem;
  text-align: center;
`;

const StatValue = styled.div`
  font-size: 1.5rem;
  font-weight: 700;
  color: ${props => {
    if (props.score >= 80) return '#00D4AA';
    if (props.score >= 60) return '#F59E0B';
    return '#FF6B6B';
  }};
`;

const StatLabel = styled.div`
  font-size: 0.75rem;
  color: #A0A0B0;
  margin-top: 0.25rem;
`;

const ChartContainer = styled.div`
  background: rgba(15, 15, 26, 0.5);
  border-radius: 12px;
  padding: 1rem;
  height: 300px;
  margin-bottom: 1.5rem;
`;

const VerdictCard = styled.div`
  background: ${props => {
    if (props.verdict === 'LIVE') return 'rgba(0, 212, 170, 0.1)';
    if (props.verdict === 'SUSPICIOUS') return 'rgba(245, 158, 11, 0.1)';
    return 'rgba(255, 107, 107, 0.1)';
  }};
  border: 1px solid ${props => {
    if (props.verdict === 'LIVE') return 'rgba(0, 212, 170, 0.3)';
    if (props.verdict === 'SUSPICIOUS') return 'rgba(245, 158, 11, 0.3)';
    return 'rgba(255, 107, 107, 0.3)';
  }};
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
`;

const VerdictTitle = styled.div`
  font-size: 1.125rem;
  font-weight: 600;
  color: ${props => {
    if (props.verdict === 'LIVE') return '#00D4AA';
    if (props.verdict === 'SUSPICIOUS') return '#F59E0B';
    return '#FF6B6B';
  }};
  margin-bottom: 0.5rem;
`;

const VerdictText = styled.p`
  color: #A0A0B0;
  font-size: 0.875rem;
  line-height: 1.6;
`;

const EvidenceList = styled.ul`
  list-style: none;
  padding: 0;
  margin-top: 0.75rem;
`;

const EvidenceItem = styled.li`
  color: #FFFFFF;
  font-size: 0.875rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  
  &:last-child {
    border-bottom: none;
  }
  
  &:before {
    content: "•";
    color: ${props => {
      if (props.type === 'LIVE') return '#00D4AA';
      if (props.type === 'SUSPICIOUS') return '#F59E0B';
      return '#FF6B6B';
    }};
    margin-right: 0.5rem;
  }
`;

const FlawList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const FlawItem = styled.div`
  background: rgba(255, 107, 107, 0.1);
  border: 1px solid rgba(255, 107, 107, 0.2);
  border-radius: 8px;
  padding: 0.75rem 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const FlawTime = styled.span`
  font-family: monospace;
  color: #FF6B6B;
  font-size: 0.875rem;
`;

const FlawType = styled.span`
  color: #FFFFFF;
  font-size: 0.875rem;
`;

function AnalysisReport({ data }) {
  // 准备音高曲线数据
  const pitchData = data.pitch_analysis?.pitch_curve
    ?.map((pitch, index) => ({
      time: (index * 0.01).toFixed(2),
      pitch: pitch
    }))
    ?.filter(d => d.pitch !== null)
    ?.slice(0, 500) || [];

  // 准备雷达图数据
  const radarData = [
    { subject: '音准', A: (data.pitch_analysis?.accuracy_rate || 0) * 100, fullMark: 100 },
    { subject: '节奏', A: (data.rhythm_analysis?.stability_score || 0) * 100, fullMark: 100 },
    { subject: '气息', A: (data.breath_analysis?.breath_stability_score || 0) * 100, fullMark: 100 },
    { subject: '瑕疵', A: Math.max(0, 100 - (data.flaw_analysis?.severity_score || 0)), fullMark: 100 },
    { subject: '自然度', A: (data.prerecorded_analysis?.details?.pitch_perfection?.naturalness_score || 0.5) * 100, fullMark: 100 },
  ];

  // 获取判定结果的中文
  const getVerdictText = (verdict) => {
    switch (verdict) {
      case 'LIVE': return '✅ 真唱';
      case 'SUSPICIOUS': return '⚠️ 可疑';
      case 'PRERECORDED': return '🚨 疑似假唱';
      default: return '❓ 未知';
    }
  };

  // 获取瑕疵类型中文
  const getFlawTypeText = (type) => {
    const typeMap = {
      'crack': '破音',
      'breath_break': '气息断裂',
      'plosive': '喷麦'
    };
    return typeMap[type] || type;
  };

  return (
    <ReportContainer>
      <ReportHeader>
        <div>
          <ReportTitle>🎤 分析报告</ReportTitle>
          <ReportMeta>
            {data.filename} · {data.duration}s · {data.sample_rate}Hz
          </ReportMeta>
        </div>
        <OverallScore>
          <ScoreValue>{data.overall_score}</ScoreValue>
          <ScoreLabel>综合评分</ScoreLabel>
        </OverallScore>
      </ReportHeader>

      {/* 假唱判定 */}
      <VerdictCard verdict={data.prerecorded_analysis?.verdict}>
        <VerdictTitle verdict={data.prerecorded_analysis?.verdict}>
          {getVerdictText(data.prerecorded_analysis?.verdict)}
        </VerdictTitle>
        <VerdictText>
          置信度: {Math.round((data.prerecorded_analysis?.confidence || 0) * 100)}%
          {data.prerecorded_analysis?.evidence?.length > 0 && (
            <EvidenceList>
              {data.prerecorded_analysis.evidence.map((item, index) => (
                <EvidenceItem key={index} type={data.prerecorded_analysis?.verdict}>
                  {item}
                </EvidenceItem>
              ))}
            </EvidenceList>
          )}
        </VerdictText>
      </VerdictCard>

      {/* 综合雷达图 */}
      <Section>
        <SectionTitle>📊 能力雷达</SectionTitle>
        <ChartContainer>
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.1)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#A0A0B0', fontSize: 12 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
              <Radar
                name="演唱能力"
                dataKey="A"
                stroke="#6C5DD3"
                strokeWidth={2}
                fill="#6C5DD3"
                fillOpacity={0.3}
              />
            </RadarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </Section>

      {/* 音准分析 */}
      <Section>
        <SectionTitle>🎯 音准分析</SectionTitle>
        <Grid>
          <StatCard>
            <StatValue score={(data.pitch_analysis?.accuracy_rate || 0) * 100}>
              {Math.round((data.pitch_analysis?.accuracy_rate || 0) * 100)}%
            </StatValue>
            <StatLabel>准确率</StatLabel>
          </StatCard>
          <StatCard>
            <StatValue score={100 - (data.pitch_analysis?.max_deviation || 0)}>
              {data.pitch_analysis?.max_deviation || 0}音分
            </StatValue>
            <StatLabel>最大偏差</StatLabel>
          </StatCard>
          <StatCard>
            <StatValue score={100 - (data.pitch_analysis?.out_of_tune_count || 0) * 5}>
              {data.pitch_analysis?.out_of_tune_count || 0}次
            </StatValue>
            <StatLabel>走调次数</StatLabel>
          </StatCard>
        </Grid>
        {pitchData.length > 0 && (
          <ChartContainer>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={pitchData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="time" tick={{ fill: '#A0A0B0', fontSize: 10 }} />
                <YAxis tick={{ fill: '#A0A0B0', fontSize: 10 }} domain={['auto', 'auto']} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1A1A2E', border: '1px solid #6C5DD3' }}
                  labelStyle={{ color: '#FFFFFF' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="pitch" 
                  stroke="#6C5DD3" 
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        )}
      </Section>

      {/* 节奏分析 */}
      <Section>
        <SectionTitle>⏱️ 节奏分析</SectionTitle>
        <Grid>
          <StatCard>
            <StatValue score={100}>{data.rhythm_analysis?.bpm || 0}</StatValue>
            <StatLabel>BPM</StatLabel>
          </StatCard>
          <StatCard>
            <StatValue score={(data.rhythm_analysis?.stability_score || 0) * 100}>
              {Math.round((data.rhythm_analysis?.stability_score || 0) * 100)}%
            </StatValue>
            <StatLabel>稳定性</StatLabel>
          </StatCard>
          <StatCard>
            <StatValue score={100 - ((data.rhythm_analysis?.rush_count || 0) + (data.rhythm_analysis?.drag_count || 0)) * 10}>
              {data.rhythm_analysis?.rush_count || 0}/{data.rhythm_analysis?.drag_count || 0}
            </StatValue>
            <StatLabel>抢拍/拖拍</StatLabel>
          </StatCard>
        </Grid>
      </Section>

      {/* 音域分析 */}
      <Section>
        <SectionTitle>🎵 音域分析</SectionTitle>
        <Grid>
          <StatCard>
            <StatValue score={80}>{data.vocal_range?.lowest_note || 'N/A'}</StatValue>
            <StatLabel>最低音</StatLabel>
          </StatCard>
          <StatCard>
            <StatValue score={80}>{data.vocal_range?.highest_note || 'N/A'}</StatValue>
            <StatLabel>最高音</StatLabel>
          </StatCard>
          <StatCard>
            <StatValue score={80}>{data.vocal_range?.range_semitones || 0}</StatValue>
            <StatLabel>音域跨度(半音)</StatLabel>
          </StatCard>
        </Grid>
      </Section>

      {/* 瑕疵检测 */}
      <Section>
        <SectionTitle>🔍 瑕疵检测</SectionTitle>
        <Grid>
          <StatCard>
            <StatValue score={Math.max(0, 100 - (data.flaw_analysis?.severity_score || 0))}>
              {data.flaw_analysis?.total_count || 0}
            </StatValue>
            <StatLabel>瑕疵总数</StatLabel>
          </StatCard>
          <StatCard>
            <StatValue score={Math.max(0, 100 - (data.flaw_analysis?.severity_score || 0))}>
              {data.flaw_analysis?.severity_score || 0}
            </StatValue>
            <StatLabel>严重程度</StatLabel>
          </StatCard>
        </Grid>
        {data.flaw_analysis?.flaws?.length > 0 && (
          <FlawList>
            {data.flaw_analysis.flaws.slice(0, 10).map((flaw, index) => (
              <FlawItem key={index}>
                <FlawTime>{flaw.time.toFixed(2)}s</FlawTime>
                <FlawType>{getFlawTypeText(flaw.type)}</FlawType>
              </FlawItem>
            ))}
          </FlawList>
        )}
      </Section>

      {/* 气息分析 */}
      <Section>
        <SectionTitle>💨 气息分析</SectionTitle>
        <Grid>
          <StatCard>
            <StatValue score={(data.breath_analysis?.breath_stability_score || 0) * 100}>
              {Math.round((data.breath_analysis?.breath_stability_score || 0) * 100)}%
            </StatValue>
            <StatLabel>气息稳定性</StatLabel>
          </StatCard>
          <StatCard>
            <StatValue score={100 - (data.breath_analysis?.average_decay || 0) * 100}>
              {Math.round((data.breath_analysis?.average_decay || 0) * 100)}%
            </StatValue>
            <StatLabel>平均衰减</StatLabel>
          </StatCard>
        </Grid>
      </Section>

      {/* 报告信息 */}
      <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid rgba(108, 93, 211, 0.2)', textAlign: 'center' }}>
        <p style={{ color: '#A0A0B0', fontSize: '0.75rem' }}>
          报告ID: {data.id} | 生成时间: {new Date(data.timestamp).toLocaleString('zh-CN')}
        </p>
        <p style={{ color: '#6C5DD3', fontSize: '0.75rem', marginTop: '0.5rem' }}>
          ⚠️ 分析结果仅供参考，不代表专业音乐鉴定意见
        </p>
      </div>
    </ReportContainer>
  );
}

export default AnalysisReport;
