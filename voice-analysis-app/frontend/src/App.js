import React, { useState } from 'react';
import styled from 'styled-components';
import FileUploader from './components/FileUploader';
import AnalysisReport from './components/AnalysisReport';
import LoadingSpinner from './components/LoadingSpinner';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const AppContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #0F0F1A 0%, #1A1A2E 100%);
  color: #FFFFFF;
`;

const Header = styled.header`
  background: rgba(26, 26, 46, 0.8);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(108, 93, 211, 0.2);
  padding: 1rem 2rem;
  position: sticky;
  top: 0;
  z-index: 100;
`;

const HeaderContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Logo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 1.5rem;
  font-weight: 700;
  
  span {
    background: linear-gradient(135deg, #6C5DD3 0%, #00D4AA 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
`;

const Nav = styled.nav`
  display: flex;
  gap: 2rem;
  
  a {
    color: #A0A0B0;
    text-decoration: none;
    font-weight: 500;
    transition: color 0.3s;
    
    &:hover {
      color: #6C5DD3;
    }
  }
`;

const Main = styled.main`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
`;

const Hero = styled.section`
  text-align: center;
  padding: 4rem 0;
`;

const Title = styled.h1`
  font-size: 3rem;
  font-weight: 800;
  margin-bottom: 1rem;
  background: linear-gradient(135deg, #FFFFFF 0%, #6C5DD3 50%, #00D4AA 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const Subtitle = styled.p`
  font-size: 1.25rem;
  color: #A0A0B0;
  margin-bottom: 3rem;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
`;

const Features = styled.section`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  margin: 3rem 0;
`;

const FeatureCard = styled.div`
  background: rgba(26, 26, 46, 0.6);
  border: 1px solid rgba(108, 93, 211, 0.2);
  border-radius: 16px;
  padding: 1.5rem;
  transition: all 0.3s;
  
  &:hover {
    border-color: rgba(108, 93, 211, 0.5);
    transform: translateY(-4px);
  }
`;

const FeatureIcon = styled.div`
  font-size: 2rem;
  margin-bottom: 1rem;
`;

const FeatureTitle = styled.h3`
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
  color: #FFFFFF;
`;

const FeatureDesc = styled.p`
  color: #A0A0B0;
  font-size: 0.875rem;
  line-height: 1.6;
`;

const ErrorMessage = styled.div`
  background: rgba(255, 107, 107, 0.1);
  border: 1px solid rgba(255, 107, 107, 0.3);
  border-radius: 12px;
  padding: 1rem 1.5rem;
  margin: 1rem 0;
  color: #FF6B6B;
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const Footer = styled.footer`
  text-align: center;
  padding: 3rem 2rem;
  color: #A0A0B0;
  font-size: 0.875rem;
  border-top: 1px solid rgba(108, 93, 211, 0.1);
  margin-top: 4rem;
`;

function App() {
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileUpload = async (file) => {
    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post(`${API_URL}/analyze`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 120000, // 2分钟超时
      });

      setAnalysisResult(response.data);
    } catch (err) {
      console.error('分析失败:', err);
      setError(
        err.response?.data?.detail || 
        err.message || 
        '分析过程中出现错误，请重试'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AppContainer>
      <Header>
        <HeaderContent>
          <Logo>
            🎤 <span>音综打假</span>
          </Logo>
          <Nav>
            <a href="#features">功能</a>
            <a href="#analyze">分析</a>
            <a href="#about">关于</a>
          </Nav>
        </HeaderContent>
      </Header>

      <Main>
        <Hero>
          <Title>数据不说谎，唱功看得见</Title>
          <Subtitle>
            专业音频分析工具，通过AI技术检测音准、节奏、瑕疵、假唱等关键指标
          </Subtitle>
          
          <FileUploader onFileUpload={handleFileUpload} isLoading={isLoading} />
          
          {error && (
            <ErrorMessage>
              ⚠️ {error}
            </ErrorMessage>
          )}
          
          {isLoading && <LoadingSpinner />}
          
          {analysisResult && !isLoading && (
            <AnalysisReport data={analysisResult} />
          )}
        </Hero>

        <Features id="features">
          <FeatureCard>
            <FeatureIcon>🎯</FeatureIcon>
            <FeatureTitle>音准分析</FeatureTitle>
            <FeatureDesc>
              精确检测走调情况，精确到音分误差，识别音高曲线中的每一个偏差
            </FeatureDesc>
          </FeatureCard>

          <FeatureCard>
            <FeatureIcon>⏱️</FeatureIcon>
            <FeatureTitle>节奏稳定性</FeatureTitle>
            <FeatureDesc>
              检测抢拍、拖拍问题，分析BPM稳定性，评估演唱者的节奏感
            </FeatureDesc>
          </FeatureCard>

          <FeatureCard>
            <FeatureIcon>🎵</FeatureIcon>
            <FeatureTitle>音域分析</FeatureTitle>
            <FeatureDesc>
              识别实际演唱音域，标注舒适区和吃力区，判断是否降调演唱
            </FeatureDesc>
          </FeatureCard>

          <FeatureCard>
            <FeatureIcon>🔍</FeatureIcon>
            <FeatureTitle>瑕疵检测</FeatureTitle>
            <FeatureDesc>
              自动识别破音、气息断裂、喷麦等技术瑕疵，标记具体时间点
            </FeatureDesc>
          </FeatureCard>

          <FeatureCard>
            <FeatureIcon>💨</FeatureIcon>
            <FeatureTitle>气息分析</FeatureTitle>
            <FeatureDesc>
              分析气息支撑能力，检测句尾音量衰减，评估演唱稳定性
            </FeatureDesc>
          </FeatureCard>

          <FeatureCard>
            <FeatureIcon>🎭</FeatureIcon>
            <FeatureTitle>假唱检测</FeatureTitle>
            <FeatureDesc>
              检测预录人声使用情况，识别音高过于完美等可疑特征
            </FeatureDesc>
          </FeatureCard>
        </Features>
      </Main>

      <Footer>
        <p>© 2025 音综打假 | 基于AI技术的音频分析工具</p>
        <p style={{ marginTop: '0.5rem', fontSize: '0.75rem' }}>
          分析结果仅供参考，不代表专业音乐鉴定意见
        </p>
      </Footer>
    </AppContainer>
  );
}

export default App;
