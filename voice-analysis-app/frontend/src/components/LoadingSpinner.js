import React from 'react';
import styled, { keyframes } from 'styled-components';

const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
`;

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
`;

const Spinner = styled.div`
  width: 60px;
  height: 60px;
  border: 4px solid rgba(108, 93, 211, 0.2);
  border-top: 4px solid #6C5DD3;
  border-radius: 50%;
  animation: ${spin} 1s linear infinite;
  margin-bottom: 1.5rem;
`;

const LoadingText = styled.p`
  font-size: 1.125rem;
  color: #A0A0B0;
  animation: ${pulse} 1.5s ease-in-out infinite;
`;

const LoadingSubtext = styled.p`
  font-size: 0.875rem;
  color: #6C5DD3;
  margin-top: 0.5rem;
`;

function LoadingSpinner() {
  return (
    <LoadingContainer>
      <Spinner />
      <LoadingText>正在分析音频...</LoadingText>
      <LoadingSubtext>这可能需要几秒钟到几分钟</LoadingSubtext>
    </LoadingContainer>
  );
}

export default LoadingSpinner;
