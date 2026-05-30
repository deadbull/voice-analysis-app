import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import styled from 'styled-components';

const UploadContainer = styled.div`
  margin: 2rem 0;
`;

const Dropzone = styled.div`
  border: 2px dashed ${props => props.isDragActive ? '#6C5DD3' : 'rgba(108, 93, 211, 0.3)'};
  border-radius: 20px;
  padding: 3rem 2rem;
  background: ${props => props.isDragActive ? 'rgba(108, 93, 211, 0.1)' : 'rgba(26, 26, 46, 0.6)'};
  transition: all 0.3s;
  cursor: pointer;
  
  &:hover {
    border-color: #6C5DD3;
    background: rgba(108, 93, 211, 0.05);
  }
`;

const UploadContent = styled.div`
  text-align: center;
`;

const UploadIcon = styled.div`
  font-size: 4rem;
  margin-bottom: 1rem;
  opacity: 0.8;
`;

const UploadTitle = styled.h3`
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 0.75rem;
  color: #FFFFFF;
`;

const UploadSubtitle = styled.p`
  color: #A0A0B0;
  margin-bottom: 1.5rem;
`;

const UploadButton = styled.button`
  background: linear-gradient(135deg, #6C5DD3 0%, #8B5CF6 100%);
  color: #FFFFFF;
  border: none;
  padding: 0.875rem 2rem;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(108, 93, 211, 0.4);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const FileInfo = styled.div`
  background: rgba(0, 212, 170, 0.1);
  border: 1px solid rgba(0, 212, 170, 0.3);
  border-radius: 12px;
  padding: 1rem 1.5rem;
  margin-top: 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const FileName = styled.span`
  color: #00D4AA;
  font-weight: 500;
`;

const RemoveButton = styled.button`
  background: rgba(255, 107, 107, 0.2);
  border: none;
  color: #FF6B6B;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: all 0.3s;
  
  &:hover {
    background: rgba(255, 107, 107, 0.3);
  }
`;

const SupportedFormats = styled.div`
  margin-top: 1rem;
  font-size: 0.75rem;
  color: #A0A0B0;
`;

function FileUploader({ onFileUpload, isLoading }) {
  const [selectedFile, setSelectedFile] = React.useState(null);

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setSelectedFile(file);
      onFileUpload(file);
    }
  }, [onFileUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'audio/*': ['.mp3', '.wav', '.m4a', '.flac', '.ogg']
    },
    maxFiles: 1,
    disabled: isLoading
  });

  const handleRemove = () => {
    setSelectedFile(null);
  };

  return (
    <UploadContainer>
      <Dropzone {...getRootProps()} isDragActive={isDragActive}>
        <input {...getInputProps()} />
        <UploadContent>
          <UploadIcon>📁</UploadIcon>
          <UploadTitle>
            {isDragActive ? '松开以上传文件' : '拖拽音频文件到这里'}
          </UploadTitle>
          <UploadSubtitle>
            或者点击选择文件
          </UploadSubtitle>
          <UploadButton disabled={isLoading}>
            {isLoading ? '分析中...' : '选择文件'}
          </UploadButton>
        </UploadContent>
      </Dropzone>

      {selectedFile && !isLoading && (
        <FileInfo>
          <FileName>📄 {selectedFile.name}</FileName>
          <RemoveButton onClick={handleRemove}>移除</RemoveButton>
        </FileInfo>
      )}

      <SupportedFormats>
        支持格式：MP3, WAV, M4A, FLAC, OGG | 最大文件：50MB
      </SupportedFormats>
    </UploadContainer>
  );
}

export default FileUploader;
